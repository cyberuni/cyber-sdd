// What the judge of a hand edit says of each finding, beside its words (record.spec.md E47). The judge gives the mark, the
// record keeps it, and the run reads it there, so whoever runs the workflow does not decide what is fixed.

const MARKS = ['sure', 'unsure', 'choice', 'older', 'rejected'] as const
type Mark = (typeof MARKS)[number]
export interface Marked {
	/**
	 * `sure`: the edit brought it, and the judge is sure of it. `unsure`: the judge is not. `choice`: its fix needs a choice
	 * of the Council's. `older`: it was there before the edit. `rejected`: a fix of the run is at fault, or did not do it.
	 */
	mark: Mark
	finding: string
}

/** The Oracle's marks in a run: the judge's but for a fix's, with `thin` for a collaboration that cannot carry its criterion out. */
export const ORACLE_MARKS = ['sure', 'unsure', 'choice', 'older', 'thin'] as const
export interface Reviewed {
	mark: (typeof ORACLE_MARKS)[number]
	finding: string
}

/** Reads `<mark>: <words>`, and throws on any other form. */
export function markedOf(text: unknown): Marked
export function markedOf(text: unknown, marks: typeof ORACLE_MARKS): Reviewed
export function markedOf(text: unknown, marks: readonly string[] = MARKS): { mark: string; finding: string } {
	const [, mark, finding] = /^(\w+):\s+(\S[\s\S]*)$/.exec(typeof text === 'string' ? text.trim() : '') ?? []
	if (!finding || !marks.includes(mark as string))
		throw new Error(
			`each finding opens with ${marks.includes('thin') ? 'the Oracle’s' : "the judge's"} mark, as "sure: <what is wrong>", one of ${marks.join(', ')}`,
		)
	if (mark === 'choice' && !/\bRecommend: \S/.test(finding))
		throw new Error(
			'a choice finding says what you recommend, as "choice: <what is wrong> Recommend: <which, and why>"',
		)
	return { mark: mark as string, finding: finding.replace(/\s+/g, ' ').trim() }
}

const EACH = new RegExp(`\\[(${MARKS.join('|')})\\] `)

/** The findings as a row's reason holds them, each after its mark in brackets. */
export const formatMarked = (found: Marked[]): string => found.map((f) => `[${f.mark}] ${f.finding}`).join(' ')

export function parseMarked(reason: string): Marked[] {
	const parts = reason.split(EACH).slice(1)
	return parts.flatMap((mark, i) => (i % 2 === 0 ? [{ mark: mark as Mark, finding: (parts[i + 1] ?? '').trim() }] : []))
}
