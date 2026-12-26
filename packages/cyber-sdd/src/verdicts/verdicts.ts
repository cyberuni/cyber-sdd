// The deterministic verdict rules of the sdd parent spec (R184). Each function is one rule; an agent supplies the
// judgment (which criteria a change touches, the Council's marks) and calls these for the rest.

export const VERDICTS = [
	'strained',
	'flaky',
	'unevaluated',
	'known-issue',
	'known-failing',
	'declined',
	'holds',
] as const

export type Verdict = (typeof VERDICTS)[number]

export function isVerdict(value: string): value is Verdict {
	return (VERDICTS as readonly string[]).includes(value)
}

/** `archive#R1 holds` names its criterion; the verdict is the last word (verdicts.spec.md E21). */
export function namedVerdict(value: string): string {
	const named = /^\S+#\S+ (\S+)$/.exec(value)?.[1]
	return named !== undefined && isVerdict(named) ? named : value
}

// R174 and R181: worst first. The verdicts that pass the gate rank by what still needs attention: `known-issue`, then
// `known-failing`, then `declined`. So a mix of `known-issue` with either rolls up as `known-issue` and is still listed
// on resume.
const RANK: Record<Verdict, number> = Object.fromEntries(VERDICTS.map((v, i) => [v, i])) as Record<Verdict, number>

export type RollUp = { verdict: Verdict; untraced: boolean; thin: boolean }

// R174, R181: a project criterion's verdict is the worst among the code criteria mapped to it, and
// one with no mapping row is `unevaluated` and untraced. R208: a row the Oracle found thin carries a coverage mark, and
// `thin` makes the row read `unevaluated` whatever its verdicts are; the row is traced, so it is not untraced.
export function rollUp(mapped: readonly Verdict[], thin = false): RollUp {
	if (thin) return { verdict: 'unevaluated', untraced: false, thin: true }
	if (mapped.length === 0) return { verdict: 'unevaluated', untraced: true, thin: false }
	const verdict = mapped.reduce((worst, v) => (RANK[v] < RANK[worst] ? v : worst))
	return { verdict, untraced: false, thin: false }
}

const PASSING: ReadonlySet<Verdict> = new Set<Verdict>(['holds', 'known-failing', 'known-issue', 'declined'])

// K9, R112, R172, R173, R177, R210: only `holds`, `known-failing`, `known-issue`, and `declined` pass a gate. The last
// two only the Council gives (the Council 2026-12-14, Q19 O50).
export function passesGate(verdict: Verdict): boolean {
	return PASSING.has(verdict)
}

export type GateResult = { passes: boolean; blocking: Verdict[] }

export function gate(verdicts: readonly Verdict[]): GateResult {
	const blocking = verdicts.filter((v) => !passesGate(v))
	return { passes: blocking.length === 0, blocking }
}

/** A criterion with a standing row: its verdict and the verdict its check gave now. */
export type GateRow = { standing: Verdict | 'none'; run: Verdict }

export type GateDecision = GateResult & { rows?: NextRow[]; scriptFailed?: true }

// The verdict a criterion had at the change's base: a verdict, or `none` when no row exists or the row is stale (R176).
export type BaseVerdict = Verdict | 'none'

// R13, R176, R203, R210: a failure is already there when it was not holding at the base; with no base verdict
// (none, or a stale `unevaluated` row), when the change touched none of the criterion's inputs. A `flaky` base is not
// already failing: the reruns decide, and a failure on every rerun is charged to the change (R203). A `known-issue` or
// `declined` base is, since the Council already accepted that failure (R210).
export function alreadyFailing(base: BaseVerdict, changeTouchedInputs: boolean): boolean {
	if (base === 'none' || base === 'unevaluated') return !changeTouchedInputs
	return base !== 'holds' && base !== 'flaky'
}

export type RerunResult = { verdict: 'flaky' | 'passing'; needed: number; ran: number }

// R172: a `flaky` criterion leaves `flaky` only when its check, run on its own `needed` times in a row, passes every
// time. Any failure keeps it `flaky`; so does a short series.
export function flakyRerun(results: readonly boolean[], needed: number): RerunResult {
	const passing = results.length >= needed && results.slice(0, needed).every(Boolean)
	const failed = results.some((r) => !r)
	return { verdict: passing && !failed ? 'passing' : 'flaky', needed, ran: results.length }
}

export type NextRow = { verdict: Verdict; run: Verdict; cleared?: 'known-issue' }

// R177, R182, R173: what a criterion's row reads after its check runs again. `declined` stands with the run's verdict
// beside it; a failing `known-issue` stays; a passing one becomes `holds` and notes the issue it cleared. Otherwise
// the run decides.
export function nextVerdict(standing: Verdict | 'none', run: Verdict): NextRow {
	if (standing === 'declined') return { verdict: 'declined', run }
	if (standing === 'known-issue') {
		return run === 'holds' ? { verdict: 'holds', run, cleared: 'known-issue' } : { verdict: 'known-issue', run }
	}
	return { verdict: run, run }
}

// E50, R177, R182, R173: a gate decided in one call. A standing row is decided first, as `nextVerdict` says, and its
// verdict joins the others, so a `declined` row passes whatever its run gave; the gate passes only when the project's
// script passed too, when it says so.
export function decideGate(input: {
	verdicts?: readonly Verdict[]
	rows?: readonly GateRow[]
	scriptPassed?: boolean
}): GateDecision {
	const rows = (input.rows ?? []).map((r) => nextVerdict(r.standing, r.run))
	const result = gate([...(input.verdicts ?? []), ...rows.map((r) => r.verdict)])
	const decision: GateDecision = { ...result }
	if (input.rows !== undefined) decision.rows = rows
	if (input.scriptPassed === false) {
		decision.passes = false
		decision.scriptFailed = true
	}
	return decision
}
