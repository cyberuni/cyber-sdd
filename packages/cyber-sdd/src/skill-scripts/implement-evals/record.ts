// Shared helpers for the setup scripts of the implement skill's Gate evals. Each runs in a case's run folder, a git
// repository holding the case's files in one commit, before the model starts.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { git } from '../feature-evals/setup.js'

export const recordDate = '2026-11-30'

export type Row = {
	criterion: string
	/** The test or eval case the row records. */
	case: string
	verdict: string
	/** The commit the check ran at. */
	commit: string
	reason?: string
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

/** Writes a verdict record: one row per criterion, as the implement skill's Gate records them. */
export function writeRecord(path: string, name: string, rows: Row[]): void {
	const lines = rows.map(
		(row) =>
			`| ${row.criterion} | ${row.case} | ${row.verdict} | ${row.commit} | ${recordDate} |  | ${row.reason ?? ''} |`,
	)
	write(
		path,
		`# Verdicts: ${name}

| Criterion | Case | Verdict | Commit | Date | Unsettled | Reason |
| --- | --- | --- | --- | --- | --- | --- |
${lines.join('\n')}
`,
	)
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
