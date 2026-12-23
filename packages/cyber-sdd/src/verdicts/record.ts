// The rows of a verdict record (record.spec.md): the columns, the kinds of row, how HEAD, the date, and the hashes are
// filled, and how a row for a criterion already in the record is replaced. The skills and the eval setups write rows
// through this, so a row reads the same whichever wrote it.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, relative, resolve } from 'node:path'
import { definedIds, ID, projectSpecFileIn, read } from '../spec/markdown.js'
import { formatInputs, hashInputs, parseInputs, statementChange } from './hash.js'
import { isVerdict } from './verdicts.js'

type RecordKind = 'code' | 'project' | 'thin' | 'ready'
type Row = Record<string, string>

/** The columns of each kind of row, in order (E1, E3, E4). `Inputs` is always last (E5). */
export const columns = {
	code: ['Criterion', 'Case', 'Verdict', 'Commit', 'Date', 'Judge', 'Unsettled', 'Reason', 'Inputs'],
	project: ['Criterion', 'Verdict', 'Judged', 'Date', 'Commit', 'Reason', 'Inputs'],
	thin: ['Criterion', 'Mark', 'Found', 'Date', 'Commit', 'Inputs'],
	ready: ['Spec', 'Sections', 'Judge', 'Date', 'Commit', 'Inputs'],
} as const

const MARKS = '## Coverage marks'
/** The section of a project record that holds the spec's passing readiness check (E26). */
const READY = '## Readiness'

type Parsed = {
	name: string | undefined
	verdicts: Row[]
	marks: Row[]
	ready: Row[]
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
	const parsed: Parsed = { name, verdicts: [], marks: [], ready: [], kind: undefined }
	let section: 'verdicts' | 'marks' | 'ready' = 'verdicts'
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i] as string
		if (line.startsWith('## ')) section = line.trim() === MARKS ? 'marks' : line.trim() === READY ? 'ready' : 'verdicts'
		if (!line.startsWith('|') || !(lines[i + 1] ?? '').startsWith('| ---')) continue
		const header = cells(line)
		const kind =
			section === 'marks' ? 'thin' : section === 'ready' ? 'ready' : header.includes('Case') ? 'code' : 'project'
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
		else if (kind === 'ready') parsed.ready = rows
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

function table(kind: RecordKind, rows: Row[]): string {
	const cols = columns[kind]
	return [
		`| ${cols.join(' | ')} |`,
		`| ${cols.map(() => '---').join(' | ')} |`,
		...rows.map((row) => `| ${cols.map((c) => cell(row[c])).join(' | ')} |`),
	].join('\n')
}

/** The text of a record (E6, E20). */
function renderRecord(record: {
	name: string
	kind: 'code' | 'project'
	verdicts: Row[]
	marks: Row[]
	ready: Row[]
}): string {
	const parts = [`# Verdicts: ${record.name}`, table(record.kind, record.verdicts)]
	if (record.marks.length > 0) parts.push(`${MARKS}\n\n${table('thin', record.marks)}`)
	if (record.ready.length > 0) parts.push(`${READY}\n\n${table('ready', record.ready)}`)
	return `${parts.join('\n\n')}\n`
}

export type WriteOptions = {
	/** The record's path, from `root`. */
	file: string
	kind: RecordKind
	/** The criterion of a verdict or mark row; a readiness row has none. */
	criterion?: string
	/** The project spec a readiness row records, from `root`; the row names it from the record's folder (E26). */
	spec?: string
	/** The sections its check was scoped to; none means the whole spec. */
	sections?: string[]
	verdict?: string
	case?: string
	judged?: string
	/** The model that decided a verdict, or the spec judge's model for a readiness row (E26). */
	judge?: string
	unsettled?: string
	reason?: string
	/** What comparing the criterion's tests with its changed statement found (E32); the row keeps it in its reason (E33). */
	recheck?: string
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

const CRITERION = new RegExp(`^${ID}$`)

/** The IDs the spec beside a record declares, or undefined when no spec is there or it declares none (E31). */
function declaredBeside(path: string): ReadonlySet<string> | undefined {
	const spec =
		basename(path) === 'verdicts.md'
			? projectSpecFileIn(dirname(path))
			: path.replace(/(?:\.verdicts)?\.md$/, '.spec.md')
	if (spec === undefined || !existsSync(spec)) return undefined
	const doc = read(readFileSync(spec, 'utf8'))
	const ids = new Set(definedIds(doc.lines.filter((_, i) => !doc.skip[i])))
	return ids.size > 0 ? ids : undefined
}

/** E31: takes out each row, but the one just written, whose criterion is an ID the spec no longer declares. */
function dropOrphans(tables: Row[][], declared: ReadonlySet<string> | undefined, written: string): string[] {
	if (declared === undefined) return []
	const dropped = new Set<string>()
	for (const rows of tables) {
		for (let i = rows.length - 1; i >= 0; i--) {
			const id = rows[i]?.Criterion ?? ''
			if (id === written || !CRITERION.test(id) || declared.has(id)) continue
			rows.splice(i, 1)
			dropped.add(id)
		}
	}
	return [...dropped].reverse()
}

function upsert(rows: Row[], row: Row, key = 'Criterion'): 'added' | 'replaced' {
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
	const parts = [own, recheck ? `recheck: ${recheck}` : '']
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
	if (kind !== 'ready' && !options.criterion) throw new Error('the criterion is required')
	if (kind === 'ready' && !options.spec) throw new Error('a readiness row names the spec it records')
	const parsed = existsSync(path) ? parseRecord(readFileSync(path, 'utf8')) : undefined
	const recordKind = kind === 'code' ? 'code' : 'project'
	if (parsed?.kind !== undefined && parsed.kind !== recordKind) {
		throw new Error(`${options.file} is a ${parsed.kind} record, and a ${kind} row belongs to a ${recordKind} one`)
	}
	if (options.recheck !== undefined && (kind !== 'code' || options.recheck.trim() === '')) {
		throw new Error('--recheck says what comparing the tests of a code criterion with its statement found')
	}
	const record = {
		name: parsed?.name ?? recordName(path),
		kind: recordKind,
		verdicts: parsed?.verdicts ?? [],
		marks: parsed?.marks ?? [],
		ready: parsed?.ready ?? [],
	} as const

	const save = (result: WriteResult): WriteResult => {
		mkdirSync(dirname(path), { recursive: true })
		writeFileSync(path, renderRecord(record))
		return result
	}

	if (options.remove) {
		if (kind !== 'thin') throw new Error('only a thin mark row is removed')
		const at = record.marks.findIndex((r) => r.Criterion === options.criterion)
		if (at < 0) return { file: options.file, kind, action: 'unchanged' }
		record.marks.splice(at, 1)
		return save({ file: options.file, kind, action: 'removed' })
	}

	// E26: a readiness row rests on the spec's statements, the whole spec file, and nothing else. Its paths are read from
	// the record's own folder, so the row reads the same whichever folder the command ran in (E29).
	const home = dirname(path)
	const inputs = kind === 'ready' ? [specFrom(root, home, options.spec as string)] : (options.inputs ?? [])
	if (inputs.length === 0) throw new Error('a row needs at least one input to hash')
	const stamp = {
		Date: options.date ?? today(),
		Commit: options.commit ?? head(root),
		Inputs: formatInputs(hashInputs(kind === 'ready' ? home : root, inputs)),
	}
	if (kind === 'ready') {
		if (!namesJudge(options.judge)) {
			throw new Error("a readiness row names the judge that passed the spec by the judge's model")
		}
		const row = {
			Spec: inputs[0] as string,
			Sections: options.sections && options.sections.length > 0 ? options.sections.join(', ') : 'all',
			Judge: options.judge,
			...stamp,
		}
		const action = upsert(record.ready, row, 'Spec')
		return save({ file: options.file, kind, action, row })
	}
	const common = { Criterion: options.criterion as string, ...stamp }
	let row: Row
	let rows: Row[]
	if (kind === 'thin') {
		if (!options.found) throw new Error('a thin mark needs what the Oracle found')
		row = { ...common, Mark: 'thin', Found: options.found }
		rows = record.marks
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
				Reason: reasonOf(
					root,
					record.verdicts.find((r) => r.Criterion === options.criterion),
					options,
				),
			}
		} else {
			if (!options.judged) throw new Error('a project row names what it judged')
			row = { ...common, Verdict: verdict, Judged: options.judged, Reason: options.reason ?? '' }
		}
		rows = record.verdicts
	}
	const action = upsert(rows, row)
	const dropped = dropOrphans([record.verdicts, record.marks], declaredBeside(path), row.Criterion as string)
	return save({ file: options.file, kind, action, row, ...(dropped.length > 0 ? { dropped } : {}) })
}
