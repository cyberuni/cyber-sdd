// The list identifiers a file declares for `<key>#<ID>` to name (spec-integrity R532, R533, R534): a file opts in through
// `metadata.ail: "1.0"` in its front matter, and a label declares an item only where one starts.
import { parse } from 'yaml'
import { read } from './markdown.js'
import { LABEL } from './reference.js'

/** Whether a front matter opts the file in (R534): `metadata.ail` is the string `"1.0"`, and nothing else does. */
export function optsIn(front: string | undefined): boolean {
	if (front === undefined) return false
	try {
		const data = parse(front) as { metadata?: { ail?: unknown } } | null
		return data?.metadata?.ail === '1.0'
	} catch {
		return false
	}
}

const AFTER = /^(?:$|[ .:)|—])/
const marker = new RegExp(`^(${LABEL})`)

/** The label that opens `text` in the bare form, bold, or backticks, when what follows it is a follower (R532). */
function opening(text: string, forms: ('bare' | 'bold' | 'tick')[]): string | undefined {
	if (forms.includes('bare')) {
		const m = marker.exec(text)
		if (m && AFTER.test(text.slice(m[0].length))) return m[1]
	}
	if (forms.includes('bold')) {
		const m = new RegExp(`^\\*\\*(${LABEL})[.:]?\\*\\*`).exec(text)
		if (m && AFTER.test(text.slice(m[0].length))) return m[1]
	}
	if (forms.includes('tick')) {
		const m = new RegExp(`^\`(${LABEL})\``).exec(text)
		if (m && AFTER.test(text.slice(m[0].length))) return m[1]
	}
	return undefined
}

/**
 * Every label a file's text declares, in order, a label declared twice listed twice (R533): at a heading's start, in the
 * first cell of a table row, at a list item's start (bare, bold, or in backticks), or as a bold label that opens a
 * paragraph; fenced code declares nothing. Whether the file opts in is `optsIn`'s to say.
 */
export function declaredLabels(text: string): string[] {
	const doc = read(text)
	const out: string[] = []
	let blank = true
	doc.lines.forEach((line, i) => {
		if (doc.skip[i]) {
			blank = true
			return
		}
		if (line.trim() === '') {
			blank = true
			return
		}
		const start = blank
		blank = false
		const push = (label: string | undefined) => {
			if (label !== undefined) out.push(label)
		}
		const h = /^#{1,6}\s+(.*)$/.exec(line)
		if (h) {
			push(opening(h[1] as string, ['bare']))
			blank = true
			return
		}
		if (line.startsWith('|')) {
			if (!/^\|\s*:?-{3,}/.test(line)) push(opening(line.replace(/^\|\s*/, ''), ['bare']))
			blank = false
			return
		}
		const b = /^\s*(?:[-*+]|\d+\.)\s+(.*)$/.exec(line)
		if (b) {
			push(opening(b[1] as string, ['bare', 'bold', 'tick']))
			return
		}
		if (start && /^ {0,3}\S/.test(line)) push(opening(line.trim(), ['bold']))
	})
	return out
}
