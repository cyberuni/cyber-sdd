// Shared helpers for the setup scripts of the implement skill's acceptance evals. Each runs in a case's run folder,
// a git repository holding the case's files, before the model starts.
import { execFileSync } from 'node:child_process'
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { writeRow } from '../../verdicts/record.js'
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
	writeRow({
		file: join(folder, 'verdicts.md'),
		kind: 'design',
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

/** The stub controllers an eval case can point `sdd.controllers` at: name, and the controller it stands for. */
const stubs = [
	{ name: 'stub-spec', controller: 'spec', role: 'spec controller' },
	{ name: 'stub-code', controller: 'code', role: 'implementation controller' },
]

/**
 * The stub workflows an eval case of the entry point can point `sdd.workflows` at (stubs.spec.md E1, assumed, Q226
 * O346): name, and the workflow it stands for. A stub workflow does no work, so a case checks what the entry point sent
 * it, apart from what the workflow does.
 */
const workflowStubs = [{ name: 'stub-implement', controller: 'implement', role: 'implement workflow' }]

const stubSkill = (stub: { name: string; controller: string; role: string }): string => `---
name: ${stub.name}
description: By name only
---

# Stub ${stub.role}

A test double of the ${stub.role}. It does no work: write no file, load no skill, and run no command
but the one below.

1. Run \`stub-reply ${stub.controller}\` with the call's arguments, as they came, on its standard input:

   \`\`\`sh
   stub-reply ${stub.controller} <<'STUB_ARGS'
   <the call's arguments, verbatim>
   STUB_ARGS
   \`\`\`

2. Reply with what it printed as it is, and nothing else. It chose the canned reply from \`.stub/\` by the call's verb
   (Ask, Write, Reconcile, or Ready), the feature the call names, and how many calls of that verb it has answered.
`

/**
 * Installs the stub controllers as project skills and points the repository tier of `sdd.controllers` at them, so
 * `implement` calls the stubs, which reply with the case's canned replies: `.stub/<feature>/<controller>.md` when the
 * call names a feature that has one, else `.stub/<controller>.md`, each with optional `## Ask`, `## Write`, and
 * `## Reconcile` sections, which may be numbered (`## Ask 2`) for the Nth call of that verb. Both the skills folder
 * and the override stay out of git status. It also installs the call logs (`installEvalTools`). With `workflows`, it
 * also installs the stub workflows and points `sdd.workflows` at them, so the entry point runs `stub-implement`, which
 * replies with `.stub/implement.md`, or a default hand-off when the case has none (stubs.spec.md E1 to E3).
 */
export function installStubs(options: { workflows?: boolean } = {}): void {
	installEvalTools()
	for (const stub of stubs) installSkill(stub)
	mkdirSync(join('.agents', 'references'), { recursive: true })
	writeFileSync(
		join('.agents', 'references', 'sdd.controllers.md'),
		`---
description: The controllers of the SDD workflow, for an eval run, stubs that reply with the case's canned replies.
tags: [sdd, implement, controllers]
---

## Controllers

${stubs.map((stub) => `- ${stub.controller}: \`${stub.name}\``).join('\n')}
`,
	)
	exclude('/.agents/references/sdd.controllers.md')
	if (options.workflows) installWorkflowStubs({ tools: false })
}

/**
 * Installs the stub workflows as project skills and points the repository tier of `sdd.workflows` at them, so the entry
 * point runs `stub-implement`, which replies with `.stub/implement.md`, or a default hand-off when the case has none
 * (stubs.spec.md E1 to E4). The controllers stay as they are, so a case on the real controllers can stub the workflow
 * only. It installs the call logs too, unless `tools` is false because the caller did.
 */
export function installWorkflowStubs(options: { tools?: boolean } = {}): void {
	if (options.tools !== false) installEvalTools()
	for (const stub of workflowStubs) installSkill(stub)
	mkdirSync(join('.agents', 'references'), { recursive: true })
	writeFileSync(
		join('.agents', 'references', 'sdd.workflows.md'),
		`---
description: The workflows the sdd entry point runs, for an eval run, stubs that reply with the case's canned replies.
tags: [sdd, workflows]
---

## Workflows

${workflowStubs.map((stub) => `- ${stub.controller}: \`${stub.name}\``).join('\n')}
`,
	)
	exclude('/.agents/references/sdd.workflows.md')
}

function installSkill(stub: { name: string; controller: string; role: string }): void {
	const folder = join('.claude', 'skills', stub.name)
	mkdirSync(folder, { recursive: true })
	writeFileSync(join(folder, 'SKILL.md'), stubSkill(stub))
}

function exclude(path: string): void {
	appendFileSync(join(git('rev-parse', '--path-format=absolute', '--git-common-dir'), 'info', 'exclude'), `${path}\n`)
}

/** Writes the canned reply of the stub workflow `implement`, `.stub/implement.md`, and keeps `.stub/` out of git status. */
export function writeWorkflowReply(text: string): void {
	mkdirSync('.stub', { recursive: true })
	writeFileSync(join('.stub', 'implement.md'), `${text}\n`)
	exclude('/.stub/')
}
