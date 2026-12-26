// What a code spec's use case looks like before it is a statement (spec-integrity R549, project-spec R199): a plain
// heading `### UC<n> …` whose ID is not bold, and a `- **serves:**` field bullet. The check and the update that refuse them
// read them the same way.
import { type Doc, section } from './markdown.js'

/** A plain use-case heading, `### UC<n> …`: level 3, the ID bare. */
const PLAIN = /^###\s+(UC\d+)(?=\s|$)/

/** A `- **serves:**` field bullet, the old home of a use case's upward links. */
const SERVES = /^\s*[-*+]\s+\*\*serves:\*\*/

/** The plain use-case headings of a document, outside code fences, each with its 1-based line. */
export function plainHeadings(doc: Doc): { line: number; id: string }[] {
	const out: { line: number; id: string }[] = []
	doc.lines.forEach((l, i) => {
		const m = doc.skip[i] ? null : PLAIN.exec(l)
		if (m) out.push({ line: i + 1, id: m[1] as string })
	})
	return out
}

/** How a plain use-case heading is refused: the line, and the heading form of project-spec R199 to write. */
export const plainHeadingMessage = (id: string, line: string): string =>
	`${id} is written as a plain heading, on the line \`${line.trim()}\`: write it as \`${line.trim().replace(id, `**${id}**`)}\`, with its annotation on the line under it, \`<!-- ail -->\` when it has nothing to hold, then a blank line, then its \`(<state>)\` on a line of its own, the lightest state of its field bullets (project-spec#R199, project-spec#R305, spec-integrity#R549)`

/** The failures of spec-integrity R549 in a code spec: each plain heading and each `- **serves:**` bullet, with its line; in a project or feature spec, each plain heading under `## Use cases` (project-spec R199), the group headings of its criteria being plain. */
export function useCaseFormFailures(doc: Doc, codeSpec = true): { line: number; message: string }[] {
	const out: { line: number; message: string }[] = []
	const within = codeSpec ? undefined : section(doc, 'Use cases')
	if (!codeSpec && !within) return out
	for (const h of plainHeadings(doc).filter((x) => !within || (x.line > within.from && x.line <= within.to)))
		out.push({ line: h.line, message: plainHeadingMessage(h.id, doc.lines[h.line - 1] as string) })
	if (!codeSpec) return out
	doc.lines.forEach((l, i) => {
		if (!doc.skip[i] && SERVES.test(l))
			out.push({
				line: i + 1,
				message: `a \`- **serves:**\` field bullet is the old home of a use case's upward links, on the line \`${l.trim()}\`: move each ID into \`sdd.serves\` of the annotation under its heading, as \`<!-- ail sdd.serves: <ID>, <ID> -->\`, and delete the bullet (project-spec#R286, spec-integrity#R549)`,
			})
	})
	return out.sort((a, b) => a.line - b.line)
}
