// Shared helpers for the setup scripts of the feature skill's acceptance evals. Each runs in a case's run folder,
// a git repository holding the case's files, before the model starts.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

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
