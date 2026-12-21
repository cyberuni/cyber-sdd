// The record file's text with a paragraph added to the entry of an ID (record-entries steps 2, 3).
import { basename } from 'node:path'

/** The record file's text with a paragraph added to the entry of an ID, the entry made when there is none (record-entries steps 2, 3). */
export function withParagraph(before: string | undefined, file: string, heading: string, paragraph: string): string {
	const base = before ?? `# Changes\n\nThe record of the statements of \`${basename(file)}\`.\n`
	const lines = base.split('\n')
	const at = lines.findIndex((l) => l.trim() === `## ${heading}`)
	if (at < 0) return `${base.trimEnd()}\n\n## ${heading}\n\n${paragraph}\n`
	let end = lines.length
	for (let k = at + 1; k < lines.length; k++)
		if (/^#{1,2}\s/.test(lines[k] as string)) {
			end = k
			break
		}
	let last = end
	while (last > at + 1 && (lines[last - 1] as string).trim() === '') last--
	const tail = lines.slice(end)
	return [...lines.slice(0, last), '', paragraph, ...(tail.length > 0 ? ['', ...tail] : [''])].join('\n')
}
