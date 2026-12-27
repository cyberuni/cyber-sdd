// The steps of carrying a change of the code up (carry.spec.md), as data: their order, what each asks of the agent, and
// when a step does not apply. It reads and writes nothing; `carry.ts` holds the checks.

const STEPS = [
	'derive',
	'check',
	'compare',
	'reason',
	'place',
	'ask',
	'answer',
	'ready',
	'build',
	'judge',
	'fix',
	'verdicts',
	'review',
	'reconcile',
	'commit',
	'report',
] as const
export type Step = (typeof STEPS)[number]

/** What the step data needs to know of a run to say whether a step applies. */
export interface Facts {
	/** Derived statements that contradict a tentative statement, which the level above decides. */
	tentative: number
	/** Statements `spec-controller` places: the new ones and the ones that replace an unsettled statement. */
	place: number
	/** A statement that differs from the commit, in a spec with no standing readiness record. */
	unrecorded: boolean
	/** Conflicts put to the Council. */
	ask: number
	/** Statements whose reasons are weighed: those asked about, and those the Council's words may ask about. */
	weighed: number
	/** Written reasons found for the change. */
	reasons: number
	/** Criteria the run added or has `code-controller` rewrite, which need a test. */
	criteria: number
	/** The spec is not ready, so nothing is built from it. */
	held: boolean
	/** Changed code is left to judge: an undone edit leaves none. */
	code: boolean
	/** The Council answered with something the code does not do yet. */
	other: boolean
	/** Judge findings to fix. */
	findings: number
	/** The run changed something and nothing holds it, so the change is taken to its end. */
	carried: boolean
	/** Project criteria with no verdict that stands, and statements no code spec holds yet. */
	owed: number
	/** Findings of the Oracle that go back as reconcile work. */
	back: number
	/** Whether the project has a test script. */
	script: boolean
}

const APPLIES: Record<Step, (f: Facts) => boolean> = {
	derive: () => true,
	check: (f) => f.script,
	compare: (f) => f.tentative > 0,
	reason: (f) => f.weighed > 0 && f.reasons > 0,
	place: (f) => f.place > 0,
	ask: (f) => f.ask > 0,
	// Never reached from a step before it: a run that carries the Council's answer starts there.
	answer: () => false,
	ready: (f) => f.place > 0 || f.ask > 0 || f.unrecorded,
	build: (f) => !f.held && (f.criteria > 0 || f.other),
	judge: (f) => !f.held && (f.code || f.other),
	fix: (f) => !f.held && f.findings > 0,
	verdicts: (f) => f.carried && f.owed > 0,
	review: (f) => f.carried,
	reconcile: (f) => f.carried && f.back > 0,
	// The script passes it by itself when a commit holds the work already.
	commit: (f) => f.carried,
	report: () => true,
}

/** The first step after `from` that applies. */
export function after(from: Step, facts: Facts): Step {
	return STEPS.slice(STEPS.indexOf(from) + 1).find((s) => APPLIES[s](facts)) ?? 'report'
}

/** The steps still open, from `step` on. */
export const open = (step: Step, facts: Facts): Step[] =>
	STEPS.slice(STEPS.indexOf(step)).filter((s) => APPLIES[s](facts))

/** The steps before the run changes code itself, at which a new change of the code sends the run back to `derive`. */
export const beforeBuild = (step: Step): boolean => STEPS.indexOf(step) < STEPS.indexOf('build')
