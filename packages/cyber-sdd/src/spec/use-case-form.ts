// What a functional spec's use case looks like before it is a statement (spec-integrity R549, project-spec R306): a plain
// heading `### UC<n> …` whose ID is not bold, and a `- **serves:**` field bullet. The check that refuses them and the pass
// that migrates them read them the same way.
import type { Doc } from './markdown.js'

/**
 * TEMPORARY. The finding of spec-integrity R549 is built and tested, and held back here until this repository's functional
 * specs are migrated (project-spec R306): while it is false, the check reports no `use-case-form` finding unless a caller
 * asks for it. The unit that migrates the repository's functional specs removes this switch, the `useCaseForm` option
 * that overrides it, and the test of the held-back check (integrity.spec.md E14), and the finding is unconditional.
 */
export const ENFORCE_USE_CASE_FORM = false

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

/** The failures of spec-integrity R549 in a functional spec: each plain heading and each `- **serves:**` bullet, with its line. */
export function useCaseFormFailures(doc: Doc): { line: number; message: string }[] {
	const out: { line: number; message: string }[] = []
	for (const h of plainHeadings(doc))
		out.push({
			line: h.line,
			message: `${h.id} is written as a plain heading: write it as "### **${h.id}** (<state>) — <title> (<actor IDs>)" with its annotation on the line under it (project-spec#R199, spec-integrity#R549); \`migrate --bold --use-cases\` writes it`,
		})
	doc.lines.forEach((l, i) => {
		if (!doc.skip[i] && SERVES.test(l))
			out.push({
				line: i + 1,
				message:
					"a `- **serves:**` field bullet is the old home of a use case's upward links: they go in `sdd.serves` of the annotation under its heading (project-spec#R286, spec-integrity#R549); `migrate --bold --use-cases` moves them",
			})
	})
	return out.sort((a, b) => a.line - b.line)
}
