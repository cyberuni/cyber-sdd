import { describe, expect, it } from 'vitest'
import { parseSide, repair, type Side } from './repair.js'

const s = (state: string, date?: string): Side => parseSide(state, date)

describe('which statement of a conflict changes', () => {
	it('E1: of a settled and an unsettled statement, the unsettled one changes', () => {
		for (const settled of ['approved', 'decided', 'accepted']) {
			expect(repair(s(settled), s('assumed'))).toMatchObject({ change: 'b', edge: 'E48', recordEvidence: false })
			expect(repair(s('tentative'), s(settled), 'a')).toMatchObject({ change: 'a', edge: 'E48' })
			expect(repair(s('derived', '2026-12-01'), s(settled))).toMatchObject({ change: 'a' })
		}
	})
	it('E11: two settled statements change neither, and go to the Council', () => {
		expect(repair(s('approved'), s('decided'))).toMatchObject({ change: 'none', edge: 'E48', to: 'council' })
		expect(repair(s('decided'), s('decided'))).toMatchObject({ change: 'none', to: 'council' })
	})
	it('E2: of different states, an assumed one changes first', () => {
		expect(repair(s('derived'), s('assumed'))).toMatchObject({ change: 'b', edge: 'E49' })
		expect(repair(s('assumed'), s('tentative'))).toMatchObject({ change: 'a' })
	})
	it('E3: a derived one changes before a tentative one', () => {
		expect(repair(s('tentative'), s('derived'))).toMatchObject({ change: 'b', edge: 'E50', recordEvidence: false })
	})
	it('E12: a borrowed one changes before a derived one and after an assumed one, with its source check recorded', () => {
		expect(repair(s('derived'), s('borrowed'))).toMatchObject({ change: 'b', edge: 'E50', recordEvidence: true })
		expect(repair(s('borrowed'), s('assumed'))).toMatchObject({ change: 'b', edge: 'E49', recordEvidence: false })
	})
	it('E12: of two borrowed, the older changes, with its source check recorded', () => {
		expect(repair(s('borrowed', '2026-12-01'), s('borrowed', '2026-12-03'))).toMatchObject({
			change: 'a',
			edge: 'E53',
			recordEvidence: true,
		})
	})
	it('E4: of two derived, the older induction changes', () => {
		expect(repair(s('derived', '2026-12-01'), s('derived', '2026-12-03'))).toMatchObject({ change: 'a', edge: 'E74' })
		expect(repair(s('derived', '2026-12-05'), s('derived', '2026-12-03'))).toMatchObject({ change: 'b' })
	})
	it('E5: of two assumed, the older changes', () => {
		expect(repair(s('assumed', '2026-12-04'), s('assumed', '2026-12-02'))).toMatchObject({ change: 'b', edge: 'E53' })
	})
	it('E6: two tentative with no evidence change neither, and go under Open questions', () => {
		expect(repair(s('tentative', '2026-12-01'), s('tentative', '2026-12-02'))).toMatchObject({
			change: 'none',
			edge: 'E52',
			to: 'open-questions',
		})
	})
	it('E7: of two tentative, the one the evidence shows wrong changes, with the evidence recorded', () => {
		expect(repair(s('tentative'), s('tentative'), 'b')).toMatchObject({
			change: 'b',
			edge: 'E51',
			recordEvidence: true,
		})
		expect(repair(s('tentative'), s('tentative'), 'a')).toMatchObject({ change: 'a' })
	})
	it('E8: with evidence against both tentative statements, the older changes', () => {
		expect(repair(s('tentative', '2026-12-01'), s('tentative', '2026-12-02'), 'both')).toMatchObject({
			change: 'a',
			recordEvidence: true,
		})
	})
	it('E9: two of one state with a missing or equal date are undecided', () => {
		expect(repair(s('derived'), s('derived', '2026-12-01'))).toMatchObject({ change: 'undecided' })
		expect(repair(s('assumed', '2026-12-01'), s('assumed', '2026-12-01'))).toMatchObject({ change: 'undecided' })
		expect(() => parseSide('derived', 'yesterday')).toThrow('not a date')
		expect(() => parseSide('retired')).toThrow('not a state')
	})
	it('E10: the same inputs always give the same answer, and the command edits no file', async () => {
		const { spawnSync } = await import('node:child_process')
		const { resolve } = await import('node:path')
		const script = resolve(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const run = () =>
			spawnSync(process.execPath, [script, 'repair', '--a', 'assumed', '--b', 'derived'], {
				encoding: 'utf8',
				cwd: '/',
			})
		const r = run()
		expect(r.status).toBe(0)
		expect(JSON.parse(r.stdout)).toMatchObject({ change: 'a', edge: 'E49' })
		expect(run().stdout).toBe(r.stdout)
	})
})

describe('a statement derived from a change of the code', () => {
	const code = s('derived')
	it('E3: changes a tentative statement only when the level above allows the new behavior and not the old', () => {
		const yields = { old: false, new: true }
		expect(repair(s('tentative'), code, 'none', 'b', yields)).toMatchObject({
			change: 'a',
			edge: 'E3',
			recordEvidence: true,
		})
		expect(repair(code, s('tentative'), 'none', 'a', yields)).toMatchObject({ change: 'b' })
		for (const above of [undefined, { old: true, new: true }, { old: true, new: false }, { old: false, new: false }]) {
			expect(repair(s('tentative'), code, 'a', 'b', above)).toMatchObject({ change: 'none', to: 'open-questions' })
		}
		expect(repair(s('tentative'), code, 'none', 'b', { old: true, new: true })).toMatchObject({
			reason: expect.stringContaining('allows both'),
		})
	})
	it('E13: changes a derived, borrowed, or assumed statement with no dates', () => {
		for (const state of ['derived', 'borrowed', 'assumed']) {
			expect(repair(s(state), code, 'none', 'b')).toMatchObject({
				change: 'a',
				edge: 'E13',
				recordEvidence: state === 'borrowed',
			})
		}
	})
	it('E14: takes a settled statement to the Council', () => {
		for (const state of ['approved', 'decided', 'accepted']) {
			expect(repair(code, s(state), 'none', 'a')).toMatchObject({ change: 'none', edge: 'E14', to: 'council' })
		}
	})
	it('E15: refuses a side that is not derived', () => {
		expect(() => repair(s('assumed'), s('tentative'), 'none', 'a')).toThrow(/from-code/)
	})
})
