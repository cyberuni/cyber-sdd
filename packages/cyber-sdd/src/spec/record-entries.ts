// The entries of a record file (spec-integrity R282, R317, R370, R376): the text under `## <ID>`, read, taken out, renamed,
// or put under another heading. `statement-remove.ts`, `statement-renumber.ts`, and `statement-move.ts` share them.

/** The index of the line after an entry's last line: the next heading of level one or two, or the end. */
function endOfEntry(lines: string[], at: number): number {
	for (let k = at + 1; k < lines.length; k++) if (/^#{1,2}\s/.test(lines[k] as string)) return k
	return lines.length
}

/** The record file's text with the entry of an ID gone: its heading and what is under it, up to the next entry. */
export function withoutEntry(text: string, id: string): string {
	const lines = text.split('\n')
	const at = lines.findIndex((l) => l.trim() === `## ${id}`)
	if (at < 0) return text
	const kept = [...lines.slice(0, at), ...lines.slice(endOfEntry(lines, at))]
	return kept.join('\n').replace(/\n{3,}/g, '\n\n')
}

/** The record file's text with the entry of an ID under another ID, its body kept. */
export function renamedEntry(text: string, from: string, to: string): string {
	const lines = text.split('\n')
	const at = lines.findIndex((l) => l.trim() === `## ${from}`)
	if (at < 0) return text
	lines[at] = `## ${to}`
	return lines.join('\n')
}

/** What is under the heading of an ID's entry, without its blank edges, or none when the file holds no such entry. */
export function entryBody(text: string, id: string): string | undefined {
	const lines = text.split('\n')
	const at = lines.findIndex((l) => l.trim() === `## ${id}`)
	if (at < 0) return undefined
	return lines
		.slice(at + 1, endOfEntry(lines, at))
		.join('\n')
		.trim()
}

/** The record file's text with an entry added at its end, under a heading, or its body added to the entry there is. */
export function withEntry(before: string | undefined, file: string, heading: string, body: string): string {
	const base = before ?? `# Changes\n\nThe record of the statements of \`${file}\`.\n`
	return `${base.trimEnd()}\n\n## ${heading}\n\n${body}\n`
}

/** The record file's text with another body under the heading of an ID's entry, or as it is when there is no such entry. */
export function withBody(text: string, id: string, body: string): string {
	const lines = text.split('\n')
	const at = lines.findIndex((l) => l.trim() === `## ${id}`)
	if (at < 0) return text
	const rest = lines.slice(endOfEntry(lines, at))
	return [...lines.slice(0, at + 1), '', body, '', ...rest].join('\n')
}

/** The quotations of a record text, each as written between its quotation marks, straight or curly, on one line. */
export const quotesOf = (text: string): string[] =>
	[...text.matchAll(/"([^"\n]+)"|“([^”\n]+)”/g)].map((m) => (m[1] ?? m[2]) as string)
