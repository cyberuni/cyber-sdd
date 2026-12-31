// What a verdict record says about its rows (read.spec.md): whether a row still stands, and which rows are known issues.
// The record is read through the same parser the writer uses, so a row reads as it was written.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { readiness } from '../spec/ready.js'
import { parseInputs, type Staleness, staleness, statementInputs } from './hash.js'
import { criterionIn, namesJudge, parseRecord, specFrom } from './record.js'
import { acceptance } from './rounds.js'

export type RowStaleness = Staleness & { criterion: string }

/** A `declined` or `known-issue` row, which stands by its criterion's own statement alone (parent R215). */
export type CouncilRowStaleness = RowStaleness & {
	verdict: 'declined' | 'known-issue'
	stands: boolean
	/** What the caller does with the row: nothing when it stands, ask the Council again when its statement changed. */
	next: string
}

export function recordAt(root: string, file: string) {
	const path = join(root, file)
	if (!existsSync(path)) throw new Error(`no record at ${file}`)
	const record = parseRecord(readFileSync(path, 'utf8'))
	// record.spec.md E38: a row an older version wrote with its spec's path reads under its bare ID.
	for (const row of [...record.verdicts, ...record.marks]) row.Criterion = criterionIn(path, root, row.Criterion ?? '')
	return record
}

const rowStaleness = (root: string, row: Record<string, string>): RowStaleness => ({
	criterion: row.Criterion ?? '',
	...staleness(root, parseInputs(row.Inputs ?? '')),
})

const COUNCIL_VERDICTS = new Set(['declined', 'known-issue'])

/** A whole Markdown file with no part, as an older row hashed. */
const isWholeMarkdown = (path: string): boolean => path.endsWith('.md') && !path.includes('#')

/** E9 to E12: a Council row stands until its criterion's own statement changes, and no other input is read. */
function councilRowStaleness(root: string, row: Record<string, string>, verdict: 'declined' | 'known-issue') {
	const criterion = row.Criterion ?? ''
	const recorded = parseInputs(row.Inputs ?? '')
	const parts = statementInputs(recorded, criterion)
	// E12: an older row that hashed the whole spec file has no part to read, so a change to that file counts as a
	// statement change (E11).
	const statement = parts.length > 0 ? parts : recorded.filter((r) => isWholeMarkdown(r.path))
	const unknown = statement.length === 0
	const changed = unknown ? [] : staleness(root, statement).changed
	const stands = !unknown && changed.length === 0
	return {
		criterion,
		verdict,
		stale: !stands,
		unknown,
		changed,
		stands,
		next: stands
			? 'the row stands'
			: 'the row no longer stands: its criterion statement changed, or the row records no statement to compare, so ask the Council again',
	} satisfies CouncilRowStaleness
}

/** UC1, E1, E9 to E12: whether the verdict row of a criterion still stands, by the hashes it records. */
export function verdictRowStaleness(root: string, file: string, criterion: string): RowStaleness | CouncilRowStaleness {
	const id = criterionIn(join(root, file), root, criterion)
	const row = recordAt(root, file).verdicts.find((r) => r.Criterion === id)
	if (row === undefined) throw new Error(`${file} has no row for ${criterion}`)
	return COUNCIL_VERDICTS.has(row.Verdict ?? '')
		? councilRowStaleness(root, row, row.Verdict as 'declined' | 'known-issue')
		: rowStaleness(root, row)
}

export type MarkStaleness = { marks: RowStaleness[]; thin: string[]; ask: string }

/** UC1, E2 to E4: each coverage mark row, whether it stands, and the criteria whose mark still stands, as the Ask names them. */
export function markStaleness(root: string, file: string): MarkStaleness {
	const marks = recordAt(root, file).marks.map((row) => rowStaleness(root, row))
	const thin = marks.filter((m) => !m.stale).map((m) => m.criterion)
	return { marks, thin, ask: thin.length === 0 ? '' : `thin: ${thin.join(', ')}` }
}

export type ReadinessStaleness = Staleness & {
	spec: string
	/** Whether the record holds a readiness row for the spec at all (E14). */
	recorded: boolean
	/** Whether the row records a spec judge's pass, by the judge's model (E16). */
	judged?: boolean
	/** The questions that hold any findings left, and where the Council accepted the spec, when the row is ready on its word (E18). */
	accepted?: { left: string[]; by: string }
	/** The Judge cell of the row, as recorded. */
	judge?: string
	sections?: string
	commit?: string
	/** The checks of the readiness script that fail now, when the hashes match (E21). */
	reasons?: { check: string; line?: number; message: string }[]
	next: string
}

/** E13, E21: the checks of the readiness script that fail now, for the sections a row covers (`all`, or their titles). */
function failing(spec: string, sections: string, graded: string): NonNullable<ReadinessStaleness['reasons']> {
	try {
		const titles = sections === 'all' || sections === '' ? undefined : sections.split(', ')
		const statements = graded === 'all' || graded === '' ? undefined : graded.split(', ')
		return readiness(spec, { sections: titles, statements }).reasons
	} catch (e) {
		return [{ check: 'ready', message: e instanceof Error ? e.message : String(e) }]
	}
}

/** What the caller does when no readiness row is recorded (E14, E20). */
const NEXT_UNRECORDED =
	'no readiness record: check readiness. When the request asks to create something and the Ask named a feature it overlaps, ask the Council first: update that feature, or create a new one'

/**
 * UC3, E13 to E17 and E21: whether the spec's readiness row still stands: it does while the spec's statements hash as
 * recorded, the readiness script still passes, and the row records a spec judge's pass. No record, or no row for the spec, is no standing record: stale, and the caller
 * checks readiness. The spec and the row's paths are read from the record's folder, whatever folder `root` is (E17).
 */
export function readinessStaleness(root: string, file: string, spec: string): ReadinessStaleness {
	const path = resolve(root, file)
	const home = dirname(path)
	const key = specFrom(root, home, spec)
	const row = existsSync(path) ? parseRecord(readFileSync(path, 'utf8')).ready.find((r) => r.Spec === key) : undefined
	if (row === undefined)
		return {
			spec: key,
			recorded: false,
			stale: true,
			unknown: true,
			changed: [],
			next: NEXT_UNRECORDED,
		}
	const s = staleness(home, parseInputs(row.Inputs ?? ''))
	const judge = row.Judge ?? ''
	const accepted = acceptance(judge)
	const base = {
		spec: key,
		recorded: true,
		...s,
		judged: namesJudge(judge),
		...(accepted === undefined ? {} : { accepted }),
		judge,
		sections: row.Sections ?? '',
		commit: row.Commit ?? '',
	}
	if (s.stale) return { ...base, next: 'the statements changed since readiness was recorded: check readiness' }
	if (!namesJudge(judge)) {
		return {
			...base,
			stale: true,
			next: 'no spec judge pass is recorded for this spec: have the spec judged, then check readiness',
		}
	}
	const reasons = failing(resolve(home, key), base.sections, row.Statements ?? '')
	if (reasons.length > 0)
		return { ...base, stale: true, reasons, next: 'the readiness script no longer passes: check readiness' }
	if (accepted) {
		const left = accepted.left.length > 0 ? `, with findings left: ${accepted.left.join(', ')}` : ''
		return { ...base, next: `the spec is ready on the Council's word${left}` }
	}
	return { ...base, next: 'the spec is ready' }
}

export type KnownIssue = {
	file: string
	criterion: string
	reason: string
	case?: string
	commit: string
	date: string
}

const SKIPPED = new Set(['.git', 'node_modules'])
export const isRecord = (name: string): boolean => name === 'verdicts.md' || name.endsWith('.verdicts.md')

function recordsUnder(root: string, path: string): string[] {
	const full = join(root, path)
	if (!existsSync(full)) throw new Error(`no such path: ${path}`)
	if (!statSync(full).isDirectory()) return [path]
	return readdirSync(full, { withFileTypes: true })
		.filter((e) => !SKIPPED.has(e.name))
		.sort((a, b) => a.name.localeCompare(b.name))
		.flatMap((e) => {
			const rel = join(path, e.name)
			return e.isDirectory() ? recordsUnder(root, rel) : isRecord(e.name) ? [rel] : []
		})
}

/** UC2, E5 to E8: the rows that read `known-issue`, with the Council's reason, in the records a path names. */
export function knownIssues(root: string, paths: readonly string[]): KnownIssue[] {
	const files = [...new Set(paths.flatMap((p) => recordsUnder(root, p.replace(/^\.\//, ''))))]
	return files.flatMap((file) =>
		recordAt(root, file)
			.verdicts.filter((r) => r.Verdict === 'known-issue')
			.map((r) => ({
				file,
				criterion: r.Criterion ?? '',
				reason: r.Reason ?? '',
				...(r.Case ? { case: r.Case } : {}),
				commit: r.Commit ?? '',
				date: r.Date ?? '',
			})),
	)
}
