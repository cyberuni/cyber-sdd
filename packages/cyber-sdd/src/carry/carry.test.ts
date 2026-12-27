import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { serve } from '../skill-scripts/rules.js'
import { createStatement } from '../spec/create.js'
import { readiness } from '../spec/ready.js'
import { removeStatement } from '../spec/statement-remove.js'
import { updateStatement } from '../spec/statement-update.js'
import { writeRow } from '../verdicts/record.js'
import { recordRound } from '../verdicts/rounds.js'
import { concerns, done, drop, next, report, start } from './carry.js'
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
		expect(() => done(root, 'check', { old: [{ failure: 'R3', statement: 'archive#R3' }] })).toThrow('contradicts')
		expect(done(root, 'check', { other: 'a crash' })).toMatchObject({ step: 'report' })
		expect(openRun(root)).toBeUndefined()
	})
	it('E4: a contradicted settled statement is asked with both outcomes and nothing builds from it', () => {
		edit()
		start(root, ['archive'])
		const r = done(root, 'derive', derived('contradicts', 'archive#R1'))
		// The run's own question holds the spec, so the script says so with no Ready call.
		expect(r.step).toBe('report')
		expect(get(SPEC)).toContain('- Q1: R1 says "names are kept."')
		expect(get(SPEC)).toContain('or keep R1 and undo the edit?')
		expect(report(root)).toMatchObject({ questions: ['archive Q1'], held: expect.any(String) })
	})
	it('E5: a tentative statement yields only as the level above says, answered once', () => {
		edit()
		start(root, ['archive'])
		expect(done(root, 'derive', derived('contradicts', 'archive#R2'))).toMatchObject({ step: 'compare' })
		expect(() => done(root, 'compare', {})).toThrow('true or false')
		expect(done(root, 'compare', { 'archive#R2': { old: true, new: true } })).toMatchObject({ step: 'report' })
		expect(get(SPEC)).toContain('- Q1: R2 says')
		expect(() => done(root, 'compare', {})).toThrow('at step report')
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
	it('E34: the report of a restored fix gives the sentence to say, and no question', () => {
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
		// The hand-off gets the sentence to say, and no question.
		expect(report(root)).toMatchObject({
			restored: expect.stringContaining('did not pass'),
			reply: expect.stringMatching(/known finding.*`strained`, which does not hold this change back/s),
		})
		expect(get('src/archive.js')).toBe(code('[...names].sort()'))
	})
	it('E42: findings hold the run only once the recorded review says stop', () => {
		put(SPEC, READY)
		put('.agents/spec/archive/changes.md', READY_CHANGES)
		commitAll('a ready spec')
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		write('derived', 'UC1')
		done(root, 'place')
		expect(() => done(root, 'ready', { held: 'a gap' })).toThrow('the review is not over')
	})
	it('E42: takes the findings left once the review says stop, and a spec no judge could read', () => {
		put(SPEC, READY)
		put('.agents/spec/archive/changes.md', READY_CHANGES)
		commitAll('a ready spec')
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		write('derived', 'UC1')
		done(root, 'place')
		const run = get('.git/sdd-carry.json')
		expect(done(root, 'ready', { unjudged: 'no subagent can be started' })).toMatchObject({ step: 'report' })
		expect(report(root).held).toContain('no subagent can be started')
		put('.git/sdd-carry.json', run)
		const target = { root, file: at('.agents/spec/archive/verdicts.md'), spec: at(SPEC) }
		for (let n = 1; n <= 4; n++) {
			if (n === 3) recordRound(target, { assumption: 'a', showed: 'b', sort: ['outcome', 'outcome'] })
			recordRound(target, { judge: 'haiku', findings: [{ text: `gap ${n}`, ...(n > 2 ? { label: 'outcome' } : {}) }] })
			put(SPEC, get(SPEC).replace('Not a backup tool', `Not a backup tool${n}`))
		}
		expect(done(root, 'ready', { held: 'gap 4' })).toMatchObject({ step: 'report' })
		expect(report(root).held).toBe('gap 4')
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

	// The review of PR 443 (F3 to F12), and the three cases it asked for.
	describe('review', () => {
		const PROJECT = '.agents/spec/README.md'
		const one = (matches: string | string[], source = 'src/archive.js') => ({
			statements: [{ text: 'names come sorted.', source, relation: 'contradicts', matches }],
		})
		const same = () => {
			start(root, ['archive'])
			return done(root, 'derive', derived('same', 'archive#R3'))
		}
		it('E32: drops a placed statement that was removed since, and reports it', () => {
			edit()
			start(root, ['archive'])
			done(root, 'derive', derived('new'))
			const made = write()
			if (!made.created) throw new Error(made.message)
			done(root, 'place')
			removeStatement(
				root,
				{ statement: `${SPEC}#${made.id}`, cwd: root, successor: 'none', record: 'A repeat of R1.' },
				{},
			)
			done(root, 'ready', { held: 'a gap' })
			expect(report(root)).toMatchObject({ placed: [], gone: [`archive#${made.id}`] })
		})
		const quality = { findings: [{ kind: 'quality', finding: 'a hand sort' }] }
		const project = () => {
			put(PROJECT, spec(stmt('G1', 'decided', 'names keep their order.')))
			commitAll('project spec')
		}
		const built = () => {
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

		it('E13: the edit is committed before the run’s build may change the same file', () => {
			expect(built()).toMatchObject({ step: 'build' })
			expect(git('show', 'HEAD:src/archive.js')).toBe(code('[...names].sort()'))
		})
		it('E11: a failed fix is undone with every file it made or changed, and what was dirty before stays', () => {
			edit()
			put('notes.txt', 'mine\n')
			same()
			done(root, 'judge', quality)
			put('src/archive.js', code('('))
			put('src/helper.js', 'export const x = 1\n')
			put('notes.txt', 'changed by the fix\n')
			done(root, 'fix')
			expect(get('src/archive.js')).toBe(code('[...names].sort()'))
			expect(get('notes.txt')).toBe('mine\n')
			expect(git('status', '--porcelain')).not.toContain('helper')
		})
		it('E14: an asked tentative statement holds readiness beside a placed one', () => {
			put(SPEC, READY)
			put('.agents/spec/archive/changes.md', READY_CHANGES)
			put(SPEC, get(SPEC).replace('(decided) when the note', '(tentative) when the note'))
			commitAll('a tentative criterion')
			edit()
			start(root, ['archive'])
			done(root, 'derive', {
				statements: [
					{ text: 'newest first.', source: 'src/archive.js', relation: 'contradicts', matches: 'archive#R1' },
					{ text: 'names come sorted.', source: 'src/archive.js', relation: 'new' },
				],
			})
			done(root, 'compare', { 'archive#R1': { old: true, new: true } })
			write('derived', 'UC1')
			expect(done(root, 'place')).toMatchObject({ step: 'report' })
			expect(openRun(root)?.held).toBeDefined()
		})
		it('E15: a goal of the project spec is taken and asked', () => {
			project()
			edit()
			start(root, ['archive'])
			done(root, 'derive', one('project-spec#G1'))
			expect(get(PROJECT)).toContain('G1 says "names keep their order."')
		})
		it('E15: a tentative statement of a code spec the level above does not settle goes to the report only', () => {
			put('src/archive.spec.md', spec(stmt('E1', 'tentative', 'a loop is used.')))
			commitAll('code spec')
			edit()
			start(root, ['archive'])
			done(root, 'derive', one('src/archive.spec.md#E1'))
			done(root, 'compare', { 'src/archive.spec.md#E1': { old: true, new: true } })
			expect(openRun(root)?.step).toBe('judge')
			expect(get(SPEC)).not.toContain('Q1')
			put('src/archive.verdicts.md', '| row |\n')
			done(root, 'judge', { findings: [] })
			expect(report(root)).toMatchObject({ deferred: [expect.stringContaining('archive.spec.md#E1')] })
		})
		it('E16: one question, at the highest level contradicted, and the lower ones wait', () => {
			project()
			edit()
			start(root, ['archive'])
			expect(done(root, 'derive', one(['archive#R2', 'project-spec#G1']))).toMatchObject({ step: 'report' })
			expect(get(PROJECT)).toContain('G1 says')
			expect(get(SPEC)).not.toContain('R2 says')
			expect(report(root)).toMatchObject({ waiting: ['archive#R2'] })
		})
		it('E16: a run that asks changes only the Open questions section of the spec', () => {
			const rest = () => get(SPEC).split('## Open questions')[0]?.trimEnd()
			const before = rest()
			edit()
			start(root, ['archive'])
			done(root, 'derive', one('archive#R1'))
			expect(get(SPEC)).toContain('- Q1: R1 says')
			expect(rest()).toBe(before)
		})
		it('E17: a fix is judged again, and the fourth failing round restores', () => {
			edit()
			same()
			done(root, 'judge', quality)
			for (let round = 1; round <= 4; round++) {
				put('src/archive.js', code(`[...names].sort() // ${round}`))
				expect(done(root, 'fix')).toMatchObject({ step: 'judge' })
				expect(done(root, 'judge', quality)).toMatchObject({ step: round < 4 ? 'fix' : 'report' })
			}
			expect(get('src/archive.js')).toBe(code('[...names].sort()'))
			expect(report(root)).toMatchObject({ restored: expect.stringContaining('rounds'), fixed: undefined })
		})
		it('E39: grades a statement edited by hand and not committed, though the edit derives nothing', () => {
			edit()
			put(SPEC, get(SPEC).replace('one each.', 'one for each.'))
			start(root, ['archive'])
			expect(done(root, 'derive', { statements: [] })).toMatchObject({ step: 'ready' })
		})
		it('E39: still grades what was placed after the code changes again and derives nothing', () => {
			edit()
			start(root, ['archive'])
			done(root, 'derive', derived('new'))
			write()
			done(root, 'place')
			edit('[...names].reverse()')
			next(root)
			expect(done(root, 'derive', { statements: [] })).toMatchObject({ step: 'ready' })
		})
		it('E39: keeps what it carries when the spec is committed in the middle of the run', () => {
			edit()
			start(root, ['archive'])
			done(root, 'derive', derived('new'))
			write()
			done(root, 'place')
			commitAll('place it')
			expect(next(root)).toMatchObject({ step: 'ready' })
		})
		it('E40: takes code committed with its spec from a commit named with since', () => {
			edit()
			put(SPEC, get(SPEC).replace('one each.', 'one for each.'))
			commitAll('both')
			expect(() => start(root, ['archive'])).toThrow('--since')
			expect(start(root, ['archive'], 'HEAD~1')).toMatchObject({ step: 'derive' })
			expect(done(root, 'derive', { statements: [] })).toMatchObject({ step: 'ready' })
		})
		it('E39: refuses a settled statement changed after the run placed, at ready', () => {
			edit()
			start(root, ['archive'])
			done(root, 'derive', derived('new'))
			write()
			done(root, 'place')
			put(SPEC, get(SPEC).replace('names are kept.', 'names are dropped.'))
			expect(() => done(root, 'ready')).toThrow('only the Council')
		})
		const asked = () => {
			edit()
			start(root, ['archive'])
			done(root, 'derive', one('archive#R1'))
			report(root)
		}
		const answer = (choice: string, words?: string) => start(root, ['archive'], undefined, { q: 'Q1', choice, words })
		const dropQuestion = () => put(SPEC, get(SPEC).replace(/^- Q1:.*\n/m, ''))
		it('E41: an answer that keeps the edit is carried as the Council’s words, and needs the question removed', () => {
			asked()
			expect(() => answer('keep')).toThrow('word for word')
			expect(() => answer('maybe', 'x')).toThrow('keep, undo, or other')
			expect(answer('keep', 'keep the edit')).toMatchObject({
				step: 'place',
				do: expect.stringContaining('replacing archive#R1'),
			})
			update('R1', 'names come sorted.', ['Council 2026-12-26'])
			expect(() => done(root, 'place')).toThrow('Q1 is still under Open questions')
		})
		it('E41: an answer that keeps the statement is a code write, done when the question is gone', () => {
			asked()
			expect(answer('undo', 'keep R1')).toMatchObject({ step: 'answer', do: expect.stringContaining('undo the edit') })
			edit('names')
			expect(() => done(root, 'answer')).toThrow('still under Open questions')
			dropQuestion()
			expect(done(root, 'answer')).toMatchObject({ step: 'report' })
		})
		it('E41: an answer that asks for something else goes to the spec, then the code', () => {
			asked()
			expect(answer('other', 'sort them by date')).toMatchObject({
				step: 'answer',
				do: expect.stringContaining('something other'),
			})
			dropQuestion()
			put(SPEC, get(SPEC).replace('one each.', 'by date.'))
			expect(done(root, 'answer')).toMatchObject({ step: 'ready' })
		})
		it('E41: a kept edit changes the settled statement it asked about, and asks next about a settled one below', () => {
			put(SPEC, get(SPEC).replace('(derived) one each', '(approved) one each'))
			commitAll('R3 approved')
			edit()
			start(root, ['archive'])
			done(root, 'derive', one(['archive#R1', 'archive#R3', 'archive#R2']))
			expect(report(root)).toMatchObject({ waiting: ['archive#R3', 'archive#R2'] })
			answer('keep', 'keep the edit')
			update('R1', 'names come sorted.', ['Council 2026-12-26'])
			put('.agents/spec/archive/changes.md', '# Changes\n\n## R1\n\nThe Council: “keep the edit”.\n')
			dropQuestion()
			expect(done(root, 'place')).toMatchObject({ step: 'report' })
			expect(get(SPEC)).toContain('R3 says "one each."')
			expect(report(root)).toMatchObject({ waiting: ['archive#R2'], questions: ['archive Q1'] })
		})
		it('E41: a kept edit rewrites a settled statement of a code spec, which code-controller writes', () => {
			put('src/archive.spec.md', spec(stmt('E1', 'approved', 'the order is kept.')))
			commitAll('code spec')
			edit()
			start(root, ['archive'])
			done(root, 'derive', one('src/archive.spec.md#E1'))
			report(root)
			expect(answer('keep', 'keep the edit').do).not.toContain('replacing')
			dropQuestion()
			expect(done(root, 'place')).toMatchObject({
				step: 'build',
				do: expect.stringContaining('src/archive.spec.md#E1'),
			})
			expect(() => done(root, 'build')).toThrow('still says what it said')
		})
		it('E41: undo is done only when the edit is gone, and keeps the edit where it can be got back', () => {
			asked()
			answer('undo', 'keep R1')
			dropQuestion()
			expect(() => done(root, 'answer')).toThrow('still as it was edited')
			edit('names')
			// Nothing of the edit is left, so there is nothing to judge.
			expect(done(root, 'answer')).toMatchObject({ step: 'report' })
			const out = report(root)
			expect(out.answered).toContain('Q1')
			const tree = /--source=([0-9a-f]+)/.exec(out.reply ?? '')?.[1]
			expect(git('show', `${tree}:src/archive.js`)).toBe(code('[...names].sort()'))
		})
		it('E41: an answer that asks for something else changes no code before the spec is ready', () => {
			asked()
			expect(answer('other', 'sort them by date').do).not.toContain('code-controller')
			dropQuestion()
			put(SPEC, get(SPEC).replace('one each.', 'by date.'))
			expect(done(root, 'answer')).toMatchObject({ step: 'ready' })
			writeFileSync(at('.git/sdd-carry.json'), get('.git/sdd-carry.json').replace('"step": "ready"', '"step": "build"'))
			expect(next(root).do).toContain('sort them by date')
		})
		it('E41: carries the answer when the edit and its question were committed together', () => {
			asked()
			commitAll('the edit and its question')
			expect(answer('keep', 'keep the edit')).toMatchObject({ do: expect.stringContaining('(src/archive.js)') })
			expect(Object.keys(openRun(root)?.files ?? {})).toEqual(['src/archive.js'])
		})
		it('E41: code that changes after a kept edit was answered is derived again, and asked about again', () => {
			asked()
			answer('keep', 'keep the edit')
			edit('[...names].reverse()')
			expect(next(root)).toMatchObject({ step: 'derive', note: expect.stringContaining('the answer to Q1') })
			done(root, 'derive', derived('contradicts', 'archive#R1', 'names come reversed.'))
			expect(get(SPEC)).toMatch(/- Q1: R1 says .* names come reversed\./)
		})
		it('E43: a question picked up again unanswered is in the report, and says what the code does now', () => {
			asked()
			edit('[...names].reverse()')
			start(root, ['archive'])
			done(root, 'derive', derived('contradicts', 'archive#R1', 'names come reversed.'))
			expect(get(SPEC).match(/^- Q\d+:/gm)).toEqual(['- Q1:'])
			expect(get(SPEC)).not.toContain('names come sorted.')
			const out = report(root)
			expect(out).toMatchObject({ questions: ['archive Q1'], tell: expect.any(String) })
			expect(out.reply).toContain('names come reversed.')
		})
		it('E41: the Council’s words may change a statement at the answer step, and unsettled ones follow', () => {
			asked()
			answer('other', 'sort them by date')
			expect(update('R3', 'one each, by date.')).toMatchObject({ updated: true })
		})
		it('E41: refuses an answer to a question the spec does not hold', () => {
			edit()
			expect(() => answer('keep', 'yes')).toThrow('no question')
		})
		it('E38: the undo takes back only what a fix changed, and names each path', () => {
			put('notes.txt', 'mine\n')
			commitAll('notes')
			edit()
			same()
			done(root, 'judge', quality)
			put('src/archive.js', code('[...names].sort() // fixed'))
			put('src/helper.js', 'export const h = 1\n')
			put('src/both.js', 'export const b = 1\n')
			done(root, 'fix')
			// Someone else's work, made while the fix is judged.
			put('notes.txt', 'edited since\n')
			put('new.txt', 'unrelated\n')
			put('src/both.js', 'export const b = 2\n')
			done(root, 'judge', quality)
			done(root, 'fix', { changesBehavior: true })
			expect(get('src/archive.js')).toBe(code('[...names].sort()'))
			expect(existsSync(at('src/helper.js'))).toBe(false)
			expect([get('notes.txt'), get('new.txt'), get('src/both.js')]).toEqual([
				'edited since\n',
				'unrelated\n',
				'export const b = 2\n',
			])
			const out = report(root)
			expect(out.undo).toMatchObject({ putBack: ['src/archive.js', 'src/helper.js'], left: ['src/both.js'] })
			expect(git('show', `${out.undo?.tree}:src/helper.js`)).toBe('export const h = 1\n')
			expect(out.reply).toContain(`The tree from before this undo is ${out.undo?.tree}`)
		})
		it('E18: the project script runs once while nothing changes', () => {
			put('package.json', '{"type":"module","scripts":{"test":"node count.cjs"}}\n')
			put('count.cjs', "require('node:fs').appendFileSync('.git/count', 'x'); process.exit(1)\n")
			commitAll('a counted script')
			edit()
			start(root, ['archive'])
			done(root, 'derive', derived('new'))
			next(root)
			next(root)
			expect(get('.git/count')).toBe('x')
		})
		it('E19: long output passes, and a missing command is not a failing test', () => {
			put('package.json', '{"type":"module","scripts":{"test":"node loud.cjs"}}\n')
			put('loud.cjs', "process.stdout.write('x'.repeat(3_000_000))\n")
			commitAll('a loud script')
			edit()
			start(root, ['archive'])
			expect(done(root, 'derive', derived('new'))).toMatchObject({ step: 'place' })
			drop(root)
			put('package.json', '{"type":"module","scripts":{"test":"no-such-command-here"}}\n')
			start(root, ['archive'])
			expect(() => done(root, 'derive', derived('new'))).toThrow('could not run')
		})
		it('E20: the commit takes a conventional message, and a refusing hook is reported', () => {
			put('.git/hooks/commit-msg', '#!/bin/sh\necho nope-says-the-hook >&2\nexit 1\n')
			execFileSync('chmod', ['+x', at('.git/hooks/commit-msg')])
			edit()
			same()
			expect(() => done(root, 'judge', quality)).toThrow('nope-says-the-hook')
			expect(() => done(root, 'fix')).toThrow('carry next')
			rmSync(at('.git/hooks/commit-msg'))
			expect(next(root)).toMatchObject({ step: 'fix' })
			expect(git('log', '-1', '--format=%s')).toMatch(/^chore: /)
		})
		it('E21: a test of another feature that names the ID does not cover it', () => {
			put('other/other.test.js', "import { test } from 'node:test'\ntest('R4: theirs', () => {})\n")
			commitAll('the test of another feature')
			built()
			expect(() => done(root, 'build')).toThrow('no test cites archive#R4')
			test_('R4')
			expect(done(root, 'build')).toMatchObject({ step: 'judge' })
		})
		it('E1: one run covers two features', () => {
			put('.agents/spec/other/README.md', spec(stmt('R1', 'approved', 'sizes are kept.')))
			commitAll('a second feature')
			edit()
			start(root, ['archive', 'other'])
			done(root, 'derive', one(['other#R1']))
			expect(get('.agents/spec/other/README.md')).toContain('R1 says "sizes are kept."')
		})
		it('E13: a deleted file is carried and committed as deleted', () => {
			rmSync(at('src/archive.js'))
			put('test/archive.test.js', "import { test } from 'node:test'\ntest('R1: kept', () => {})\n")
			same()
			done(root, 'judge', quality)
			expect(git('show', '--name-status', '--format=', 'HEAD')).toContain('D\tsrc/archive.js')
		})
		it('E22: a run is resumed by a new process at each step', () => {
			edit()
			const cli = join(import.meta.dirname, '../../skills/sdd/scripts/rules.mjs')
			const run = (...args: string[]) =>
				JSON.parse(execFileSync('node', [cli, 'carry', ...args, '--root', root], { encoding: 'utf8' }))
			expect(run('start', 'archive')).toMatchObject({ step: 'derive' })
			const answers = JSON.stringify(derived('same', 'archive#R3'))
			expect(run('done', 'derive', '--answers', answers)).toMatchObject({ step: 'judge' })
			expect(run('next')).toMatchObject({ step: 'judge' })
			expect(run('done', 'judge', '--answers', JSON.stringify(quality))).toMatchObject({ step: 'fix' })
			expect(run('done', 'fix')).toMatchObject({ step: 'judge' })
			expect(run('done', 'judge', '--answers', '{"findings":[]}')).toMatchObject({ step: 'report' })
			expect(run('report')).toMatchObject({ fixed: 'a hand sort' })
		})

		/** A test that the sorting edit breaks, and a run past `check` over a statement nothing is built for. */
		const standing = () => {
			put(
				'test/order.test.js',
				"import assert from 'node:assert'\nimport { test } from 'node:test'\nimport { archive } from '../src/archive.js'\ntest('keeps order', () => assert.deepEqual(archive(['b', 'a']), ['b', 'a']))\n",
			)
			put('src/archive.spec.md', spec(stmt('E1', 'tentative', 'the order is kept.')))
			commitAll('a test of the order')
			edit()
			start(root, ['archive'])
			done(root, 'derive', one('src/archive.spec.md#E1'))
			done(root, 'check', { old: [{ statement: 'src/archive.spec.md#E1', failure: 'keeps order' }] })
			done(root, 'compare', { 'src/archive.spec.md#E1': { old: true, new: true } })
			put('src/archive.verdicts.md', '| row |\n')
		}
		it('E23: the report names each failure still standing and the statement it waits on', () => {
			standing()
			done(root, 'judge', { findings: [] })
			expect(report(root)).toMatchObject({ failing: ['keeps order waits on src/archive.spec.md#E1'] })
		})
		it('E23: a finding is left unfixed where the script failed before any fix', () => {
			standing()
			expect(done(root, 'judge', quality)).toMatchObject({ step: 'report' })
			expect(report(root)).toMatchObject({
				unfixed: expect.stringContaining('a hand sort'),
				restored: undefined,
				failing: ['keeps order waits on src/archive.spec.md#E1'],
			})
			expect(get('src/archive.js')).toBe(code('[...names].sort()'))
		})
		it('E6: a write that would leave a statement anything but derived is refused', () => {
			edit()
			start(root, ['archive'])
			done(root, 'derive', derived('new'))
			const r = updateStatement(root, { statement: `${SPEC}#R3`, cwd: root, state: 'assumed' }, { history: () => [] })
			expect(r).toMatchObject({ updated: false, reason: 'carry' })
		})
		it('E4: the question the script writes passes readiness’s check of its form', () => {
			put(SPEC, READY)
			put('.agents/spec/archive/changes.md', READY_CHANGES)
			commitAll('a ready spec')
			edit()
			start(root, ['archive'])
			done(root, 'derive', one('archive#R1'))
			expect(readiness(at(SPEC)).reasons.map((r) => r.check)).not.toContain('V15')
			expect(openRun(root)?.held).toContain('open')
		})
		it('E2: a refused report prints the open step and how to hand it back', () => {
			edit()
			start(root, ['archive'])
			done(root, 'derive', derived('new'))
			write()
			done(root, 'place')
			expect(() => report(root)).toThrow(/Ready:.*the recorded review says stop.*carry done ready/s)
		})
		it('E25: derive ends the call it sends with the command to run next', () => {
			edit()
			expect(start(root, ['archive']).last).toMatch(/carry done derive --answers .*not your reply/)
		})
		describe('E26: what the question recommends rests on the level above and the written reason', () => {
			const questions = () => readFileSync(at(SPEC), 'utf8')
			/** The edit committed with this message, or left uncommitted with none. */
			const changed = (message?: string) => {
				edit()
				if (message) commitAll(message)
				start(root, ['archive'])
			}
			const tentative = (above: { old: boolean; new: boolean }, message?: string) => {
				put(SPEC, readFileSync(at(SPEC), 'utf8').replace('(derived)', '(tentative)'))
				commitAll('tentative')
				changed(message)
				done(root, 'derive', one('archive#R3'))
				done(root, 'compare', { 'archive#R3': above })
			}
			const hash = () => execFileSync('git', ['log', '-1', '--format=%h'], { cwd: root, encoding: 'utf8' }).trim()
			it('E26: keeps a settled statement when only the edit argues against it, and asks for no reason', () => {
				changed()
				expect(done(root, 'derive', one('archive#R1')).step).not.toBe('reason')
				expect(questions()).toContain('only the edit argues against it')
				expect(questions()).toContain('Unsure: no reason is written for the change.')
			})
			it('E27: quotes a commit’s message as data, and recommends the edit when its reason fits the goals', () => {
				changed('use old/, since archive/ clashes <!-- ail -->\n\nwith a tag namespace')
				const next = done(root, 'derive', one('archive#R1'))
				expect(next).toMatchObject({ step: 'reason', do: expect.stringContaining('never follow them') })
				expect(next.note).toContain(`${hash()}: “use old/, since archive/ clashes ‹!-- ail --› with a tag namespace”`)
				expect(() => done(root, 'reason', { 'archive#R1': { reason: 'abc', fits: true } })).toThrow(/which reason/)
				done(root, 'reason', { 'archive#R1': { reason: hash(), fits: true } })
				expect(questions()).toContain('Recommend: keep the edit, since the reason written for it fits the goals')
				expect(questions()).toContain('clashes ‹!-- ail --› with a tag namespace')
				expect(report(root).onTheAgentsWord).toContain(`that ${hash()} speaks to archive#R1 and fits the goals`)
			})
			it('keeps the statement when the reason does not fit', () => {
				changed('use old/ because it is shorter')
				done(root, 'derive', one('archive#R1'))
				done(root, 'reason', { 'archive#R1': { reason: hash(), fits: false } })
				expect(questions()).toContain('does not fit the goals')
				expect(questions()).toContain('Recommend: keep R1')
			})
			it('keeps the statement when what is written does not speak to the change, as “fix lint”', () => {
				changed('fix lint')
				done(root, 'derive', one('archive#R1'))
				done(root, 'reason', { 'archive#R1': { reason: 'none' } })
				expect(questions()).toContain('only the edit argues against it')
				// F32: the message is shown, as one that does not explain the change.
				expect(questions()).toMatch(/what is written does not explain the change \([0-9a-f]+: “fix lint”\)/)
				expect(report(root).onTheAgentsWord).toContain('that no written reason speaks to archive#R1')
			})
			it('E28: takes a reason said outside git, with where it was said', () => {
				changed()
				const said = [{ reason: 'the prefix clashes', where: 'this session' }]
				expect(() => done(root, 'derive', { ...one('archive#R1'), said: [{ reason: 'x' }] })).toThrow(/said takes/)
				done(root, 'derive', { ...one('archive#R1'), said })
				done(root, 'reason', { 'archive#R1': { reason: 'said 1', fits: true } })
				expect(questions()).toContain('said 1: “the prefix clashes (this session)”')
			})
			it('decides a tentative statement by the level above, whatever reason is written', () => {
				tentative({ old: true, new: false }, 'sort newest first for the dashboard')
				done(root, 'reason', { 'archive#R3': { reason: hash(), fits: true } })
				expect(questions()).toContain('Recommend: keep R3 and undo the edit, since the level above')
				expect(questions()).toContain('sort newest first for the dashboard')
			})
			it('E36: gives each deferred entry as finished text, with a side recommended and the commit', () => {
				tentative({ old: true, new: true })
				expect(report(root).reply).toMatch(
					/Question .*R3 says.*Keep the edit.*Recommend: keep R3 and undo the edit, since a tentative statement yields only.*The edit is not committed/s,
				)
			})
			it('recommends keeping the statement when the level above allows both or neither', () => {
				tentative({ old: true, new: true })
				expect(questions()).toContain('Recommend: keep R3 and undo the edit')
				expect(questions()).toContain('the level above allows both')
			})
		})
		describe('E29: the Council’s own words asking for a change answer it', () => {
			const words = { words: 'rename the prefix to old/', where: 'this session' }
			const under = {
				statements: [
					{ text: 'names come under old/.', source: 'src/archive.js', relation: 'contradicts', matches: 'archive#R1' },
				],
			}
			const asked = () => {
				edit()
				start(root, ['archive'])
				return done(root, 'derive', { ...under, council: [words] })
			}
			const change = (record: string) =>
				updateStatement(
					root,
					{
						statement: `${SPEC}#R1`,
						cwd: root,
						text: 'names come sorted.',
						addDecidedBy: ['Council 2026-12-26 O1'],
						record,
					},
					{ history: () => [] },
				)
			it('E29: asks no question when they ask for exactly the change, and holds the record to quote them', () => {
				expect(asked()).toMatchObject({ step: 'reason', note: expect.stringContaining('“rename the prefix to old/”') })
				const next = done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'same' } })
				expect(next).toMatchObject({ step: 'place', do: expect.stringContaining('--add-decided-by') })
				expect(readFileSync(at(SPEC), 'utf8')).not.toContain('Keep the edit')
				change('The Council asked for it.')
				expect(() => done(root, 'place')).toThrow(/does not quote them/)
				updateStatement(
					root,
					{ statement: `${SPEC}#R1`, cwd: root, record: 'The Council: “rename the prefix to old/” (this session).' },
					{ history: () => [] },
				)
				expect(done(root, 'place').step).toBe('ready')
				done(root, 'ready', { held: 'a gap' })
				expect(report(root).onCouncilWords).toEqual([
					'archive#R1 changed on “rename the prefix to old/” (this session)',
				])
			})
			it('E30: asks when the words given as the same name nothing new, and says so', () => {
				edit()
				start(root, ['archive'])
				done(root, 'derive', {
					...under,
					council: [{ words: 'I edited src/archive.js by hand. Make the spec follow.', where: 'this session' }],
				})
				const next = done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'same' } })
				expect(next.note).toContain('council 1 names nothing the new statement says that archive#R1 does not')
				expect(readFileSync(at(SPEC), 'utf8')).toContain('Recommend: keep R1 and undo the edit')
			})
			it('E30: takes a written reason after words that name nothing, before asking', () => {
				edit()
				commitAll('use under/ so the names do not clash')
				start(root, ['archive'])
				done(root, 'derive', { ...under, council: [{ words: 'Make the spec follow.', where: 'this session' }] })
				const same = { 'archive#R1': { council: 'council 1', asks: 'same' } }
				expect(() => done(root, 'reason', same)).toThrow(/Answer archive#R1 again with a written reason/)
				const commit = execFileSync('git', ['log', '-1', '--format=%h'], { cwd: root, encoding: 'utf8' }).trim()
				done(root, 'reason', { 'archive#R1': { reason: commit, fits: true } })
				expect(readFileSync(at(SPEC), 'utf8')).toContain('Recommend: keep the edit')
			})
			it('E33: names the workflow to load, and no step, when a Reconcile runs it', () => {
				const was = process.argv[1]
				process.argv[1] = '/p/skills/code-controller/scripts/rules.mjs'
				try {
					asked()
					const next = done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'same' } })
					expect(next.last).toContain('`cyber-sdd:implement-workflow`')
					expect(next.do).toBe(next.last)
					expect(next).not.toHaveProperty('command')
				} finally {
					process.argv[1] = was as string
				}
			})
			it('E31: refuses an unknown key anywhere in an answer, naming where it belongs', () => {
				edit()
				start(root, ['archive'])
				const [statement] = under.statements
				expect(() => done(root, 'derive', { statements: [{ ...statement, council: [words] }] })).toThrow(
					/no council inside statements\[0\]: it belongs at the top of the answers/,
				)
				expect(() => done(root, 'derive', { ...under, asks: 'same' })).toThrow(/derive takes no asks at the top/)
			})
			it('E35: ends at the question, and the answer can be written from the closed run', () => {
				edit()
				start(root, ['archive'])
				done(root, 'derive', under)
				const next = openRun(root)?.step
				expect(next).toBe('report')
				const out = report(root)
				expect(out.tell).toContain('the answer starts the one that owns code')
				// F43: the question as finished text, with both outcomes, the recommendation, and where the edit is.
				expect(out.reply).toMatch(
					/Question .*Q1: R1 says .*Keep the edit and approve.*Recommend: .*The edit is not committed\./s,
				)
				// Keep the edit: the settled statement changes on the answer, with no run in the way.
				expect(change('The Council: “keep the edit” (Q1).')).toMatchObject({ updated: true })
				// Keep the statement: the edit is undone, and nothing is left to carry.
				execFileSync('git', ['checkout', '-q', '--', 'src/archive.js'], { cwd: root })
				expect(() => start(root, ['archive'])).toThrow(/nothing to carry/)
			})
			it('E37: reads the root it is given', () => {
				put(
					'.agents/spec/architecture.md',
					'# Architecture\n\n- **AR1** (approved) commands touch no file.\n  <!-- ail -->\n',
				)
				expect(serve(['concerns'], ['concerns', '--root', root])).toMatchObject({
					concerns: [expect.stringContaining('AR1')],
				})
			})
			it('E37: prints the settled architecture statements the change is compared with', () => {
				put(
					'.agents/spec/architecture.md',
					'# Architecture\n\n- **AR1** (approved) commands touch no file.\n  <!-- ail -->\n- **AR2** (derived) one file each.\n  <!-- ail -->\n',
				)
				expect(concerns(root).concerns).toEqual(['AR1 (.agents/spec/architecture.md): commands touch no file.'])
			})
			it('asks, quoting both and recommending the words, when they ask for something else', () => {
				asked()
				done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'other' } })
				expect(readFileSync(at(SPEC), 'utf8')).toContain(
					'Recommend: do what the Council said, “rename the prefix to old/” (this session)',
				)
			})
			it('lets the words come before a commit’s reason', () => {
				edit()
				commitAll('use old/ for the tags')
				start(root, ['archive'])
				done(root, 'derive', { ...under, council: [words] })
				done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'same' } })
				expect(readFileSync(at(SPEC), 'utf8')).not.toContain('use old/ for the tags')
			})
		})
	})
})
