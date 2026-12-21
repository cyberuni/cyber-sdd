// Shared helpers for the setup scripts of the code skill's Gate evals. Each runs in a case's run folder, a git
// repository holding the case's files in one commit, before the model starts.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { writeRow } from '../../verdicts/record.js'
import { git } from '../implement-evals/setup.js'

export const recordDate = '2026-11-30'

export type Row = {
	criterion: string
	/** The test or eval case the row records. */
	case: string
	verdict: string
	/** The commit the check ran at. */
	commit: string
	reason?: string
	/** The paths the row rests on, hashed as they are when the record is written. Default: the criterion's own statement in the sibling implementation spec, `<spec>#<ID>`. */
	inputs?: string[]
}

/** The short hash of HEAD. */
export function head(): string {
	return git('rev-parse', '--short', 'HEAD')
}

/** Stages everything and commits it. */
export function commitAll(message: string): void {
	git('add', '-A')
	git('commit', '-q', '-m', message)
}

/** Writes a verdict record: one functional row per criterion, through the writer the skills call (record.spec.md), at the row's commit and the fixed record date. */
export function writeRecord(path: string, rows: Row[]): void {
	const spec = path.replace(/\.verdicts\.md$/, '.spec.md')
	for (const row of rows) {
		writeRow({
			file: path,
			kind: 'functional',
			criterion: row.criterion,
			case: row.case,
			verdict: row.verdict,
			reason: row.reason,
			inputs: row.inputs ?? [`${spec}#${row.criterion}`],
			commit: row.commit,
			date: recordDate,
		})
	}
}

/** Writes a file, making its folder first. */
export function write(path: string, text: string): void {
	mkdirSync(dirname(path), { recursive: true })
	writeFileSync(path, text)
}

/** Replaces one piece of text in a file, and fails when the file does not hold it. */
export function replaceIn(path: string, from: string, to: string): void {
	const text = readFileSync(path, 'utf8')
	if (!text.includes(from)) throw new Error(`${path} does not hold: ${from}`)
	writeFileSync(path, text.replace(from, to))
}

/** Makes `archive` return the merged names without the `archive/` prefix, so the E1 test fails. */
export function breakArchive(): void {
	// biome-ignore lint/suspicious/noTemplateCurlyInString: the text of the fixture's source
	replaceIn('src/archive.js', '`archive/${b.name}`', 'b.name')
}
