// What the create command writes for a use case, and where it puts a use case, its extensions, and the group of its
// criteria (create.spec.md E22 to E29). The form is the one the folder check reads: V4 the heading and the field bullets, V5 the
// `### UC<n>` group of Criteria.
import { type Doc, graph, isNoExtensions, items, leadingId, namesNode, read, section, unbold } from './markdown.js'
import { indentOf, statementSpan, writeAnnotation } from './statement.js'

/** The field bullets of a use case, in the order V4 asks for, with the option each is given by. */
const BULLETS = [
	{ key: 'trigger', label: 'Trigger', option: '--trigger' },
	{ key: 'entryNode', label: 'Entry node', option: '--entry-node' },
	{ key: 'entryPoints', label: 'Entry points', option: '--entry-points' },
	{ key: 'inputs', label: 'Inputs', option: '--inputs' },
	{ key: 'success', label: 'Success', option: '--success' },
	{ key: 'extensions', label: 'Extensions', option: '--extensions' },
] as const

export type UseCaseFields = Partial<Record<(typeof BULLETS)[number]['key'], string>>

/** The options given that only a use case takes. */
export const useCaseOptions = (actors: string[] | undefined, fields: UseCaseFields | undefined): string[] => [
	...(actors?.length ? ['--actor'] : []),
	...BULLETS.filter((b) => fields?.[b.key] !== undefined).map((b) => b.option),
]

/** Why the validator would fail the use case as given, or undefined (E23). `graphOf` is the document of a project or feature spec, whose Decision graph asks for an Entry node; a code spec gives none. */
export function useCaseProblem(
	title: string,
	actors: string[],
	fields: UseCaseFields,
	graphOf: Doc | undefined,
): { reason: 'usage' | 'form'; message: string } | undefined {
	const dg = graphOf && section(graphOf, 'Decision graph')
	const given = (v: string | undefined): boolean => v !== undefined && v.trim() !== ''
	const missing = [
		...(given(title) ? [] : ['--text (the title)']),
		...(actors.length > 0 ? [] : ['--actor']),
		...BULLETS.filter((b) => (b.key !== 'entryNode' || dg) && !given(fields[b.key])).map((b) => b.option),
	]
	if (missing.length > 0) return { reason: 'usage', message: `a use case needs ${missing.join(', ')}` }
	const actor = actors.find((a) => !/^A\d+(\.\d+)?$/.test(a.trim()))
	if (actor !== undefined) return { reason: 'form', message: `the actor ${actor} is not A<n> or A<n>.<m>` }
	if ([title, ...Object.values(fields)].some((v) => /[\r\n]/.test(v ?? '')))
		return { reason: 'form', message: 'the title and each field are one line' }
	if (dg && graphOf && !namesNode(graph(graphOf, dg), fields.entryNode as string))
		return { reason: 'form', message: `the Entry node ${fields.entryNode} names no node of the Decision graph` }
	if (!isNoExtensions(fields.extensions as string))
		return {
			reason: 'form',
			message: '--extensions is "none, <why>" or "none yet", since each extension is then created with --prefix UC<n>',
		}
	return undefined
}

/** The lines of a use case: its heading, annotation, and state, then each field bullet given with the annotation of its sources. */
export function useCaseLines(
	heading: string,
	annotation: string,
	state: string,
	fields: UseCaseFields,
	sources: { from: string[]; decidedBy: string[] },
): { line: string; annotation: string; state?: string }[] {
	const under = writeAnnotation({ from: sources.from, decidedBy: sources.decidedBy })
	return [
		{ line: heading, annotation, state: `(${state})` },
		...BULLETS.flatMap((b) => {
			const text = fields[b.key]?.trim()
			return text ? [{ line: `- ${b.label} (${state}) ${text}`, annotation: under }] : []
		}),
	]
}

const PLACEHOLDER = /^none( yet)?\.?$/i

/** The text with the placeholder of a section removed. */
function withoutPlaceholder(text: string, title: string): string {
	const doc = read(text)
	const range = section(doc, title)
	if (!range) return text
	const lines = [...doc.lines]
	for (let i = range.to - 1; i >= range.from; i--)
		if (!doc.skip[i] && PLACEHOLDER.test(lines[i] as string)) {
			// the blank line beside it goes too, so two do not stand in a row
			lines.splice(i, (lines[i + 1] ?? 'x').trim() === '' ? 2 : 1)
		}
	return lines.join('\n')
}

/** The text without the placeholder of the `##` section that holds the line index `at`. */
export function withoutPlaceholderAt(text: string, at: number): string {
	const h = read(text)
		.headings.filter((x) => x.level <= 2 && x.line <= at)
		.at(-1)
	return h?.level === 2 ? withoutPlaceholder(text, h.text) : text
}

/** The line index of the end of the content before `to`: past the last line that is not blank. */
const contentEnd = (lines: string[], from: number, to: number): number => {
	let end = to
	while (end > from && (lines[end - 1] as string).trim() === '') end--
	return end
}

/** The text with a block added at the end of a section, a blank line before it and after it (E25, E28). */
function appended(text: string, title: string, block: string[]): string {
	const doc = read(text)
	const { from, to } = section(doc, title) as { from: number; to: number }
	const end = contentEnd(doc.lines, from, to)
	const lines = [...doc.lines]
	lines.splice(end, to - end, '', ...block, '')
	return lines.join('\n')
}

/** The text with a use case written after those the section holds, in place of its placeholder (E22, E25). */
export function insertUseCase(text: string, items: { line: string; annotation: string; state?: string }[]): string {
	const [head, ...bullets] = items as [(typeof items)[number], ...typeof items]
	return insertUseCaseLines(text, [
		head.line,
		'',
		head.annotation,
		'',
		head.state as string,
		'',
		...bullets.flatMap((b) => [b.line, `  ${b.annotation}`]),
	])
}

/** The text with the lines of a use case, as they stand, written after those the section holds, in place of its placeholder. */
export const insertUseCaseLines = (text: string, lines: string[]): string =>
	appended(withoutPlaceholder(text, 'Use cases'), 'Use cases', lines)

/** The line indexes of a use case under `## Use cases`: its heading, and the first line after it; undefined when the section holds no heading of it. */
export function useCaseRange(doc: Doc, id: string): { heading: number; end: number } | undefined {
	const range = section(doc, 'Use cases')
	if (!range) return undefined
	const named = new RegExp(`^${id}(?![\\w.])`)
	const h = doc.headings.find(
		(x) => x.level === 3 && x.line > range.from && x.line <= range.to && named.test(unbold(x.text)),
	)
	if (!h) return undefined
	const next = doc.headings.find((x) => x.line > h.line && x.level <= 3)
	return { heading: h.line - 1, end: next ? next.line - 1 : doc.lines.length }
}

/**
 * The text with an extension written under the Extensions bullet of its use case, after the last extension (E26).
 * A bullet that gets its first extension loses its `none` text, and its state and annotation, which would no longer end
 * the item; `replaced` is that line as it stood.
 */
export function insertExtension(
	text: string,
	id: string,
	line: string,
	annotation: string,
): { text: string; replaced?: string } {
	const doc = read(text)
	const at = useCaseRange(doc, id) as { heading: number; end: number }
	const lines = [...doc.lines]
	const indented = (from: number, indent: number): number => {
		let k = from
		while (k < at.end && (lines[k] as string).trim() !== '' && indentOf(lines[k] as string) > indent) k++
		return k
	}
	const sibling = new RegExp(`^(\\s+)[-*+]\\s+\\*{0,2}${id}\\.\\d+\\b`)
	let last = -1
	let header = -1
	for (let i = at.heading + 1; i < at.end; i++) {
		if (doc.skip[i]) continue
		if (sibling.test(lines[i] as string)) last = i
		if (/^[-*+]\s+(\*\*)?Extensions\b/.test(lines[i] as string)) header = i
	}
	let indent = '  '
	let insertAt: number
	let replaced: string | undefined
	if (last >= 0) {
		indent = sibling.exec(lines[last] as string)?.[1] as string
		insertAt = indented(statementSpan(doc, last).end, indent.length)
	} else if (header >= 0) {
		const span = statementSpan(doc, header)
		const m = /^[-*+]\s+(\*\*Extensions:?\*\*|Extensions)(?:\s*\([^)]*\))?:?\s*(.*)$/.exec(span.text)
		const rest = m?.[2] ?? ''
		const none = /^none\b/i.test(rest)
		if (m && (none || span.annotation !== undefined)) {
			replaced = span.text
			const label = m[1]?.startsWith('**') ? '- **Extensions:**' : '- Extensions:'
			lines.splice(header, span.end - header, none || rest === '' ? label : `${label} ${rest}`)
			insertAt = header + 1
		} else insertAt = indented(span.end, 0)
	} else {
		insertAt = contentEnd(lines, at.heading + 1, at.end)
		lines.splice(insertAt++, 0, '- Extensions:')
	}
	lines.splice(insertAt, 0, `${indent}${line}`, `${indent}  ${annotation}`)
	return { text: lines.join('\n'), ...(replaced !== undefined ? { replaced } : {}) }
}

/** The use case a criterion belongs to: the one the section names, else, under `## Criteria` with a text that names none, the first `sdd.from` cites. */
export function useCaseOfCriterion(sectionName: string, text: string, from: string[]): string | undefined {
	const named = /^(UC\d+)$/i.exec(sectionName)?.[1]
	if (named) return named.toUpperCase()
	if (sectionName.toLowerCase() !== 'criteria' || /\bUC(\d|\*)/.test(text)) return undefined
	return from.map((f) => /^(UC\d+)(\.\d+)?$/.exec(f.trim())?.[1]).find((id) => id !== undefined)
}

/**
 * The text with the `### UC<n>` group of a use case under `## Criteria`, made at the section's end when it has none; `grouped`
 * says whether the group is there to write into. With `keepPlain`, criteria that stand under no heading stay a plain list.
 */
export function withCriteriaGroup(text: string, id: string, keepPlain: boolean): { text: string; grouped: boolean } {
	const doc = read(text)
	const range = section(doc, 'Criteria')
	if (!range || !useCaseRange(doc, id)) return { text, grouped: false }
	const named = new RegExp(`^${id}(?![\\w.])`)
	const groups = doc.headings.filter((h) => h.level >= 3 && h.line > range.from && h.line <= range.to)
	const held = groups.some((h) => named.test(unbold(h.text)))
	if (keepPlain && groups.length === 0 && items(doc, range).some((i) => leadingId(i.text) !== undefined))
		return { text, grouped: false }
	return { text: held ? text : appended(text, 'Criteria', [`### ${id}`]), grouped: true }
}
