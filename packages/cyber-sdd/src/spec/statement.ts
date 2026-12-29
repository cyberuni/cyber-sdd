// The statement of parent R199 (statement.spec.md): the line `- **<ID>** (<state>) <text>` and the `ail` annotation under
// it, `<!-- ail from: <sources>; sdd.serves: <IDs>; sdd.why: <reason> -->`, which `cyber-agentkit` reads and writes, their parse, the writing of an
// annotation, and the lint of a file. It is the one reader of the form. A line in an old form, a bare `<ID>`, sources after
// the state, or an `id` in the annotation, is refused, and the message names the line and gives the form to write
// (E13, E15, E31).
import { readAnnotationCommentByTool, writeAnnotationCommentByTool } from 'cyber-agentkit/instruction-language'
import { isMap, parse, parseDocument } from 'yaml'
import { FRONT_YAML } from './entries.js'
import { type Doc, ID, isAnnotationComment, isAnnotationLine, read } from './markdown.js'
import { classify, DECISION_ITEM } from './reference.js'

export { isAnnotationLine }

const STATES = ['approved', 'decided', 'accepted', 'tentative', 'derived', 'borrowed', 'assumed'] as const
export type State = (typeof STATES)[number]

/** The weight order of the states (K2): approved, the heaviest, to assumed, the lightest. */
export const WEIGHT_ORDER: readonly State[] = STATES

/** The lightest of the states, which a line holding several takes (cyber-sdd#289 Q120 O304, Q123 O311); undefined for none. */
export function lowestWeight(states: readonly string[]): State | undefined {
	let low = -1
	for (const s of states) low = Math.max(low, (STATES as readonly string[]).indexOf(s))
	return low < 0 ? undefined : STATES[low]
}

/** The words that are no longer states, each with the word that took its place (cyber-sdd#388). */
const RENAMED: Readonly<Record<string, State>> = { directed: 'decided', induced: 'derived' }

/** Why a word is not a state; an old state word is named with the new one. */
export const notState = (word: string): string =>
	Object.hasOwn(RENAMED, word)
		? `"${word}" is not a state; it is now "${RENAMED[word]}"`
		: `${word === '' ? 'no state' : `"${word}"`} is not a state`

/** Every word a line may open its parenthesis with and be read as a statement, the old ones so that they are refused. */
const STATE_WORDS = [...STATES, ...Object.keys(RENAMED)].join('|')

export function isState(s: string): s is State {
	return (STATES as readonly string[]).includes(s)
}

/** Settled statements are approved, decided, and accepted (parent K7); the others are unsettled. */
export const isSettled = (s: string): boolean => s === 'approved' || s === 'decided' || s === 'accepted'

/** What a command says when it refuses a change of a settled statement that names no Council decision. */
export const onlyTheCouncil = (address: string, state: string, verb: string, flag: string): string =>
	`${address} is ${state}: only the Council ${verb} it. Write the change as an open question of the spec with both outcomes; on the answer, pass ${flag} "Council <date> {<label>}" naming it, so nothing was written`

/** The labels of a use case's field bullets (E21), which carry a state and an annotation with no `id`. */
export const FIELDS = ['Trigger', 'Entry node', 'Entry points', 'Inputs', 'Success', 'Extensions'] as const

/**
 * The keys an annotation may hold (parent R280, E19), in the order they are written. `from` is the instruction
 * language's key for a source; `sdd.from`, its old name, is read and never written (cyber-sdd#405).
 */
const KEYS = ['from', 'sdd.from', 'sdd.decided-by', 'sdd.serves', 'sdd.why', 'sdd.removing'] as const

/** The line that opts a file without front matter into `ail`, before its first heading (parent R284, E20). */
export const OPT_IN = '<!-- ail 0.1 -->'

/** The value of `metadata.ail` in front matter that opts a file into `ail`: the YAML string "0.1", never the number (parent R284, R301). */
const OPT_IN_VALUE = '0.1'

type Reason =
	| 'no-state'
	| 'unclosed'
	| 'unknown-state'
	| 'bad-separator'
	| 'old-form'
	| 'no-text'
	| 'derived-no-source'
	| 'borrowed-no-source'
	| 'no-annotation'
	| 'bad-annotation'
	| 'bad-id'
	| 'semicolon'
	| 'unknown-key'
	| 'empty-value'
	| 'key-twice'
	| 'no-opt-in'
	| 'near-label'

/**
 * The values of an annotation: `sdd.why` and `sdd.removing` one value each, `from`, `sdd.decided-by`, and
 * `sdd.serves` lists (E16, E17, E29, E30).
 */
export interface Annotation {
	from: string[]
	/** The decisions the statement rests on (spec-integrity R501, E29). */
	decidedBy: string[]
	serves: string[]
	why?: string
	/** The mark of a statement to be removed (spec-integrity R406, E30); its value is kept as written. */
	removing?: string
	/**
	 * The keys SDD does not use, the language's such as `seal` or another tool's, in the order they stand, with `from` marking
	 * where the sources stood among them; absent when there is none. A rewrite keeps them.
	 */
	language?: AnnotationKey[]
}

export type Parsed =
	| {
			ok: true
			/** The statement's ID; absent on a use-case field bullet (E21). */
			id?: string
			/** The label of a use-case field bullet, such as `Trigger`; absent on a statement. */
			field?: string
			/** True on a line with a state and no ID that opens with it (E23): neither a statement nor a field bullet. */
			bare?: true
			state: string
			text: string
			from: string[]
			decidedBy: string[]
			serves: string[]
			why?: string
			removing?: string
			language?: AnnotationKey[]
	  }
	| { ok: false; id: string; reason: Reason; message: string }

/** The ID of a line, in bold, or bare, the old form that is found only to be refused (E31): `**E65**` or `E65`, followed by a space or the end of the line. */
const LEAD = `(?:\\*\\*(?<bold>${ID})\\*\\*|(?<bare>${ID}))`
const start = new RegExp(`^(?<indent>\\s*)[-*+]\\s+${LEAD}(?=\\s|$)(?<rest>.*)$`)
const fieldStart = new RegExp(`^(?<indent>\\s*)[-*+]\\s+(?<field>${FIELDS.join('|')})(?= \\()(?<rest>.*)$`)
/**
 * A line with a state and no ID that opens with it: `(<state>) <text>`, bare or as a list item (E23). A colon after the
 * state counts as the opening too, so lint reports `(<state>): <text>` as a malformed line and `parseStatement` has a
 * reason for it, rather than the line passing unseen.
 */
const stateStart = new RegExp(`^(\\s*)(?:[-*+]\\s+)?(?=\\((?:${STATE_WORDS})\\)(?:\\s|:|$))(.*)$`)

/**
 * An extension written as `- UC<n>.<m>: <text>`, with a colon where its state belongs. It has no state of its own,
 * which R199 requires of every ID line, so it is refused (E7).
 */
const extensionStart = /^(?<indent>\s*)[-*+]\s+(?<bare>UC\d+\.\d+)(?=:\s)(?<rest>.*)$/

/** A label that starts as an ID does, in bold, in backticks, or bare, before a parenthesis that opens with a state (E33). */
/** The marker of a list item, a bullet or a number. */
const marker = '^\\s*(?:[-*+]|\\d+\\.)\\s+'
const nearState = new RegExp(
	`${marker}(?:\\*\\*|\`)?(?<label>[A-Z]{1,3}\\d[\\w.-]*?)[.:]?(?:\\*\\*|\`)?[.:]?\\s*\\((?:${STATE_WORDS})(?=[\\s,;:)])`,
)
/** Bold text that opens with an ID and a period or a colon, and goes on with other words, as `**K1. Aspect.**` (E33). */
const nearTitle = new RegExp(`${marker}\\*\\*(?<label>[A-Z]{1,3}\\d[\\w.-]*?)[.:]\\s+(?!\\*\\*)(?=\\S)`)
/** The label of a question, a decision, or a finding, which is no statement, so a title beside it is its own (E33). */
const notStatement = /^[QOPDFJ]\d/

/** The label of a list item that is close to a statement ID and is not one, or undefined (E33). */
function nearLabel(line: string): string | undefined {
	const state = nearState.exec(line)?.groups?.label
	if (state !== undefined) return state
	const title = nearTitle.exec(line)?.groups?.label
	return title === undefined || notStatement.test(title) ? undefined : title
}

/** The escaped form of a string inside a regular expression. */
const escaped = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * The line with its leading ID written as `to` (E31). The line is
 * returned as it was when it opens with another ID.
 */
export const withLabel = (line: string, from: string, to: string): string =>
	line.replace(new RegExp(`^(\\s*(?:[-*+]|#{1,6})\\s+)\\*\\*${escaped(from)}\\*\\*(?=[\\s:(—-]|$)`), `$1**${to}**`)

/** Whether a line opens a statement: a list item that starts with an ID. */
export const isStatementLine = (line: string): boolean => start.test(line) || extensionStart.test(line)

/** A use case's heading, `### **UC<n>** — <title> (<actor IDs>)`, which is a statement when a state stands under it (K1, R199, E24). */
const headingStart = /^(?<hashes>#{1,6})\s+(?:\*\*(?<bold>UC\d+)\*\*|(?<bare>UC\d+))(?=\s|$)(?<rest>.*)$/

/** A use-case heading that holds its state in the heading, the old form that is found only to be refused (E31). */
const oldHeading = /^#{1,6}\s+(?:\*\*UC\d+\*\*|UC\d+) \(/

/** The state of a use case, alone on its line under its heading and annotation, as `ail` reads a section's (E24). */
const stateAlone = new RegExp(`^\\((?<word>${STATE_WORDS})\\)\\s*$`)

/**
 * The index of the line that holds the state of the use case whose heading is at line `i` (E24): the first line under the
 * heading that is neither blank nor its annotation, when it is a state alone on its line; else undefined.
 */
export function headingStateAt(doc: Doc, i: number): number | undefined {
	if (!headingStart.test(doc.lines[i] ?? '')) return undefined
	let at = i + 1
	const blanks = () => {
		while (!doc.skip[at] && doc.lines[at]?.trim() === '') at++
	}
	blanks()
	if (!doc.skip[at] && isAnnotationComment(doc.lines[at] ?? '')) {
		at++
		blanks()
	}
	return !doc.skip[at] && stateAlone.test(doc.lines[at] ?? '') ? at : undefined
}

/** Whether a line is a use-case heading that is a statement: a state stands under it, or in it, the old form (E24, E31). */
export const isHeadingStatement = (doc: Doc, i: number): boolean =>
	oldHeading.test(doc.lines[i] ?? '') || headingStateAt(doc, i) !== undefined

/** Whether a line is the state of the use-case heading above it, and so no statement of its own (E23, E24). */
function isHeadingStateLine(doc: Doc, i: number): boolean {
	if (!stateAlone.test(doc.lines[i] ?? '')) return false
	for (let k = i - 1; k >= 0 && !doc.skip[k]; k--) {
		const line = doc.lines[k] as string
		if (line.trim() === '' || isAnnotationComment(line)) continue
		return headingStateAt(doc, k) === i
	}
	return false
}

/** Whether a line opens with a state and holds no ID or field label: `(<state>) <text>` (E23). */
export const isStateLine = (doc: Doc, i: number): boolean => {
	const line = doc.lines[i] ?? ''
	return stateStart.test(line) && !start.test(line) && !fieldStart.test(line) && !isHeadingStateLine(doc, i)
}

/** Whether a line opens a use-case field bullet: a field label followed by a parenthesis (E21). */
export const isFieldLine = (line: string): boolean => fieldStart.test(line)

/** What follows the marker and the ID of a statement line, a bullet or heading marker, whatever its parenthesis holds. */
export const afterId = (line: string): string => line.replace(/^\s*(?:[-*+]|#{1,6})\s+\S+\s*/, '')

/** The word that opens the parenthesis of a statement line, or of a use case's state line, read even when the line does not parse. */
export const stateWordOf = (line: string): string | undefined =>
	/^\s*(?:(?:[-*+]|#{1,6})\s+\S+\s+)?\(([a-z]+)/.exec(line)?.[1]

/** Whether a line opens a statement of any form: an ID line, a field bullet, a state line, or a use-case heading (E12). */
export const isStatementStart = (doc: Doc, i: number): boolean => {
	const line = doc.lines[i] ?? ''
	return isStatementLine(line) || isFieldLine(line) || isStateLine(doc, i) || isHeadingStatement(doc, i)
}

export const indentOf = (line: string): number => (/^\s*/.exec(line) as RegExpExecArray)[0].length

export interface Span {
	/** The statement's lines joined by a space (E12). */
	text: string
	/** The annotation line under it, or undefined when there is none (E14). */
	annotation: string | undefined
	/** On a use-case heading, the state line under it (E24); undefined when it has none. */
	state?: HeadingState
	/** The index of the line after the statement and its annotation, and after the state line of a use case. */
	end: number
}

/** The state line under a use case's heading. */
interface HeadingState {
	/** The line as written, trimmed. */
	line: string
	/** The index of that line in the document. */
	index: number
	/** Whether a blank line, or the end of the file, follows it: a formatter may join it to text that follows at once. */
	alone: boolean
}

/**
 * The statement that starts at line `i` of a document (E12): the lines it wraps onto, each indented past its bullet,
 * joined by a space up to the annotation line, a blank line, a fence, a nested item, or the next statement; and the
 * annotation, the line that follows the last line of its list item, nested items and tables included (E12).
 */
export function statementSpan(doc: Doc, i: number): Span {
	const line = doc.lines[i] as string
	const indent = indentOf(line)
	if (isHeadingStatement(doc, i)) {
		// Its annotation is the first line under it that is not blank, and its state the next (E24).
		let at = i + 1
		while (!doc.skip[at] && doc.lines[at]?.trim() === '') at++
		const under = doc.lines[at]
		const annotated = under !== undefined && !doc.skip[at] && isAnnotationComment(under)
		const stateAt = headingStateAt(doc, i)
		const state =
			stateAt === undefined
				? undefined
				: {
						line: (doc.lines[stateAt] as string).trim(),
						index: stateAt,
						alone: (doc.lines[stateAt + 1] ?? '').trim() === '',
					}
		return {
			text: line.trimEnd(),
			annotation: annotated ? under.trim() : undefined,
			...(state ? { state } : {}),
			end: state ? state.index + 1 : annotated ? at + 1 : i + 1,
		}
	}
	if (isStateLine(doc, i) && !/^\s*[-*+]\s/.test(line)) {
		// A paragraph that opens with its state (E23): its lines up to a blank line, a heading, a list item, or an annotation, at the margin or indented.
		let text = line.trimEnd()
		let j = i + 1
		for (; j < doc.lines.length; j++) {
			const next = doc.lines[j] as string
			if (
				doc.skip[j] ||
				next.trim() === '' ||
				isAnnotationComment(next) ||
				/^(#{1,6}\s|\s*([-*+]|\d+\.)\s|\|)/.test(next)
			)
				break
			text += ` ${next.trim()}`
		}
		const after = doc.lines[j]
		if (after !== undefined && !doc.skip[j] && isAnnotationComment(after))
			return { text, annotation: after.trim(), end: j + 1 }
		return { text, annotation: undefined, end: j }
	}
	let text = line.trimEnd()
	let j = i + 1
	for (; j < doc.lines.length; j++) {
		const next = doc.lines[j] as string
		if (doc.skip[j] || next.trim() === '' || isAnnotationLine(next)) break
		if (isStatementLine(next) || isFieldLine(next) || /^\s*([-*+]|\d+\.)\s/.test(next)) break
		if (indentOf(next) <= indent) break
		text += ` ${next.trim()}`
	}
	// The annotation is the item's own indented line at the end of the item, after any nested item or table it holds,
	// as `ail` reads a list item's annotation; one amid the item's content describes nothing (E14).
	const tail = itemTail(doc, i, indent, /^(\s*[-*+]\s+)/.exec(line)?.[1]?.length ?? indent + 2)
	if (tail !== undefined) return { text, annotation: (doc.lines[tail] as string).trim(), end: tail === j ? j + 1 : j }
	return { text, annotation: undefined, end: j }
}

/** The index of the annotation line that ends the list item at line `i`, or undefined when the item does not end in one. */
function itemTail(doc: Doc, i: number, indent: number, content: number): number | undefined {
	let last = -1
	for (let k = i + 1; k < doc.lines.length; k++) {
		const l = doc.lines[k] as string
		if (l.trim() === '') continue
		if (indentOf(l) <= indent) break
		last = k
	}
	if (last < 0 || doc.skip[last]) return undefined
	const l = doc.lines[last] as string
	return isAnnotationLine(l) && indentOf(l) === content ? last : undefined
}

/** The items of a list value: split at each comma outside braces, so `spec#{R195, R286}` is one item (spec-integrity R481). */
export function splitItems(value: string): string[] {
	const out: string[] = []
	let depth = 0
	let from = 0
	for (let i = 0; i <= value.length; i++) {
		const c = value[i]
		if (c === '{') depth++
		else if (c === '}' && depth > 0) depth--
		else if ((c === ',' && depth === 0) || i === value.length) {
			out.push(value.slice(from, i))
			from = i + 1
		}
	}
	return out.map((s) => s.trim()).filter((s) => s !== '')
}

/** A key of a comment with its values: `tool` is the id of the tool it belongs to, absent for the language's own. */
type AnnotationKey = { tool?: string; key: string; values: string[] }

type CommentPart = AnnotationKey | { unread: string; empty?: string }

/** The tool id SDD's keys stand under. */
const TOOL = 'sdd'

/** A key's name as a message writes it. */
const nameOf = ({ tool, key }: { tool?: string; key: string }): string => (tool === undefined ? key : `${tool}.${key}`)

/**
 * The parts of one comment in the order they stand, each key with the id of its tool, or undefined when the line is no
 * comment of keys. `cyber-agentkit` reads the comment and tells a tool's key from the language's.
 */
export function partsOf(comment: string): CommentPart[] | undefined {
	const read = readAnnotationCommentByTool(comment)
	if (read === undefined || read.version !== undefined) return undefined
	const tools = Object.entries(read.tools).flatMap(([tool, keys]) => keys.map((k) => ({ ...k, tool })))
	return [
		...[...read.keys, ...tools].map((k) => ({
			start: k.range.start,
			part: { ...('tool' in k ? { tool: k.tool as string } : {}), key: k.key, values: k.values },
		})),
		...read.unread.map(({ text, range }) => {
			// A key with no value is a key all the same, refused for its value and not for its form.
			const empty = /^([A-Za-z][A-Za-z0-9.-]*):$/.exec(text.trim())?.[1]
			return { start: range.start, part: { unread: text.trim(), ...(empty !== undefined ? { empty } : {}) } }
		}),
	]
		.sort((a, b) => a.start - b.start)
		.map((p) => p.part)
}

/** One comment of the keys, as `cyber-agentkit` writes it; a value it would not read back is refused. */
function writeComment(keys: readonly AnnotationKey[]): string {
	const own = keys.filter((k) => k.tool === undefined).map(({ key, values }) => ({ key, values }))
	const tools: Record<string, { key: string; values: string[] }[]> = {}
	for (const { tool, key, values } of keys) if (tool !== undefined) (tools[tool] ??= []).push({ key, values })
	const written = writeAnnotationCommentByTool({ keys: own, tools })
	if (written.status === 'written') return written.text
	if (written.status !== 'invalid-value') throw new Error(written.message)
	const at = { key: written.key, ...(written.tool !== undefined ? { tool: written.tool } : {}) }
	const values = keys.find((k) => k.key === at.key && k.tool === at.tool)?.values.join(', ') ?? ''
	throw cannotHold(nameOf(at), values)
}

const cannotHold = (name: string, value: string): Error =>
	new Error(
		`${name} cannot hold: ${value} (take out any semicolon, line break, or comment mark, and balance its braces)`,
	)

type AnnotationRead =
	| { ok: true; annotation: Annotation; keys: string[] }
	| { ok: false; reason: Reason; message: string }

/**
 * Reads an annotation, one comment `<!-- ail <key>: <value>; ... -->` (E14 to E19). `cyber-agentkit` reads the comment,
 * and SDD judges its own keys and `from`. A part with no `<key>: ` that follows another is the rest of a value that held
 * a semicolon (E18) and is refused as `semicolon`; one that opens the comment is no `<key>: <value>` at all, and is
 * refused as `bad-annotation`. A key that is neither SDD's nor `from` is kept, and not judged.
 */
export function readAnnotation(line: string): AnnotationRead {
	const comment = line.trim()
	const parts = partsOf(comment)
	if (parts === undefined) return { ok: false, reason: 'bad-annotation', message: `not an ail annotation: ${comment}` }
	const out: Annotation = { from: [], decidedBy: [], serves: [] }
	const keys: string[] = []
	const language: AnnotationKey[] = []
	const marker: AnnotationKey = { key: 'from', values: [] }
	let kept = false
	const unknown = (name: string): AnnotationRead => ({
		ok: false,
		reason: 'unknown-key',
		message: `${name} is not a key of the annotation; the keys are ${KEYS.join(', ')}`,
	})
	for (const [n, part] of parts.entries()) {
		if ('unread' in part) {
			if (part.empty !== undefined && part.empty !== 'id')
				return { ok: false, reason: 'empty-value', message: `${part.empty} has no value` }
			const name = /^([A-Za-z][A-Za-z0-9.-]*):\s/.exec(part.unread)?.[1]
			if (name !== undefined) return unknown(name)
			if (n === 0) return { ok: false, reason: 'bad-annotation', message: `not a <key>: <value> part: ${part.unread}` }
			return {
				ok: false,
				reason: 'semicolon',
				message: `a value holds a semicolon, which ail drops with the whole annotation (cyber-agentkit#737): ${part.unread}`,
			}
		}
		const name = nameOf(part)
		const items = part.values
		if (name === 'id')
			return {
				ok: false,
				reason: 'old-form',
				message: `the annotation is in an old form, with an \`id\`, on the line \`${comment}\`: write it as \`${withoutId(line)}\`, and write the ID in bold on the statement's line`,
			}
		const own = part.tool === TOOL || name === 'from'
		if (own && !(KEYS as readonly string[]).includes(name)) return unknown(name)
		// The language's other keys, and another tool's, are none of SDD's to judge.
		if (!own && items.length > 0) {
			language.push(part)
			kept = true
			continue
		}
		if (keys.includes(name)) return { ok: false, reason: 'key-twice', message: `${name} appears twice` }
		if (items.length === 0) return { ok: false, reason: 'empty-value', message: `${name} has no value` }
		keys.push(name)
		if (name === 'from') language.push(marker)
		// An annotation with both keys holds one list: an item both name is one source, not a repeat.
		if (name === 'from' || name === 'sdd.from') out.from = [...out.from, ...items.filter((i) => !out.from.includes(i))]
		else if (name === 'sdd.decided-by') out.decidedBy = items
		else if (name === 'sdd.serves') out.serves = items
		else if (name === 'sdd.removing') out.removing = items.join(', ')
		else out.why = items.join(', ')
	}
	if (kept) out.language = language
	return { ok: true, annotation: out, keys }
}

/**
 * Writes an annotation (parent R199, R280): one comment, the keys SDD does not use in the order they stood with `from`, then
 * SDD's in the order of KEYS; `<!-- ail -->` when it holds nothing. A value with a semicolon, an empty item, or an item
 * with a comma outside braces in a list is refused, since `ail` would not read it back.
 */
export function writeAnnotation(a: Partial<Annotation>): string {
	const one = (into: AnnotationKey[], key: string, v: string | undefined) => {
		if (v === undefined) return
		if (v.trim() === '' || v.includes(';') || v.includes('-->')) throw cannotHold(`${TOOL}.${key}`, v)
		into.push({ tool: TOOL, key, values: splitItems(v) })
	}
	const list = (into: AnnotationKey[], k: { tool?: string; key: string }, v: string[] | undefined) => {
		if (!v || v.length === 0) return
		for (const item of v)
			if (
				item.trim() === '' ||
				splitItems(item).length !== 1 ||
				(item.match(/\{/g)?.length ?? 0) !== (item.match(/\}/g)?.length ?? 0) ||
				item.includes(';') ||
				item.includes('-->')
			)
				throw new Error(
					`${nameOf(k)} cannot hold the item: ${item} (take out any semicolon or comment mark, keep commas inside balanced braces)`,
				)
		into.push({ ...k, values: v.map((s) => s.trim()) })
	}
	const from: AnnotationKey[] = []
	list(from, { key: 'from' }, a.from)
	const kept = a.language ?? []
	const keys = kept.some((k) => k.key === 'from')
		? kept.flatMap((k) => (k.key === 'from' ? from : [k]))
		: [...from, ...kept]
	list(keys, { tool: TOOL, key: 'decided-by' }, a.decidedBy)
	list(keys, { tool: TOOL, key: 'serves' }, a.serves)
	one(keys, 'why', a.why)
	one(keys, 'removing', a.removing)
	return writeComment(keys)
}

/** An annotation with its `id` part taken out, the form that replaced it being the bold ID of the line (E15). */
function withoutId(line: string): string {
	const parts = partsOf(line.trim()) ?? []
	return writeComment(parts.filter((p): p is AnnotationKey => !('unread' in p) && nameOf(p) !== 'id'))
}

/**
 * Where the sources an old parenthesis held after its state go now (E13, parent R287): an item, file, URL, or commit to
 * `from`, a decision to `sdd.decided-by`, an old `serves <ID>` to `sdd.serves`, and any other words to the record
 * entry, since no list takes them. What the line's own annotation holds is kept.
 */
function sortSources(sources: string, annotation?: string): { annotation: Annotation; words: string[] } {
	const read = annotation === undefined ? undefined : readAnnotation(withoutId(annotation))
	const held: Annotation = read?.ok ? read.annotation : { from: [], decidedBy: [], serves: [] }
	const out = { ...held, from: [...held.from], decidedBy: [...held.decidedBy], serves: [...held.serves] }
	const words: string[] = []
	const none = { implements: new Set<string>(), imports: new Set<string>() }
	const add = (list: string[], item: string) => {
		if (!list.includes(item)) list.push(item)
	}
	for (const part of sources.split(';')) {
		const m = /^\s*(?:(from|serves)\s+)?(.*)$/s.exec(part)
		for (const raw of splitItems(m?.[2] ?? '')) {
			const item = raw.replace(/^`([^`]*)`$/, '$1')
			if (DECISION_ITEM.test(item)) add(out.decidedBy, item)
			else if (classify(item, 'from', none).kind === 'none') words.push(raw)
			else add(m?.[1] === 'serves' ? out.serves : out.from, item)
		}
	}
	return { annotation: out, words }
}

/**
 * The end of the parenthesis that opens at index `open` of `rest` (1 when `rest` opens with a space), read past nested
 * parentheses, quotes, and backticks; -1 when unclosed.
 */
function closeOf(rest: string, open = 1): number {
	let depth = 0
	let quoted = false
	let code = false
	for (let i = open; i < rest.length; i++) {
		const c = rest[i]
		if (c === '`' && !quoted) code = !code
		else if (c === '"' && !code) quoted = !quoted
		else if (!quoted && !code && c === '(') depth++
		else if (!quoted && !code && c === ')' && --depth === 0) return i
	}
	return -1
}

/**
 * Parses one statement, a use-case field bullet (E21), a line with a state and no ID (E23), or a use-case heading
 * (E24), with the annotation line under it, and for a use-case heading its state line. A line that is none of these
 * throws; ask `isStatementStart` first.
 */
export function parseStatement(line: string, annotation?: string, stateLine?: string): Parsed {
	const h = headingStart.exec(line)
	const s = start.exec(line) ?? extensionStart.exec(line) ?? h
	const f = s ? undefined : fieldStart.exec(line)
	const b = s || f ? undefined : stateStart.exec(line)
	if (!s && !f && !b) throw new Error(`not a statement line: ${line}`)
	const heading = h !== null
	const id = s ? ((s.groups?.bold ?? s.groups?.bare) as string) : undefined
	const label = (id ?? (f ? (f.groups?.field as string) : 'the line')) as string
	const bad = (reason: Reason, message: string): Parsed => ({ ok: false, id: label, reason, message })
	let rest = b ? ` ${line.slice(line.indexOf('('))}` : (((s ?? f) as RegExpExecArray).groups?.rest as string)
	if (heading) {
		if (oldHeading.test(line)) {
			const word = /\(([^()]*)\)/.exec(line)?.[1] ?? ''
			return bad(
				'old-form',
				`${label} is in an old form, its state in its heading, on the line \`${line.trim()}\`: move \`(${word})\` out of the heading to its own line under it, after the annotation, with a blank line after it${h.groups?.bare === undefined ? '' : ', and write the ID in bold'}`,
			)
		}
		if (stateLine === undefined) return bad('no-state', `${label} has no (<state>) on a line under its heading`)
		rest = ` ${stateLine.trim()}${rest}`
	}
	if (!rest.startsWith(' (')) return bad('no-state', `${label} has no (<state>) after its ID`)
	const close = closeOf(rest)
	if (close < 0) return bad('unclosed', `${label} opens a parenthesis it never closes`)
	const inside = rest.slice(2, close)
	// The line as the current form writes it, for a message that refuses an old one.
	const written = (state: string): string => {
		const text = rest
			.slice(close + 1)
			.trim()
			.replace(/^:\s*/, '')
		if (heading) return `(${state})`
		if (id !== undefined) return `- **${id}** (${state}) ${text}`
		return f ? `- ${label} (${state}) ${text}` : `(${state}) ${text}`
	}
	// A list item's annotation is indented under it, or it is not the item's.
	const underWhat = () => (heading ? 'its heading' : s || f ? 'it, indented two spaces' : 'it')
	if (!(STATES as readonly string[]).includes(inside)) {
		const word = /^[a-z]+/.exec(inside)?.[0] ?? ''
		if (word === 'retired')
			return bad(
				'unknown-state',
				`${label}: retired is not a state; a statement that no longer holds is removed (R282)`,
			)
		const now = Object.hasOwn(RENAMED, word) ? (RENAMED[word] as State) : (word as State)
		if ((STATES as readonly string[]).includes(now) && inside[word.length] === ',') {
			const quoted = heading ? (stateLine as string).trim() : line.trim()
			const bold = !heading && s?.groups?.bare !== undefined ? ', its ID not in bold' : ''
			const sorted = sortSources(inside.slice(word.length + 1), annotation)
			const { from, decidedBy } = sorted.annotation
			// A derived or borrowed statement names a source; with none left to cite, it is what the agent assumed.
			const unsourced = (now === 'derived' || now === 'borrowed') && from.length === 0 && decidedBy.length === 0
			const words = sorted.words.length
				? `; \`${sorted.words.join('`, `')}\` names no item, file, URL, commit, or decision, so write it in the statement's entry in the record file beside the spec${unsourced ? ', and the statement is `(assumed)` unless you can name what it comes from in `from`' : ''}`
				: ''
			return bad(
				'old-form',
				`${label} is in an old form, sources after its state${bold}, on the line \`${quoted}\`: write the line as \`${written(unsourced ? 'assumed' : now)}\`, with \`${writeAnnotation(sorted.annotation)}\` as the annotation under ${underWhat()}${words}`,
			)
		}
		if ((STATES as readonly string[]).includes(word)) {
			return bad('bad-separator', `${label}: nothing follows the state ${word} in its parenthesis`)
		}
		return bad('unknown-state', `${label}: ${notState(Object.hasOwn(RENAMED, word) ? word : inside)}`)
	}
	if (!heading && s?.groups?.bare !== undefined)
		return bad(
			'old-form',
			`${label} is in an old form, its ID not in bold, on the line \`${line.trim()}\`: write the line as \`${written(inside)}\`, with \`${annotation === undefined ? '<!-- ail -->' : withoutId(annotation)}\` as the annotation under ${underWhat()}`,
		)
	const state = inside
	if (heading && s?.groups?.bare !== undefined)
		return bad(
			'old-form',
			`${label} is in an old form, its ID not in bold, on the line \`${line.trim()}\`: write its ID in bold, **${label}**`,
		)
	const text = rest.slice(close + 1).trim()
	// A colon alone is no text, except on a field bullet, where it opens the list under it (`- Extensions (assumed):`).
	if (text === '' || (text === ':' && !f)) return bad('no-text', `${label} has no text after its state`)
	// The form is `- <ID> (<state>) <text>` (R199, E27): a colon after the state is the old separator. A colon alone, which
	// opens the list under a field bullet such as `- Extensions (assumed):`, is no text and no separator.
	if (text.startsWith(':') && text.slice(1).trim() !== '')
		return bad(
			'bad-separator',
			`${label}: the text follows the state with no colon, \`- <ID> (<state>) <text>\` (R199)`,
		)
	if (annotation === undefined)
		return bad(
			'no-annotation',
			`${label} has no ail annotation line under ${underWhat()}: write \`<!-- ail -->\` there when it has nothing to hold`,
		)
	const a = readAnnotation(annotation)
	if (!a.ok) return bad(a.reason, `${label}: ${a.message}`)
	if (heading && !/^—\s/.test(text)) return bad('no-text', `${label} has no title after its ID and a dash`)
	const { from, decidedBy, serves, why, removing, language } = a.annotation
	if ((state === 'derived' || state === 'borrowed') && from.length === 0 && decidedBy.length === 0)
		return bad(`${state}-no-source`, `${label} is ${state} and names no source in from or sdd.decided-by`)
	return {
		ok: true,
		...(id !== undefined ? { id } : f ? { field: label } : { bare: true as const }),
		state,
		text,
		from,
		decidedBy,
		serves,
		...(why !== undefined ? { why } : {}),
		...(removing !== undefined ? { removing } : {}),
		...(language !== undefined ? { language } : {}),
	}
}

/** Parses the statement that starts at line `i` of a document, with its wrapped lines and its annotation. */
export function parseAt(doc: Doc, i: number): Parsed {
	const span = statementSpan(doc, i)
	const parsed = parseStatement(span.text, span.annotation, span.state?.line)
	if (parsed.ok && span.state && !span.state.alone)
		return {
			ok: false,
			id: parsed.id as string,
			reason: 'bad-separator',
			message: `${parsed.id}: leave a blank line after the state on line ${span.state.index + 1}, or a formatter joins it to the text that follows`,
		}
	return parsed
}

interface Malformed {
	line: number
	id: string
	reason: Reason
	message: string
	text: string
}

export interface LintResult {
	statements: number
	malformed: Malformed[]
}

/**
 * Whether a file opts into `ail` (parent R284, R301, E20): with front matter, only by `metadata.ail: "0.1"`, the YAML
 * string; without it, by `<!-- ail 0.1 -->` before its first heading.
 */
export function optedIn(doc: Doc): boolean {
	if (doc.front !== undefined) {
		try {
			const meta = (parse(doc.front, FRONT_YAML) as { metadata?: { ail?: unknown } } | null)?.metadata
			return typeof meta === 'object' && meta !== null && meta.ail === OPT_IN_VALUE
		} catch {
			return false
		}
	}
	return commentAt(doc) >= 0
}

/** The index of the `<!-- ail 0.1 -->` line before the first heading of a file, outside front matter and fences; -1 for none. */
function commentAt(doc: Doc): number {
	const first = doc.headings[0]?.line ?? doc.lines.length + 1
	return doc.lines.slice(0, first - 1).findIndex((l, i) => !doc.skip[i] && l.trim() === OPT_IN)
}

/**
 * The text of a file with its opt-in written (parent R284, R301, E26): `metadata.ail: "0.1"` into its front matter,
 * added to an existing `metadata` map, and a `<!-- ail 0.1 -->` comment left before its first heading removed, with the
 * blank line it leaves doubled; a file without front matter gets the comment before its first heading. A file already
 * opted in comes back unchanged. It throws for front matter that is not valid YAML or whose `metadata` is not a map.
 */
export function withOptIn(text: string): string {
	const doc = read(text)
	const at = commentAt(doc)
	if (optedIn(doc) && (doc.front === undefined || at < 0)) return text
	const eol = text.includes('\r\n') ? '\r\n' : '\n'
	const lines = text.split(/\r?\n/)
	if (doc.front === undefined) {
		const first = doc.headings[0] ? doc.headings[0].line - 1 : lines.length
		lines.splice(first, 0, OPT_IN, '')
		return lines.join(eol)
	}
	const y = parseDocument(doc.front, FRONT_YAML)
	if (y.errors.length > 0) throw new Error(`front matter is not valid YAML: ${y.errors[0]?.message}`)
	if (!optedIn(doc)) {
		const meta = y.get('metadata', true)
		if (meta !== undefined && !isMap(meta)) throw new Error('front matter has a metadata that is not a map')
		y.setIn(['metadata', 'ail'], OPT_IN_VALUE)
	}
	if (at >= 0) {
		lines.splice(at, 1)
		// the blank line the comment stood beside stays, but two in a row close up
		if (lines[at] === '' && (lines[at - 1] === '' || lines[at + 1] === '')) lines.splice(at, 1)
	}
	const close = lines.indexOf('---', 1)
	const front = y.toString({ lineWidth: 0 }).replace(/\n$/, '')
	return ['---', ...front.split('\n'), ...lines.slice(close)].join(eol)
}

/** Whether a file's front matter is not valid YAML, so that no key of it can be read. */
const frontInvalid = (doc: Doc): boolean =>
	doc.front !== undefined && parseDocument(doc.front, FRONT_YAML).errors.length > 0

/**
 * Checks every statement and field bullet of a file outside front matter and code fences, its opt-in line, and, in a
 * file opted in, each list item whose label is close to a statement ID (E33).
 */
export function lint(text: string): LintResult {
	const doc = read(text)
	const result: LintResult = { statements: 0, malformed: [] }
	const opted = optedIn(doc)
	doc.lines.forEach((line, i) => {
		if (doc.skip[i]) return
		if (!isStatementStart(doc, i)) {
			const id = opted ? nearLabel(line) : undefined
			if (id !== undefined)
				result.malformed.push({
					line: i + 1,
					id,
					reason: 'near-label',
					message: `${id} is not read as a statement ID; write a statement as \`- **<ID>** (<state>) <text>\``,
					text: line.trim(),
				})
			return
		}
		result.statements++
		const p = parseAt(doc, i)
		if (!p.ok) result.malformed.push({ line: i + 1, id: p.id, reason: p.reason, message: p.message, text: line.trim() })
	})
	if (result.statements > 0 && !opted)
		result.malformed.unshift({
			line: 1,
			id: '',
			reason: 'no-opt-in',
			message:
				doc.front === undefined
					? `the file holds statements and has no ${OPT_IN} line before its first heading`
					: frontInvalid(doc)
						? 'the file holds statements and its front matter is not valid YAML, so it opts in nothing'
						: `the file holds statements and its front matter has no metadata.ail: "${OPT_IN_VALUE}" (a string; ${OPT_IN} does not opt in a file with front matter)`,
			text: '',
		})
	return result
}
