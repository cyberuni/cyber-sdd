// What the tests of carry share: a repository with one feature whose code was edited, and the calls an agent makes.

import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach } from 'vitest'
import { createStatement } from '../spec/create.js'
import { updateStatement } from '../spec/statement-update.js'
import { writeRow } from '../verdicts/record.js'
import { recordRound } from '../verdicts/rounds.js'
import { recordRow } from '../verdicts/settle.js'
import { done, report as reportOnce, start } from './carry.js'
import { verdictsOf } from './owed.js'
import { openRun, type Report } from './run.js'

export let root: string
export const at = (p: string) => join(root, p)
export const put = (p: string, text: string) => {
	mkdirSync(dirname(at(p)), { recursive: true })
	writeFileSync(at(p), text)
}
export const get = (p: string) => readFileSync(at(p), 'utf8')
export const git = (...a: string[]) => execFileSync('git', a, { cwd: root, encoding: 'utf8' })
export const SPEC = '.agents/spec/archive/README.md'
/** A spec that `ready` passes, as ready.test.ts holds it. */
export const READY = `<!-- ail 1.0 -->
# Archive

A writer can restore a note they deleted.

## What

Writers lose notes. The archive keeps them.

## Goals

- **G1** (decided) The writer gets a deleted note back.
  <!-- ail sdd.serves: A1 -->

## Non-goals

Not a backup tool.

## Actors

- **A1** (decided) the writer.
  <!-- ail -->

## Use cases

### **UC1** — Restore a note (A1)

- Trigger (decided) the writer asks for a note back.
  <!-- ail -->
- Entry points (assumed) the restore command (primary).
  <!-- ail -->
- Inputs (assumed) the note's name.
  <!-- ail -->
- Success (decided) the note is back.
  <!-- ail -->
- Extensions: none yet.

## Criteria

### UC1

- **R1** (decided) when the note exists it is restored.
  <!-- ail -->

## Open questions

- None open.

## References

Research: skipped, a small change.
`
/** The record file of the spec (E32): an entry per statement and per use case with a field bullet. */
export const READY_CHANGES = `# Changes\n\n${['G1', 'A1', 'UC1', 'R1'].map((i) => `## ${i}\n\nRecord: (decided)\n`).join('\n')}`
export const stmt = (id: string, state: string, text: string) =>
	`- **${id}** (${state}) ${text}\n  <!-- ail${state === 'derived' ? ' sdd.from: R1' : ''} -->\n`
export const spec = (...items: string[]) =>
	`<!-- ail 1.0 -->\n# Archive\n\n## Criteria\n\n${items.join('')}\n## Open questions\n\nNone open.\n`
export const code = (body: string) => `export const archive = (names) => ${body}\n`
export const DECIDED = ['Council 2026-01-01']

export const commitAll = (message: string) => {
	git('add', '-A')
	git('commit', '-q', '-m', message)
}
/** Gives each test of the file a repository with one feature, `archive`. */
export function inRepository(): void {
	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), 'carry-'))
		git('init', '-q')
		git('config', 'user.email', 't@example.com')
		git('config', 'user.name', 't')
		git('config', 'core.hooksPath', '.git/hooks')
		put('package.json', '{"type":"module","scripts":{"test":"node --test"}}\n')
		put(
			SPEC,
			spec(
				stmt('R1', 'approved', 'names are kept.'),
				stmt('R2', 'tentative', 'in any order.'),
				stmt('R3', 'derived', 'one each.'),
			),
		)
		put('src/archive.js', code('names'))
		put(
			'test/archive.test.js',
			"import { test } from 'node:test'\nimport '../src/archive.js'\ntest('R1: kept', () => {})\n",
		)
		commitAll('base')
	})
	afterEach(() => rmSync(root, { recursive: true, force: true }))
}

export const edit = (body = '[...names].sort()') => put('src/archive.js', code(body))
export const derived = (relation: string, matches?: string, text = 'names come sorted.') => ({
	statements: [{ text, source: 'src/archive.js', ...(matches ? { matches: { [matches]: relation } } : {}) }],
})
export const write = (state = 'derived', from = 'R1') =>
	createStatement(
		root,
		{ spec: at(SPEC), section: 'Criteria', prefix: 'R', state, text: 'names come sorted.', from: [from] },
		{},
	)
export const update = (id: string, text: string, decidedBy?: string[]) =>
	updateStatement(root, { statement: `${SPEC}#${id}`, cwd: root, text, addDecidedBy: decidedBy }, { history: () => [] })
export const test_ = (id: string) =>
	put(`test/${id}.test.js`, `import { test } from 'node:test'\ntest('${id}: sorted', () => {})\n`)
export const PROJECT = '.agents/spec/README.md'
export const one = (matches: string | string[], source = 'src/archive.js') => ({
	statements: [
		{
			text: 'names come sorted.',
			source,
			matches: Object.fromEntries([matches].flat().map((m) => [m, 'contradicts'])),
		},
	],
})
/** An edit that contradicts a code spec, with why nothing settled is contradicted (E51). */
export const codeOnly = (matches: string | string[] = 'src/archive.spec.md#E1') => ({
	...one(matches),
	unaffected: { archive: 'they speak of the names, not of how they are kept' },
})
export const same = () => {
	start(root, ['archive'])
	return done(root, 'derive', derived('same', 'archive#R3'))
}
export const quality = { findings: ['sure: a hand sort'] }
export const project = () => {
	put(PROJECT, spec(stmt('G1', 'decided', 'names keep their order.')))
	commitAll('project spec')
}
export const built = () => {
	put(SPEC, READY)
	put('.agents/spec/archive/changes.md', READY_CHANGES)
	commitAll('a ready spec')
	edit()
	start(root, ['archive'])
	done(root, 'derive', derived('new'))
	write('derived', 'UC1')
	done(root, 'place')
	writeRow({
		root,
		file: '.agents/spec/archive/verdicts.md',
		kind: 'ready',
		spec: SPEC,
		judge: 'haiku',
		statements: ['R4'],
	})
	return done(root, 'ready')
}

/** Records a verdict of a project criterion, as spec-controller's Write does. */
export const verdict = (id: string, value = 'holds') =>
	recordRow({
		root,
		file: '.agents/spec/archive/verdicts.md',
		kind: 'project',
		criterion: `archive#${id}`,
		verdict: value,
		judged: `E2 ${value}`,
		inputs: [`${SPEC}#${id}`],
	})
/** Does the steps after the judge as an agent that finds nothing does: verdicts, the Oracle's review, and the commit. */
export const finish = (at: string): void => {
	const run = openRun(at)
	if (!run || !['verdicts', 'review', 'commit'].includes(run.step)) return
	if (run.step === 'verdicts')
		for (const v of verdictsOf(at, run)) if (!v.verdict) verdict(v.ref.split('#')[1] as string)
	if (run.step === 'commit') commitAll('the work')
	done(at, run.step, run.step === 'review' ? { findings: [] } : {})
	finish(at)
}
/** The report of a run whose last steps are done as `finish` does them. */
export const report = (at: string): Report => {
	finish(at)
	return reportOnce(at)
}

/** A run that left one question, about R1. */
export const asked = () => {
	edit()
	start(root, ['archive'])
	done(root, 'derive', one('archive#R1'))
	report(root)
}
export const answer = (choice: string, words?: string) =>
	start(root, ['archive'], undefined, { q: 'Q1', choice, words })
export const dropQuestion = () => put(SPEC, get(SPEC).replace(/^- Q1:.*\n/m, ''))

/** Records the row of the judge of a hand edit, with what it found, each opening with its mark. */
export const judgeRow = (verdict: string, ...findings: string[]) =>
	recordRow({
		root,
		file: 'src/archive.verdicts.md',
		kind: 'code',
		criterion: 'src/archive.spec.md',
		case: 'judge',
		verdict,
		judge: 'haiku',
		reason: 'cold judge',
		findings,
		inputs: ['src/archive.js'],
	})
/** Records a round of the spec judge that left these findings, none by default, each on the statement it opens with. */
export const judged = (...findings: string[]) =>
	recordRound(
		{ root, file: at('.agents/spec/archive/verdicts.md'), spec: at(SPEC) },
		{ judge: 'haiku', findings: findings.map((text) => ({ text })) },
	)
