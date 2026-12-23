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

let root: string
const target = () => ({ root, file: FILE, spec: join(root, SPEC) })
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })
/** Changes the spec, as a fix does, then records a round that left this many findings; one after another. */
const run = (...counts: number[]) => counts.map((n) => (edit(), round(n))).at(-1)
const round = (n: number) =>
	recordRound(target(), { findings: Array.from({ length: n }, (_, i) => `C${i + 1} line 3`), judge: 'haiku' })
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
		expect(() => recordRound(target(), { findings: [' '], judge: 'haiku' })).toThrow(/what the judge found/)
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
		expect(() => recordRound(target(), rethink)).toThrow(/follows two rounds/)
		expect(run(3)).toMatchObject({ rethinkDue: true, next: expect.stringMatching(/^refused/) })
		const before = text()
		expect(() => run(1)).toThrow(/^refused/)
		expect(() => recordRound(target(), { ...rethink, showed: ' ' })).toThrow(/what its test showed/)
		expect(text()).toBe(before)
		expect(recordRound(target(), rethink)).toMatchObject({ rethinkDue: false, round: 3, note: rethink })
		expect(run(1)).toMatchObject({ findings: [4, 3, 1], note: rethink })
	})
	it('E5: after the fourth round with findings it stops, until the Council says to go on', () => {
		run(4, 3)
		recordRound(target(), rethink)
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
			record('--assumption', rethink.assumption, '--showed', rethink.showed)
			expect(commands.rounds(at)).toMatchObject({ round: 3, rethinkDue: false })
		} finally {
			process.chdir(cwd)
		}
	})
})
