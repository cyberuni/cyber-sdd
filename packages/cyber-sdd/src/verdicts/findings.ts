// One finding of a spec's review as its row keeps it (rounds.spec.md): the label its judge gave it, the question it waits
// under, the statements it is on, and whether its answer is that the text stands. The rounds read it, and so does the
// command that removes a statement, which no finding to answer lets go by itself (statement-remove.spec.md E26).
import { existsSync, readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { bareToken, firstCell, verdictsOf } from '../spec/citers.js'
import { openQuestions } from '../spec/folder-check.js'
import { ID, read } from '../spec/markdown.js'
import { cells, cell as escaped, parseRecord } from './record.js'

/** What the judge says a finding is (E13): `data-case` is a case that can lose or expose data, `unmet` a program fault against a settled statement. */
export const LABELS = ['case', 'data-case', 'fault', 'unmet', 'inside', 'wording'] as const
type Label = (typeof LABELS)[number]
export type Finding = { text: string; label: Label }

/** The labels that are to answer, by the agent or by the Council. */
const TO_ANSWER: readonly (Label | undefined)[] = ['case', 'data-case', 'fault']

/** The mark a finding gets when its answer is that the text stands (E15). */
export const STANDS = ', stands: '
/** The mark an inside or wording finding gets when a later reading of the same text leaves it still to act on (E6). */
export const OWED = ', owed'
/** What the `Closing` cell holds where the Council's answers came (E5). */
export const ANSWERED = 'answered'
/** What the `Closing` cell holds where a rethink came after the Council's answers (E16). */
export const RETHOUGHT = 'rethought'

/** One finding of the `Left` cell; an earlier version wrote some with no label, with one of its own, or with no statement (E18). */
export type Kept = {
	text: string
	label?: Label
	stands: boolean
	/** An inside or wording finding of an earlier reading whose edit is still to make, though a later one read the same text (E6). */
	owed?: boolean
	question?: string
	/** The statements it is on (E19), none of them for `none:`; not there when an earlier version named none. */
	on?: string[]
}

// A check such as C4 or V7 is no statement of a spec, so an earlier version's `C4: ...` names none; nor is a question.
const STATEMENT = `(?![CVQ]\\d)${ID}`
const FIELDS = new RegExp(`^(?:(Q\\d+): )?(?:(none|${STATEMENT}(?:, ${STATEMENT})*): )?`)

export function keptOf(item: string): Kept {
	const m = /^\[([a-z-]+)(, owed)?(, stands: [^\]]*)?\] (.*)$/.exec(item)
	const text = m?.[4] ?? item
	const [, question, on] = FIELDS.exec(text) ?? []
	const label = LABELS.find((l) => l === m?.[1])
	return {
		text,
		stands: m?.[3] !== undefined,
		...(m?.[2] ? { owed: true } : {}),
		...(label ? { label } : {}),
		...(label && question ? { question } : {}),
		...(on ? { on: on === 'none' ? [] : on.split(', ') } : {}),
	}
}

export const isToAnswer = (f: Kept): boolean => !f.stands && (f.label === undefined || TO_ANSWER.includes(f.label))
export const isAgents = (f: Kept): boolean => isToAnswer(f) && f.question === undefined
export const isCouncils = (f: Kept): boolean => isToAnswer(f) && f.question !== undefined

/**
 * Whether the finding asks for a change of the spec (E6), as its label says: not one that stands or is for the build,
 * nor an inside or wording one of a closing read, which is left as it is, unless an earlier reading called for it.
 */
export const asksForEdit = (f: Kept, ofClosingRead: boolean): boolean =>
	isToAnswer(f) || (!f.stands && f.label !== 'unmet' && (!ofClosingRead || f.owed === true))

/** Parts a list cell. */
export const listed = (cell: string | undefined, by: string): string[] =>
	(cell ?? '')
		.split(by)
		.map((part) => part.trim())
		.filter((part) => part !== '')

/** The IDs of the questions a spec holds open for the Council, or of those the Council chose to keep open. */
export const questionsIn = (spec: string, kind: 'open' | 'kept'): Set<string | undefined> =>
	new Set(
		openQuestions(read(readFileSync(spec, 'utf8')))
			.filter((q) => q.kind === kind)
			.map((q) => q.id),
	)

/** Whether a finding is on a statement; one of an earlier version, which named none, is on each one its text names (E19). */
export const isOn = (f: Kept, id: string): boolean => (f.on ? f.on.includes(id) : bareToken(id).test(f.text))

/**
 * The findings still to answer on a statement of `spec`, by the review in the record beside it. One the Council answered
 * is not among them: its question left the spec, or, when it waits under none, the answers to a review that stopped are
 * recorded.
 */
export function toAnswerOn(spec: string, id: string): Kept[] {
	const file = verdictsOf(spec)
	if (file === undefined || !existsSync(file)) return []
	const text = readFileSync(file, 'utf8')
	if (!text.includes('## Review rounds')) return []
	const row = parseRecord(text).review.find((r) => r.Spec === basename(spec))
	const answered = listed(row?.Closing, ',').at(-1) === ANSWERED
	const open = questionsIn(spec, 'open')
	return listed(row?.Left, '; ')
		.map(keptOf)
		.filter((f) => isToAnswer(f) && (f.question === undefined ? !answered : open.has(f.question)))
		.filter((f) => isOn(f, id))
}

/** The rows of the review of `spec` with the text of their findings cells edited, by line; the rest of each row stays as it is. */
export function editedFindings(lines: string[], spec: string, edit: (text: string) => string): Map<number, string> {
	const edited = new Map<number, string>()
	const section = lines.indexOf('## Review rounds')
	const head = lines.findIndex((l, k) => section >= 0 && k > section && l.startsWith('| Spec |'))
	if (head < 0) return edited
	// A `|` after an even number of backslashes ends a cell, as `cells` reads it.
	const cellsOf = (l: string): string[] => l.split(/(?<=(?<!\\)(?:\\\\)*)\|/)
	const changed = (raw: string): string => {
		const text = cells(`|${raw}|`)[0] as string
		const next = edit(text)
		return next === text ? raw : ` ${escaped(next)} `
	}
	const columns = cellsOf(lines[head] as string).map((c) => c.trim())
	for (let k = head + 1; lines[k]?.startsWith('|'); k++) {
		const l = lines[k] as string
		if (firstCell(l) !== basename(spec)) continue
		const next = cellsOf(l)
			.map((cell, n) => (['Left', 'Found'].includes(columns[n] ?? '') ? changed(cell) : cell))
			.join('|')
		if (next !== l) edited.set(k, next)
	}
	return edited
}

/** Writes the Council's decision to remove a statement on the findings it was to answer, since the statement's own entry goes. */
export function withDecision(lines: string[], spec: string, id: string, decidedBy: string[]): Map<number, string> {
	const texts = new Set(toAnswerOn(spec, id).map((f) => f.text))
	const by = decidedBy.join(', ').replace(/;/g, ',').replace(/\s+/g, ' ').trim()
	return editedFindings(lines, spec, (text) =>
		text
			.split('; ')
			.map((item) => (texts.has(keptOf(item.trim()).text) ? `${item} (${id} removed by ${by})` : item))
			.join('; '),
	)
}

/** Fewer words than this quote nothing: they are in most findings. */
const QUOTE = 3

/**
 * Whether the finding says these words after the fields it begins with, whatever the spaces, the case, and the `;` its
 * cell cannot hold (E2).
 */
export function says(finding: Kept, words: string): boolean {
	const flat = (s: string): string => s.replace(/;/g, ',').replace(/\s+/g, ' ').trim().toLowerCase()
	return flat(words).split(' ').length >= QUOTE && flat(finding.text.replace(FIELDS, '')).includes(flat(words))
}
