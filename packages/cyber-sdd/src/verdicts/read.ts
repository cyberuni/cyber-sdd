// What a verdict record says about its rows (read.spec.md): whether a row still stands, and which rows are known issues.
// The record is read through the same parser the writer uses, so a row reads as it was written.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { parseInputs, type Staleness, staleness } from './hash.js'
import { parseRecord } from './record.js'

export type RowStaleness = Staleness & { criterion: string }

function recordAt(root: string, file: string) {
	const path = join(root, file)
	if (!existsSync(path)) throw new Error(`no record at ${file}`)
	return parseRecord(readFileSync(path, 'utf8'))
}

const rowStaleness = (root: string, row: Record<string, string>): RowStaleness => ({
	criterion: row.Criterion ?? '',
	...staleness(root, parseInputs(row.Inputs ?? '')),
})

/** UC1, E1: whether the verdict row of a criterion still stands, by the hashes it records. */
export function verdictRowStaleness(root: string, file: string, criterion: string): RowStaleness {
	const row = recordAt(root, file).verdicts.find((r) => r.Criterion === criterion)
	if (row === undefined) throw new Error(`${file} has no row for ${criterion}`)
	return rowStaleness(root, row)
}

export type MarkStaleness = { marks: RowStaleness[]; thin: string[]; ask: string }

/** UC1, E2 to E4: each coverage mark row, whether it stands, and the criteria whose mark still stands, as the Ask names them. */
export function markStaleness(root: string, file: string): MarkStaleness {
	const marks = recordAt(root, file).marks.map((row) => rowStaleness(root, row))
	const thin = marks.filter((m) => !m.stale).map((m) => m.criterion)
	return { marks, thin, ask: thin.length === 0 ? '' : `thin: ${thin.join(', ')}` }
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
const isRecord = (name: string): boolean => name === 'verdicts.md' || name.endsWith('.verdicts.md')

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
