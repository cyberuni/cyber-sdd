import { describe, expect, it } from 'vitest'
import { commands } from '../skill-scripts/rules.js'
import { checkVerdict } from './check.js'

describe('the verdict a check gives a criterion', () => {
	it('E1: no test or eval is unevaluated', () => {
		expect(checkVerdict({ kind: 'test', run: 'none' })).toEqual({ verdict: 'unevaluated' })
		expect(checkVerdict({ kind: 'eval', run: 'none' })).toEqual({ verdict: 'unevaluated' })
	})
	it('E2: a run that errored decides nothing, so it is unevaluated', () => {
		expect(checkVerdict({ kind: 'test', run: 'error' })).toEqual({ verdict: 'unevaluated' })
		expect(checkVerdict({ kind: 'eval', run: 'error', reruns: [false] })).toEqual({ verdict: 'unevaluated' })
	})
	it('E3: results that differ on an unchanged state are flaky, whichever way the first run went', () => {
		expect(checkVerdict({ kind: 'test', run: 'fail', reruns: [true] })).toEqual({ verdict: 'flaky' })
		expect(checkVerdict({ kind: 'test', run: 'pass', reruns: [true, false] })).toEqual({ verdict: 'flaky' })
		expect(checkVerdict({ kind: 'eval', run: 'fail', reruns: [false, true] })).toEqual({ verdict: 'flaky' })
	})
	it('E4: a check that passes on every run holds', () => {
		expect(checkVerdict({ kind: 'test', run: 'pass' })).toEqual({ verdict: 'holds' })
		expect(checkVerdict({ kind: 'eval', run: 'pass', reruns: [true, true] })).toEqual({ verdict: 'holds' })
	})
	it('E5: a failing eval with no rerun decides nothing', () => {
		expect(() => checkVerdict({ kind: 'eval', run: 'fail', base: 'holds' })).toThrow('reproducing run')
	})
	it('E6: a failure that counts needs the base, and --touched when the base has no verdict', () => {
		expect(() => checkVerdict({ kind: 'test', run: 'fail' })).toThrow('--base')
		expect(() => checkVerdict({ kind: 'test', run: 'fail', base: 'none' })).toThrow('--touched')
		expect(() => checkVerdict({ kind: 'eval', run: 'fail', reruns: [false], base: 'unevaluated' })).toThrow('--touched')
	})
	it('E7: a failing test is its own evidence; a failing eval goes on once a rerun reproduces it', () => {
		expect(checkVerdict({ kind: 'test', run: 'fail', base: 'pass' }).verdict).toBe('strained')
		expect(checkVerdict({ kind: 'eval', run: 'fail', reruns: [false], base: 'holds' }).verdict).toBe('strained')
	})
	it('E8: a test that also fails at the base is known-failing, and already failing', () => {
		expect(checkVerdict({ kind: 'test', run: 'fail', base: 'fail' })).toEqual({
			verdict: 'known-failing',
			alreadyFailing: true,
		})
	})
	it('E9: a test that passes at the base failed by the change: strained', () => {
		expect(checkVerdict({ kind: 'test', run: 'fail', reruns: [false], base: 'pass' })).toEqual({
			verdict: 'strained',
			alreadyFailing: false,
		})
	})
	it('E10: an eval decides by its base row: failing is known-failing, holds is strained, none goes by touched', () => {
		const eval_ = { kind: 'eval', run: 'fail', reruns: [false] } as const
		expect(checkVerdict({ ...eval_, base: 'known-failing' }).verdict).toBe('known-failing')
		expect(checkVerdict({ ...eval_, base: 'strained' }).verdict).toBe('known-failing')
		expect(checkVerdict({ ...eval_, base: 'holds' }).verdict).toBe('strained')
		expect(checkVerdict({ ...eval_, base: 'none', touched: false }).verdict).toBe('known-failing')
		expect(checkVerdict({ ...eval_, base: 'unevaluated', touched: true }).verdict).toBe('strained')
	})
	it('E10: project-spec#R203, project-spec#R210: a flaky base is the change’s own failure, a known-issue or declined base is already failing', () => {
		const eval_ = { kind: 'eval', run: 'fail', reruns: [false] } as const
		expect(checkVerdict({ ...eval_, base: 'flaky' }).verdict).toBe('strained')
		expect(checkVerdict({ ...eval_, base: 'known-issue' }).verdict).toBe('known-failing')
		expect(checkVerdict({ ...eval_, base: 'declined' }).verdict).toBe('known-failing')
	})
	it('E10: an eval is not given pass or fail as a base', () => {
		expect(() => checkVerdict({ kind: 'eval', run: 'fail', reruns: [false], base: 'pass' })).toThrow('standing row')
	})
	it('E11: the command says the verdict is not recorded, and what the call ends with', () => {
		expect(commands.verdict(['--kind', 'test', '--run', 'pass'])).toEqual({
			verdict: 'holds',
			next: expect.stringMatching(/not recorded.*record code.*gate --file.*passes/),
		})
	})
})
