// Reads the titles of the tests in a test file, as written in its source, and makes the pattern a runner selects one by.
// Every reader of titles shares it: the realization check, `select.mjs`, the edge coverage, and the citers of a statement.
// A JavaScript or TypeScript file is read by its tokens, so a title written inside a string or a comment is no title.
// Any other file, and one the tokens lose their place in, is read by its text: a false title costs less than a lost one.
import jsTokens, { type JSXToken, type Token } from 'js-tokens'
import { parsedOnce } from '../spec/memo.js'

/** One `it`, `test`, or `describe` call with a title written as a string. */
export interface TestTitle {
	fn: 'it' | 'test' | 'describe'
	/** The names between the call and its title, such as `each` and `skipIf`. */
	modifiers: string[]
	/** The title between its quotes, as written. */
	title: string
	/** 0-based line of the title's opening quote. */
	line: number
	/** Where the title starts and ends in the source, between its quotes. */
	start: number
	end: number
}

const NAMES = ['it', 'test', 'describe']
const CALL = /\b(it|test|describe)\b/g
const MODIFIERS = [
	'each',
	'for',
	'skipIf',
	'runIf',
	'only',
	'skip',
	'todo',
	'concurrent',
	'sequential',
	'shuffle',
	'fails',
]
const MODIFIER = new RegExp(`^\\.\\s*(${MODIFIERS.join('|')})\\b`)
/** The modifiers that take an argument, or a tagged template, before the call that holds the title. */
const CURRIED = ['each', 'for', 'skipIf', 'runIf']
const OPENS: Record<string, string> = { '(': ')', '[': ']', '{': '}', '<': '>' }

/** The index after the white space and comments at `i`. */
function skipSpace(src: string, i: number): number {
	const m = /(?:\s|\/\/[^\n]*|\/\*[\s\S]*?\*\/)*/y
	m.lastIndex = i
	return i + (m.exec(src)?.[0].length ?? 0)
}

/** The index of the quote that closes the string opened at `i`, or -1. */
function endOfString(src: string, i: number): number {
	const quote = src[i]
	for (let k = i + 1; k < src.length; k++) {
		if (src[k] === '\\') k++
		else if (src[k] === quote) return k
		else if (quote === '`' && src[k] === '$' && src[k + 1] === '{') {
			k = endOfGroup(src, k + 1)
			if (k < 0) return -1
		}
	}
	return -1
}

/** The index of the bracket that closes the one at `i`, past strings, comments, and regular expressions, or -1. */
function endOfGroup(src: string, i: number): number {
	const open = src[i] as string
	const close = OPENS[open]
	let depth = 0
	let before = open
	for (let k = i; k < src.length; k++) {
		const c = src[k] as string
		if (/\s/.test(c)) continue
		if (c === '/' && (src[k + 1] === '/' || src[k + 1] === '*')) {
			k = skipSpace(src, k) - 1
			continue
		}
		if (c === "'" || c === '"' || c === '`') {
			k = endOfString(src, k)
			if (k < 0) return -1
		} else if (c === '/' && open !== '<' && /[([{,=:!&|?;+]/.test(before)) {
			const regex = /\/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])*\//y
			regex.lastIndex = k
			k += (regex.exec(src)?.[0].length ?? 1) - 1
		} else if (c === open) depth++
		// The `>` of an arrow closes no type argument.
		else if (c === close && !(c === '>' && src[k - 1] === '=') && --depth === 0) return k
		before = c
	}
	return -1
}

type Found = Omit<TestTitle, 'line'>

/** The title of the call whose name ends at `i` of a text, with its modifiers, or undefined. */
function titleAt(src: string, i: number): Omit<Found, 'fn'> | undefined {
	const modifiers: string[] = []
	let k = skipSpace(src, i)
	for (let m = MODIFIER.exec(src.slice(k, k + 40)); m; m = MODIFIER.exec(src.slice(k, k + 40))) {
		modifiers.push(m[1] as string)
		k = skipSpace(src, k + m[0].length)
		if (!CURRIED.includes(m[1] as string)) continue
		if (src[k] === '<') {
			const close = endOfGroup(src, k)
			if (close < 0) return undefined
			k = skipSpace(src, close + 1)
		}
		const end = src[k] === '(' ? endOfGroup(src, k) : src[k] === '`' ? endOfString(src, k) : -1
		if (end < 0) return undefined
		k = skipSpace(src, end + 1)
	}
	if (src[k] !== '(') return undefined
	k = skipSpace(src, k + 1)
	if (!/['"`]/.test(src[k] ?? '')) return undefined
	const end = endOfString(src, k)
	return end < 0 ? undefined : { modifiers, title: src.slice(k + 1, end), start: k + 1, end }
}

/** The titles read by the text alone: each `it`, `test`, or `describe` written before one, wherever it is. */
function titlesByText(src: string): Found[] {
	return [...src.matchAll(CALL)].flatMap((m) => {
		const found = titleAt(src, m.index + m[0].length)
		return found ? [{ fn: m[1] as TestTitle['fn'], ...found }] : []
	})
}

/** A token that is no space and no comment, with where it starts. */
interface Code {
	type: (Token | JSXToken)['type']
	value: string
	at: number
}

const BLANK = ['WhiteSpace', 'LineTerminatorSequence', 'SingleLineComment', 'MultiLineComment', 'HashbangComment']
const CLOSES: Record<string, string> = { ')': '(', ']': '[', '}': '{' }
/** The words an expression follows, so a `!` after one negates and is no non-null assertion. */
const BEFORE_EXPRESSION = ['return', 'typeof', 'case', 'do', 'else', 'void', 'delete', 'await', 'yield', 'in', 'of']

/** Whether the lexer may have taken a division for a regular expression, after `x!`, or the reverse, after `of`. */
function misread(code: readonly Code[]): boolean {
	const [operand, mark, last] = [code.at(-3), code.at(-2), code.at(-1) as Code]
	if (last.type === 'Punctuator' && last.value.startsWith('/')) return mark?.value === 'of'
	if (last.type !== 'RegularExpressionLiteral' || mark?.value !== '!' || !operand) return false
	return operand.type === 'IdentifierName'
		? !BEFORE_EXPRESSION.includes(operand.value)
		: operand.value === ')' || operand.value === ']'
}

/**
 * The code tokens of a JavaScript or TypeScript source, or undefined when the tokens lost their place: a string, template,
 * regular expression, or comment is not closed, a character fits nowhere, a bracket or a JSX element does not pair, or a
 * slash stands where the lexer is known to misread it.
 */
function codeTokens(src: string, jsx: boolean): Code[] | undefined {
	const out: Code[] = []
	const brackets: string[] = []
	/** The JSX tags being read, and how many elements are open. */
	const tags: { closing: boolean; selfClosing: boolean }[] = []
	let elements = 0
	let at = 0
	for (const t of jsTokens(src, { jsx } as { jsx: true })) {
		const start = at
		at += t.value.length
		if ('closed' in t && t.closed === false) return undefined
		if (t.type === 'Invalid' || t.type === 'JSXInvalid') return undefined
		if (BLANK.includes(t.type)) continue
		out.push({ type: t.type, value: t.value, at: start })
		if (misread(out)) return undefined
		const punctuator = t.type === 'Punctuator' || t.type === 'JSXPunctuator'
		if (t.type === 'TemplateHead') brackets.push('`')
		else if (t.type === 'TemplateTail' && t.value.startsWith('}')) {
			if (brackets.pop() !== '`') return undefined
		} else if (punctuator && '([{'.includes(t.value)) brackets.push(t.value)
		else if (punctuator && t.value in CLOSES) {
			if (brackets.pop() !== CLOSES[t.value]) return undefined
		}
		if (t.type !== 'JSXPunctuator') continue
		const tag = tags.at(-1)
		if (t.value === '<') tags.push({ closing: false, selfClosing: false })
		else if (t.value === '/' && tag) {
			if (out.at(-2)?.value === '<') tag.closing = true
			else tag.selfClosing = true
		} else if (t.value === '>' && tag) {
			tags.pop()
			if (tag.closing) elements--
			else if (!tag.selfClosing) elements++
		}
	}
	return brackets.length === 0 && tags.length === 0 && elements === 0 ? out : undefined
}

/** How far a token moves the depth of type arguments. */
const ANGLES: Record<string, number> = { '<': 1, '<<': 2, '>': -1, '>>': -2, '>>>': -3 }

/** The index after the group that opens at token `k`: type arguments, parentheses, or a template; or -1. */
function pastGroup(code: Code[], k: number): number {
	const first = code[k] as Code
	let depth = 0
	for (let i = k; i < code.length; i++) {
		const { type, value } = code[i] as Code
		if (first.type === 'TemplateHead') depth += type === 'TemplateHead' ? 1 : type === 'TemplateTail' ? -1 : 0
		else if (first.value === '<') depth += ANGLES[value] ?? 0
		else if (type === 'Punctuator') depth += value === '(' ? 1 : value === ')' ? -1 : 0
		if (depth <= 0) return i + 1
	}
	return -1
}

const isTemplate = (t: Code | undefined): boolean => t?.type === 'TemplateHead' || t?.type === 'NoSubstitutionTemplate'

/** The title of the call whose name is the token before `k`, with its modifiers, or undefined. */
function titleOf(src: string, code: Code[], k: number): Omit<Found, 'fn'> | undefined {
	const modifiers: string[] = []
	while (code[k]?.value === '.' && MODIFIERS.includes(code[k + 1]?.value ?? '')) {
		const name = (code[k + 1] as Code).value
		modifiers.push(name)
		k += 2
		if (!CURRIED.includes(name)) continue
		if (code[k]?.value === '<') k = pastGroup(code, k)
		if (code[k]?.value !== '(' && !isTemplate(code[k])) return undefined
		k = pastGroup(code, k)
	}
	const title = code[k + 1]
	if (code[k]?.value !== '(' || !title || (title.type !== 'StringLiteral' && !isTemplate(title))) return undefined
	const last = code[pastGroup(code, k + 1) - 1]
	const closing = title.type === 'TemplateHead' ? last : title
	if (!closing) return undefined
	const start = title.at + 1
	const end = closing.at + closing.value.length - 1
	return { modifiers, title: src.slice(start, end), start, end }
}

/** The titles of the calls a JavaScript or TypeScript source makes, or undefined when its tokens lost their place. */
function titlesByTokens(src: string, jsx: boolean): Found[] | undefined {
	const code = codeTokens(src, jsx)
	return code?.flatMap((t, i) => {
		if (t.type !== 'IdentifierName' || !NAMES.includes(t.value)) return []
		// The `test` of a regular expression, `/x/.test('...')`, runs no test.
		if (code[i - 1]?.value === '.' && code[i - 2]?.type === 'RegularExpressionLiteral') return []
		const found = titleOf(src, code, i + 1)
		return found ? [{ fn: t.value as TestTitle['fn'], ...found }] : []
	})
}

const SCRIPT = /\.[cm]?[jt]sx?$/i
const JSX = /\.(?:jsx|tsx|js)$/i

/** The titles of a test file, in the order written; its name says how it is read. */
export function testTitles(src: string, file: string): readonly TestTitle[] {
	return parsedTitles(file, src)
}

const parsedTitles = parsedOnce((file, src): readonly TestTitle[] => {
	const found = (SCRIPT.test(file) ? titlesByTokens(src, JSX.test(file)) : undefined) ?? titlesByText(src)
	let line = 0
	let counted = 0
	return found.map((t) => {
		for (; counted < t.start; counted++) if (src[counted] === '\n') line++
		return { ...t, line }
	})
})

/** A part of a source and the text to put in its place. */
export interface Splice {
	start: number
	end: number
	text: string
}

/** The source with each part replaced; two of one part are one. The parts do not overlap. */
export function spliced(src: string, splices: readonly Splice[]): string {
	const parts = [...new Map(splices.map((s) => [s.start, s])).values()].sort((a, b) => b.start - a.start)
	return parts.reduce((out, s) => out.slice(0, s.start) + s.text + out.slice(s.end), src)
}

/**
 * The source with each title `change` gives another text for written so, where the title stands, and what changed. A title
 * read inside another that changes is part of that one's text, and is not written again.
 */
export function retitled(
	src: string,
	file: string,
	change: (title: TestTitle) => string,
): { text: string; changed: { line: number; from: string; to: string }[] } {
	let written = 0
	const changes = testTitles(src, file).flatMap((t) => {
		if (t.start < written) return []
		const to = change(t)
		if (to === t.title) return []
		written = t.end
		return [{ ...t, to }]
	})
	return {
		text: spliced(
			src,
			changes.map((c) => ({ start: c.start, end: c.end, text: c.to })),
		),
		changed: changes.map((c) => ({ line: c.line, from: c.title, to: c.to })),
	}
}

/** Whether a title is the one named: it starts with those words and is ended there, or by a `:`. */
export const isTitled = (title: string, named: string): boolean => title === named || title.startsWith(`${named}:`)

/** A place in a title that the runner fills in: `%s` and the like of `each`, `$name`, or `${...}` of a template. */
const PLACEHOLDER = /(%%|%[sdifjoc#$]|\$\{[^}]*\}|\$[\w#]+(?:\.\w+)*)/
const ESCAPED: Record<string, string> = { n: '\n', t: '\t' }

/**
 * The regular expression a runner's name filter (`vitest -t`, `node --test-name-pattern`) selects a named title by. It
 * matches the title of every row of a table; `suite` lets the names of the tests inside a `describe` follow it.
 */
export function testPattern(title: string, suite = false): string {
	const body = title
		.split(PLACEHOLDER)
		.map((part, i) => {
			// Vitest prints `%%` as `%`, and may print a row's value after it, or after the whole title.
			if (i % 2 === 1) return part === '%%' ? '%[\\s\\S]*?' : '[\\s\\S]*?'
			return part.replace(/\\(.)/g, (_, c: string) => ESCAPED[c] ?? c).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
		})
		.join('')
	return `(?:^|\\s)${body}(?:${suite || title.includes('%%') ? ':|\\s|$' : ':|$'})`
}
