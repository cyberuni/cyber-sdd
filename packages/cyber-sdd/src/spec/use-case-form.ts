// What a functional spec's use case looks like before it is a statement (spec-integrity R549, project-spec R306): a plain
// heading `### UC<n> …` whose ID is not bold, and a `- **serves:**` field bullet. The check that refuses them and the pass
// that migrates them read them the same way.
import type { Doc } from './markdown.js'

/** A plain use-case heading, `### UC<n> …`: level 3, the ID bare. */
const PLAIN = /^###\s+(UC\d+)(?=\s|$)/

/** The plain use-case headings of a document, outside code fences, each with its 1-based line. */
export function plainHeadings(doc: Doc): { line: number; id: string }[] {
	const out: { line: number; id: string }[] = []
	doc.lines.forEach((l, i) => {
		const m = doc.skip[i] ? null : PLAIN.exec(l)
		if (m) out.push({ line: i + 1, id: m[1] as string })
	})
	return out
}
