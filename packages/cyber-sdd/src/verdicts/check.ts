// The verdict a check's result gives a code criterion (check.spec.md): the Verdicts flowchart of code-controller.spec.md,
// from E28 to E43. The runner supplies results and what it found at the base; this decides the verdict word.
import { alreadyFailing, type BaseVerdict, isVerdict, type Verdict } from './verdicts.js'

export type CheckKind = 'test' | 'eval'
export type CheckRun = 'pass' | 'fail' | 'error' | 'none'
/** A verdict (an eval's standing row at the base), `none`, or, for a test run at the base, `pass` or `fail` (E37, E38). */
export type CheckBase = BaseVerdict | 'pass' | 'fail'

export type CheckInput = {
	kind: CheckKind
	/** The first run's result: `none` is no test or eval; `error` is a run that gave no result. */
	run: CheckRun
	/** The results of the runs after the first, on the same state, in order: `true` is a pass. */
	reruns?: readonly boolean[]
	base?: CheckBase
	/** Whether the change touched one of the criterion's inputs. Needed when `base` is `none` or `unevaluated`. */
	touched?: boolean
}

export type CheckResult = { verdict: Verdict; alreadyFailing?: boolean }

/** E11: what is left once a check gave a verdict, for the command's output. */
export const NEXT =
	'this verdict is not recorded: record it with `rules.mjs record code`, and once each criterion is recorded, decide the gate with `rules.mjs gate --file`; the call is done only when that prints `passes`'

export function isCheckBase(value: string): value is CheckBase {
	return value === 'none' || value === 'pass' || value === 'fail' || isVerdict(value)
}

function baseVerdict(kind: CheckKind, base: CheckBase): BaseVerdict {
	if (base !== 'pass' && base !== 'fail') return base
	if (kind === 'eval') throw new Error('an eval is not run at the base: give its standing row verdict, or none')
	return base === 'pass' ? 'holds' : 'known-failing'
}

/** E28 to E43: what a check's results make of its criterion. Throws when a failure needs what was not given. */
export function checkVerdict(input: CheckInput): CheckResult {
	const { kind, run } = input
	if (run === 'none' || run === 'error') return { verdict: 'unevaluated' }
	const reruns = input.reruns ?? []
	const results = [run === 'pass', ...reruns]
	if (results.some(Boolean) && results.some((r) => !r)) return { verdict: 'flaky' }
	if (run === 'pass') return { verdict: 'holds' }
	if (kind === 'eval' && reruns.length === 0) {
		throw new Error('a failing eval counts only with a reproducing run: give the rerun results with --rerun')
	}
	if (input.base === undefined) throw new Error('a failing check needs --base: its verdict at the change base')
	const base = baseVerdict(kind, input.base)
	if ((base === 'none' || base === 'unevaluated') && input.touched === undefined) {
		throw new Error('--touched is needed when the base has no verdict')
	}
	const failing = alreadyFailing(base, input.touched ?? false)
	return { verdict: failing ? 'known-failing' : 'strained', alreadyFailing: failing }
}
