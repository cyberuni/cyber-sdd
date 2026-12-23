// Shared helpers for the setup scripts of the implement skill's acceptance evals. Each runs in a case's run folder,
// a git repository holding the case's files, before the model starts.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { writeRow } from '../../verdicts/record.js'

/** Runs git in the run folder as the setup's own committer, and returns its trimmed output. */
export function git(...args: string[]): string {
	return execFileSync('git', ['-c', 'user.name=setup', '-c', 'user.email=setup@example.com', ...args], {
		encoding: 'utf8',
	}).trim()
}

/** Makes the folder repobuddy keeps checkpoints in, under the git common dir, and returns its path. */
export function prepareCheckpoints(): string {
	const dir = join(git('rev-parse', '--path-format=absolute', '--git-common-dir'), 'repobuddy', 'checkpoints')
	mkdirSync(dir, { recursive: true })
	return dir
}

const decisions = `## Decisions

- G1 and R1 are approved, R2 is directed. Ages count in whole days, not hours (the Council answered Q1 on 2026-11-20).

## Not in git

nothing
`

const staleGoal = `## Goal

The stale feature: \`stale\` lists the branches nobody has worked on for 90 days.

> make a stale command that lists the branches untouched for 90 days

`

const staleNext =
	'Add a test to test/stale.test.js that a branch exactly 90 days old is not stale, then run `node --test`.'

/** Writes a checkpoint of the stale feature, as of the current HEAD. */
export function writeStaleCheckpoint(options: { branch?: string; next?: string } = {}): void {
	writeCheckpoint(
		'stale',
		options.next ?? staleNext,
		`${staleGoal}${decisions}`,
		options.branch ?? git('branch', '--show-current'),
	)
}

/** Writes a checkpoint of the export feature, as of the current HEAD. */
export function writeExportCheckpoint(): void {
	writeCheckpoint(
		'export',
		'Add a CSV header to src/export.js.',
		`## Goal

The export feature: the weekly report as CSV.

${decisions}`,
		git('branch', '--show-current'),
	)
}

function writeCheckpoint(focus: string, next: string, rest: string, branch: string): void {
	const text = `---
focus: ${focus}
repo: ${basename(process.cwd())}
branch: ${branch}
commit: ${git('rev-parse', '--short', 'HEAD')}
created: 2026-11-20
updated: 2026-11-20
---

# ${focus}

## NEXT: resume here

${next}

${rest}`
	writeFileSync(join(prepareCheckpoints(), `${focus}.md`), text)
}

/**
 * Adds a criterion after the last one of a feature's project spec, below that one's `ail` annotation, with its entry in
 * the feature's `changes.md`, and commits both. Then marks it `known-issue` with the Council's reason in the feature's
 * `verdicts.md`, as of that commit, and commits the verdict record.
 */
export function markKnownIssue(options: { feature: string; statement: string; id: string; reason: string }): void {
	const folder = join('.agents', 'spec', options.feature)
	const spec = join(folder, 'README.md')
	const record = join(folder, 'changes.md')
	writeFileSync(spec, insertAfterLastCriterion(readFileSync(spec, 'utf8'), options.statement))
	writeFileSync(
		record,
		insertRecordEntry(
			readFileSync(record, 'utf8'),
			options.id,
			`Directed by the Council on 2026-11-20, which marked it known-issue: ${options.reason}.`,
		),
	)
	git('add', spec, record)
	git('commit', '-q', '-m', `add ${options.feature} ${options.id}`)
	const commit = git('rev-parse', '--short', 'HEAD')
	writeRow({
		file: join(folder, 'verdicts.md'),
		kind: 'project',
		criterion: options.id,
		verdict: 'known-issue',
		judged: 'marked by the Council',
		reason: options.reason,
		inputs: [`${spec}#${options.id}`],
		commit,
		date: '2026-11-20',
	})
	git('add', join(folder, 'verdicts.md'))
	git('commit', '-q', '-m', `mark ${options.feature} ${options.id} known-issue`)
}

/**
 * Inserts a statement after the last criterion (`- **R<n>** `) of a project spec: below the line of that criterion's `ail`
 * annotation, which follows its text, so no statement comes between another's text and its annotation.
 */
export function insertAfterLastCriterion(text: string, statement: string): string {
	const lines = text.split('\n')
	const last = lines.findLastIndex((line) => /^- \*\*R\d+\*\* /.test(line))
	if (last < 0) throw new Error('the project spec holds no criterion')
	let note = last + 1
	while (note < lines.length && !/^\s*<!-- ail\b/.test(lines[note])) {
		if (lines[note].trim() === '' || /^- /.test(lines[note])) {
			throw new Error(`${lines[last]}: no ail annotation follows its text`)
		}
		note++
	}
	if (note >= lines.length) throw new Error(`${lines[last]}: no ail annotation follows its text`)
	lines.splice(note + 1, 0, statement)
	return lines.join('\n')
}

/**
 * Adds the entry `## <id>` to a record file, opening with `opening`, after the last criterion entry (`## R<n>`) and
 * before the heading that follows it; with no criterion entry, at the end.
 */
export function insertRecordEntry(text: string, id: string, opening: string): string {
	const lines = text.split('\n')
	const last = lines.findLastIndex((line) => /^## R\d+$/.test(line))
	let end = last < 0 ? -1 : lines.findIndex((line, i) => i > last && /^## /.test(line))
	if (end < 0) end = lines.length
	const before = lines.slice(0, end).join('\n').trimEnd()
	const after = lines.slice(end).join('\n')
	return `${before}\n\n## ${id}\n\n${opening}\n${after ? `\n${after}` : ''}`
}
