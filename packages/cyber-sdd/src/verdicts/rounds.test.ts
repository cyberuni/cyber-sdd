import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Failed, UsageError } from '../skill-scripts/cli.js'
import { commands } from '../skill-scripts/rules.js'
import { acceptance, judgeCell, recordRound, rounds } from './rounds.js'

const FILE = '.agents/spec/archive/verdicts.md'
const SPEC = '.agents/spec/archive/README.md'
const rethink = { assumption: 'patching each finding converges', showed: 'each fix raised a new finding' }
/** The rethink with a label for each of the earlier findings, mechanics unless the test says otherwise. */
const sorted = (count: number, ...sort: string[]) => ({
	...rethink,
	sort: sort.length > 0 ? sort : Array<string>(count).fill('mechanics'),
})

let root: string
const target = () => ({ root, file: FILE, spec: join(root, SPEC) })
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })
/** Changes the spec, as a fix does, then records a round that left this many findings; one after another. */
const run = (...counts: number[]) => counts.map((n) => (edit(), round(n))).at(-1)
const round = (n: number) => {
	// After the rethink, each finding is labeled.
	const label = rounds(target()).note ? ('outcome' as const) : undefined
	const findings = Array.from({ length: n }, (_, i) => ({ text: `C${i + 1} line 3`, ...(label ? { label } : {}) }))
	return recordRound(target(), { findings, judge: 'haiku' })
}
let edits = 0
const edit = () => writeFileSync(join(root, SPEC), `# Archive\n\nedit ${edits++}\n`)
const text = () => readFileSync(join(root, FILE), 'utf8')

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'rounds-'))
	mkdirSync(join(root, '.agents/spec/archive'), { recursive: true })
	writeFileSync(join(root, SPEC), '# Archive\n\none\n')
	git('init', '-q')
	git('add', '-A')
	git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'spec')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('the rounds of a spec review', () => {
	it('E16: a fix to the record alone takes a round, which grades that fix', () => {
		const record = join(root, '.agents/spec/archive/changes.md')
		writeFileSync(record, '## R1\n\nserves UC1.\n')
		edit()
		round(1)
		expect(rounds(target()).next).toMatch(/has not changed/)
		writeFileSync(record, '## R1\n\nserves G2.\n')
		const { grade, unchanged } = rounds(target())
		expect(unchanged).toBe(false)
		const diff = execFileSync('sh', ['-c', grade], { cwd: root, encoding: 'utf8' })
		expect(diff).toContain('+serves G2.')
		expect(round(0)).toMatchObject({ passed: true })
		// A record edit after the pass undoes nothing: the statements read as graded.
		writeFileSync(record, '## R1\n\nserves G2 only.\n')
		expect(rounds(target()).editedSince).toBe(false)
	})
	it('E15: each round says what changed since the last commit, and the line the judge is told', () => {
		expect(rounds(target()).brief).toBeUndefined()
		writeFileSync(join(root, SPEC), '# Archive\n\n## Criteria\n\n- **R2** (derived) sorted.\n')
		expect(rounds(target())).toMatchObject({ changed: ['R2'], brief: expect.stringContaining('Changed: R2.') })
		recordRound(target(), { findings: [{ text: 'R2: C5, two readings' }], judge: 'haiku' })
		expect(rounds(target()).changed).toEqual(['R2'])
	})
	describe('which findings count when the spec holds a change', () => {
		const BASE =
			'# Archive\n\nNames.\n\n## Goals\n\n- **G1** (approved) branches move.\n- **N1** (decided) deleting.\n\n## Use cases\n\n### **UC1** — Archive\n\n- **Success:** listed.\n\n## Criteria\n\n- **R1** (derived) one each.\n- **R2** (derived) kept.\n\n## References\n\nnone\n'
		const spec = (from = '', to = '') => writeFileSync(join(root, SPEC), BASE.replace(from, to))
		const commit = () => git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qam', 'change')
		const record = (...findings: string[]) =>
			recordRound(target(), { findings: findings.map((text) => ({ text })), judge: 'haiku' })
		beforeEach(() => {
			spec()
			commit()
			spec('one each.', 'sorted.')
		})
		it('E17: counts one on a changed statement and keeps one on other text apart, whatever IDs it mentions', () => {
			expect(record('G1: no criterion answers the move, though R1 names one', 'R1: two readings')).toMatchObject({
				findings: [1],
				passed: false,
				left: 'R1: two readings',
				reported: 'G1: no criterion answers the move, though R1 names one',
			})
		})
		it('E17: a round whose findings are all on other text passes', () => {
			expect(record('G1: no criterion answers the move')).toMatchObject({ findings: [0], passed: true })
			expect(text()).toContain('G1: no criterion answers the move')
		})
		it('E17: a finding on a use case is on the field it names, and one that names none is refused when only some changed', () => {
			spec('listed.\n', 'listed once.\n- **Inputs:** each name.\n')
			commit()
			writeFileSync(
				join(root, SPEC),
				readFileSync(join(root, SPEC), 'utf8').replace('listed once.', 'listed twice.').replace('one each.', 'sorted.'),
			)
			// A field with no state is no statement, so the brief names it as a field.
			expect(rounds(target()).changed).toEqual(['R1', 'UC1 Success'])
			expect(record('UC1 Inputs: no empty list').findings).toEqual([0])
			expect(() => record('UC1: no empty list')).toThrow('touched only UC1 Success')
			expect(record('UC1 Success: vague').findings).toEqual([1])
		})
		it('E21: one the text before the change had too is kept apart as older, unless it conflicts with a settled one', () => {
			const older = (text: string) => recordRound(target(), { findings: [{ text, older: true }], judge: 'haiku' })
			expect(older('R1: nothing covers an empty list')).toMatchObject({
				findings: [0],
				passed: true,
				reported: '[older] R1: nothing covers an empty list',
			})
			expect(older('R1 conflicts with R2: both old').findings).toEqual([0])
			expect(older('R1 conflicts with N1: it deletes').findings).toEqual([1])
		})
		it('E22: the wording of an entry of the record file holds nothing, unless its statement is settled', () => {
			expect(record('record R1: it reads as if R2 went')).toMatchObject({ findings: [0], passed: true })
			expect(() => record('R1: C7, changes.md line 4 repeats line 2')).toThrow('open it as "record R1: ..."')
			expect(() => record('record R9: gone')).toThrow('no statement R9')
			spec('branches move.', 'branches move away.')
			expect(record('record G1: it quotes no words').findings).toEqual([1])
		})
		it('E18: counts a conflict with a settled statement, on whichever side, and with a changed one', () => {
			expect(record('R2 conflicts with N1: it deletes').findings).toEqual([1])
			spec('one each.', 'sorted twice.')
			expect(record('R2 conflicts with R1: the order').findings).toEqual([1, 1])
		})
		it('E18: a conflict between unsettled statements the change left alone is reported', () => {
			spec('deleting.', 'deleting any.')
			expect(record('R2 conflicts with R1: both old').findings).toEqual([0])
		})
		it('E17: a use case or a section counts when the change edited it, and a removed statement counts', () => {
			expect(record('UC1 Success: vague', 'References: no research').findings).toEqual([0])
			writeFileSync(join(root, SPEC), readFileSync(join(root, SPEC), 'utf8').replace('listed.', 'listed once.'))
			expect(record('UC1 Success: vague', 'References: no research').findings).toEqual([1])
			spec('- **R2** (derived) kept.\n', '')
			expect(record('R2: nothing says it now').findings).toEqual([1, 1])
		})
		it('E19: refuses a finding that does not say what it is on, and writes nothing', () => {
			for (const finding of ['V7 line 3', 'R9: gone', 'Criteria: one is missing', 'R1 conflicts with N9: x'])
				expect(() => record(finding)).toThrow(/open each finding with.*nothing was written/)
			expect(() => text()).toThrow()
		})
		it('E20: takes the changed statements from the caller when the change is committed already', () => {
			commit()
			expect(rounds(target()).changed).toBeUndefined()
			const named = { ...target(), changed: ['R1'] }
			expect(rounds(named).changed).toEqual(['R1'])
			expect(recordRound(named, { findings: [{ text: 'G1: no move' }], judge: 'haiku' }).findings).toEqual([0])
			expect(() => rounds({ ...target(), changed: ['R9'] })).toThrow('the spec has no statement R9')
			const field = { ...target(), changed: ['UC1 Success'] }
			expect(recordRound(field, { findings: [{ text: 'UC1 Success: vague' }], judge: 'haiku' }).findings).toEqual([1])
		})
	})
	it('E1: a spec with no review starts at round one over everything, and asking writes nothing', () => {
		expect(rounds(target())).toMatchObject({ findings: [], round: 1, limit: 4, grade: 'all', stop: false })
		expect(() => text()).toThrow()
	})
	it('E2: a round adds its count to the one row of the spec, read again from the file', () => {
		run(5, 3)
		expect(rounds(target())).toMatchObject({ spec: 'README.md', findings: [5, 3], round: 3 })
		expect(text().match(/^\| README\.md/gm)).toHaveLength(1)
		expect(rounds(target())).toMatchObject({ left: 'C1 line 3; C2 line 3; C3 line 3', judge: 'haiku' })
		edit()
		expect(() => recordRound(target(), { findings: [{ text: ' ' }], judge: 'haiku' })).toThrow(/what the judge found/)
		expect(() => recordRound(target(), { findings: [], judge: '' })).toThrow(/--judge/)
	})
	it('E3: a later round grades what changed since the text the last one graded, committed or not', () => {
		writeFileSync(join(root, SPEC), '# Archive\n\ntwo\n')
		round(2)
		writeFileSync(join(root, SPEC), '# Archive\n\nthree\n')
		const { grade } = rounds(target())
		const diff = execFileSync('sh', ['-c', grade], { cwd: root, encoding: 'utf8' })
		expect(diff).toContain('-two')
		expect(diff).toContain('+three')
		// The kept text is gone, as in another clone: the round's commit is the base.
		writeFileSync(join(root, FILE), text().replace(/\| [0-9a-f]{12} \|/, '| 000000000000 |'))
		expect(rounds(target()).grade).toBe(`git diff ${git('rev-parse', '--short', 'HEAD').trim()} -- ${SPEC}`)
	})
	it('E4: the third round is refused until the rethink is written, and nothing is recorded', () => {
		run(4)
		expect(() => recordRound(target(), sorted(4))).toThrow(/follows two rounds/)
		expect(run(3)).toMatchObject({ rethinkDue: true, next: expect.stringMatching(/^refused/) })
		const before = text()
		expect(() => run(1)).toThrow(/^refused/)
		expect(() => recordRound(target(), { ...sorted(7), showed: ' ' })).toThrow(/what its test showed/)
		expect(text()).toBe(before)
		expect(recordRound(target(), sorted(7))).toMatchObject({ rethinkDue: false, round: 3, note: rethink })
		expect(run(1)).toMatchObject({ findings: [4, 3, 1], note: rethink })
	})
	it('E5: after the fourth round with findings it stops, until the Council says to go on', () => {
		run(4, 3)
		recordRound(target(), sorted(7))
		expect(run(2, 1)).toMatchObject({ stop: true, next: expect.stringMatching(/^stop/) })
		expect(() => run(0)).toThrow(/^stop/)
		expect(() => recordRound(target(), { council: '' })).toThrow(/--council/)
		const again = recordRound(target(), { council: '#9 Q50' })
		expect(again).toMatchObject({ findings: [], round: 1, stop: false, grade: 'all', council: '#9 Q50' })
		expect(run(2, 1)).toMatchObject({ rethinkDue: true })
	})
	it('E6: a round that leaves nothing ends the review, and the next starts a new count', () => {
		expect(run(2, 0)).toMatchObject({ passed: true, round: 1, next: expect.stringMatching(/passed/) })
		edit()
		expect(rounds(target())).toMatchObject({ round: 1, grade: expect.stringMatching(/^git diff/) })
		expect(() => recordRound(target(), { council: '#9 Q50' })).toThrow(/no review/)
		expect(run(1)).toMatchObject({ findings: [1], round: 2 })
	})
	it('E7: a readiness row needs a last round that left nothing', () => {
		expect(() => judgeCell(target(), 'haiku', [])).toThrow(/no round/)
		run(2)
		expect(() => judgeCell(target(), 'haiku', [])).toThrow(/left 2 finding/)
		run(0)
		expect(judgeCell(target(), 'haiku', [])).toBe('haiku')
	})
	it('E10: an edit after the round that passed is graded before the spec is recorded ready', () => {
		run(0)
		edit()
		expect(rounds(target())).toMatchObject({ editedSince: true, next: 'round 1 may start' })
		expect(() => judgeCell(target(), 'haiku', [])).toThrow(/edited after/)
		round(0)
		expect(judgeCell(target(), 'haiku', [])).toBe('haiku')
	})
	it('E11: the rethink is refused until it sorts each earlier finding into outcome or mechanics', () => {
		run(2, 1)
		expect(rounds(target()).toSort).toEqual(['1. C1 line 3', '2. C2 line 3', '3. C1 line 3'])
		const before = text()
		expect(() => recordRound(target(), sorted(0, 'mechanics', 'outcome'))).toThrow(/each of the 3/)
		expect(() => recordRound(target(), sorted(0, 'mechanics', 'outcome', 'both'))).toThrow(/outcome or mechanics/)
		expect(text()).toBe(before)
		const state = recordRound(target(), sorted(0, 'mechanics', 'outcome', 'outcome'))
		expect(state).toMatchObject({ move: false })
		expect(state.sorted?.map((s) => s.label)).toEqual(['mechanics', 'outcome', 'outcome'])
		expect(state.toSort).toBeUndefined()
	})
	it('E13: after the rethink each finding is labeled, so the stop gives each with its label', () => {
		run(1, 1)
		recordRound(target(), sorted(2))
		edit()
		expect(() => recordRound(target(), { findings: [{ text: 'C1' }], judge: 'haiku' })).toThrow(/label each/)
		run(1)
		edit()
		const stop = recordRound(target(), {
			findings: [
				{ text: 'C2', label: 'outcome' },
				{ text: 'C3', label: 'mechanics' },
			],
			judge: 'haiku',
		})
		expect(stop).toMatchObject({ stop: true, left: '[outcome] C2; [mechanics] C3', move: true })
	})
	it('E11: a review open before findings were kept still sorts one label for each counted finding', () => {
		run(2, 1)
		writeFileSync(join(root, FILE), text().replace('C1 line 3; C2 line 3; C1 line 3', ''))
		expect(rounds(target()).toSort).toHaveLength(3)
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
		expect(() => judgeCell(target(), 'haiku; accepted by the Council', [])).toThrow(/--accepted-by/)
		const cell = judgeCell(target(), 'haiku', ['Q1', 'Q5', 'Q6'], { by, left: ['Q5', 'Q6'] })
		expect(acceptance(cell)).toEqual({ left: ['Q5', 'Q6'], by })
		expect(acceptance('haiku')).toBeUndefined()
		run(0)
		expect(() => judgeCell(target(), 'haiku', ['Q5'], { by, left: ['Q5'] })).toThrow(/left none/)
	})
	it('E9: a round is refused while the spec reads as the last one graded it, unless that one left nothing', () => {
		run(2)
		expect(rounds(target())).toMatchObject({ unchanged: true, next: expect.stringMatching(/^refused.*fix them/) })
		expect(() => round(0)).toThrow(/has not changed/)
		edit()
		expect(rounds(target())).toMatchObject({ unchanged: false, next: 'round 2 may start' })
		round(0)
		expect(rounds(target())).toMatchObject({ unchanged: false })
	})
	it('E2: the command takes one entry a call, and `rounds` fails while the next round is refused', () => {
		const cwd = process.cwd()
		process.chdir(root)
		try {
			const at = ['--file', FILE, '--spec', '.agents/spec/archive']
			const record = (...entry: string[]) => commands.record(['round', ...at, ...entry])
			expect(() => record()).toThrow(UsageError)
			expect(() => record('--none')).toThrow(UsageError)
			expect(() => record('--none', '--council', 'x', '--judge', 'haiku')).toThrow(UsageError)
			expect(() => record('--none', '--finding', 'C1', '--judge', 'haiku')).toThrow(UsageError)
			record('--finding', 'C1', '--finding', 'C2', '--judge', 'haiku')
			expect(() => commands.rounds(at)).toThrow(Failed)
			edit()
			expect(commands.rounds(at)).toMatchObject({ round: 2, findings: [2] })
			record('--finding', 'C1', '--judge', 'haiku')
			edit()
			expect(() => commands.rounds(at)).toThrow(Failed)
			const note = ['--assumption', rethink.assumption, '--showed', rethink.showed]
			expect(() => record(...note)).toThrow(/sorts each of the 3/)
			record(...note, '--sort', 'mechanics,outcome,mechanics')
			expect(commands.rounds(at)).toMatchObject({ round: 3, rethinkDue: false, move: true })
			edit()
			expect(() => record('--finding', 'C9', '--judge', 'haiku')).toThrow(/--outcome or --mechanics/)
			record('--outcome', 'C9 line 4', '--mechanics', 'C8; line 5', '--judge', 'haiku')
			edit()
			expect(commands.rounds(at)).toMatchObject({ left: '[outcome] C9 line 4; [mechanics] C8, line 5' })
		} finally {
			process.chdir(cwd)
		}
	})
})

it("E14: a round recorded from outside the project keeps the spec's text in the spec's repository", () => {
	edit()
	const outside = mkdtempSync(join(tmpdir(), 'rounds-outside-'))
	try {
		recordRound(
			{ root: outside, file: join(root, FILE), spec: join(root, SPEC) },
			{ findings: [{ text: 'C3: R2 traces to no goal' }], judge: 'opus' },
		)
		expect(git('cat-file', '-p', /[0-9a-f]{12}/.exec(text())?.[0] ?? '')).toContain('edit')
	} finally {
		rmSync(outside, { recursive: true, force: true })
	}
})
