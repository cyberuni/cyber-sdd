import { describe, expect, it } from 'vitest'
import {
	alreadyFailing,
	flakyRerun,
	gate,
	isStale,
	isVerdict,
	nextVerdict,
	passesGate,
	rollUp,
	VERDICTS,
} from './verdicts.js'

describe('roll-up (R174, R181, C17)', () => {
	it('R174: the worst mapped verdict wins, in order strained, flaky, unevaluated, declined, known-failing, holds', () => {
		expect(rollUp(['holds', 'strained', 'flaky']).verdict).toBe('strained')
		expect(rollUp(['holds', 'flaky', 'unevaluated']).verdict).toBe('flaky')
		expect(rollUp(['holds', 'unevaluated', 'declined']).verdict).toBe('unevaluated')
		expect(rollUp(['holds', 'declined', 'known-failing']).verdict).toBe('declined')
		expect(rollUp(['holds', 'known-failing']).verdict).toBe('known-failing')
		expect(rollUp(['holds', 'holds']).verdict).toBe('holds')
	})
	it('R174: order does not change the result', () => {
		expect(rollUp(['holds', 'strained']).verdict).toBe(rollUp(['strained', 'holds']).verdict)
	})
	it('R181: known-failing and known-issue together roll up to known-issue', () => {
		expect(rollUp(['known-failing', 'known-issue']).verdict).toBe('known-issue')
		expect(rollUp(['known-issue', 'known-failing', 'holds']).verdict).toBe('known-issue')
	})
	it('R174: known-issue alone rolls up to known-issue, above holds', () => {
		expect(rollUp(['holds', 'known-issue']).verdict).toBe('known-issue')
	})
	it('R112, C17: a design criterion with no mapping row is unevaluated and untraced', () => {
		expect(rollUp([])).toEqual({ verdict: 'unevaluated', untraced: true, thin: false })
	})
	it('R112: a mapped criterion is traced', () => {
		expect(rollUp(['holds']).untraced).toBe(false)
	})
	it('R185: a row with a coverage mark rolls up unevaluated whatever its verdicts are, and reports thin', () => {
		expect(rollUp(['holds', 'holds'], true)).toEqual({ verdict: 'unevaluated', untraced: false, thin: true })
		expect(rollUp(['strained'], true).verdict).toBe('unevaluated')
		expect(rollUp(['known-issue'], true).verdict).toBe('unevaluated')
	})
	it('R185: a thin row does not pass the gate', () => {
		expect(gate([rollUp(['holds'], true).verdict]).passes).toBe(false)
	})
	it('R185: an unmarked row reports thin false', () => {
		expect(rollUp(['holds']).thin).toBe(false)
	})
})

describe('gate (K9, R112, R172, R173)', () => {
	it('K9: holds, known-failing, and known-issue pass', () => {
		for (const v of ['holds', 'known-failing', 'known-issue'] as const) expect(passesGate(v)).toBe(true)
	})
	it('K9: unevaluated, strained, flaky, and declined do not pass', () => {
		for (const v of ['unevaluated', 'strained', 'flaky', 'declined'] as const) expect(passesGate(v)).toBe(false)
	})
	it('R172: a flaky criterion blocks the gate', () => {
		expect(gate(['holds', 'flaky'])).toEqual({ passes: false, blocking: ['flaky'] })
	})
	it('R173: a known-issue criterion does not block the gate', () => {
		expect(gate(['holds', 'known-issue'])).toEqual({ passes: true, blocking: [] })
	})
	it('K9: an empty gate passes', () => {
		expect(gate([]).passes).toBe(true)
	})
	it('K9: every verdict is known', () => {
		expect(VERDICTS.every(isVerdict)).toBe(true)
		expect(isVerdict('maybe')).toBe(false)
	})
})

describe('staleness (R82, R176)', () => {
	it('R82: a changed file that is an input makes the row stale', () => {
		expect(isStale(['a.ts', 'b.ts'], ['b.ts'])).toEqual({ stale: true, touched: ['b.ts'] })
	})
	it('R82: no changed input leaves the row standing', () => {
		expect(isStale(['a.ts'], ['b.ts'])).toEqual({ stale: false, touched: [] })
	})
	it('R82: an input folder covers every file under it', () => {
		expect(isStale(['src/x/y.ts'], ['src/x/']).stale).toBe(true)
		expect(isStale(['src/xy.ts'], ['src/x']).stale).toBe(false)
	})
	it('R82: a leading ./ is ignored', () => {
		expect(isStale(['a.ts'], ['./a.ts']).stale).toBe(true)
	})
})

describe('already failing (R13, R103, R176)', () => {
	it('R103: a base that did not hold means the failure was already there', () => {
		for (const base of ['known-failing', 'known-issue', 'flaky', 'strained', 'declined'] as const) {
			expect(alreadyFailing(base, true)).toBe(true)
		}
	})
	it('R13: a base that held means the change caused the failure', () => {
		expect(alreadyFailing('holds', false)).toBe(false)
	})
	it('R176: with no base verdict, already there when the change touched no input', () => {
		expect(alreadyFailing('none', false)).toBe(true)
		expect(alreadyFailing('none', true)).toBe(false)
	})
	it('R176: a stale unevaluated base counts as no base verdict', () => {
		expect(alreadyFailing('unevaluated', false)).toBe(true)
		expect(alreadyFailing('unevaluated', true)).toBe(false)
	})
})

describe('flaky rerun (R172)', () => {
	it('R172: every one of the needed runs passing leaves flaky', () => {
		expect(flakyRerun([true, true, true], 3)).toEqual({ verdict: 'passing', needed: 3, ran: 3 })
	})
	it('R172: any failure keeps it flaky', () => {
		expect(flakyRerun([true, false, true], 3).verdict).toBe('flaky')
	})
	it('R172: a short series keeps it flaky', () => {
		expect(flakyRerun([true, true], 5)).toEqual({ verdict: 'flaky', needed: 5, ran: 2 })
	})
	it('R172: no runs keeps it flaky', () => {
		expect(flakyRerun([], 5).verdict).toBe('flaky')
	})
})

describe('next verdict (R177, R182, R173)', () => {
	it('R177: declined stays declined with the run beside it', () => {
		expect(nextVerdict('declined', 'holds')).toEqual({ verdict: 'declined', run: 'holds' })
		expect(nextVerdict('declined', 'strained')).toEqual({ verdict: 'declined', run: 'strained' })
	})
	it('R173: a failing known-issue stays known-issue', () => {
		expect(nextVerdict('known-issue', 'strained')).toEqual({ verdict: 'known-issue', run: 'strained' })
	})
	it('R182: a passing known-issue becomes holds and notes what it cleared', () => {
		expect(nextVerdict('known-issue', 'holds')).toEqual({ verdict: 'holds', run: 'holds', cleared: 'known-issue' })
	})
	it('R177: with another standing verdict, or none, the run decides', () => {
		expect(nextVerdict('none', 'strained')).toEqual({ verdict: 'strained', run: 'strained' })
		expect(nextVerdict('holds', 'flaky')).toEqual({ verdict: 'flaky', run: 'flaky' })
	})
})
