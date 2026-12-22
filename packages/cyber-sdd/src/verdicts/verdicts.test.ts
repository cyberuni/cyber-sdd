import { describe, expect, it } from 'vitest'
import {
	alreadyFailing,
	decideGate,
	flakyRerun,
	gate,
	isVerdict,
	nextVerdict,
	passesGate,
	rollUp,
	VERDICTS,
} from './verdicts.js'

describe('roll-up (R174, R181, C17)', () => {
	it('E1: R174: the worst mapped verdict wins, in order strained, flaky, unevaluated, known-issue, known-failing, declined, holds', () => {
		expect(rollUp(['holds', 'strained', 'flaky']).verdict).toBe('strained')
		expect(rollUp(['holds', 'flaky', 'unevaluated']).verdict).toBe('flaky')
		expect(rollUp(['holds', 'unevaluated', 'known-issue']).verdict).toBe('unevaluated')
		expect(rollUp(['holds', 'declined', 'known-failing']).verdict).toBe('known-failing')
		expect(rollUp(['holds', 'declined']).verdict).toBe('declined')
		expect(rollUp(['holds', 'holds']).verdict).toBe('holds')
	})
	it('E1: R174: the verdicts are the seven E1 names, in its order, and no other word is one', () => {
		expect(VERDICTS).toEqual(['strained', 'flaky', 'unevaluated', 'known-issue', 'known-failing', 'declined', 'holds'])
		expect(VERDICTS.every(isVerdict)).toBe(true)
		expect(isVerdict('maybe')).toBe(false)
	})
	it('E1: R174: order does not change the result', () => {
		expect(rollUp(['holds', 'strained']).verdict).toBe(rollUp(['strained', 'holds']).verdict)
	})
	it('E2: R181: known-failing and known-issue together roll up to known-issue', () => {
		expect(rollUp(['known-failing', 'known-issue']).verdict).toBe('known-issue')
		expect(rollUp(['known-issue', 'known-failing', 'holds']).verdict).toBe('known-issue')
	})
	it('E2: R174: known-issue and declined together roll up to known-issue', () => {
		expect(rollUp(['declined', 'known-issue']).verdict).toBe('known-issue')
		expect(rollUp(['holds', 'known-issue', 'declined', 'known-failing']).verdict).toBe('known-issue')
	})
	it('E2: R174: known-issue alone rolls up to known-issue, above holds', () => {
		expect(rollUp(['holds', 'known-issue']).verdict).toBe('known-issue')
	})
	it('E3: R112, C17: a project criterion with no mapping row is unevaluated and untraced', () => {
		expect(rollUp([])).toEqual({ verdict: 'unevaluated', untraced: true, thin: false })
	})
	it('E3: R112: a mapped criterion is traced', () => {
		expect(rollUp(['holds']).untraced).toBe(false)
	})
	it('E4: R185: a row with a coverage mark rolls up unevaluated whatever its verdicts are, and reports thin', () => {
		expect(rollUp(['holds', 'holds'], true)).toEqual({ verdict: 'unevaluated', untraced: false, thin: true })
		expect(rollUp(['strained'], true).verdict).toBe('unevaluated')
		expect(rollUp(['known-issue'], true).verdict).toBe('unevaluated')
	})
	it('E4: R185: a thin row does not pass the gate', () => {
		expect(gate([rollUp(['holds'], true).verdict]).passes).toBe(false)
	})
	it('E4: R185: an unmarked row reports thin false', () => {
		expect(rollUp(['holds']).thin).toBe(false)
	})
})

describe('gate (K9, R112, R172, R173)', () => {
	it('E5: K9: holds, known-failing, known-issue, and declined pass', () => {
		for (const v of ['holds', 'known-failing', 'known-issue', 'declined'] as const) expect(passesGate(v)).toBe(true)
	})
	it('E5: K9, R177: a declined criterion does not block the gate', () => {
		expect(gate(['holds', 'declined'])).toEqual({ passes: true, blocking: [] })
	})
	it('E6: K9: unevaluated, strained, and flaky do not pass', () => {
		for (const v of ['unevaluated', 'strained', 'flaky'] as const) expect(passesGate(v)).toBe(false)
	})
	it('E6: R172: a flaky criterion blocks the gate', () => {
		expect(gate(['holds', 'flaky'])).toEqual({ passes: false, blocking: ['flaky'] })
	})
	it('E5: R173: a known-issue criterion does not block the gate', () => {
		expect(gate(['holds', 'known-issue'])).toEqual({ passes: true, blocking: [] })
	})
	it('E5: K9: an empty gate passes', () => {
		expect(gate([]).passes).toBe(true)
	})
	it('E6: K9: a gate with strained, flaky, or unevaluated fails and names each of them', () => {
		expect(gate(['holds', 'strained', 'declined', 'flaky', 'unevaluated'])).toEqual({
			passes: false,
			blocking: ['strained', 'flaky', 'unevaluated'],
		})
		for (const v of ['strained', 'flaky', 'unevaluated'] as const)
			expect(gate(['holds', v])).toEqual({ passes: false, blocking: [v] })
	})
})

describe('already failing (R13, R176, R203, R210)', () => {
	it('E8: R13: a strained or known-failing base means the failure was already there', () => {
		for (const base of ['known-failing', 'strained'] as const) expect(alreadyFailing(base, true)).toBe(true)
	})
	it('E7: R13: a base that held means the change caused the failure', () => {
		expect(alreadyFailing('holds', false)).toBe(false)
		expect(alreadyFailing('holds', true)).toBe(false)
	})
	it('E9: R176: with no base verdict, already there when the change touched no input', () => {
		expect(alreadyFailing('none', false)).toBe(true)
		expect(alreadyFailing('none', true)).toBe(false)
	})
	it('E9: R176: a stale unevaluated base counts as no base verdict', () => {
		expect(alreadyFailing('unevaluated', false)).toBe(true)
		expect(alreadyFailing('unevaluated', true)).toBe(false)
	})
	it('E10: R203: a flaky base is not already failing, whether or not the change touched an input', () => {
		expect(alreadyFailing('flaky', true)).toBe(false)
		expect(alreadyFailing('flaky', false)).toBe(false)
	})
	it('E11: R210: a known-issue base is already failing, whether or not the change touched an input', () => {
		expect(alreadyFailing('known-issue', true)).toBe(true)
		expect(alreadyFailing('known-issue', false)).toBe(true)
	})
	it('E11: R210: a declined base is already failing, whether or not the change touched an input', () => {
		expect(alreadyFailing('declined', true)).toBe(true)
		expect(alreadyFailing('declined', false)).toBe(true)
	})
})

describe('flaky rerun (R172)', () => {
	it('E12: R172: every one of the needed runs passing leaves flaky', () => {
		expect(flakyRerun([true, true, true], 3)).toEqual({ verdict: 'passing', needed: 3, ran: 3 })
	})
	it('E13: R172: any failure keeps it flaky', () => {
		expect(flakyRerun([true, false, true], 3).verdict).toBe('flaky')
	})
	it('E13: R172: a short series keeps it flaky', () => {
		expect(flakyRerun([true, true], 5)).toEqual({ verdict: 'flaky', needed: 5, ran: 2 })
	})
	it('E13: R172: no runs keeps it flaky', () => {
		expect(flakyRerun([], 5).verdict).toBe('flaky')
	})
})

describe('next verdict (R177, R182, R173)', () => {
	it('E14: R177: declined stays declined with the run beside it', () => {
		expect(nextVerdict('declined', 'holds')).toEqual({ verdict: 'declined', run: 'holds' })
		expect(nextVerdict('declined', 'strained')).toEqual({ verdict: 'declined', run: 'strained' })
	})
	it('E16: R173: a failing known-issue stays known-issue', () => {
		expect(nextVerdict('known-issue', 'strained')).toEqual({ verdict: 'known-issue', run: 'strained' })
	})
	it('E15: R182: a passing known-issue becomes holds and notes what it cleared', () => {
		expect(nextVerdict('known-issue', 'holds')).toEqual({ verdict: 'holds', run: 'holds', cleared: 'known-issue' })
	})
	it('E17: R177: with another standing verdict, or none, the run decides', () => {
		expect(nextVerdict('none', 'strained')).toEqual({ verdict: 'strained', run: 'strained' })
		expect(nextVerdict('holds', 'flaky')).toEqual({ verdict: 'flaky', run: 'flaky' })
	})
})

describe('a whole gate in one call (E50, R177, R182)', () => {
	it('E18: code E50: a failed project script fails the gate whatever the verdicts, and says so', () => {
		expect(decideGate({ verdicts: ['holds'], scriptPassed: false })).toEqual({
			passes: false,
			blocking: [],
			scriptFailed: true,
		})
		expect(decideGate({ verdicts: ['holds'], scriptPassed: true })).toEqual({ passes: true, blocking: [] })
	})
	it('E19: R177, R182: a standing row is decided first and its verdict joins the gate', () => {
		const r = decideGate({
			verdicts: ['holds'],
			rows: [
				{ standing: 'known-issue', run: 'strained' },
				{ standing: 'known-issue', run: 'holds' },
			],
			scriptPassed: true,
		})
		expect(r.passes).toBe(true)
		expect(r.rows).toEqual([
			{ verdict: 'known-issue', run: 'strained' },
			{ verdict: 'holds', run: 'holds', cleared: 'known-issue' },
		])
		for (const run of ['holds', 'strained'] as const) {
			const declined = decideGate({ rows: [{ standing: 'declined', run }], scriptPassed: true })
			expect(declined).toMatchObject({ passes: true, blocking: [], rows: [{ verdict: 'declined', run }] })
		}
	})
	it('E19: a row with no standing verdict takes the run', () => {
		expect(decideGate({ rows: [{ standing: 'none', run: 'flaky' }] })).toMatchObject({
			passes: false,
			blocking: ['flaky'],
		})
	})
	it('E20: with no row and no script it answers as gate does', () => {
		expect(decideGate({ verdicts: ['holds', 'strained'] })).toEqual(gate(['holds', 'strained']))
		expect(decideGate({})).toEqual({ passes: true, blocking: [] })
	})
})
