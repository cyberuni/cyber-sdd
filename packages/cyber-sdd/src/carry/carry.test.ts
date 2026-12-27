import { beforeEach, describe, expect, it } from 'vitest'
import { writeRow } from '../verdicts/record.js'
import { recordRound } from '../verdicts/rounds.js'
import {
	at,
	code,
	commitAll,
	DECIDED,
	derived,
	edit,
	get,
	git,
	inRepository,
	judged,
	one,
	put,
	READY,
	READY_CHANGES,
	report,
	root,
	SPEC,
	stmt,
	test_,
	update,
	write,
} from './carry.fixture.js'
import { done, drop, next, start } from './carry.js'
import { openRun } from './run.js'

inRepository()

describe('carry a change of the code (carry.spec.md)', { timeout: 30_000 }, () => {
	it('E53: a closed run’s report is printed again to who asks, and says which run it was', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', one('archive#R1'))
		const first = report(root)
		expect(first.reply).toContain('R1 says')
		expect(() => next(root)).toThrow('for archive, ended with its report, which `carry report` prints again')
		expect(report(root)).toEqual({ ...first, again: expect.stringContaining('the last run, for archive') })
		// An open run is asked for its own.
		start(root, ['archive'])
		expect(() => report(root)).toThrow('not carried yet')
	})
	it('E1: start refuses no feature, an unknown one, unchanged code, and a second run', () => {
		expect(() => start(root, [])).toThrow('name each feature')
		expect(() => start(root, ['nope'])).toThrow('no feature spec')
		expect(() => start(root, ['archive'])).toThrow('nothing to carry')
		edit()
		expect(start(root, ['archive'])).toMatchObject({ step: 'derive' })
		expect(() => start(root, ['archive'])).toThrow('at step derive')
		expect(drop(root, ['archive'])).toEqual({ dropped: ['archive'] })
		expect(() => next(root)).toThrow('no run is open')
	})
	it('E2: a step is taken only in its turn, and derive takes only changed files and statements the spec holds', () => {
		edit()
		start(root, ['archive'])
		expect(() => done(root, 'place')).toThrow('at step derive')
		expect(() => done(root, 'derive', {})).toThrow('statements')
		expect(() => done(root, 'derive', derived('contradicts', 'archive#R9'))).toThrow('archive#R9')
		expect(() => done(root, 'derive', { statements: [{ text: 'x', source: 'other.js' }] })).toThrow('other.js')
		expect(() => done(root, 'derive', derived('maybe', 'archive#R1'))).toThrow('matches takes')
	})
	it('E52: one change may contradict one statement and say the same as another', () => {
		const both = (below: string, above = 'G1') => ({
			statements: [
				{
					text: 'names come sorted.',
					source: 'src/archive.js',
					matches: { [`archive#${below}`]: 'contradicts', [`archive#${above}`]: 'same' },
				},
			],
		})
		put(
			SPEC,
			get(SPEC).replace(
				'\n## Open questions',
				`${stmt('G1', 'approved', 'names are quick to find.')}\n## Open questions`,
			),
		)
		commitAll('a goal')
		edit()
		start(root, ['archive'])
		// An unsettled statement gives way to the edit, and the goal is not asked about.
		expect(done(root, 'derive', both('R3')).step).toBe('place')
		expect(get(SPEC)).not.toContain('Keep the edit')
		drop(root, ['archive'])
		start(root, ['archive'])
		done(root, 'derive', both('R1'))
		expect(get(SPEC)).toContain('Q1: R1 says')
		expect(get(SPEC)).toContain('Recommend: keep the edit, since it does what archive#G1, above R1, says')
		expect(get(SPEC)).not.toContain('G1 says')
	})
	it('E52: refuses a list, which cannot say what each match is, and one statement given both ways', () => {
		edit()
		start(root, ['archive'])
		const as = (matches: unknown, text = 'x') => ({ text, source: 'src/archive.js', matches })
		expect(() => done(root, 'derive', { statements: [as(['archive#R1'])] })).toThrow('matches takes')
		expect(() =>
			done(root, 'derive', { statements: [as({ 'archive#R1': 'same' }), as({ 'archive#R1': 'contradicts' })] }),
		).toThrow('both as the same and as contradicted')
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
		done(root, 'derive', { ...derived('new'), unaffected: { 'archive#R3': 'it says how many' } })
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
		judged()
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
	it('E66: a statement an earlier session wrote for the edit is named before a change is taken as new', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		write()
		done(root, 'place')
		edit('names.toSorted()')
		expect(next(root)).toMatchObject({ step: 'derive' })
		expect(() => done(root, 'derive', derived('new'))).toThrow(/archive#R4 “names come sorted.” was written before/)
		expect(done(root, 'derive', derived('same', 'archive#R4'))).toMatchObject({ step: 'ready' })
		expect(openRun(root)?.placed).toEqual(['archive#R4'])
	})
	it('E66: a change it does not state is still placed, and one in a new run is asked about as well', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		write()
		drop(root, ['archive'])
		start(root, ['archive'])
		expect(() => done(root, 'derive', derived('new'))).toThrow('archive#R4')
		const other = { ...derived('new', undefined, 'names come once.'), unaffected: { 'archive#R4': 'it is on order' } }
		expect(done(root, 'derive', other)).toMatchObject({ step: 'place' })
		expect(() => done(root, 'place')).toThrow('were to be placed')
	})
	it('E67: at ready a finding adds no statement, but one split off what the edit placed', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		write()
		done(root, 'place')
		const refused = write()
		expect(refused).toMatchObject({ created: false, reason: 'carry' })
		expect((refused as { message: string }).message).toMatch(/adds no statement.*archive#R4, with --from.*--older/)
		expect(update('R4', 'names come in order.')).toMatchObject({ updated: true })
		expect(write('derived', 'R4')).toMatchObject({ created: true })
	})
	it('E10: a spec that is not ready, or whose judge found a gap, holds the run and nothing is built', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		expect(write()).toMatchObject({ created: true, id: 'R4' })
		done(root, 'place')
		expect(() => done(root, 'ready')).toThrow('no round of .agents/spec/archive is recorded')
		judged()
		expect(done(root, 'ready')).toMatchObject({ step: 'report' })
		expect(report(root)).toMatchObject({ placed: ['archive#R4'], held: expect.any(String) })
	})
	it('E11: a finding of a hand edit is fixed after the edit is committed, and restored when the fix fails', () => {
		edit()
		start(root, ['archive'])
		expect(done(root, 'derive', derived('same', 'archive#R3'))).toMatchObject({ step: 'judge' })
		expect(() => done(root, 'judge', {})).toThrow('findings')
		expect(() => done(root, 'judge', { findings: ['style: x'] })).toThrow('mark')
		expect(done(root, 'judge', { findings: ['sure: a hand sort'] })).toMatchObject({
			step: 'fix',
		})
		expect(git('log', '-1', '--format=%s').trim()).toContain('as written')
		expect(() => report(root)).toThrow('fix, verdicts, review, commit, report')
		edit('(')
		expect(done(root, 'fix')).toMatchObject({ step: 'verdicts' })
		expect(report(root)).toMatchObject({ restored: expect.stringContaining('did not pass') })
		expect(get('src/archive.js')).toBe(code('[...names].sort()'))
	})
	it('E34: the report of a restored fix gives the sentence to say, and no question', () => {
		edit()
		start(root, ['archive'])
		expect(done(root, 'derive', derived('same', 'archive#R3'))).toMatchObject({ step: 'judge' })
		expect(() => done(root, 'judge', {})).toThrow('findings')
		expect(() => done(root, 'judge', { findings: ['style: x'] })).toThrow('mark')
		expect(done(root, 'judge', { findings: ['sure: a hand sort'] })).toMatchObject({
			step: 'fix',
		})
		expect(git('log', '-1', '--format=%s').trim()).toContain('as written')
		expect(() => report(root)).toThrow('fix, verdicts, review, commit, report')
		edit('(')
		expect(done(root, 'fix')).toMatchObject({ step: 'verdicts' })
		// The hand-off gets the sentence to say, and no question.
		expect(report(root)).toMatchObject({
			restored: expect.stringContaining('did not pass'),
			reply: expect.stringMatching(/known finding.*`strained`, which does not hold this change back/s),
		})
		expect(get('src/archive.js')).toBe(code('[...names].sort()'))
	})
	describe('what may hold the run at ready', () => {
		beforeEach(() => {
			put(SPEC, READY)
			put('.agents/spec/archive/changes.md', READY_CHANGES)
			commitAll('a ready spec')
			edit()
			start(root, ['archive'])
			done(root, 'derive', derived('new'))
			write('derived', 'UC1')
			done(root, 'place')
		})
		const placed = () => openRun(root)?.placed[0]?.split('#')[1] as string
		const ask = () => put(SPEC, get(SPEC).replace('None open.', `- Q1: Who needs the order (${placed()})?`))
		it('E42: takes no hold from the agent', () => {
			expect(() => done(root, 'ready', { held: 'a gap' })).toThrow('ready takes no held')
		})
		it('E42: refuses while a finding that counts is not fixed, or its fix is not judged, even beside an open question', () => {
			ask()
			judged(`${placed()}: pins the literal`)
			expect(() => done(root, 'ready')).toThrow(
				/round 1 of at most 4 of \.agents\/spec\/archive left findings that count, .*pins the literal: send them to/,
			)
			put(SPEC, get(SPEC).replace('Not a backup tool', 'No backup tool'))
			expect(() => done(root, 'ready')).toThrow('the review is not over')
			judged()
			expect(done(root, 'ready')).toMatchObject({ step: 'report' })
			expect(report(root).held).toContain('Q1')
		})
		it('E42: refuses a spec edited after the round that passed it', () => {
			judged()
			ask()
			expect(() => done(root, 'ready')).toThrow('was edited after the round that passed it')
		})
		it('E42: is not held by a finding on other text, which the round keeps apart', () => {
			expect(judged('R1: the old wording is vague')).toMatchObject({
				passed: true,
				reported: 'R1: the old wording is vague',
			})
			expect(() => done(root, 'ready')).toThrow('has no standing readiness record')
		})
		it('E42: takes the findings left from the record once the review says stop', () => {
			const target = { root, file: at('.agents/spec/archive/verdicts.md'), spec: at(SPEC) }
			for (let n = 1; n <= 4; n++) {
				if (n === 3) recordRound(target, { assumption: 'a', showed: 'b', sort: ['outcome', 'outcome'] })
				const text = `${placed()}: gap ${n}`
				recordRound(target, { judge: 'haiku', findings: [{ text, ...(n > 2 ? { label: 'outcome' } : {}) }] })
				put(SPEC, get(SPEC).replace('Not a backup tool', `Not a backup tool${n}`))
			}
			expect(done(root, 'ready')).toMatchObject({ step: 'report' })
			expect(report(root).held).toContain('gap 4')
		})
		it('E55: a review that says stop ends the step by itself, whichever command is run next', () => {
			const target = { root, file: at('.agents/spec/archive/verdicts.md'), spec: at(SPEC) }
			for (let n = 1; n <= 4; n++) {
				if (n === 3) recordRound(target, { assumption: 'a', showed: 'b', sort: ['outcome', 'outcome'] })
				const text = `${placed()}: gap ${n}`
				recordRound(target, { judge: 'haiku', findings: [{ text, ...(n > 2 ? { label: 'outcome' } : {}) }] })
				put(SPEC, get(SPEC).replace('Not a backup tool', `Not a backup tool${n}`))
				if (n < 4) expect(() => report(root)).toThrow('open: ready')
			}
			const kept = get('.git/sdd-carry.json')
			expect(next(root)).toMatchObject({ step: 'report' })
			put('.git/sdd-carry.json', kept)
			expect(report(root).held).toContain('gap 4')
		})
		it('E42: takes a spec no judge could read, and says so', () => {
			expect(done(root, 'ready', { unjudged: 'no subagent can be started' })).toMatchObject({ step: 'report' })
			expect(report(root).held).toContain('no subagent can be started')
		})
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
		expect(done(root, 'judge')).toMatchObject({ step: 'verdicts' })
		expect(report(root)).toMatchObject({ left: [], placed: ['archive#R4'] })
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
			done(root, 'judge', { findings: ['sure: a hand sort'] })
			expect(next(root)).toMatchObject({ step: 'fix' })
			expect(() => report(root)).toThrow('not carried yet')
		})
	})
})
