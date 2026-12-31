import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Failed, UsageError } from '../skill-scripts/cli.js'
import { commands } from '../skill-scripts/rules.js'
import type { Finding } from './findings.js'
import { recordReader } from './reader.js'
import { acceptance, judgeCell, recordRound, rounds } from './rounds.js'

const FILE = '.agents/spec/archive/verdicts.md'
const SPEC = '.agents/spec/archive/README.md'
const rethink = { assumption: 'patching each finding converges', showed: 'each fix raised a new finding' }

let root: string
let home: string
const userHome = process.env.HOME
const target = () => ({ root, file: FILE, spec: join(root, SPEC) })
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })
const cases = (n: number): Finding[] =>
	Array.from({ length: n }, (_, i) => ({ text: `none: C${i + 1} line 3`, label: 'case' }))
/** What waits for the Council, under the open question the spec holds. */
const asked: Finding = { text: 'Q5: none: C4 R9 a branch never merged', label: 'data-case' }
const wording: Finding = { text: 'none: C4 R4 says it twice', label: 'wording' }
const read = (...findings: Finding[]) => recordRound(target(), { findings, judge: 'haiku' })
let edits = 0
const edit = () =>
	writeFileSync(
		join(root, SPEC),
		`# Archive\n\nedit ${edits++}\n\n## Open questions\n\n- Q5: Refuse it, or warn?\n- Q6: Is it so? It is assumed.\n`,
	)
/** Changes the spec, as a fix does, then records a round that left this many cases; one after another, each rethink made when due. */
const run = (...counts: number[]) =>
	counts
		.map((n) => {
			if (rounds(target()).rethinkDue) recordRound(target(), rethink)
			edit()
			return read(...cases(n))
		})
		.at(-1)
const text = () => readFileSync(join(root, FILE), 'utf8')
const ready = () => judgeCell(target(), 'haiku', [])
const set = (value: unknown, base = root) => {
	mkdirSync(join(base, '.agents/cyber-sdd'), { recursive: true })
	writeFileSync(join(base, '.agents/cyber-sdd/config.json'), JSON.stringify({ specReviewRounds: value }))
}
/** The review row of an earlier version, with its labels, its sort, and no limit. */
const oldRow = (findings: string, ...rethought: string[]) =>
	writeFileSync(
		join(root, FILE),
		`# Verdicts: archive\n\n| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |\n| --- | --- | --- | --- | --- | --- | --- |\n\n## Review rounds\n\n| Spec | Findings | Left | Judge | Assumption | Showed | Found | Sorted | Council | Graded | Date | Commit |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n| README.md | ${findings} | [outcome] C4 R10; C4 R11 | haiku | ${rethought[0] ?? ''} | ${rethought[1] ?? ''} | C4 R10; C4 R11 | outcome, mechanics |  | 0a1b2c3d4e5f | 2026-12-22 | abc1234 |\n`,
	)

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'rounds-'))
	home = mkdtempSync(join(tmpdir(), 'rounds-home-'))
	process.env.HOME = home
	mkdirSync(join(root, '.agents/spec/archive'), { recursive: true })
	writeFileSync(join(root, SPEC), '# Archive\n\none\n')
	git('init', '-q')
	git('add', '-A')
	git('commit', '-qm', 'spec')
})
afterEach(() => {
	process.env.HOME = userHome
	for (const dir of [root, home]) rmSync(dir, { recursive: true, force: true })
})

describe('the rounds of a spec review', () => {
	it('E1: a spec with no review starts at round one over everything, and asking writes nothing', () => {
		expect(rounds(target())).toMatchObject({
			findings: [],
			round: 1,
			limit: 6,
			limitFrom: 'default',
			grade: 'all',
			stop: false,
		})
		expect(() => text()).toThrow()
	})
	it('E2: a round adds its count to the one row of the spec, read again from the file', () => {
		run(5, 3)
		expect(rounds(target())).toMatchObject({ spec: 'README.md', findings: [5, 3], failed: 2, round: 3 })
		expect(text().match(/^\| README\.md/gm)).toHaveLength(1)
		expect(rounds(target())).toMatchObject({
			left: '[case] none: C1 line 3; [case] none: C2 line 3; [case] none: C3 line 3',
			judge: 'haiku',
		})
		recordRound(target(), rethink)
		edit()
		expect(() => read({ text: ' ', label: 'case' })).toThrow(/what the judge found/)
		expect(() => recordRound(target(), { findings: [], judge: '' })).toThrow(/--judge/)
	})
	it("E2: the row holds the model of the last round's judge", () => {
		run(1)
		edit()
		expect(recordRound(target(), { findings: cases(1), judge: 'sonnet' })).toMatchObject({ judge: 'sonnet' })
		expect(rounds(target()).judge).toBe('sonnet')
	})
	it('E3: a later round grades what changed since the text the last one graded, committed or not', () => {
		writeFileSync(join(root, SPEC), '# Archive\n\ntwo\n')
		read(...cases(2))
		writeFileSync(join(root, SPEC), '# Archive\n\nthree\n')
		const { grade } = rounds(target())
		const diff = execFileSync('sh', ['-c', grade], { cwd: root, encoding: 'utf8' })
		expect(diff).toContain('-two')
		expect(diff).toContain('+three')
		// The kept text is gone, as in another clone: the round's commit is the base.
		writeFileSync(join(root, FILE), text().replace(/\| [0-9a-f]{12} \|/, '| 000000000000 |'))
		expect(rounds(target()).grade).toBe(`git diff ${git('rev-parse', '--short', 'HEAD').trim()} -- ${SPEC}`)
	})
	it('E4: a rethink is due after the second and the fourth failed round, and no round is recorded before it', () => {
		run(4)
		expect(() => recordRound(target(), rethink)).toThrow(/follows each second failed round/)
		expect(run(3)).toMatchObject({ rethinkDue: true, next: expect.stringMatching(/^refused/) })
		expect(rounds(target()).found).toContain('C4 line 3; [case] none: C1')
		const before = text()
		edit()
		expect(() => read(...cases(1))).toThrow(/^refused/)
		expect(() => recordRound(target(), { ...rethink, showed: ' ' })).toThrow(/what its test showed/)
		expect(() => recordRound(target(), { ...rethink, assumption: ' ' })).toThrow(/holds the assumption/)
		expect(text()).toBe(before)
		expect(recordRound(target(), rethink)).toMatchObject({ rethinkDue: false, round: 3, rethinks: [rethink] })
		expect(run(1)).toMatchObject({ failed: 3, rethinkDue: false })
		expect(run(1)).toMatchObject({ failed: 4, rethinkDue: true })
		const second = { assumption: 'one rule<br>is missing', showed: 'it was; twice' }
		expect(recordRound(target(), second).rethinks).toEqual([
			rethink,
			{ assumption: 'one rule is missing', showed: 'it was; twice' },
		])
	})
	it('E4: a round that passed is not a failed one, so it brings no rethink nearer', () => {
		run(1)
		edit()
		expect(read(wording)).toMatchObject({ findings: [1, 0], failed: 1, rethinkDue: false })
		expect(run(1)).toMatchObject({ failed: 2, rethinkDue: true })
	})
	it('E5: after the sixth failed round a closing read is due and no rethink, and what it leaves stops the review', () => {
		expect(run(4, 3, 2, 2, 1, 1)).toMatchObject({ failed: 6, rethinkDue: false, stop: false, closing: true })
		expect(rounds(target()).rethinks).toHaveLength(2)
		edit()
		expect(rounds(target())).toMatchObject({ closing: true, next: expect.stringMatching(/^a closing read is due/) })
		expect(read(...cases(1))).toMatchObject({ failed: 6, stop: true, next: expect.stringMatching(/^stop/) })
		edit()
		expect(() => read()).toThrow(/^stop/)
		expect(() => recordRound(target(), { stands: 1, why: 'it is right' })).toThrow(/the review stopped/)
		expect(ready).toThrow(/left 1 finding/)
	})
	it('E5: a closing read after the last failed round that asks only the Council stops the review too', () => {
		run(1, 1, 1, 1, 1, 1)
		edit()
		expect(read(asked)).toMatchObject({ stop: true, waiting: ['Q5'] })
	})
	it('E5: a closing read after the last failed round that leaves nothing to answer passes the review', () => {
		run(1, 1, 1, 1, 1, 1)
		edit()
		expect(ready).toThrow(/closing read is due/)
		expect(read(wording)).toMatchObject({ stop: false, passed: true, closing: false })
		expect(ready()).toBe('haiku')
	})
	it("E5: the Council's answers are due a closing read, and start no new count", () => {
		run(1, 1, 1, 1, 1, 1, 2)
		const council = '#9 Q50'
		expect(() => recordRound(target(), { council: '', as: 'answers' })).toThrow(/--council/)
		const answered = recordRound(target(), { council, as: 'answers' })
		expect(answered).toMatchObject({ failed: 6, stop: false, closing: true, council, passed: false })
		expect(answered.next).toMatch(/^a closing read is due/)
		expect(ready).toThrow(/closing read is due/)
		edit()
		expect(read()).toMatchObject({ passed: true, stop: false })
		expect(text()).toContain('| 2, answered, 0 |')
		expect(ready()).toBe('haiku')
	})
	it("E16: a closing read of the Council's answers that stops again leaves the agent its own findings", () => {
		run(1, 1, 1, 1, 1, 1, 1)
		expect(rounds(target()).next).not.toMatch(/answer the others yourself/)
		recordRound(target(), { council: '#9 Q50', as: 'answers' })
		edit()
		const mixed = read({ label: 'fault', text: 'none: V7 R3 it returns names' }, asked)
		expect(mixed).toMatchObject({
			stop: true,
			waiting: ['Q5'],
			next: expect.stringMatching(/answer the others yourself/),
		})
		const stands = recordRound(target(), { stands: 1, why: 'R3 says what the developer needs' })
		expect(stands).toMatchObject({ stop: true, waiting: ['Q5'] })
		expect(stands.left).toMatch(/stands: R3 says/)
	})
	it('E9: the answers get their closing read though they did not change the text', () => {
		run(1, 1, 1, 1, 1, 1, 1)
		recordRound(target(), { council: '#9 Q50', as: 'answers' })
		expect(rounds(target())).toMatchObject({ unchanged: false, closing: true })
		expect(read()).toMatchObject({ passed: true })
	})
	it("E5: more rounds or a change of direction starts a new count, over the whole change, at the setting's number", () => {
		for (const as of ['more-rounds', 'direction'] as const) {
			run(1, 1, 1, 1, 1, 1, 1)
			set(as === 'direction' ? 8 : 7)
			const again = recordRound(target(), { council: '#9 Q50', as })
			expect(again).toMatchObject({ findings: [], failed: 0, round: 1, stop: false, grade: 'all', council: '#9 Q50' })
			expect(again.limit).toBe(as === 'direction' ? 8 : 7)
			expect(again.rethinks).toBeUndefined()
			expect(run(2, 1)).toMatchObject({ rethinkDue: true })
			// E6: the Council may start a new count before a stop too. The next one begins at six again.
			rmSync(join(root, '.agents/cyber-sdd'), { recursive: true })
			expect(recordRound(target(), { council: '#9 Q51', as })).toMatchObject({ failed: 0, rethinkDue: false, limit: 6 })
		}
	})
	it('E5: an answer of the Council to a review that did not stop needs no entry', () => {
		run(1)
		expect(() => recordRound(target(), { council: '#9 Q50', as: 'answers' })).toThrow(/did not stop/)
		run(0)
		expect(() => recordRound(target(), { council: '#9 Q50', as: 'answers' })).toThrow(/something left to answer/)
	})
	it("E5: the Council's answers are refused while the closing read after the last failed round is due, and taken at the stop", () => {
		expect(run(1, 1, 1, 1, 1, 1)).toMatchObject({ failed: 6, stop: false, closing: true })
		expect(() => recordRound(target(), { council: '#9 Q50', as: 'answers' })).toThrow(/did not stop/)
		edit()
		expect(read(...cases(1))).toMatchObject({ stop: true })
		expect(recordRound(target(), { council: '#9 Q50', as: 'answers' })).toMatchObject({ stop: false, closing: true })
		expect(text()).toContain('| 1, answered |')
	})
	it.each(['more-rounds', 'direction'] as const)(
		'E23: %s starts a new count in any open review, and in no other',
		(as) => {
			const council = '#9 Q50'
			const again = () => recordRound(target(), { council, as })
			const fresh = { findings: [], failed: 0, round: 1, grade: 'all', council }
			expect(again).toThrow(/no review with a round recorded/)
			// Passed, with nothing left, and then edited.
			run(1, 0)
			edit()
			expect(again()).toMatchObject(fresh)
			// Nothing has a round recorded in the count just started.
			expect(again).toThrow(/no review with a round recorded/)
			// While rounds may still fail.
			run(1)
			expect(again()).toMatchObject(fresh)
			// While the last closing read is due.
			run(1, 1, 1, 1, 1, 1)
			expect(again()).toMatchObject(fresh)
			// While the closing read of the Council's answers is due.
			run(1, 1, 1, 1, 1, 1, 1)
			recordRound(target(), { council, as: 'answers' })
			expect(again()).toMatchObject(fresh)
		},
	)
	it('E22: readerDue says whether the reader is called for', () => {
		expect(rounds(target()).readerDue).toBe(true)
		recordReader(target(), 'haiku')
		expect(rounds(target()).readerDue).toBe(false)
	})
	it('E22: readerDue follows the What and the goals, not a settled non-goal, and the reply to a round carries it', () => {
		const spec = (what: string, goal: string, ...nonGoals: string[]) =>
			writeFileSync(
				join(root, SPEC),
				`# Archive\n\nOne.\n\n## What\n\n${what}\n\n## Goals\n\n- **G1** (decided) ${goal}\n\n## Non-goals\n\n${nonGoals.join('\n')}\n`,
			)
		spec('Why.', 'keep it')
		expect(read().readerDue).toBe(true)
		recordReader(target(), 'haiku')
		spec('Why.', 'keep it', '- **N1** (decided) a fork')
		expect(rounds(target()).readerDue).toBe(false)
		expect(read().readerDue).toBe(false)
		spec('Why not.', 'keep it')
		expect(rounds(target()).readerDue).toBe(true)
		spec('Why.', 'keep all of it')
		expect(rounds(target()).readerDue).toBe(true)
		expect(read().readerDue).toBe(true)
	})
	it('E22: the reply says what a run reads: all of the intent at first, then only the items that changed', () => {
		const spec = (goal: string, ...nonGoals: string[]) =>
			writeFileSync(
				join(root, SPEC),
				`# Archive\n\nOne.\n\n## What\n\nWhy.\n\n## Goals\n\n- **G1** (decided) ${goal}\n- **G2** (decided) be quick\n\n## Non-goals\n\n${nonGoals.join('\n')}\n`,
			)
		const fork = '- **N1** (decided) a fork'
		spec('keep it', fork)
		expect(rounds(target())).toMatchObject({ readerDue: true, readerItems: 'all' })
		git('add', '-A')
		git('commit', '-qm', 'read')
		recordReader(target(), 'haiku')
		expect(rounds(target()).readerItems).toBeUndefined()
		spec('keep all of it', '- **N2** (assumed) a mirror')
		expect(rounds(target()).readerItems).toEqual([
			{
				item: 'Goals:G1',
				change: 'reworded',
				words: '**G1** (decided) keep all of it',
				was: '**G1** (decided) keep it',
			},
			{ item: 'Non-goals:N2', change: 'added', words: '**N2** (assumed) a mirror' },
			{ item: 'Non-goals:N1', change: 'removed', words: '**N1** (decided) a fork' },
		])
		expect(read().readerItems).toHaveLength(3)
		// The text the run read is in no commit, so what went is named by its item alone.
		writeFileSync(join(root, FILE), text().replace(/(N1@)[0-9a-f]{12}/, '$1000000000000'))
		expect(rounds(target()).readerItems).toContainEqual({ item: 'Non-goals:N1', change: 'removed' })
		// The one hash of an earlier version tells no item apart.
		writeFileSync(join(root, FILE), text().replace(/\| Outcome@[^|]*\|/, '| 0a1b2c3d4e5f |'))
		expect(rounds(target()).readerItems).toBe('all')
	})
	/** A spec with one goal and these non-goals. */
	const intent = (goal: string, ...nonGoals: string[]) =>
		writeFileSync(
			join(root, SPEC),
			`# Archive\n\nOne.\n\n## Goals\n\n- **G1** (decided) ${goal}\n\n## Non-goals\n\n${nonGoals.join('\n')}\n`,
		)
	it('E22: a reworded item is given with the words the run read, though no commit holds them', () => {
		intent('keep it', '- **N3** (decided) Archiving remote branches or tags', '- **N4** (decided) a fork, or a mirror')
		recordReader(target(), 'haiku')
		intent('keep it', '- **N3** (decided) Archiving tags', '- **N4** (decided) a fork', '- **N5** (assumed) a mirror')
		expect(rounds(target()).readerItems).toEqual([
			{
				item: 'Non-goals:N3',
				change: 'reworded',
				words: '**N3** (decided) Archiving tags',
				was: '**N3** (decided) Archiving remote branches or tags',
			},
			{
				item: 'Non-goals:N4',
				change: 'reworded',
				words: '**N4** (decided) a fork',
				was: '**N4** (decided) a fork, or a mirror',
			},
			{ item: 'Non-goals:N5', change: 'added', words: '**N5** (assumed) a mirror' },
		])
		// Neither the kept text nor a commit has the words, so the item is given without them, and the run is not whole.
		writeFileSync(join(root, FILE), text().replace(/\(text [0-9a-f]+\)/, '(text 000000000000)'))
		expect(rounds(target()).readerItems).toContainEqual({
			item: 'Non-goals:N3',
			change: 'reworded',
			words: '**N3** (decided) Archiving tags',
		})
	})
	it('E22: a settled non-goal a round added, then taken out, is given with its words, and so is what the run read', () => {
		intent('keep it', '- **N3** (decided) a fork')
		recordReader(target(), 'haiku')
		intent('keep it', '- **N3** (decided) a fork', '- **N4** (decided) a mirror')
		read()
		intent('keep it all')
		expect(rounds(target()).readerItems).toEqual([
			{ item: 'Goals:G1', change: 'reworded', words: '**G1** (decided) keep it all', was: '**G1** (decided) keep it' },
			{ item: 'Non-goals:N3', change: 'removed', words: '**N3** (decided) a fork' },
			{ item: 'Non-goals:N4', change: 'removed', words: '**N4** (decided) a mirror' },
		])
	})
	it('E22: where the kept text is gone, the words come from a commit made after the run', () => {
		intent('keep it', '- **N3** (decided) a fork')
		recordReader(target(), 'haiku')
		git('add', '-A')
		git('commit', '-qm', 'the text the run read')
		intent('keep it', '- **N3** (decided) a mirror')
		git('commit', '-qam', 'a later text')
		writeFileSync(join(root, FILE), text().replace(/\(text [0-9a-f]+\)/, '(text 000000000000)'))
		intent('keep it')
		expect(rounds(target()).readerItems).toEqual([
			{ item: 'Non-goals:N3', change: 'removed', words: '**N3** (decided) a fork' },
		])
	})
	it('E22: after a stop, answers that reworded a non-goal call for a run', () => {
		const spec = (nonGoal: string) =>
			writeFileSync(join(root, SPEC), `# Archive\n\nOne.\n\n## Non-goals\n\n- **N1** (decided) ${nonGoal}\n`)
		set(1)
		spec('a fork')
		recordReader(target(), 'haiku')
		read(...cases(1))
		spec('a fork.')
		recordReader(target(), 'haiku')
		expect(read(...cases(1))).toMatchObject({ stop: true, readerDue: false })
		recordRound(target(), { council: '#9 Q50', as: 'answers' })
		spec('a fork of it')
		expect(rounds(target()).readerDue).toBe(true)
	})
	it('E23: a review that passed starts a new count before any edit, and only with where the Council said so', () => {
		run(0)
		expect(() => recordRound(target(), { council: ' ', as: 'more-rounds' })).toThrow(/--council/)
		expect(recordRound(target(), { council: '#9 Q50', as: 'more-rounds' })).toMatchObject({ findings: [], round: 1 })
	})
	it("E5: the Council's answers are refused a second time, while their closing read is due", () => {
		run(1, 1, 1, 1, 1, 1, 1)
		recordRound(target(), { council: '#9 Q50', as: 'answers' })
		const held = text()
		expect(() => recordRound(target(), { council: '#9 Q51', as: 'answers' })).toThrow(/something left to answer/)
		expect(text()).toBe(held)
	})
	it("E2: the command takes the Council's word at a stop and a new count, and no other entry with it", () => {
		const cwd = process.cwd()
		run(1, 1, 1, 1, 1, 1, 1)
		process.chdir(root)
		try {
			const record = (...entry: string[]) =>
				commands.record(['round', '--file', FILE, '--spec', '.agents/spec/archive', ...entry])
			expect(() => record('--as', 'answers')).toThrow(/--council/)
			for (const bad of [
				['--council', 'x', '--as', 'answers', '--stands', '1', '--why', 'y'],
				['--council', 'x', '--as', 'answers', '--assumption', 'y', '--showed', 'z'],
			])
				expect(() => record(...bad)).toThrow(/takes one of these/)
			expect(record('--council', '#9 Q50', '--as', 'answers')).toMatchObject({ stop: false, closing: true })
			expect(record('--council', '#9 Q51', '--as', 'more-rounds')).toMatchObject({
				findings: [],
				council: '#9 Q51',
			})
		} finally {
			process.chdir(cwd)
		}
	})
	/** Reaches the first stop of a review whose limit is `limit`. */
	const stopped = (limit: number) => {
		set(limit)
		expect(run(...Array.from({ length: limit + 1 }, () => 1))).toMatchObject({ failed: limit, stop: true })
	}
	const council = '#9 Q50'
	const answer = () => recordRound(target(), { council, as: 'answers' })
	it('E6: a pass that called for an edit ends no count, so a closing read that fails is one more failed round of it', () => {
		run(2)
		edit()
		expect(read(wording)).toMatchObject({ passed: true, round: 3 })
		edit()
		expect(rounds(target())).toMatchObject({ closing: true, round: 3, grade: expect.stringMatching(/^git diff/) })
		expect(read(...cases(1))).toMatchObject({ findings: [2, 0, 1], failed: 2, passed: false, rethinkDue: true })
	})
	it('E6: a pass that called for no edit ends the count, and the first round over changed text starts one at zero', () => {
		expect(run(2, 1)).toMatchObject({ rethinkDue: true })
		expect(run(0)).toMatchObject({
			findings: [2, 1, 0],
			failed: 2,
			passed: true,
			next: expect.stringMatching(/passed/),
		})
		const held = text()
		set(4)
		edit()
		const next = rounds(target())
		expect(next).toMatchObject({
			findings: [],
			failed: 0,
			round: 1,
			limit: 4,
			closing: false,
			editedSince: true,
			grade: expect.stringMatching(/^git diff/),
			next: expect.stringMatching(/^round 1 may start/),
		})
		expect(next.rethinks).toBeUndefined()
		const diff = execFileSync('sh', ['-c', next.grade], { cwd: root, encoding: 'utf8' })
		expect(diff).toContain(`+edit ${edits - 1}`)
		// The removed line of the passed text is there too.
		expect(diff).toContain(`-edit ${edits - 2}`)
		// Asking closed nothing, and the text no judge has read is still not ready.
		expect(text()).toBe(held)
		expect(ready).toThrow(/edited after/)
		const first = read(...cases(1))
		expect(first).toMatchObject({ findings: [1], failed: 1, round: 2, limit: 4, rethinkDue: false })
		expect(first.rethinks).toBeUndefined()
		expect(text()).not.toContain('C2 line 3')
	})
	it.each([
		['one that stands', [{ text: 'none: V7 a', label: 'fault' }], true],
		['one for the build', [{ text: 'none: V7 a', label: 'unmet' }], true],
		['a wording one', [wording], false],
		['an inside one', [{ text: 'none: C7 a', label: 'inside' }], false],
		['one that waits for the Council', [asked], false],
	] as [string, Finding[], boolean][])(
		'E6: after a first round that left %s, an edit starts a new count only when it called for none',
		(name, left, ends) => {
			run(1)
			edit()
			read(...left)
			if (name === 'one that stands') recordRound(target(), { stands: 1, why: 'it is right' })
			edit()
			expect(rounds(target())).toMatchObject(ends ? { round: 1, closing: false } : { round: 3, closing: true })
		},
	)
	it('E6: the wording a closing read left asks for no edit, so that count ends', () => {
		edit()
		read(wording)
		edit()
		expect(read(wording)).toMatchObject({ findings: [0, 0], passed: true })
		edit()
		expect(rounds(target())).toMatchObject({ findings: [], round: 1, closing: false })
	})
	it.each([
		['a wording one and one for the build', [wording, { text: 'none: V7 a', label: 'unmet' }]],
		['one that waits for the Council and one that stands', [asked, { text: 'none: V7 a', label: 'fault' }]],
	] as [string, Finding[]][])(
		'E6: a pass that left %s ends no count, since one of them calls for an edit',
		(name, left) => {
			run(1)
			edit()
			read(...left)
			if (name.endsWith('stands')) recordRound(target(), { stands: 2, why: 'it is right' })
			expect(rounds(target())).toMatchObject({ passed: true })
			edit()
			expect(rounds(target())).toMatchObject({ findings: [1, 0], round: 3, closing: true })
		},
	)
	it('E6: an inside finding a closing read left asks for no edit, so that count ends', () => {
		edit()
		read(wording)
		edit()
		expect(read({ text: 'none: C7 a', label: 'inside' })).toMatchObject({ findings: [0, 0], passed: true })
		edit()
		expect(rounds(target())).toMatchObject({ findings: [], round: 1, closing: false })
	})
	it('E6: whether an edit was called for is read from the row, so an answer written into the spec ends no count', () => {
		run(1)
		edit()
		expect(read(asked)).toMatchObject({ findings: [1, 0], waiting: ['Q5'] })
		// The Council's answer goes in and its question out, so the spec shows nothing waiting.
		writeFileSync(join(root, SPEC), '# Archive\n\nIt is refused.\n\n## Open questions\n\n- None open.\n')
		expect(rounds(target())).toMatchObject({ closing: true, round: 3 })
		expect(read(...cases(1))).toMatchObject({ findings: [1, 0, 1], failed: 2 })
	})
	it('E6: an edit of the open questions alone closes no count, and its read is one more of the same count', () => {
		run(1, 0)
		const spec = readFileSync(join(root, SPEC), 'utf8')
		writeFileSync(join(root, SPEC), spec.replace('Refuse it, or warn?', 'Warn, or refuse it?'))
		expect(rounds(target())).toMatchObject({ findings: [1, 0], round: 3, closing: true })
		expect(read(...cases(1))).toMatchObject({ findings: [1, 0, 1], failed: 2 })
	})
	it.each([
		['a wording', wording],
		['an inside', { text: 'none: C7 a', label: 'inside' }],
	] as [string, Finding][])(
		'E6: another round over the text that passed with %s finding ends no count, since the edit is still called for',
		(_, finding) => {
			run(1)
			edit()
			read(finding)
			expect(read()).toMatchObject({ findings: [1, 0, 0], passed: true, left: expect.stringContaining(finding.text) })
			// The same finding again is kept once, as the one still called for.
			expect(read(finding).left?.split('; ')).toHaveLength(1)
			edit()
			expect(rounds(target())).toMatchObject({ findings: [1, 0, 0, 0], closing: true })
			expect(read(...cases(1))).toMatchObject({ findings: [1, 0, 0, 0, 1], failed: 2 })
		},
	)
	it('E6: another round over the text that passed clean leaves its count to end with the next edit', () => {
		run(1, 0)
		expect(read()).toMatchObject({ passed: true, failed: 1 })
		edit()
		expect(rounds(target())).toMatchObject({ findings: [], round: 1 })
	})
	it('E6: a count does not end while a question asked on a finding of it waits for the Council', () => {
		const spec = (body: string, question: string) =>
			writeFileSync(
				join(root, SPEC),
				`# Archive\n\n${body}\n\n## Criteria\n\n- **R1** (approved) it is kept in a file\n  <!-- ail -->\n- **R12** (approved) it is so\n  <!-- ail -->\n\n## Open questions\n\n- ${question}\n`,
			)
		const inside: Finding = { text: 'R1: C7 the file is no outcome', label: 'inside' }
		const Q7 = 'Q7: May R1 move to the code spec? Recommend: yes.'
		spec('one', 'None open.')
		expect(read(...cases(1), inside)).toMatchObject({ failed: 1 })
		spec('two', Q7)
		expect(read()).toMatchObject({
			passed: true,
			waiting: ['Q7'],
			next: expect.stringMatching(/not ready.*waits for the Council on Q7/),
		})
		spec('three', Q7)
		expect(rounds(target())).toMatchObject({ findings: [1, 0], round: 3, closing: true })
		// The answer takes the question out, which ends nothing by itself.
		spec('three', 'None open.')
		expect(rounds(target())).toMatchObject({ findings: [1, 0], round: 3, closing: true })
		expect(rounds(target()).waiting).toBeUndefined()
		expect(read()).toMatchObject({ findings: [1, 0, 0] })
		spec('four', 'None open.')
		expect(rounds(target())).toMatchObject({ findings: [], round: 1 })
	})
	it('E6, E20: a settled inside finding stays while its question waits, and goes with the read of an edit', () => {
		const spec = (question: string) =>
			writeFileSync(
				join(root, SPEC),
				`# Archive\n\none\n\n## Criteria\n\n- **R1** (approved) it is kept in a file\n  <!-- ail -->\n\n## Open questions\n\n- ${question}\n`,
			)
		spec('None open.')
		expect(read({ text: 'R1: C7 the file is no outcome', label: 'inside' })).toMatchObject({
			todo: [{ finding: 1, on: ['R1'], do: expect.stringMatching(/^ask the Council/) }],
		})
		spec('Q7: May R1 move to the code spec?')
		expect(read()).toMatchObject({
			findings: [0, 0],
			waiting: ['Q7'],
			todo: [
				{
					finding: 1,
					on: ['R1'],
					do: expect.stringMatching(/^it waits/),
					question: 'Q7: May R1 move to the code spec?',
				},
			],
		})
		// A new count, before the question is answered, does not lose it.
		expect(recordRound(target(), { council: '#9 Q50', as: 'direction' })).toMatchObject({ waiting: ['Q7'] })
		expect(read()).toMatchObject({ passed: true, waiting: ['Q7'] })
		edit()
		expect(rounds(target())).toMatchObject({ findings: [0], round: 2, closing: true })
		spec('None open.')
		const last = read()
		expect(last).toMatchObject({ findings: [0, 0], passed: true })
		expect(last.waiting).toBeUndefined()
		// The question closed, and nobody made the edit, so the finding is still there.
		expect(last.left).toBe('[inside, owed] R1: C7 the file is no outcome')
		edit()
		expect(rounds(target())).toMatchObject({ closing: true })
		expect(read().left).toBeUndefined()
		edit()
		expect(rounds(target())).toMatchObject({ findings: [], round: 1 })
	})
	it('E6: another round over the text that passed, which fails, is a failed round and keeps what was called for', () => {
		run(1)
		edit()
		read(wording)
		expect(read(...cases(1))).toMatchObject({
			findings: [1, 0, 1],
			failed: 2,
			left: '[wording, owed] none: C4 R4 says it twice; [case] none: C1 line 3',
		})
	})
	/** A spec with settled and other statements, whose text beyond the questions is `body`. */
	const stated = (body: string, ...questions: string[]) =>
		writeFileSync(
			join(root, SPEC),
			`# Archive\n\n${body}\n\n## Criteria\n\n- **R1** (approved) it is kept in a file\n  <!-- ail -->\n- **R3** (assumed) runs take turns\n  <!-- ail -->\n\n## Open questions\n\n${questions.map((q) => `- ${q}\n`).join('') || '- None open.\n'}`,
		)
	it.each(['R3', 'R1'])('E6: a question on %s that closes does not drop an inside finding still to act on', (id) => {
		const inside: Finding = { text: `${id}: C7 how it works`, label: 'inside' }
		stated('one')
		read({ text: `${id}: C4 x`, label: 'case' })
		stated('two', `Q9: Should ${id} also cover imports?`)
		expect(read(inside)).toMatchObject({ passed: true })
		stated('two')
		expect(read()).toMatchObject({ passed: true, left: expect.stringContaining(inside.text) })
		expect(rounds(target()).todo).toHaveLength(1)
		stated('three')
		expect(rounds(target())).toMatchObject({ findings: [1, 0, 0], closing: true })
	})
	it('E6: a finding still to act on is kept when the round that left it failed and only the questions changed', () => {
		stated('one')
		read({ text: 'R3: C4 x', label: 'case' }, { text: 'R3: C3 y', label: 'wording' })
		stated('one', 'Q8: Is x so?')
		expect(read()).toMatchObject({ passed: true, left: '[wording, owed] R3: C3 y' })
		stated('two', 'Q8: Is x so?')
		expect(rounds(target())).toMatchObject({ findings: [1, 0], closing: true })
	})
	it('E6, E13: a question that names a statement of a finding fixed before does not wait on it, and holds no count open', () => {
		stated('one')
		read({ text: 'R3: C4 x', label: 'case' }, { text: 'R1: C3 y', label: 'wording' })
		stated('two')
		read()
		stated('two', 'Q9: Should R3 also cover imports, as R1 does?')
		expect(rounds(target()).waiting).toBeUndefined()
		expect(read().waiting).toBeUndefined()
		stated('three', 'Q9: Should R3 also cover imports, as R1 does?')
		expect(rounds(target())).toMatchObject({ findings: [], round: 1 })
	})
	it('E16: a closing read after only the questions changed leaves its own wording, and keeps what was called for before', () => {
		stated('one')
		read({ text: 'R3: C3 before', label: 'wording' })
		stated('one', 'Q8: Is x so?')
		expect(rounds(target())).toMatchObject({ closing: true })
		expect(read({ text: 'R1: C3 of the closing read', label: 'wording' })).toMatchObject({
			findings: [0, 0],
			todo: [
				{ finding: 1, do: 'reword the statement' },
				{ finding: 2, do: expect.stringMatching(/^list it/) },
			],
		})
		// Once the text was edited and read, nothing is called for, and the count ends.
		stated('two', 'Q8: Is x so?')
		expect(read({ text: 'R1: C3 again', label: 'wording' }).left).toBe('[wording] R1: C3 again')
		stated('three')
		expect(rounds(target())).toMatchObject({ findings: [], round: 1 })
	})
	it('E16: a pass that keeps the count open between two failed reads of the answers does not restart their count', () => {
		stopped(4)
		answer()
		const inside: Finding = { text: 'R1: C7 the file is no outcome', label: 'inside' }
		const Q7 = 'Q7: May R1 move to the code spec?'
		stated('a')
		expect(read(...cases(1), inside)).toMatchObject({ stop: false })
		stated('b', Q7)
		expect(read()).toMatchObject({ passed: true, stop: false, waiting: ['Q7'] })
		stated('c', Q7)
		expect(read(...cases(1))).toMatchObject({ stop: false, rethinkDue: true })
		recordRound(target(), rethink)
		stated('d', Q7)
		expect(read(...cases(1))).toMatchObject({ stop: false })
		stated('e', Q7)
		expect(read(...cases(1))).toMatchObject({ stop: true })
	})
	it('E6: an open question on no finding of the count keeps no count open', () => {
		writeFileSync(
			join(root, SPEC),
			'# A\n\n- **R1** (approved) a\n- **R12** (approved) b\n\n## Open questions\n\n- Q7: May R12 go?\n',
		)
		read({ text: 'R1: V7 a', label: 'unmet' })
		edit()
		expect(rounds(target())).toMatchObject({ findings: [], round: 1 })
	})
	it('E6: closed gives the failed rounds of the counts that ended, in this review', () => {
		run(1, 1, 0)
		expect(rounds(target()).closed).toBeUndefined()
		edit()
		expect(rounds(target())).toMatchObject({ failed: 0, closed: 2 })
		run(1, 1)
		expect(rounds(target())).toMatchObject({
			failed: 2,
			closed: 2,
			found: '[case] none: C1 line 3; [case] none: C1 line 3',
		})
		run(0, 1)
		expect(rounds(target())).toMatchObject({ failed: 1, closed: 4 })
		expect(recordRound(target(), { council: '#9 Q50', as: 'more-rounds' })).toMatchObject({ failed: 0, closed: 5 })
		// The cell an earlier version keeps through its rounds, and in columns it knows.
		expect(text()).toContain('| closed counts: 5 failed |')
	})
	it('E6: a count that stopped ends the same way', () => {
		stopped(2)
		answer()
		edit()
		expect(read()).toMatchObject({ passed: true, failed: 2 })
		edit()
		expect(rounds(target())).toMatchObject({ findings: [], round: 1, stop: false, closing: false })
		expect(rounds(target()).council).toBeUndefined()
		expect(read(...cases(1))).toMatchObject({ findings: [1], failed: 1, stop: false, closing: false })
		expect(text()).not.toContain('answered')
	})
	it('E7: a readiness row needs a last reading that left nothing to answer', () => {
		expect(ready).toThrow(/no round/)
		run(2)
		expect(ready).toThrow(/left 2 finding/)
		run(0)
		expect(ready()).toBe('haiku')
	})
	it('E7: a first round that leaves nothing makes the spec ready with no closing read', () => {
		expect(read()).toMatchObject({ passed: true, closing: false, next: expect.stringMatching(/no round is needed/) })
		expect(ready()).toBe('haiku')
	})
	it('E10: a round with only wording passes, and its fix gets a closing read before the spec is ready', () => {
		edit()
		expect(read(wording)).toMatchObject({ findings: [0], passed: true, closing: false })
		edit()
		expect(rounds(target())).toMatchObject({
			editedSince: true,
			closing: true,
			next: expect.stringMatching(/^a closing read is due/),
		})
		expect(ready).toThrow(/edited after/)
		read(wording)
		expect(ready()).toBe('haiku')
	})
	it('E13: each finding keeps its label, and only what the agent has to answer fails a round', () => {
		edit()
		const all: Finding[] = [
			{ text: 'none: C1; one', label: 'case' },
			{ text: 'none: C2', label: 'data-case' },
			{ text: 'none: C3', label: 'fault' },
			{ text: 'none: C4', label: 'unmet' },
			{ text: 'none: C5', label: 'inside' },
			{ text: 'none: C6', label: 'wording' },
		]
		expect(read(...all)).toMatchObject({
			findings: [3],
			left: '[case] none: C1, one; [data-case] none: C2; [fault] none: C3; [unmet] none: C4; [inside] none: C5; [wording] none: C6',
		})
		edit()
		expect(read(...all.slice(3))).toMatchObject({ findings: [3, 0], passed: true })
	})
	it('E13: a case that waits for the Council fails no round, and holds the spec back until its answer is read', () => {
		edit()
		expect(read(asked)).toMatchObject({
			findings: [0],
			failed: 0,
			waiting: ['Q5'],
			next: expect.stringMatching(/waits for the Council on Q5/),
		})
		expect(ready).toThrow(/left 1 finding/)
		// The Council's answer goes into the spec, and its question out.
		writeFileSync(
			join(root, SPEC),
			'# Archive\n\nA branch never merged is refused.\n\n## Open questions\n\n- None open.\n',
		)
		expect(ready).toThrow(/left 1 finding/)
		expect(rounds(target())).toMatchObject({ closing: true })
		read()
		expect(rounds(target()).waiting).toBeUndefined()
		expect(ready()).toBe('haiku')
	})
	describe('E13: a finding that waits for the Council stays in view until it is answered', () => {
		const spec = (body: string, ...questions: string[]) =>
			writeFileSync(
				join(root, SPEC),
				`# Archive\n\n${body}\n\n## Open questions\n\n${questions.map((q) => `- ${q}\n`).join('')}`,
			)
		const Q5 = 'Q5: Refuse it, or warn?'
		const waits = { waiting: ['Q5'], next: expect.stringMatching(/Q5/), left: expect.stringContaining(asked.text) }

		it('in a review that passes: after each later round, then gone once answered, with a closing read of the answer', () => {
			spec('one', Q5)
			expect(read(asked, ...cases(1))).toMatchObject({ findings: [1], unchanged: true, ...waits })
			spec('two', Q5)
			expect(rounds(target())).toMatchObject({ next: expect.stringMatching(/^round 2 may start.*Q5/) })
			expect(read()).toMatchObject({ findings: [1, 0], passed: true, ...waits })
			expect(ready).toThrow(/left 1 finding/)
			spec('three', Q5)
			expect(rounds(target())).toMatchObject({ closing: true, ...waits })
			expect(read(wording)).toMatchObject({
				passed: true,
				...waits,
				left: '[data-case] Q5: none: C4 R9 a branch never merged; [wording] none: C4 R4 says it twice',
			})
			// Only the round that found it adds it to what the count found.
			expect(text().match(/Q5: none: C4 R9/g)).toHaveLength(2)
			spec('three, and a branch never merged is refused', 'None open.')
			const answered = rounds(target())
			expect(answered).toMatchObject({ closing: true, next: expect.stringMatching(/^a closing read is due/) })
			expect(answered.waiting).toBeUndefined()
			expect(answered.next).not.toContain('Q5')
			expect(ready).toThrow()
			const last = read()
			expect(last).toMatchObject({ passed: true, next: expect.stringMatching(/no round is needed/) })
			expect(last.left).toBeUndefined()
			expect(ready()).toBe('haiku')
		})
		it('in a review that stops: at the stop, after answers to the rest, then gone once answered', () => {
			set(1)
			spec('one', Q5)
			read(asked, ...cases(1))
			spec('two', Q5)
			expect(rounds(target())).toMatchObject({ closing: true, ...waits })
			expect(read(...cases(1))).toMatchObject({ stop: true, ...waits, next: expect.stringMatching(/^stop.*Q5/) })
			// The Council answers the other one only.
			spec('three', Q5)
			expect(recordRound(target(), { council: '#9 Q50', as: 'answers' })).toMatchObject({ closing: true, ...waits })
			expect(read()).toMatchObject({ stop: true, passed: false, ...waits })
			spec('three, and a branch never merged is refused', 'None open.')
			const answered = recordRound(target(), { council: '#9 Q51', as: 'answers' })
			expect(answered).toMatchObject({ closing: true, stop: false })
			expect(answered.waiting).toBeUndefined()
			expect(read()).toMatchObject({ passed: true, stop: false })
			expect(ready()).toBe('haiku')
		})
		it('in a new count, which starts with no round and no rethink', () => {
			spec('one', Q5)
			for (const as of ['more-rounds', 'direction'] as const) {
				read(asked, ...cases(1))
				spec(`fixed for ${as}`, Q5)
				const again = recordRound(target(), { council: '#9 Q50', as })
				expect(again).toMatchObject({ findings: [], failed: 0, grade: 'all', ...waits })
				expect(again.left).toBe('[data-case] Q5: none: C4 R9 a branch never merged')
			}
			expect(read()).toMatchObject({ findings: [0], ...waits })
		})
		it('once when a later reading returns it again', () => {
			spec('one', Q5)
			read(asked)
			spec('two', Q5)
			expect(read({ text: 'Q5: none: C4 R9 as before', label: 'data-case' })).toMatchObject({
				waiting: ['Q5'],
				left: '[data-case] Q5: none: C4 R9 as before',
			})
			spec('three', Q5)
			// What is not to answer takes the place of nothing.
			expect(read({ text: 'Q5: none: C3 the question is loosely worded', label: 'wording' })).toMatchObject({
				waiting: ['Q5'],
				left: '[data-case] Q5: none: C4 R9 as before; [wording] Q5: none: C3 the question is loosely worded',
			})
		})
		it('among what the Council accepts, and not when it only kept the question open', () => {
			spec('one', Q5)
			read(asked, ...cases(1))
			spec('two', Q5)
			read(...cases(1))
			spec('two', "Q5: (kept open by the Council's choice) Refuse it?", "Q8: (kept open by the Council's choice) How?")
			const by = '#9 Q50'
			expect(() => judgeCell(target(), 'haiku', ['Q5', 'Q8'], { by, left: ['Q8'] })).toThrow(/each of the 2/)
			expect(acceptance(judgeCell(target(), 'haiku', ['Q5', 'Q8'], { by, left: ['Q5', 'Q8'] }))?.left).toEqual([
				'Q5',
				'Q8',
			])
			expect(rounds(target()).waiting).toBeUndefined()
			recordRound(target(), rethink)
			spec('three', "Q5: (kept open by the Council's choice) Refuse it?")
			expect(read().waiting).toBeUndefined()
			expect(ready()).toBe('haiku')
		})
	})
	it('E13: a case under a question the Council kept open is recorded, and neither waits nor is to answer', () => {
		run(1, 1)
		recordRound(target(), rethink)
		const body =
			"# Archive\n\nkept\n\n## Open questions\n\n- Q5: (kept open by the Council's choice) Refuse it, or warn?\n"
		writeFileSync(join(root, SPEC), body)
		const state = read(asked)
		expect(state).toMatchObject({
			findings: [1, 1, 0],
			passed: true,
			left: "[data-case, stands: the question is kept open by the Council's choice] Q5: none: C4 R9 a branch never merged",
		})
		expect(state.waiting).toBeUndefined()
		expect(ready()).toBe('haiku')
	})
	it('E13: a finding waits only under a question the spec holds open', () => {
		edit()
		for (const q of ['Q6', 'Q7'])
			expect(() => read({ text: `${q}: none: C4 R9`, label: 'case' })).toThrow(new RegExp(`${q} is no question`))
		expect(() => text()).toThrow()
	})
	it('E12: the statements moved out and waiting for a code spec are given to the next round', () => {
		expect(rounds(target()).moved).toBeUndefined()
		writeFileSync(
			join(root, '.agents/spec/archive/for-code.md'),
			'# For the code spec\n\n- held R2 (assumed) writes in order\n',
		)
		expect(rounds(target()).moved).toEqual(['R2 (assumed) writes in order'])
	})
	it("E8: findings left are accepted only with the Council's word and each kept as an open question", () => {
		run(2)
		const by = '#9 Q50'
		expect(() => judgeCell(target(), 'haiku', ['Q5', 'Q6'], { by: ' ', left: ['Q5', 'Q6'] })).toThrow(
			/where the Council/,
		)
		expect(() => judgeCell(target(), 'haiku', ['Q5'], { by, left: ['Q5', 'Q6'] })).toThrow(/not kept open.*Q6/)
		expect(() => judgeCell(target(), 'haiku', ['Q5', 'Q6'], { by, left: ['Q5', 'Q5'] })).toThrow(/each of the 2/)
		expect(() => judgeCell(target(), 'haiku', ['Q5'], { by, left: ['Q5'] })).toThrow(/each of the 2/)
		expect(() => judgeCell(target(), 'haiku; accepted by the Council', [])).toThrow(/--accepted-by/)
		const cell = judgeCell(target(), 'haiku', ['Q1', 'Q5', 'Q6'], { by, left: ['Q5', 'Q6'] })
		expect(cell).toBe('haiku; findings left: Q5, Q6; accepted by the Council: #9 Q50')
		expect(acceptance(cell)).toEqual({ left: ['Q5', 'Q6'], by })
		expect(acceptance('haiku')).toBeUndefined()
		run(0)
		expect(() => judgeCell(target(), 'haiku', ['Q5'], { by, left: ['Q5'] })).toThrow(/left none/)
	})
	it('E8: once the review stopped, the Council accepts a spec with nothing left, with no question', () => {
		const accept = (...left: string[]) => judgeCell(target(), 'haiku', ['Q5'], { by: council, left })
		stopped(1)
		answer()
		expect(() => accept()).toThrow(/closing read is due/)
		edit()
		expect(read()).toMatchObject({ passed: true, stop: false })
		expect(() => accept('Q5')).toThrow(/left none/)
		expect(() => judgeCell(target(), 'haiku', [], { by: ' ', left: [] })).toThrow(/where the Council/)
		recordReader(target(), 'haiku')
		const cell = accept()
		expect(cell).toBe('haiku; accepted by the Council: #9 Q50')
		expect(acceptance(cell)).toEqual({ left: [], by: council })
		expect(() => judgeCell(target(), cell, [])).toThrow(/--accepted-by/)
		// The end of the count waits for a round, and text no judge has read is not accepted.
		edit()
		expect(() => accept()).toThrow(/no judge has read all of it/)
		expect(read()).toMatchObject({ findings: [0] })
		expect(() => accept()).toThrow(/left none/)
	})
	it('E8: a review that never stopped in its count takes no acceptance with nothing left', () => {
		const accept = () => judgeCell(target(), 'haiku', [], { by: council, left: [] })
		const never = /or whose review stopped, and the last reading left none/
		run(0)
		expect(accept).toThrow(never)
		// The stop belongs to the count that more rounds gave way to.
		stopped(1)
		recordRound(target(), { council, as: 'more-rounds' })
		writeFileSync(join(root, SPEC), '# Archive\n\nOne.\n\n## What\n\nWhy.\n')
		expect(read()).toMatchObject({ passed: true, readerDue: true })
		expect(accept).toThrow(never)
	})
	it('E8: once a pass ends a count that stopped, the next count takes no acceptance with nothing left', () => {
		stopped(1)
		answer()
		edit()
		expect(read()).toMatchObject({ passed: true })
		edit()
		expect(read()).toMatchObject({ passed: true, findings: [0] })
		expect(() => judgeCell(target(), 'haiku', [], { by: council, left: [] })).toThrow(/whose review stopped/)
	})
	it('E8: after the answers, an acceptance of what is left waits for their closing read', () => {
		stopped(1)
		answer()
		expect(() => judgeCell(target(), 'haiku', ['Q5'], { by: council, left: ['Q5'] })).toThrow(/closing read is due/)
	})
	it('E8: with something left, an acceptance needs its questions, also once the review stopped', () => {
		stopped(1)
		expect(() => judgeCell(target(), 'haiku', ['Q5'], { by: council, left: [] })).toThrow(/each of the 1/)
	})
	it('E8: an accepted row of a review that stopped names each intent item the reader has not read as it stands', () => {
		const spec = (goal: string, ...nonGoals: string[]) =>
			writeFileSync(
				join(root, SPEC),
				`# Archive\n\nOne.\n\n## What\n\nWhy.\n\n## Goals\n\n- **G1** (decided) ${goal}\n\n## Non-goals\n\n${nonGoals.join('\n\n')}\n`,
			)
		const accept = () => judgeCell(target(), 'haiku', [], { by: council, left: [] })
		set(1)
		spec('keep it', '- **N1** (decided) a fork')
		recordReader(target(), 'haiku')
		read(...cases(1))
		spec('keep it.', '- **N1** (decided) a fork')
		read(...cases(1))
		answer()
		spec('keep all of it', 'Not a mirror; nor, ever, a sync of one.')
		read()
		const cell = accept()
		expect(cell).toBe(
			'haiku; intent the reader has not read: Goals:G1, Non-goals "Not a mirror nor ever a sync", Non-goals:N1 (removed); accepted by the Council: #9 Q50',
		)
		expect(acceptance(cell)).toEqual({ left: [], by: council })
	})
	it('E8: a last fix that no judge has read is not accepted', () => {
		run(1, 1, 1, 1, 1, 1)
		const accept = { by: '#9 Q50', left: ['Q5'] }
		expect(() => judgeCell(target(), 'haiku', ['Q5'], accept)).toThrow(/closing read is due/)
		run(1)
		expect(acceptance(judgeCell(target(), 'haiku', ['Q5'], accept))).toEqual(accept)
	})
	it('E8: an acceptance passes over the questions it wrote, and refuses any other edit no judge has read', () => {
		const accept = { by: '#9 Q50', left: ['Q5'] }
		const body = (more: string, question: string) =>
			writeFileSync(
				join(root, SPEC),
				`# Archive\n\n${more}\n\n## Open questions\n\n- ${question}\n\n## References\n\nr\n`,
			)
		body('one', 'None open.')
		read(...cases(1))
		body('one', 'Q5: kept open')
		expect(judgeCell(target(), 'haiku', ['Q5'], accept)).toContain('findings left: Q5')
		body('two', 'Q5: kept open')
		expect(() => judgeCell(target(), 'haiku', ['Q5'], accept)).toThrow(/no judge has read all of it/)
		// A section after the open questions is read too.
		body('one', 'Q5: kept open')
		writeFileSync(join(root, SPEC), readFileSync(join(root, SPEC), 'utf8').replace('\nr\n', '\ns\n'))
		expect(() => judgeCell(target(), 'haiku', ['Q5'], accept)).toThrow(/no judge has read all of it/)
		// Neither the graded text nor the commit is there, so nothing says what the judge read.
		body('one', 'Q5: kept open')
		writeFileSync(
			join(root, FILE),
			text().replace(/\| [0-9a-f]{12} \| (\S+) \| [0-9a-f]+ \|/, '| 000000000000 | $1 | 0000000 |'),
		)
		expect(() => judgeCell(target(), 'haiku', ['Q5'], accept)).toThrow(/no judge has read all of it/)
	})
	it('E8: an acceptance takes no text under Open questions that no judge read, but the questions it names', () => {
		const body = (...lines: string[]) =>
			writeFileSync(join(root, SPEC), `# Archive\n\none\n\n## Open questions\n\n${lines.join('\n')}\n`)
		const accept = (...left: string[]) => judgeCell(target(), 'haiku', left, { by: council, left })
		const unread = /no judge has read all of it/
		set(1)
		body('None open.')
		read(...cases(1))
		body('None open.', '')
		read(...cases(1))
		body("- Q5: (kept open by the Council's choice) Warn?", '  Or refuse?')
		expect(accept('Q5')).toContain('findings left: Q5')
		body("- Q5: (kept open by the Council's choice) Warn?", '', 'Each branch is deleted.')
		expect(() => accept('Q5')).toThrow(unread)
		body("- Q5: (kept open by the Council's choice) Warn?", '- Q6: Each branch is deleted.')
		expect(() => accept('Q5')).toThrow(unread)
		answer()
		body('None open.')
		read()
		expect(accept()).toContain('accepted by the Council')
		body('Each branch is deleted.')
		expect(() => accept()).toThrow(unread)
		// Its read is one more of the same count, after which the acceptance is taken.
		expect(() => accept()).toThrow(/have a judge make the closing read/)
		read()
		expect(accept()).toContain('accepted by the Council')
	})
	it.each([
		['adding a question', '- Q5: Warn?\n- Q8: Each branch is deleted?'],
		['rewording a question', '- Q5: Delete each branch?'],
	])('E8: with nothing left, %s no judge read refuses the acceptance', (_, questions) => {
		const body = (q: string) => writeFileSync(join(root, SPEC), `# Archive\n\none\n\n## Open questions\n\n${q}\n`)
		stopped(1)
		answer()
		body('- Q5: Warn?')
		read()
		const accept = () => judgeCell(target(), 'haiku', [], { by: council, left: [] })
		expect(accept()).toContain('accepted')
		body(questions)
		expect(accept).toThrow(/no judge has read all of it/)
	})
	it.each([
		['whose graded text git dropped', false],
		['with CRLF lines under core.autocrlf', true],
	])('E8: with nothing left, a spec no one edited is accepted %s', (_, crlf) => {
		const spec = (body: string) => {
			const lines = `# Archive\n\n${body}\n\n## Open questions\n\n- None open.\n`
			writeFileSync(join(root, SPEC), crlf ? lines.replaceAll('\n', '\r\n') : lines)
		}
		if (crlf) git('config', 'core.autocrlf', 'true')
		stopped(1)
		answer()
		spec('read')
		read()
		if (!crlf) {
			const blob = git('hash-object', SPEC).trim()
			rmSync(join(root, '.git/objects', blob.slice(0, 2), blob.slice(2)), { force: true })
		}
		const accept = () => judgeCell(target(), 'haiku', [], { by: council, left: [] })
		expect(accept()).toContain('accepted')
		spec('edited')
		expect(accept).toThrow(/no judge has read all of it/)
	})
	it('E8: with something left, the questions an acceptance wrote are passed over also with CRLF lines', () => {
		git('config', 'core.autocrlf', 'true')
		const spec = (q: string) =>
			writeFileSync(join(root, SPEC), `# Archive\r\n\r\none\r\n\r\n## Open questions\r\n\r\n- ${q}\r\n`)
		spec('None open.')
		read(...cases(1))
		spec("Q5: (kept open by the Council's choice) Warn?")
		expect(judgeCell(target(), 'haiku', ['Q5'], { by: council, left: ['Q5'] })).toContain('findings left: Q5')
	})
	it('E8: an acceptance refused for an edit names a way that works, by where the review stands', () => {
		const accept = (...left: string[]) => judgeCell(target(), 'haiku', left, { by: council, left })
		stopped(1)
		const stop = readFileSync(join(root, SPEC), 'utf8')
		edit()
		// No round may run at a stop.
		expect(() => accept('Q5')).toThrow(/take the edit out.*--as answers/)
		writeFileSync(join(root, SPEC), stop)
		expect(accept('Q5')).toContain('accepted')
		// The way it names: the Council's answers, their closing read, then the acceptance.
		edit()
		answer()
		read()
		expect(accept()).toContain('accepted')
		const passed = readFileSync(join(root, SPEC), 'utf8')
		edit()
		expect(() => accept()).toThrow(/take the edit out.*starts a new count.*without --accepted-by/)
		writeFileSync(join(root, SPEC), passed)
		expect(accept()).toContain('accepted')
		edit()
		read()
		expect(ready()).toBe('haiku')
	})
	it('E9: a round is refused while the spec reads as the last one graded it, unless that one left nothing', () => {
		run(2)
		expect(rounds(target())).toMatchObject({ unchanged: true, next: expect.stringMatching(/^refused.*answer it/) })
		expect(() => read()).toThrow(/has not changed/)
		edit()
		expect(rounds(target())).toMatchObject({ unchanged: false, next: 'round 2 may start' })
		read()
		expect(rounds(target())).toMatchObject({ unchanged: false })
	})
	it('E9: the last failed round is answered before its closing read, which an unchanged text does not get', () => {
		run(1, 1, 1, 1, 1, 1)
		expect(rounds(target())).toMatchObject({ unchanged: true, next: expect.stringMatching(/^refused/) })
		expect(() => read()).toThrow(/has not changed/)
	})
	it('E15: a program fault where the text stands fails no round and calls for no other', () => {
		edit()
		expect(read({ text: 'none: R5 keeps the first date', label: 'fault' })).toMatchObject({
			findings: [1],
			unchanged: true,
		})
		const state = recordRound(target(), { stands: 1, why: 'the program is wrong; [R5] is right' })
		expect(state).toMatchObject({ findings: [0], failed: 0, passed: true, unchanged: false, closing: false })
		expect(state.left).toBe('[fault, stands: the program is wrong, [R5) is right] none: R5 keeps the first date')
		expect(ready()).toBe('haiku')
	})
	it('E15: any other finding is contested, so the text stands only where the Council ruled so', () => {
		edit()
		read(...cases(2), wording)
		const stands = (n: number, approvedBy?: string, why = 'the words say it') =>
			recordRound(target(), { stands: n, why, approvedBy })
		expect(() => stands(1)).toThrow(/contested/)
		expect(() => stands(1, '#9 Q50', ' ')).toThrow(/--why/)
		for (const n of [0, 4, Number.NaN]) expect(() => stands(n, '#9 Q50')).toThrow(/1 to 3/)
		expect(() => stands(3, '#9 Q50')).toThrow(/not to answer/)
		expect(stands(1, '#9 Q50')).toMatchObject({ findings: [1], passed: false, unchanged: true })
		expect(() => stands(1, '#9 Q50')).toThrow(/not to answer/)
		expect(stands(2, '#9 Q51')).toMatchObject({ findings: [0], passed: true })
	})
	it.each([
		['data-case', /contested/],
		['inside', /not to answer/],
	] as const)("E15: the text of a %s finding does not stand on the agent's word", (label, why) => {
		edit()
		read({ text: 'none: C5 a', label })
		const before = text()
		expect(() => recordRound(target(), { stands: 1, why: 'it is right' })).toThrow(why)
		expect(text()).toBe(before)
	})
	it('E15, E5: at the first stop, a case for the Council in the read leaves the agent nothing to rule on', () => {
		set(1)
		run(1)
		edit()
		expect(read({ text: 'none: R5', label: 'fault' }, asked)).toMatchObject({ stop: true, waiting: ['Q5'] })
		expect(() => recordRound(target(), { stands: 1, why: 'it is right' })).toThrow(/the review stopped/)
	})
	it("E16: in the closing read of the Council's answers, a case for the agent does not stop the review", () => {
		run(1, 1, 1, 1, 1, 1, 1)
		recordRound(target(), { council: '#9 Q50', as: 'answers' })
		edit()
		expect(read(...cases(1))).toMatchObject({ stop: false, unchanged: true })
		expect(ready).toThrow(/left 1 finding/)
		edit()
		expect(rounds(target())).toMatchObject({ closing: true, failed: 6 })
		expect(read({ text: 'none: R5', label: 'fault' })).toMatchObject({ stop: false })
		expect(recordRound(target(), { stands: 1, why: 'the program is wrong' })).toMatchObject({ passed: true })
	})
	it('E16: a case for the Council in the closing read of its answers stops the review again', () => {
		run(1, 1, 1, 1, 1, 1, 1)
		recordRound(target(), { council: '#9 Q50', as: 'answers' })
		edit()
		expect(read(asked)).toMatchObject({ stop: true, waiting: ['Q5'] })
		writeFileSync(join(root, SPEC), '# Archive\n\nA branch never merged is refused.\n')
		recordRound(target(), { council: '#9 Q51', as: 'answers' })
		expect(read()).toMatchObject({ passed: true })
	})
	it('E16: after the answers a rethink is due at the second failed read, and the fourth stops the review', () => {
		stopped(6)
		answer()
		expect(run(1)).toMatchObject({ stop: false, rethinkDue: false })
		const second = run(1)
		expect(second).toMatchObject({ stop: false, rethinkDue: true, next: expect.stringMatching(/^refused/) })
		expect(second?.found).toContain('C1 line 3')
		edit()
		const before = text()
		expect(() => read()).toThrow(/^refused/)
		expect(text()).toBe(before)
		const rethought = recordRound(target(), rethink)
		expect(rethought).toMatchObject({ rethinkDue: false, closing: true, failed: 6 })
		expect(rethought.rethinks).toHaveLength(3)
		expect(() => recordRound(target(), rethink)).toThrow(/follows each second/)
		expect(run(1)).toMatchObject({ stop: false, rethinkDue: false })
		const fourth = run(1)
		expect(fourth).toMatchObject({
			stop: true,
			rethinkDue: false,
			todo: [{ do: expect.stringMatching(/^the Council answers it/) }],
			next: expect.stringMatching(/^stop/),
		})
		expect(fourth?.next).not.toMatch(/answer the others yourself/)
		edit()
		expect(() => read()).toThrow(/^stop/)
	})
	it.each([
		[1, 1, []],
		[2, 2, []],
		[3, 3, [2]],
		[4, 4, [2]],
		[10, 4, [2]],
	])(
		'E16: with specReviewRounds at %i, the reads of the answers stop at failure %i, with rethinks due after %j',
		(limit, stops, due) => {
			stopped(limit)
			answer()
			const after: number[] = []
			for (let n = 1; n <= stops; n++) {
				const state = run(1)
				expect(state?.stop).toBe(n === stops)
				if (state?.rethinkDue) after.push(n)
			}
			expect(after).toEqual(due)
		},
	)
	it('E16: each answer of the Council starts the count of failed reads, and of their rethinks, again', () => {
		stopped(6)
		for (let cycle = 0; cycle < 2; cycle++) {
			answer()
			expect(run(1, 1)).toMatchObject({ rethinkDue: true })
			expect(run(1, 1)).toMatchObject({ stop: true })
		}
		answer()
		// A stop for the Council's case after one failure, then again a full count.
		expect(run(1)).toMatchObject({ stop: false })
		edit()
		expect(read(asked)).toMatchObject({ stop: true })
		const refused = (more: string) => {
			writeFileSync(join(root, SPEC), `# Archive\n\nIt is refused${more}.\n`)
			return read(...cases(1))
		}
		answer()
		expect(refused('')).toMatchObject({ stop: false, rethinkDue: false })
		expect(refused(' always')).toMatchObject({ stop: false, rethinkDue: true })
	})
	it('E16: a failed read whose finding stands is no failure, also once its rethink is recorded', () => {
		stopped(6)
		answer()
		run(1)
		edit()
		expect(read({ text: 'none: R5', label: 'fault' })).toMatchObject({ rethinkDue: true })
		recordRound(target(), rethink)
		expect(recordRound(target(), { stands: 1, why: 'it is right' })).toMatchObject({ passed: true, rethinkDue: false })
		expect(text()).toContain('| 1, answered, 1, 0, rethought |')
	})
	it("E5, E16: the Council's answers are refused after a failed read of them that did not stop the review", () => {
		stopped(6)
		answer()
		const refused = () => {
			const before = text()
			expect(answer).toThrow(/did not stop/)
			expect(text()).toBe(before)
		}
		expect(run(1)).toMatchObject({ stop: false, rethinkDue: false })
		refused()
		expect(run(1)).toMatchObject({ stop: false, rethinkDue: true })
		refused()
		recordRound(target(), rethink)
		expect(rounds(target())).toMatchObject({ stop: false, rethinkDue: false, closing: true })
		refused()
	})
	it("E15: at the last failed read of the answers all is the Council's, so the agent rules on nothing", () => {
		stopped(1)
		answer()
		edit()
		expect(read({ text: 'none: R5', label: 'fault' })).toMatchObject({ stop: true })
		expect(() => recordRound(target(), { stands: 1, why: 'it is right' })).toThrow(/the review stopped/)
		expect(answer()).toMatchObject({ stop: false, closing: true })
	})
	it('E20: an inside or wording finding of the last failed read of the answers is left as it is', () => {
		stopped(1)
		answer()
		edit()
		expect(read(...cases(1), wording).todo?.[1]?.do).toMatch(/leave the statement as it is/)
	})
	it.each([
		[1, []],
		[2, []],
		[3, [2]],
		[10, [2, 4, 6, 8]],
	])('E17: with specReviewRounds at %i, a rethink is due after the failed rounds %j', (limit, due) => {
		set(limit)
		const after: number[] = []
		for (let n = 1; n <= limit; n++) {
			const state = run(1)
			expect(state).toMatchObject({ failed: n, limit, limitFrom: 'repo', stop: false, closing: n === limit })
			if (state?.rethinkDue) after.push(n)
		}
		expect(after).toEqual(due)
		expect(run(1)).toMatchObject({ failed: limit, stop: true })
	})
	describe('what a finding says of itself', () => {
		/** A spec with statements in more than one state, and a question that waits for the Council. */
		const body = (words = 'fast enough') =>
			writeFileSync(
				join(root, SPEC),
				`# Archive\n\n## Criteria\n\n- **R1** (assumed) a run is ${words}.\n  <!-- ail -->\n- **R2** (decided) a run writes in order.\n  <!-- ail -->\n- **R3** (assumed) runs take turns.\n  <!-- ail -->\n\n## Open questions\n\n- Q5: Refuse it, or warn? Recommend: warn.\n`,
			)
		const inside: Finding = { text: 'R2, R3: C7 the order is only how it works', label: 'inside' }
		const says = (label: Finding['label'], text: string): Finding => ({ label, text })
		const todo = () => rounds(target()).todo

		it('E19: a finding begins with the statements it is on, each one of the spec or moved out of it, or with none', () => {
			body()
			for (const [text, why] of [
				['C4 R1 names no bound', /begins with the statement/],
				['C4: R1 names no bound', /begins with the statement/],
				['Q5: C4 R1 names no bound', /begins with the statement/],
				['R9: C4 names no bound', /has no R9/],
				['R1: Q5: C4 names no bound', /comes first/],
				['Q5: R1: Q5: C4 names no bound', /comes first/],
				['Q5, Q6: R1: C4 names no bound', /begins with the statement/],
				['R1, R9: C4 names no bound', /has no R9/],
			] as const)
				expect(() => read(says('case', text)), text).toThrow(why)
			expect(() => text()).toThrow()
			writeFileSync(join(root, '.agents/spec/archive/for-code.md'), '# For the code spec\n\n- held R8 (assumed) x\n')
			const all = [says('case', 'R1, R2: C4 a'), says('data-case', 'Q5: R3: C4 b'), says('case', 'none: C6 c')]
			expect(read(...all, says('case', 'R8: C6 d'))).toMatchObject({
				findings: [3],
				left: '[case] R1, R2: C4 a; [data-case] Q5: R3: C4 b; [case] none: C6 c; [case] R8: C6 d',
				waiting: ['Q5'],
			})
			expect(todo()?.map((t) => t.on)).toEqual([['R1', 'R2'], ['R3'], undefined, ['R8']])
		})
		it('E20: todo says what each finding calls for, with the whole question of one that waits', () => {
			body()
			read(
				says('case', 'R1: C4 a'),
				says('fault', 'R1: V7 b'),
				says('data-case', 'Q5: none: C4 c'),
				says('unmet', 'R2: C4 d'),
				inside,
				says('wording', 'R1: C3 e'),
			)
			expect(todo()).toMatchObject([
				{ finding: 1, do: expect.stringMatching(/^answer it yourself.*make the statement exact/) },
				{ finding: 2, do: expect.stringMatching(/^answer it yourself.*the text stands/) },
				{
					finding: 3,
					do: expect.stringMatching(/waits for the Council.*recommendation/),
					question: 'Q5: Refuse it, or warn? Recommend: warn.',
				},
				{ finding: 4, do: expect.stringMatching(/for the build/) },
				{ finding: 5, do: expect.stringMatching(/approve moving R2 .*take R3 out with hold/) },
				{ finding: 6, do: 'reword the statement' },
			])
			recordRound(target(), { stands: 2, why: 'it is right' })
			expect(todo()?.map((t) => t.finding)).toEqual([1, 3, 4, 5, 6])
		})
		it('E20: an inside or wording finding is acted on after a first round, also once a closing read is due, and left after a closing read', () => {
			body()
			read(inside)
			body('quick')
			expect(rounds(target())).toMatchObject({ closing: true, todo: [{ do: expect.stringMatching(/hold/) }] })
			expect(read(inside)).toMatchObject({
				passed: true,
				todo: [{ do: expect.stringMatching(/leave the statement as it is/) }],
			})
			body('swift')
			// That count ended, so this is a first round, whose inside findings are acted on.
			expect(read(inside, says('case', 'R1: C4 a')).todo?.[0]?.do).toMatch(/hold/)
		})
		it('E20: a finding of an earlier version, which names no statement, goes by the ones its text names', () => {
			body()
			oldRow('0')
			writeFileSync(
				join(root, FILE),
				text().replace('[outcome] C4 R10; C4 R11', '[inside] C7 R2: the order; [inside] C7 R3: x'),
			)
			expect(todo()).toMatchObject([
				{ do: expect.stringMatching(/^ask the Council.*moving R2 /) },
				{ do: expect.stringMatching(/^take R3 out with hold/) },
			])
		})
		it('E18, E20: a finding of an earlier version is to answer whatever label the agent of that version gave it', () => {
			body()
			oldRow('1')
			writeFileSync(join(root, FILE), text().replace('[outcome] C4 R10; C4 R11', '[mechanics] C7 R3: the order'))
			expect(todo()).toMatchObject([{ finding: 1, do: expect.stringMatching(/^answer it yourself/) }])
		})
		it('E20: an inside or wording finding on no statement goes by the text it names, since hold takes statements', () => {
			body()
			writeFileSync(join(root, SPEC), `${readFileSync(join(root, SPEC), 'utf8')}\n### **UC1** — Run it (A1)\n`)
			read(says('inside', 'UC1: C7 a'), says('inside', 'none: C7 b'), says('wording', 'none: C3 c'))
			expect(todo()?.map((t) => t.do)).toEqual([
				expect.stringMatching(/^take the detail out of the text/),
				expect.stringMatching(/^take the detail out of the text/),
				'reword the text it names',
			])
		})
		it('E20: a statement already taken out calls for nothing more', () => {
			body()
			read(says('inside', 'R3: C7 a'), says('case', 'R3: C4 b'))
			writeFileSync(join(root, SPEC), readFileSync(join(root, SPEC), 'utf8').replace(/- \*\*R3.*\n.*\n/, ''))
			expect(todo()).toBeUndefined()
		})
		it('E20: a finding on two statements still calls for something while one of them is there', () => {
			body()
			read(says('case', 'R2, R3: C4 a'))
			writeFileSync(join(root, SPEC), readFileSync(join(root, SPEC), 'utf8').replace(/- \*\*R3.*\n.*\n/, ''))
			expect(todo()).toMatchObject([{ finding: 1, on: ['R2', 'R3'] }])
		})
		it('E20: an inside finding on a statement a review moved out calls for nothing', () => {
			body()
			writeFileSync(join(root, '.agents/spec/archive/for-code.md'), '# For the code spec\n\n- held R8 (assumed) x\n')
			read(says('inside', 'R8: C7 a'))
			expect(todo()).toBeUndefined()
		})
		it('E20: what waits keeps its number of left once the answers of the Council are recorded', () => {
			set(1)
			body()
			read(says('case', 'R1: C4 a'))
			body('quick')
			read(says('case', 'R1: C4 a'), says('data-case', 'Q5: R3: C4 b'))
			expect(recordRound(target(), { council: '#9', as: 'answers' }).todo).toMatchObject([{ finding: 2, on: ['R3'] }])
		})
		it("E20: all that is left at the stop is the Council's, and after its answers only what waits is", () => {
			set(2)
			body()
			read(says('case', 'R1: C4 a'))
			body('swift')
			read(says('case', 'R1: C4 a'))
			body('quick')
			expect(read(says('case', 'R1: C4 a'), inside)).toMatchObject({
				stop: true,
				todo: [{ do: expect.stringMatching(/^the Council answers it/) }, { do: expect.stringMatching(/leave the/) }],
			})
			expect(recordRound(target(), { council: '#9 Q50', as: 'answers' }).todo).toBeUndefined()
			body('done in 5 seconds')
			expect(read(says('case', 'R1: C4 which machine'), says('data-case', 'Q5: R3: C4 b'))).toMatchObject({
				stop: true,
				todo: [{ do: expect.stringMatching(/^answer it yourself.*limit/) }, { do: expect.stringMatching(/^it waits/) }],
			})
		})
	})
	it('E17: a count keeps the number it began with, and the next count takes the setting', () => {
		set(3, home)
		expect(run(1)).toMatchObject({ limit: 3, limitFrom: 'user' })
		set(9)
		expect(run(1, 1)).toMatchObject({ limit: 3, limitFrom: 'user', closing: true })
		expect(run(1)).toMatchObject({ stop: true })
		expect(recordRound(target(), { council: '#9 Q50', as: 'more-rounds' })).toMatchObject({
			limit: 9,
			limitFrom: 'repo',
		})
	})
	it('E18: a review an earlier version left goes on at the setting, with its rounds counted and its findings kept without a label', () => {
		set(8)
		oldRow('4, 3, 2, 2', 'rewording converges; always', 'it did not')
		expect(rounds(target())).toMatchObject({
			findings: [4, 3, 2, 2],
			limit: 8,
			stop: false,
			rethinkDue: true,
			left: '[outcome] C4 R10; C4 R11',
			rethinks: [{ assumption: 'rewording converges; always', showed: 'it did not' }],
		})
		recordRound(target(), rethink)
		edit()
		expect(read(...cases(1))).toMatchObject({ failed: 5, limit: 8, left: '[case] none: C1 line 3' })
		expect(text()).not.toMatch(/Sorted|outcome, mechanics/)
	})
	it('E18: a review an earlier version left with nothing to answer is still passed', () => {
		oldRow('0')
		expect(rounds(target())).toMatchObject({ passed: true, editedSince: true, closing: true })
	})
	it('E2: the command takes one entry a call, and `rounds` fails while the next round is refused', () => {
		const cwd = process.cwd()
		process.chdir(root)
		try {
			const at = ['--file', FILE, '--spec', '.agents/spec/archive']
			const record = (...entry: string[]) => commands.record(['round', ...at, ...entry])
			for (const bad of [
				[],
				['--none'],
				['--none', '--council', 'x', '--as', 'answers', '--judge', 'haiku'],
				['--none', '--case', 'C1', '--judge', 'haiku'],
				// E13: no finding without a label.
				['C1', '--judge', 'haiku'],
				['--finding', 'C1', '--judge', 'haiku'],
				['--stands', '1', '--assumption', 'x'],
				['--case', 'none: C1', '--judge', 'haiku', '--assumption', 'x', '--showed', 'y'],
				['--case', 'none: C1', '--judge', 'haiku', '--stands', '1', '--why', 'y'],
				['--why', 'x'],
				['--council', 'x'],
				['--council', 'x', '--as', 'yes'],
			])
				expect(() => record(...bad)).toThrow(UsageError)
			record('--case', 'none: C1', '--data-case', 'none: C2', '--judge', 'haiku')
			expect(() => commands.rounds(at)).toThrow(Failed)
			edit()
			expect(commands.rounds(at)).toMatchObject({
				round: 2,
				findings: [2],
				left: '[case] none: C1; [data-case] none: C2',
			})
			record('--fault', 'none: C1', '--judge', 'haiku')
			edit()
			expect(() => commands.rounds(at)).toThrow(Failed)
			record('--assumption', rethink.assumption, '--showed', rethink.showed)
			expect(commands.rounds(at)).toMatchObject({ round: 3, rethinkDue: false, rethinks: [rethink] })
			record('--fault', 'none: C9 line 4', '--inside', 'none: C8; line 5', '--judge', 'haiku')
			record('--stands', '1', '--why', 'the program is wrong')
			expect(commands.rounds(at)).toMatchObject({
				passed: true,
				left: '[fault, stands: the program is wrong] none: C9 line 4; [inside] none: C8, line 5',
			})
			edit()
			record('--unmet', 'none: C1', '--wording', 'none: C2', '--case', 'none: C3', '--judge', 'haiku')
			expect(() => record('--stands', '1', '--why', 'the words say it')).toThrow(/contested/)
			record('--stands', '1', '--why', 'the words say it', '--approved-by', '#9 Q50')
			expect(commands.rounds(at)).toMatchObject({
				passed: true,
				left: '[case, stands: the words say it, #9 Q50] none: C3; [unmet] none: C1; [wording] none: C2',
			})
		} finally {
			process.chdir(cwd)
		}
	})
})

it("E14: a round recorded from outside the project keeps the spec's text in the spec's repository", () => {
	edit()
	set(2)
	const outside = mkdtempSync(join(tmpdir(), 'rounds-outside-'))
	try {
		recordRound(
			{ root: outside, file: join(root, FILE), spec: join(root, SPEC) },
			{ findings: [{ text: 'none: C3 R2 traces to no goal', label: 'case' }], judge: 'opus' },
		)
		expect(rounds({ root: outside, file: join(root, FILE), spec: join(root, SPEC) }).limit).toBe(2)
		expect(text()).toContain(`| ${git('rev-parse', '--short', 'HEAD').trim()} |`)
		expect(git('cat-file', '-p', /[0-9a-f]{12}/.exec(text())?.[0] ?? '')).toContain('edit')
	} finally {
		rmSync(outside, { recursive: true, force: true })
	}
})
