// Which of two conflicting statements an agent changes (repair.spec.md): the state rank of parent K2 and the same-state tie of R180. A pure decision.
import { isSettled, isState, notState, type State } from './statement.js'

export interface Side {
	state: State
	/** The date the statement was written or derived, as YYYY-MM-DD. */
	date?: string
}
type Which = 'a' | 'b'
export type Evidence = Which | 'both' | 'none'
/** Whether the level above allows the old behavior, and the new one. */
export interface Above {
	old: boolean
	new: boolean
}

export type Repair =
	| { change: Which; edge: string; reason: string; recordEvidence: boolean }
	| { change: 'none'; edge: string; reason: string; to: 'council' | 'open-questions' }
	| { change: 'undecided'; edge: string; reason: string }

const rank: Record<string, number> = { assumed: 0, borrowed: 1, derived: 2, tentative: 3 }

export const parseSide = (state: string, date?: string): Side => {
	if (!isState(state)) throw new Error(notState(state))
	if (date !== undefined && Number.isNaN(Date.parse(date))) throw new Error(`not a date: ${date}`)
	return date === undefined ? { state } : { state, date }
}

/**
 * `fromCode` names the side derived from a change of the code (parent R338 to R341), and `above` what the level above
 * allows, which alone decides whether a tentative statement yields to that change.
 */
export function repair(a: Side, b: Side, evidence: Evidence = 'none', fromCode?: Which, above?: Above): Repair {
	if (fromCode !== undefined) return repairFromCode(a, b, fromCode, above)
	const settledA = isSettled(a.state)
	if (settledA && isSettled(b.state)) {
		return { change: 'none', edge: 'E48', reason: 'both statements are settled', to: 'council' }
	}
	if (settledA || isSettled(b.state)) {
		return {
			change: settledA ? 'b' : 'a',
			edge: 'E48',
			reason: 'the other statement is settled, so the unsettled one changes',
			recordEvidence: false,
		}
	}
	if (a.state !== b.state) {
		const low = (rank[a.state] as number) < (rank[b.state] as number) ? 'a' : 'b'
		const state = low === 'a' ? a.state : b.state
		return {
			change: low,
			edge: state === 'assumed' ? 'E49' : 'E50',
			reason: `the lowest-ranked is ${state}`,
			recordEvidence: state === 'borrowed',
		}
	}
	if (a.state === 'tentative') {
		if (evidence === 'none') return openQuestion()
		if (evidence === 'a' || evidence === 'b') {
			return { change: evidence, edge: 'E51', reason: 'the evidence shows it wrong', recordEvidence: true }
		}
	}
	const edge = a.state === 'derived' ? 'E74' : 'E53'
	if (a.date === undefined || b.date === undefined) {
		return { change: 'undecided', edge, reason: 'two statements of one state need both dates to tell which is older' }
	}
	const da = Date.parse(a.date)
	const db = Date.parse(b.date)
	if (da === db)
		return { change: 'undecided', edge, reason: 'the two statements have the same date, so neither is older' }
	return {
		change: da < db ? 'a' : 'b',
		edge,
		reason: 'the older one changes and the newer wins',
		recordEvidence: a.state === 'tentative' || a.state === 'borrowed',
	}
}

function repairFromCode(a: Side, b: Side, code: Which, above?: Above): Repair {
	const [mine, other, otherSide]: [Side, Side, Which] = code === 'a' ? [a, b, 'b'] : [b, a, 'a']
	if (mine.state !== 'derived') throw new Error(`--from-code names a ${mine.state} statement: code gives derived ones`)
	if (isSettled(other.state)) {
		return { change: 'none', edge: 'E14', reason: 'the code contradicts a settled statement', to: 'council' }
	}
	if (other.state === 'tentative') return againstTentative(otherSide, above)
	return {
		change: otherSide,
		edge: 'E13',
		reason: 'the change of the code is the newer',
		recordEvidence: other.state === 'borrowed',
	}
}

function againstTentative(tentative: Which, above?: Above): Repair {
	if (above !== undefined && !above.old && above.new) {
		return {
			change: tentative,
			edge: 'E3',
			reason: 'the level above allows the new behavior and not the old',
			recordEvidence: true,
		}
	}
	const allows =
		above === undefined
			? 'it was not said what the level above allows (--above-old and --above-new)'
			: above.old && above.new
				? 'the level above allows both the old and the new behavior'
				: above.old
					? 'the level above allows the old behavior and not the new'
					: 'the level above allows neither the old behavior nor the new'
	return {
		change: 'none',
		edge: 'E3',
		reason: `${allows}: the tentative statement stays, and the Council is asked which holds`,
		to: 'open-questions',
	}
}

function openQuestion(): Repair {
	return {
		change: 'none',
		edge: 'E52',
		reason: 'tentative statements in conflict with no evidence that either is wrong',
		to: 'open-questions',
	}
}
