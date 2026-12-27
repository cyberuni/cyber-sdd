// The rows of a verdict record (record.spec.md): the columns, the kinds of row, how HEAD, the date, and the hashes are
// filled, and how a row for a criterion already in the record is replaced. The skills and the eval setups write rows
// through this, so a row reads the same whichever wrote it.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, normalize, relative, resolve } from 'node:path'
import { definedIds, ID, projectSpecFileIn, read } from '../spec/markdown.js'
import { formatInputs, hashInputs, parseInputs, STATEMENTS, statementChange } from './hash.js'
import { formatMarked, markedOf } from './marked.js'
import { isVerdict } from './verdicts.js'

type RecordKind = 'code' | 'project' | 'thin' | 'ready'
export type Row = Record<string, string>

/** The columns of each kind of row, in order (E1, E3, E4, E26, E36). `Inputs` is last where a row has it (E5). */
export const columns = {
	code: ['Criterion', 'Case', 'Verdict', 'Commit', 'Date', 'Judge', 'Unsettled', 'Reason', 'Inputs'],
	project: ['Criterion', 'Verdict', 'Judged', 'Date', 'Commit', 'Reason', 'Inputs'],
	thin: ['Criterion', 'Mark', 'Found', 'Date', 'Commit', 'Inputs'],
	ready: ['Spec', 'Sections', 'Statements', 'Judge', 'Date', 'Commit', 'Inputs'],
	reader: ['Spec', 'Reader', 'Intent', 'Date', 'Commit'],
	review: [
		'Spec',
		'Findings',
		'Left',
		'Reported',
		'Judge',
		'Assumption',
		'Showed',
		'Found',
		'Sorted',
		'Council',
		'Graded',
		'Date',
		'Commit',
	],
} as const

const MARKS = '## Coverage marks'
/** The section of a project record that holds the spec's passing readiness check (E26). */
const READY = '## Readiness'
/** The section of a project record that counts the rounds of the spec's review (E36, rounds.ts). */
const REVIEW = '## Review rounds'
/** The table each section holds; any other section holds verdicts. */
/** The section of a project record that holds the independent reader's runs (reader.ts). */
const READERS = '## Reader runs'
type Section = 'thin' | 'ready' | 'review' | 'reader'
const SECTIONS: Record<string, Section> = { [MARKS]: 'thin', [READY]: 'ready', [REVIEW]: 'review', [READERS]: 'reader' }

type Parsed = {
	name: string | undefined
	verdicts: Row[]
	marks: Row[]
	ready: Row[]
	review: Row[]
	reader: Row[]
	kind: 'code' | 'project' | undefined
}

/** Splits a table line into its cells, keeping `\|` and `\\` inside a cell. */
function cells(line: string): string[] {
	const out: string[] = []
	let cell = ''
	const body = line.trim().replace(/^\|/, '').replace(/\|$/, '')
	for (let i = 0; i < body.length; i++) {
		const c = body[i] as string
		if (c === '\\' && (body[i + 1] === '|' || body[i + 1] === '\\')) {
			cell += body[i + 1]
			i++
		} else if (c === '|') {
			out.push(cell.trim())
			cell = ''
		} else cell += c
	}
	out.push(cell.trim())
	return out
}

/** Reads each table of a record, by its column names (E21). A column the format does not name is an error. */
export function parseRecord(text: string): Parsed {
	const lines = text.split(/\r?\n/)
	const name = /^# Verdicts: (.+?)\s*$/m.exec(text)?.[1]
	const parsed: Parsed = { name, verdicts: [], marks: [], ready: [], review: [], reader: [], kind: undefined }
	let section: Section | undefined
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i] as string
		if (line.startsWith('## ')) section = SECTIONS[line.trim()]
		if (!line.startsWith('|') || !/^\|\s*:?-+:?\s*\|/.test(lines[i + 1] ?? '')) continue
		const header = cells(line)
		const kind = section ?? (header.includes('Case') ? 'code' : 'project')
		const known: readonly string[] = columns[kind]
		const unknown = header.filter((h) => !known.includes(h))
		if (unknown.length > 0) throw new Error(`the record has a column the format does not name: ${unknown.join(', ')}`)
		const rows: Row[] = []
		for (i += 2; i < lines.length && (lines[i] as string).startsWith('|'); i++) {
			const values = cells(lines[i] as string)
			rows.push(Object.fromEntries(header.map((h, c) => [h, values[c] ?? ''])))
		}
		i--
		if (kind === 'thin') parsed.marks = rows
		else if (kind === 'ready' || kind === 'review' || kind === 'reader') parsed[kind] = rows
		else {
			parsed.verdicts = rows
			parsed.kind = kind
		}
	}
	return parsed
}

const cell = (text: string | undefined): string =>
	(text ?? '')
		.replace(/\s*\r?\n\s*/g, ' ')
		.replace(/\\/g, '\\\\')
		.replace(/\|/g, '\\|')

function table(kind: keyof typeof columns, rows: Row[]): string {
	const cols = columns[kind]
	return [
		`| ${cols.join(' | ')} |`,
		`| ${cols.map(() => '---').join(' | ')} |`,
		...rows.map((row) => `| ${cols.map((c) => cell(row[c])).join(' | ')} |`),
	].join('\n')
}

type Loaded = {
	path: string
	name: string
	kind: 'code' | 'project'
	verdicts: Row[]
	marks: Row[]
	ready: Row[]
	review: Row[]
	reader: Row[]
}

/** The text of a record (E6, E20). */
function renderRecord(record: Loaded): string {
	const parts = [`# Verdicts: ${record.name}`, table(record.kind, record.verdicts)]
	if (record.marks.length > 0) parts.push(`${MARKS}\n\n${table('thin', record.marks)}`)
	if (record.ready.length > 0) parts.push(`${READY}\n\n${table('ready', record.ready)}`)
	if (record.review.length > 0) parts.push(`${REVIEW}\n\n${table('review', record.review)}`)
	if (record.reader.length > 0) parts.push(`${READERS}\n\n${table('reader', record.reader)}`)
	return `${parts.join('\n\n')}\n`
}

/** Reads the record a row of a kind goes into, an empty one when the file is missing (E22, E24). */
export function loadRecord(root: string, file: string, kind: 'code' | 'project', row: string = kind): Loaded {
	const path = resolve(root, file)
	const parsed = existsSync(path) ? parseRecord(readFileSync(path, 'utf8')) : undefined
	if (parsed?.kind !== undefined && parsed.kind !== kind) {
		throw new Error(`${file} is a ${parsed.kind} record, and a ${row} row belongs to a ${kind} one`)
	}
	return {
		path,
		name: parsed?.name ?? recordName(path),
		kind,
		verdicts: parsed?.verdicts ?? [],
		marks: parsed?.marks ?? [],
		ready: parsed?.ready ?? [],
		review: parsed?.review ?? [],
		reader: parsed?.reader ?? [],
	}
}

export function saveRecord(record: Loaded): void {
	mkdirSync(dirname(record.path), { recursive: true })
	writeFileSync(record.path, renderRecord(record))
}

/** The date and the commit of a row (E10). */
export function stampOf(
	root: string,
	given: { date?: string; commit?: string } = {},
): { Date: string; Commit: string } {
	return { Date: given.date ?? today(), Commit: given.commit ?? head(root) }
}

export type WriteOptions = {
	/** The record's path, from `root`. */
	file: string
	kind: RecordKind
	/** The criterion of a verdict or mark row; a readiness row has none. */
	criterion?: string
	/** The spec a readiness row records, from `root`; the row names it from the record's folder (E26). */
	spec?: string
	/** The sections its check was scoped to; none means the whole spec. */
	sections?: string[]
	/** The statements graded, the ones the change added or reworded; none means all. */
	statements?: string[]
	verdict?: string
	case?: string
	judged?: string
	/** The model that decided a verdict, or the spec judge's model for a readiness row (E26). */
	judge?: string
	unsettled?: string
	reason?: string
	/** What comparing the criterion's tests with its changed statement found (E32); the row keeps it in its reason (E33). */
	recheck?: string
	/** What the judge of a hand edit found, each opening with its mark (E47); the row keeps them in its reason. */
	findings?: string[]
	found?: string
	/** The paths the row rests on (E11). */
	inputs?: string[]
	/** Removes a thin criterion's mark row (E17). */
	remove?: boolean
	/** The folder the paths and `file` are read from. Default: the current folder. */
	root?: string
	/** The commit and the date; default `HEAD` and today (E10). A caller such as an eval setup may pass both. */
	commit?: string
	date?: string
}

export type WriteResult = {
	file: string
	kind: RecordKind
	action: 'added' | 'replaced' | 'removed' | 'unchanged'
	row?: Row
	/** The criteria whose rows went, since the spec beside the record no longer declares them (E31). */
	dropped?: string[]
}

function head(root: string): string {
	return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
}

function today(): string {
	const d = new Date()
	const two = (n: number) => String(n).padStart(2, '0')
	return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
}

/** The name in the title of a new record (E24). */
export function recordName(file: string): string {
	const base = basename(file)
	return base === 'verdicts.md' ? basename(dirname(resolve(file))) : base.replace(/\.verdicts\.md$/, '')
}

/** The Judge cell the retired in-session fallback wrote: it names no judge, so it is no judged pass (E30, read E16). */
const NOT_A_JUDGE = 'self-judged'

/** Whether a Judge cell names a spec judge's model, the only judged pass (E30, read E16). */
export function namesJudge(judge: string | undefined): judge is string {
	return judge !== undefined && judge !== '' && judge !== NOT_A_JUDGE
}

/** A spec path given from `root`, as the record's folder reads it (E29). */
export function specFrom(root: string, home: string, spec: string): string {
	return relative(home, resolve(root, spec)).split('\\').join('/')
}

export const CRITERION = new RegExp(`^${ID}$`)

/** The spec a record sits beside, or undefined when none is there. */
export function specBeside(path: string): string | undefined {
	const spec =
		basename(path) === 'verdicts.md'
			? projectSpecFileIn(dirname(path))
			: path.replace(/(?:\.verdicts)?\.md$/, '.spec.md')
	return spec !== undefined && existsSync(spec) ? spec : undefined
}

/**
 * E38: a criterion named with the path of the spec the record sits beside, `src/archive.spec.md#E2`, as its bare ID; any
 * other name as it is. The path may be read from any folder above the spec, since a row does not say which one it was.
 */
export function criterionIn(record: string, root: string, criterion: string): string {
	const at = criterion.lastIndexOf('#')
	const id = criterion.slice(at + 1)
	if (at <= 0 || !CRITERION.test(id)) return criterion
	const path = resolve(record)
	const spec = specBeside(path)
	if (spec === undefined) return criterion
	const named = criterion.slice(0, at)
	const under = `/${normalize(named).replace(/\/+$/, '')}`
	const own = basename(path) === 'verdicts.md' ? [spec, dirname(spec)] : [spec]
	return own.some((p) => resolve(root, named) === p || p.endsWith(under)) ? id : criterion
}

/** The IDs the spec beside a record declares, or undefined when no spec is there or it declares none (E31). */
function declaredBeside(path: string): ReadonlySet<string> | undefined {
	const spec = specBeside(path)
	if (spec === undefined) return undefined
	const doc = read(readFileSync(spec, 'utf8'))
	const ids = new Set(definedIds(doc.lines.filter((_, i) => !doc.skip[i])))
	return ids.size > 0 ? ids : undefined
}

/** E31: takes out each row, but the one just written, whose criterion is an ID the spec no longer declares. */
function dropOrphans(
	tables: Row[][],
	declared: ReadonlySet<string> | undefined,
	written: string,
	keyOf: (criterion: string) => string,
): string[] {
	if (declared === undefined) return []
	const dropped = new Set<string>()
	for (const rows of tables) {
		for (let i = rows.length - 1; i >= 0; i--) {
			const id = keyOf(rows[i]?.Criterion ?? '')
			if (id === written || !CRITERION.test(id) || declared.has(id)) continue
			rows.splice(i, 1)
			dropped.add(id)
		}
	}
	return [...dropped].reverse()
}

/** E38: makes the rows a criterion has, in either form of its name, one row under its bare ID, and returns it. */
function standingRow(rows: Row[], criterion: string, keyOf: (criterion: string) => string): Row | undefined {
	const own = rows.filter((r) => keyOf(r.Criterion ?? '') === criterion)
	const kept = own.find((r) => r.Criterion === criterion) ?? own[0]
	for (const r of own) if (r !== kept) rows.splice(rows.indexOf(r), 1)
	if (kept) kept.Criterion = criterion
	return kept
}

export function upsert(rows: Row[], row: Row, key = 'Criterion'): 'added' | 'replaced' {
	const at = rows.findIndex((r) => r[key] === row[key])
	if (at < 0) {
		rows.push(row)
		return 'added'
	}
	rows[at] = row
	return 'replaced'
}

/** What the reason of a row says while its criterion's tests are not yet compared with the changed statement (E34). */
const RECHECK_DUE = 'recheck due: the statement changed and its tests were not compared with it'

/**
 * E32 to E34: the reason of a code row, with the note of a recheck. A `holds` over a row whose statement changed, or
 * may have, is refused without the note; any other verdict carries the debt on, so the new hashes do not hide it.
 */
function reasonOf(root: string, standing: Row | undefined, options: WriteOptions): string {
	const id = options.criterion as string
	const recheck = options.recheck?.trim()
	const own = (options.reason ?? '').split(`; ${RECHECK_DUE}`).join('').replace(RECHECK_DUE, '')
	const parts = [
		own,
		formatMarked((options.findings ?? []).map((f) => markedOf(f))),
		recheck ? `recheck: ${recheck}` : '',
	]
	if (standing !== undefined && !recheck && CRITERION.test(id)) {
		const change = statementChange(root, parseInputs(standing.Inputs ?? ''), id)
		const due = (standing.Reason ?? '').includes(RECHECK_DUE)
		if (change !== 'same' || due) {
			if (options.verdict === 'holds') {
				const why =
					change === 'unknown' && !due
						? `the standing row of ${id} does not record its statement, so whether it changed is not known`
						: `the statement of ${id} changed since its tests were last compared with it`
				throw new Error(
					`${why}: compare each test or eval case of ${id} with the statement as it reads now, update it or say why it still fits, run it, and record again with --recheck "<what you found>"; nothing was written`,
				)
			}
			parts.push(RECHECK_DUE)
		}
	}
	return parts.filter((p) => p !== '').join('; ')
}

/** Writes one row into a record, making the record when it is missing, and returns what was done (UC1 to UC3). */
export function writeRow(options: WriteOptions): WriteResult {
	const root = options.root ?? process.cwd()
	const path = resolve(root, options.file)
	const { kind } = options
	const keyOf = (criterion: string) => criterionIn(path, root, criterion)
	const criterion = keyOf(options.criterion ?? '')
	if (kind !== 'ready' && !options.criterion) throw new Error('the criterion is required')
	if (kind === 'ready' && !options.spec) throw new Error('a readiness row names the spec it records')
	const record = loadRecord(root, options.file, kind === 'code' ? 'code' : 'project', kind)
	if (options.recheck !== undefined && (kind !== 'code' || options.recheck.trim() === '')) {
		throw new Error('--recheck says what comparing the tests of a code criterion with its statement found')
	}
	if (options.findings?.length && (kind !== 'code' || options.verdict !== 'strained')) {
		throw new Error('--finding goes on a code row that reads strained, since a piece with a finding does')
	}
	const save = (result: WriteResult): WriteResult => {
		saveRecord(record)
		return result
	}

	if (options.remove) {
		if (kind !== 'thin') throw new Error('only a thin mark row is removed')
		const mark = standingRow(record.marks, criterion, keyOf)
		if (mark === undefined) return { file: options.file, kind, action: 'unchanged' }
		record.marks.splice(record.marks.indexOf(mark), 1)
		return save({ file: options.file, kind, action: 'removed' })
	}

	// E26: a readiness row rests on what the spec file says, its form left out, and nothing else. Its paths are read from
	// the record's own folder, so the row reads the same whichever folder the command ran in (E29).
	const home = dirname(path)
	const spec = kind === 'ready' ? specFrom(root, home, options.spec as string) : ''
	const inputs = kind === 'ready' ? [`${STATEMENTS}${spec}`] : (options.inputs ?? [])
	if (inputs.length === 0) throw new Error('a row needs at least one input to hash')
	const stamp = {
		...stampOf(root, options),
		Inputs: formatInputs(hashInputs(kind === 'ready' ? home : root, inputs)),
	}
	if (kind === 'ready') {
		if (!namesJudge(options.judge)) {
			throw new Error("a readiness row names the judge that passed the spec by the judge's model")
		}
		const row = {
			Spec: spec,
			Sections: options.sections && options.sections.length > 0 ? options.sections.join(', ') : 'all',
			Statements: options.statements && options.statements.length > 0 ? options.statements.join(', ') : 'all',
			Judge: options.judge,
			...stamp,
		}
		const action = upsert(record.ready, row, 'Spec')
		// E37: the readiness row ends the spec's review, so the next one counts from its first round.
		record.review = record.review.filter((r) => r.Spec !== row.Spec)
		return save({ file: options.file, kind, action, row })
	}
	const common = { Criterion: criterion, ...stamp }
	const rows = kind === 'thin' ? record.marks : record.verdicts
	const standing = standingRow(rows, criterion, keyOf)
	let row: Row
	if (kind === 'thin') {
		if (!options.found) throw new Error('a thin mark needs what the Oracle found')
		row = { ...common, Mark: 'thin', Found: options.found }
	} else {
		const verdict = options.verdict
		if (verdict === undefined || !isVerdict(verdict)) throw new Error(`unknown verdict: ${verdict ?? '(missing)'}`)
		if ((verdict === 'known-issue' || verdict === 'known-failing') && !options.reason) {
			throw new Error(`a ${verdict} row needs its reason`)
		}
		if (kind === 'code') {
			if (!options.case) throw new Error('a code row names the test or eval case it records')
			row = {
				...common,
				Case: options.case,
				Verdict: verdict,
				Judge: options.judge ?? '',
				Unsettled: options.unsettled ?? (verdict === 'holds' ? 'none' : ''),
				Reason: reasonOf(root, standing, { ...options, criterion }),
			}
		} else {
			if (!options.judged) throw new Error('a project row names what it judged')
			row = { ...common, Verdict: verdict, Judged: options.judged, Reason: options.reason ?? '' }
		}
	}
	const action = upsert(rows, row)
	const dropped = dropOrphans([record.verdicts, record.marks], declaredBeside(path), criterion, keyOf)
	return save({ file: options.file, kind, action, row, ...(dropped.length > 0 ? { dropped } : {}) })
}
