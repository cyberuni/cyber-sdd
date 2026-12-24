// Reads the titles of the tests in a test file, as written in its source, and makes the pattern a runner selects one by.
// Every reader of titles shares it: the realization check, `select.mjs`, the edge coverage, and the citers of a statement.

/** One `it`, `test`, or `describe` call with a title written as a string. */
export interface TestTitle {
	fn: 'it' | 'test' | 'describe'
	/** The names between the call and its title, such as `each` and `skipIf`. */
	modifiers: string[]
	/** The title between its quotes, as written. */
	title: string
	/** 0-based line of the title's opening quote. */
	line: number
}

const CALL = /\b(it|test|describe)\b/g
const MODIFIER = /^\.\s*(each|for|skipIf|runIf|only|skip|todo|concurrent|sequential|shuffle|fails)\b/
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

/** The title of the call whose name ends at `i`, with its modifiers and where its quote opens, or undefined. */
function titleAt(src: string, i: number): { modifiers: string[]; title: string; at: number } | undefined {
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
	return end < 0 ? undefined : { modifiers, title: src.slice(k + 1, end), at: k }
}

/** The index after the comment, string, or regular expression that opens at `i`, or `i` when none does. */
function endOfText(src: string, i: number, before: string): number {
	const c = src[i]
	if (c === '/' && (src[i + 1] === '/' || src[i + 1] === '*')) {
		const end = src.indexOf(src[i + 1] === '/' ? '\n' : '*/', i + 2)
		return end < 0 ? src.length : end + (src[i + 1] === '/' ? 0 : 2)
	}
	if (c === "'" || c === '"' || c === '`') {
		const end = endOfString(src, i)
		// A quote that does not close on its line opens no string.
		return end < 0 || (c !== '`' && /(?<!\\)\n/.test(src.slice(i, end))) ? i : end + 1
	}
	if (c === '/' && /^$|[([{},=:!&|?;+>]/.test(before)) {
		const regex = /\/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n[])+\//y
		regex.lastIndex = i
		return i + (regex.exec(src)?.[0].length ?? 0)
	}
	return i
}

/** Whether each index of a source is code: not inside a comment, a string, or a regular expression. */
function codeAt(src: string): (index: number) => boolean {
	const text: { from: number; to: number }[] = []
	let before = ''
	for (let i = 0; i < src.length; i++) {
		const end = endOfText(src, i, before)
		if (end > i) {
			text.push({ from: i, to: end })
			if (src[i] !== '/' || (src[i + 1] !== '/' && src[i + 1] !== '*')) before = '"'
			i = end - 1
		} else if (!/\s/.test(src[i] as string)) before = src[i] as string
	}
	let next = 0
	// Indexes are asked in rising order.
	return (index) => {
		while (next < text.length && (text[next] as { to: number }).to <= index) next++
		return next >= text.length || index < (text[next] as { from: number }).from
	}
}

/** The titles of a test file, in the order written. */
export function testTitles(src: string): TestTitle[] {
	const out: TestTitle[] = []
	let line = 0
	let counted = 0
	const isCode = codeAt(src)
	for (const m of src.matchAll(CALL)) {
		if (!isCode(m.index)) continue
		const found = titleAt(src, m.index + m[0].length)
		if (!found) continue
		for (; counted < found.at; counted++) if (src[counted] === '\n') line++
		out.push({ fn: m[1] as TestTitle['fn'], modifiers: found.modifiers, title: found.title, line })
	}
	return out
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
