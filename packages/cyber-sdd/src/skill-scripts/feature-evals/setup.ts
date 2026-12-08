// Shared helpers for the setup scripts of the feature skill's acceptance evals. Each runs in a case's run folder,
// a git repository holding the case's files, before the model starts.
import { execFileSync } from 'node:child_process'
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { formatInputs, hashInputs } from '../../verdicts/hash.js'
import { installEvalTools } from './eval-tools.js'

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
 * Adds a criterion after the last one of a feature's design spec and commits it, then marks it `known-issue` with the
 * Council's reason in the feature's `verdicts.md`, as of that commit, and commits the record.
 */
export function markKnownIssue(options: { feature: string; statement: string; id: string; reason: string }): void {
	const folder = join('.agents', 'spec', options.feature)
	const spec = join(folder, 'README.md')
	const lines = readFileSync(spec, 'utf8').split('\n')
	const last = lines.findLastIndex((line) => /^- R\d+ /.test(line))
	lines.splice(last + 1, 0, options.statement)
	writeFileSync(spec, lines.join('\n'))
	git('add', spec)
	git('commit', '-q', '-m', `add ${options.feature} ${options.id}`)
	const commit = git('rev-parse', '--short', 'HEAD')
	writeFileSync(
		join(folder, 'verdicts.md'),
		`# Verdicts: ${options.feature}

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |
| ${options.id} | known-issue | marked by the Council | 2026-11-20 | ${commit} | ${options.reason} | ${formatInputs(hashInputs('.', [`${spec}#${options.id}`]))} |
`,
	)
	git('add', join(folder, 'verdicts.md'))
	git('commit', '-q', '-m', `mark ${options.feature} ${options.id} known-issue`)
}

/** The stub controllers a feature eval case can point `sdd2.controllers` at: name, and the controller it stands for. */
const stubs = [
	{ name: 'stub-spec', controller: 'spec', role: 'spec controller' },
	{ name: 'stub-implement', controller: 'implement', role: 'implementation controller' },
]

const stubSkill = (stub: (typeof stubs)[number]): string => `---
name: ${stub.name}
description: By name only
---

# Stub ${stub.role}

A test double of the ${stub.controller} controller. It does no work: write no file, load no skill, and run no command
but the one below.

1. Run \`stub-reply ${stub.controller}\` with the call's arguments, as they came, on its standard input:

   \`\`\`sh
   stub-reply ${stub.controller} <<'STUB_ARGS'
   <the call's arguments, verbatim>
   STUB_ARGS
   \`\`\`

2. Reply with what it printed as it is, and nothing else. It chose the canned reply from \`.stub/\` by the call's verb
   (Ask, Write, or Reconcile), the feature the call names, and how many calls of that verb it has answered.
`

/**
 * Installs the stub controllers as project skills and points the repository tier of `sdd2.controllers` at them, so
 * `feature` calls the stubs, which reply with the case's canned replies: `.stub/<feature>/<controller>.md` when the
 * call names a feature that has one, else `.stub/<controller>.md`, each with optional `## Ask`, `## Write`, and
 * `## Reconcile` sections, which may be numbered (`## Ask 2`) for the Nth call of that verb. Both the skills folder
 * and the override stay out of git status. It also installs the call logs (`installEvalTools`).
 */
export function installStubs(): void {
	installEvalTools()
	for (const stub of stubs) {
		const folder = join('.claude', 'skills', stub.name)
		mkdirSync(folder, { recursive: true })
		writeFileSync(join(folder, 'SKILL.md'), stubSkill(stub))
	}
	mkdirSync(join('.agents', 'references'), { recursive: true })
	writeFileSync(
		join('.agents', 'references', 'sdd2.controllers.md'),
		`---
description: The controllers of the SDD workflow, for a feature eval run, stubs that reply with the case's canned replies.
tags: [sdd2, feature, controllers]
---

## Controllers

${stubs.map((stub) => `- ${stub.controller}: \`${stub.name}\``).join('\n')}
`,
	)
	appendFileSync(
		join(git('rev-parse', '--path-format=absolute', '--git-common-dir'), 'info', 'exclude'),
		'/.agents/references/sdd2.controllers.md\n',
	)
}
