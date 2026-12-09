// The statement line of parent R199 (statement.spec.md): `- <ID> (<state>[, <source>]…) <text>`, its parse, and the lint of a file.
import { type Doc, ID, read } from './markdown.js'

const STATES = ['approved', 'directed', 'tentative', 'induced', 'assumed'] as const
export type State = (typeof STATES)[number]
const LIFECYCLE = [...STATES, 'retired'] as const

export function isState(s: string): s is State {
	return (STATES as readonly string[]).includes(s)
}

/** Settled statements are approved and directed (parent K7); the others are unsettled. */
export const isSettled = (s: string): boolean => s === 'approved' || s === 'directed'

type Reason =
	| 'no-state'
	| 'unclosed'
	| 'unknown-state'
	| 'bad-separator'
	| 'two-states'
	| 'empty-source'
	| 'no-text'
	| 'induced-no-source'

export type Parsed =
	| { ok: true; id: string; state: string; sources: string[]; text: string }
	| { ok: false; id: string; reason: Reason; message: string }

const start = new RegExp(`^(\\s*)[-*+]\\s+(${ID})(?=\\s|$)(.*)$`)

/** Whether a line opens a statement: a list item that starts with an ID. */
export const isStatementLine = (line: string): boolean => start.test(line)

/**
 * The statement that starts at line `i` of a document, with the lines it wraps onto joined by a space (E12): each
 * following line indented past the item's bullet, up to a blank line, a fence, another statement, or a nested item.
 */
export function statementAt(doc: Doc, i: number): string {
	return statementSpan(doc, i).text
}

/** The statement at line `i` (E12), and the index of the line after the last one it wraps onto. */
export function statementSpan(doc: Doc, i: number): { text: string; end: number } {
	const line = doc.lines[i] as string
	const indent = (/^\s*/.exec(line) as RegExpExecArray)[0].length
	let text = line.trimEnd()
	let j = i + 1
	for (; j < doc.lines.length; j++) {
		const next = doc.lines[j] as string
		if (doc.skip[j] || next.trim() === '' || isStatementLine(next) || /^\s*([-*+]|\d+\.)\s/.test(next)) break
		if ((/^\s*/.exec(next) as RegExpExecArray)[0].length <= indent) break
		text += ` ${next.trim()}`
	}
	return { text, end: j }
}

/** Splits at commas outside quotes and brackets. */
function topLevel(s: string): string[] {
	const parts: string[] = []
	let depth = 0
	let quoted = false
	let cur = ''
	for (const c of s) {
		if (c === '"') quoted = !quoted
		if (!quoted && (c === '(' || c === '[')) depth++
		if (!quoted && (c === ')' || c === ']')) depth--
		if (c === ',' && depth === 0 && !quoted) {
			parts.push(cur.trim())
			cur = ''
		} else cur += c
	}
	parts.push(cur.trim())
	return parts
}

/** Parses one statement line. A line that is not a statement line throws; ask `isStatementLine` first. */
export function parseStatement(line: string): Parsed {
	const m = start.exec(line)
	if (!m) throw new Error(`not a statement line: ${line}`)
	const id = m[2] as string
	const rest = m[3] as string
	const bad = (reason: Reason, message: string): Parsed => ({ ok: false, id, reason, message })
	if (!rest.startsWith(' (')) return bad('no-state', `${id} has no (<state>) after its ID`)
	let depth = 0
	let quoted = false
	let close = -1
	for (let i = 1; i < rest.length && close < 0; i++) {
		const c = rest[i]
		if (c === '"') quoted = !quoted
		if (quoted) continue
		if (c === '(') depth++
		if (c === ')' && --depth === 0) close = i
	}
	if (close < 0) return bad('unclosed', `${id} opens a parenthesis it never closes`)
	const parts = topLevel(rest.slice(2, close))
	const state = parts[0] as string
	if (!(LIFECYCLE as readonly string[]).includes(state)) {
		const word = /^[a-z]+/.exec(state)?.[0] ?? ''
		if ((LIFECYCLE as readonly string[]).includes(word)) {
			return bad('bad-separator', `${id}: the state ${word} must be followed by a comma or the closing parenthesis`)
		}
		return bad('unknown-state', `${id}: ${state === '' ? 'no state' : `"${state}"`} is not a state`)
	}
	const sources = parts.slice(1)
	if (sources.some((s) => s === '')) return bad('empty-source', `${id} has an empty source`)
	if (sources.some((s) => (LIFECYCLE as readonly string[]).includes(s))) {
		return bad('two-states', `${id} names a second state; a statement has exactly one`)
	}
	const text = rest.slice(close + 1).trim()
	if (text === '') return bad('no-text', `${id} has no text after its parenthesis`)
	if (state === 'induced' && sources.length === 0)
		return bad('induced-no-source', `${id} is induced and names no source`)
	return { ok: true, id, state, sources, text }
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

/** Checks every statement line of a file outside front matter and code fences. */
export function lint(text: string): LintResult {
	const doc = read(text)
	const result: LintResult = { statements: 0, malformed: [] }
	doc.lines.forEach((line, i) => {
		if (doc.skip[i] || !isStatementLine(line)) return
		result.statements++
		const p = parseStatement(statementAt(doc, i))
		if (!p.ok) result.malformed.push({ line: i + 1, id: p.id, reason: p.reason, message: p.message, text: line.trim() })
	})
	return result
}
