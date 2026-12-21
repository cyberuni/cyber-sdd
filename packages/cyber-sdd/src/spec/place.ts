// Where a statement goes in a spec file (spec-integrity R303, R365): in the section the agent names, after the last
// statement of its family there, else at the section's end. `create.ts` and `statement-move.ts` share it.
import type { Doc } from './markdown.js'
import { statementSpan } from './statement.js'

interface Heading {
	level: number
	text: string
	line: number
}

/**
 * The line index range of a section: after its heading, up to the next heading of any level, so a section's own statements are its own.
 * A name that two headings carry, a use case's (`### UC27 (...)`) and the group of its criteria under `## Criteria` (`### UC27`),
 * is the group for a prefix that is not the name, `R` under `UC27`, and the use case's heading for the name as prefix, the
 * extension `UC27.13` (R303, R540).
 */
export function sectionRange(lines: string[], headings: Heading[], name: string, prefix?: string) {
	const wanted = name
		.replace(/^#+\s*/, '')
		.trim()
		.toLowerCase()
	const named = headings.flatMap((h, i) => {
		const text = h.text.toLowerCase().replace(/^\*\*([^*]+)\*\*/, '$1')
		return text === wanted || text.split(/\s+/)[0] === wanted ? [i] : []
	})
	if (named.length === 0) return undefined
	/** Whether the heading sits under `## Criteria`, as the nearest level-2 heading above it says. */
	const underCriteria = (i: number): boolean => {
		for (let k = i - 1; k >= 0; k--)
			if ((headings[k] as Heading).level === 2) return /^criteria\b/i.test((headings[k] as Heading).text)
		return false
	}
	const extension = prefix !== undefined && prefix.toLowerCase() === wanted
	const at =
		named.length > 1 && prefix !== undefined
			? (named.find((i) => underCriteria(i) !== extension) ?? (named[0] as number))
			: (named[0] as number)
	const next = headings[at + 1]
	return { from: (headings[at] as { line: number }).line, to: next ? next.line - 1 : lines.length }
}

/** Whether an ID is of the family of a prefix: `UC24.3` of `UC24`, `R5` of `R`. */
const familyOf = (prefix: string) => {
	const parent = /^([A-Z]{1,3}\d+)$/.test(prefix)
	const re = parent ? new RegExp(`^${prefix}\\.\\d+$`) : new RegExp(`^${prefix}\\d+$`)
	return (other: string): boolean => re.test(other)
}

/** The section that holds the last statement of a prefix's family, as the range `sectionRange` gives, or none. */
export function sectionOfFamily(body: Doc, prefix: string): { from: number; to: number } | undefined {
	const family = familyOf(prefix)
	let last = -1
	body.lines.forEach((l, i) => {
		const m = /^(\s*)[-*+]\s+\*{0,2}([A-Z]{1,3}\d+(?:\.\d+)*)(?=[\s:(*]|$)/.exec(l)
		if (!body.skip[i] && m && family(m[2] as string)) last = i
	})
	if (last < 0) return undefined
	const at = body.headings.filter((h) => h.line - 1 < last).length - 1
	if (at < 0) return undefined
	const next = body.headings[at + 1]
	return { from: (body.headings[at] as Heading).line, to: next ? next.line - 1 : body.lines.length }
}

/** The text of a body with lines added in a section: after the last statement of the prefix's family in it, else at its end; `build` is given the indent of the sibling. */
export function insertStatement(
	body: Doc,
	at: { from: number; to: number },
	prefix: string,
	build: (indent: string) => string[],
): string {
	const family = familyOf(prefix)
	let insertAt = -1
	let indent = ''
	let sibling = false
	for (let i = at.from; i < at.to; i++) {
		const m = /^(\s*)[-*+]\s+\*{0,2}([A-Z]{1,3}\d+(?:\.\d+)*)(?=[\s:(*]|$)/.exec(body.lines[i] as string)
		if (body.skip[i] || !m || !family(m[2] as string)) continue
		insertAt = statementSpan(body, i).end
		indent = m[1] as string
		sibling = true
	}
	if (insertAt < 0) {
		insertAt = at.to
		while (insertAt > at.from && (body.lines[insertAt - 1] as string).trim() === '') insertAt--
	}
	const added = build(indent)
	const lines = [...body.lines]
	const needBlank =
		!sibling &&
		insertAt > 0 &&
		(lines[insertAt - 1] as string).trim() !== '' &&
		!/^\s*[-*+]\s/.test(lines[insertAt - 1] as string)
	lines.splice(insertAt, 0, ...(needBlank ? ['', ...added] : added))
	return lines.join('\n')
}
