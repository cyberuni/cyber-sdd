import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createStatement } from '../spec/create.js'
import { updateStatement } from '../spec/statement-update.js'
import { writeRow } from '../verdicts/record.js'
import { done, drop, next, report, start } from './carry.js'
import { openRun } from './run.js'

let root: string
const at = (p: string) => join(root, p)
const put = (p: string, text: string) => {
	mkdirSync(dirname(at(p)), { recursive: true })
	writeFileSync(at(p), text)
}
const get = (p: string) => readFileSync(at(p), 'utf8')
const git = (...a: string[]) => execFileSync('git', a, { cwd: root, encoding: 'utf8' })
const SPEC = '.agents/spec/archive/README.md'
/** A spec that `ready` passes, as ready.test.ts holds it. */
const READY = `<!-- ail 1.0 -->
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
const READY_CHANGES = `# Changes\n\n${['G1', 'A1', 'UC1', 'R1'].map((i) => `## ${i}\n\nRecord: (decided)\n`).join('\n')}`
const stmt = (id: string, state: string, text: string) =>
	`- **${id}** (${state}) ${text}\n  <!-- ail${state === 'derived' ? ' sdd.from: R1' : ''} -->\n`
const spec = (...items: string[]) =>
	`<!-- ail 1.0 -->\n# Archive\n\n## Criteria\n\n${items.join('')}\n## Open questions\n\nNone open.\n`
const code = (body: string) => `export const archive = (names) => ${body}\n`
const DECIDED = ['Council 2026-01-01']

const commitAll = (message: string) => {
	git('add', '-A')
	git('commit', '-q', '-m', message)
}
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'carry-'))
	git('init', '-q')
	git('config', 'user.email', 't@example.com')
	git('config', 'user.name', 't')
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

const edit = (body = '[...names].sort()') => put('src/archive.js', code(body))
const derived = (relation: string, matches?: string, text = 'names come sorted.') => ({
	statements: [{ text, source: 'src/archive.js', relation, matches }],
})
const write = (state = 'derived', from = 'R1') =>
	createStatement(
		root,
		{ spec: at(SPEC), section: 'Criteria', prefix: 'R', state, text: 'names come sorted.', from: [from] },
		{},
	)
const update = (id: string, text: string, decidedBy?: string[]) =>
	updateStatement(root, { statement: `${SPEC}#${id}`, cwd: root, text, addDecidedBy: decidedBy }, { history: () => [] })
const test_ = (id: string) =>
	put(`test/${id}.test.js`, `import { test } from 'node:test'\ntest('${id}: sorted', () => {})\n`)

describe('carry a change of the code (carry.spec.md)', { timeout: 30_000 }, () => {
	it('E1: start refuses no feature, an unknown one, unchanged code, and a second run', () => {
		expect(() => start(root, [])).toThrow('name each feature')
		expect(() => start(root, ['nope'])).toThrow('no feature spec')
		expect(() => start(root, ['archive'])).toThrow('nothing to carry')
		edit()
		expect(start(root, ['archive'])).toMatchObject({ step: 'derive' })
		expect(() => start(root, ['archive'])).toThrow('at step derive')
		expect(drop(root)).toEqual({ dropped: ['archive'] })
		expect(() => next(root)).toThrow('no run is open')
	})
	it('E2: a step is taken only in its turn, and derive takes only changed files and statements the spec holds', () => {
		edit()
		start(root, ['archive'])
		expect(() => done(root, 'place')).toThrow('at step derive')
		expect(() => done(root, 'derive', {})).toThrow('statements')
		expect(() => done(root, 'derive', derived('contradicts', 'archive#R9'))).toThrow('archive#R9')
		expect(() => done(root, 'derive', { statements: [{ text: 'x', source: 'other.js', relation: 'new' }] })).toThrow(
			'other.js',
		)
		expect(() => done(root, 'derive', derived('maybe'))).toThrow('relation')
	})
	it('E3: the script runs the tests itself, and a failure is old spec only for a statement the edit contradicts', () => {
		put('test/fail.test.js', "import { test } from 'node:test'\ntest('R3', () => { throw new Error('x') })\n")
		commitAll('a failing test')
		edit()
		start(root, ['archive'])
		expect(done(root, 'derive', derived('new'))).toMatchObject({ step: 'check' })
		expect(() => done(root, 'check', { old: ['archive#R3'] })).toThrow('contradicts')
		expect(done(root, 'check', { other: 'a crash' })).toMatchObject({ step: 'report' })
		expect(openRun(root)).toBeUndefined()
	})
	it('E4: a contradicted settled statement is asked with both outcomes and nothing builds from it', () => {
		edit()
		start(root, ['archive'])
		const r = done(root, 'derive', derived('contradicts', 'archive#R1'))
		expect(r.step).toBe('ready')
		expect(get(SPEC)).toContain('- Q1: R1 says "names are kept."')
		expect(get(SPEC)).toContain('or keep R1 and undo the edit?')
		expect(done(root, 'ready')).toMatchObject({ step: 'report' })
		expect(report(root)).toMatchObject({ questions: ['archive Q1'], held: expect.any(String) })
	})
	it('E5: a tentative statement yields only as the level above says, answered once', () => {
		edit()
		start(root, ['archive'])
		expect(done(root, 'derive', derived('contradicts', 'archive#R2'))).toMatchObject({ step: 'compare' })
		expect(() => done(root, 'compare', {})).toThrow('true or false')
		expect(done(root, 'compare', { 'archive#R2': { old: true, new: true } })).toMatchObject({ step: 'ready' })
		expect(get(SPEC)).toContain('- Q1: R2 says')
		expect(() => done(root, 'compare', {})).toThrow('at step ready')
	})
	it('E6: while a run is open, a statement is written only at place, as derived, and the Council’s words pass', () => {
		edit()
		start(root, ['archive'])
		const refused = update('R3', 'two each.')
		expect(refused).toMatchObject({ updated: false, reason: 'carry' })
		expect((refused as { message: string }).message).toContain('carry drop')
		expect(write()).toMatchObject({ created: false, reason: 'carry' })
		expect(update('R3', 'two each.', DECIDED)).toMatchObject({ updated: true })
		done(root, 'derive', derived('new'))
		expect(openRun(root)?.step).toBe('place')
		expect(write('assumed')).toMatchObject({ created: false, reason: 'carry' })
		expect(write()).toMatchObject({ created: true })
	})
	it('E7: with no run, a tentative statement is not rewritten while the code is ahead of the spec', () => {
		expect(update('R2', 'sorted.')).toMatchObject({ updated: true })
		commitAll('spec')
		edit()
		const r = update('R2', 'newest first.')
		expect(r).toMatchObject({ updated: false, reason: 'carry' })
		expect((r as { message: string }).message).toContain('carry start archive')
		expect(update('R3', 'two each.')).toMatchObject({ updated: true })
	})
	it('E8: place checks what was written, against the spec as it read at the start', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('contradicts', 'archive#R3'))
		expect(() => done(root, 'place')).toThrow('still says')
		put(SPEC, get(SPEC).replace('names are kept.', 'names are dropped.'))
		expect(() => done(root, 'place')).toThrow('only the Council')
		put(
			SPEC,
			get(SPEC)
				.replace('names are dropped.', 'names are kept.')
				.replace('one each.', 'sorted.')
				.replace('(derived) sorted.', '(assumed) sorted.'),
		)
		expect(() => done(root, 'place')).toThrow('is derived')
		put(SPEC, get(SPEC).replace('(assumed) sorted.', '(derived) sorted.'))
		expect(done(root, 'place')).toMatchObject({ step: 'ready' })
		expect(done(root, 'ready')).toMatchObject({ step: 'report' })
	})
	it('E9: code that changes again before the build sends the run back to derive', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		edit('[...names].reverse()')
		expect(next(root)).toMatchObject({ step: 'derive', note: expect.stringContaining('src/archive.js changed again') })
		done(root, 'derive', derived('new'))
		edit('names')
		put('src/more.js', '1\n')
		expect(done(root, 'place')).toMatchObject({ step: 'derive' })
	})
	it('E10: a spec that is not ready, or whose judge found a gap, holds the run and nothing is built', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		expect(write()).toMatchObject({ created: true, id: 'R4' })
		done(root, 'place')
		expect(done(root, 'ready', { held: 'the judge found a gap' })).toMatchObject({ step: 'report' })
		expect(report(root)).toMatchObject({ placed: ['archive#R4'], held: expect.any(String) })
	})
	it('E11: a finding of a hand edit is fixed after the edit is committed, and restored when the fix fails', () => {
		edit()
		start(root, ['archive'])
		expect(done(root, 'derive', derived('same', 'archive#R3'))).toMatchObject({ step: 'judge' })
		expect(() => done(root, 'judge', {})).toThrow('findings')
		expect(() => done(root, 'judge', { findings: [{ kind: 'style', finding: 'x' }] })).toThrow('kind')
		expect(done(root, 'judge', { findings: [{ kind: 'quality', finding: 'a hand sort' }] })).toMatchObject({
			step: 'fix',
		})
		expect(git('log', '-1', '--format=%s').trim()).toContain('as written')
		expect(() => report(root)).toThrow('fix, report')
		edit('(')
		expect(done(root, 'fix')).toMatchObject({ step: 'report' })
		expect(report(root)).toMatchObject({ restored: expect.stringContaining('did not pass') })
		expect(get('src/archive.js')).toBe(code('[...names].sort()'))
	})
	it('E12: a spec the script passes goes on only with a standing readiness record, and the build takes a test', () => {
		put(SPEC, READY)
		put('.agents/spec/archive/changes.md', READY_CHANGES)
		commitAll('a ready spec')
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		expect(write('derived', 'UC1')).toMatchObject({ created: true, id: 'R4' })
		expect(done(root, 'place')).toMatchObject({ step: 'ready' })
		expect(() => done(root, 'ready')).toThrow('Ready call')
		writeRow({
			root,
			file: '.agents/spec/archive/verdicts.md',
			kind: 'ready',
			spec: SPEC,
			judge: 'haiku',
			statements: ['R4'],
		})
		expect(done(root, 'ready')).toMatchObject({ step: 'build' })
		expect(() => done(root, 'build')).toThrow('no test cites archive#R4')
		test_('R4')
		expect(done(root, 'build')).toMatchObject({ step: 'judge' })
		put('src/archive.spec.md', '# Archive\n')
		expect(() => done(root, 'judge', { findings: [] })).toThrow('holds no new row')
		put('src/archive.verdicts.md', '| row |\n')
		expect(done(root, 'judge', { findings: [{ kind: 'other', finding: 'a note' }] })).toMatchObject({ step: 'report' })
		expect(report(root)).toMatchObject({ left: ['a note'], placed: ['archive#R4'] })
		expect(openRun(root)).toBeUndefined()
		expect(get('.git/sdd-carry.last.json')).toContain('archive#R4')
	})

	// One replay per failure of the paid runs U1 to U4: the wrong command, and the script stopping it.
	describe('replays', () => {
		beforeEach(() => edit())
		const begun = (relation = 'new', matches?: string) => {
			start(root, ['archive'])
			return done(root, 'derive', derived(relation, matches))
		}
		it('U1, gate call skipped: the script runs the tests itself before the next step', () => {
			put('test/fail.test.js', "import { test } from 'node:test'\ntest('x', () => { throw new Error('x') })\n")
			expect(begun()).toMatchObject({ step: 'check' })
		})
		it('U1, asked before the workflow: the next step is the workflow’s, and no report prints yet', () => {
			begun()
			expect(next(root)).toMatchObject({ step: 'place' })
			expect(() => report(root)).toThrow('not carried yet')
		})
		it('U2, repair run again for another answer: the answers are taken once', () => {
			begun('contradicts', 'archive#R2')
			done(root, 'compare', { 'archive#R2': { old: true, new: true } })
			expect(() => done(root, 'compare', { 'archive#R2': { old: false, new: true } })).toThrow('at step')
		})
		it('U3, derived relabeled assumed: the write is refused', () => {
			begun()
			expect(write('assumed')).toMatchObject({ created: false, reason: 'carry' })
		})
		it('U4, a Write sent for a change of the code: refused, and the script writes both outcomes', () => {
			start(root, ['archive'])
			expect(write()).toMatchObject({ created: false, reason: 'carry' })
			done(root, 'derive', derived('contradicts', 'archive#R1'))
			expect(get(SPEC)).toContain('or keep R1 and undo the edit?')
		})
		it('U4, a tentative statement rewritten: refused', () => {
			expect(update('R2', 'sorted.')).toMatchObject({ updated: false, reason: 'carry' })
		})
		it('U4, a quality fix left to the Council: the fix is the next step, with no report without it', () => {
			start(root, ['archive'])
			done(root, 'derive', derived('same', 'archive#R3'))
			done(root, 'judge', { findings: [{ kind: 'quality', finding: 'a hand sort' }] })
			expect(next(root)).toMatchObject({ step: 'fix' })
			expect(() => report(root)).toThrow('not carried yet')
		})
	})
})
