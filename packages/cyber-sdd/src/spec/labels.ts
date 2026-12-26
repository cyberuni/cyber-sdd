// The list identifiers a file declares for `<key>#<ID>` to name (spec-integrity R532, R533, R534): an AIL file is one
// `parseInstructionFile` reads (the comment line or `metadata.ail` opts it in), and a label declares an item only where one starts.
import { type InstructionRange, parseInstructionFile } from 'cyber-agentkit/instruction-language'
import { parse } from 'yaml'
import { FRONT_YAML } from './entries.js'
import { read } from './markdown.js'
import { parsedOnce } from './memo.js'
import { LABEL } from './reference.js'

/** An item an AIL file declares: how many times, and the extent of the section or entry that carries it when the model reads one (R533). */
export type Declared = { count: number; range?: InstructionRange }

/** Whether an ID is a list identifier. A section with no bold label takes its heading's anchor as its ID, and an anchor declares no item (R546). */
const isLabel = (id: string): boolean => new RegExp(`^${LABEL}$`).test(id)

/** A label with the padding of its numbers gone: `E01` and `E1` are one label to the duplicate rule (R533). */
export const unpadded = (label: string): string => label.replace(/\d+/g, (n) => String(Number(n)))

/** Whether a file with front matter is opted in: `metadata.ail` is the string "1.0", the one value that does (R534). */
function optsInByFront(front: string): boolean {
	try {
		return (parse(front, FRONT_YAML) as { metadata?: { ail?: unknown } } | null)?.metadata?.ail === '1.0'
	} catch {
		return false
	}
}

/**
 * The items an AIL file declares, or undefined when the file is no AIL file (R534): the file opts in with the comment
 * line or with `metadata.ail`, which `parseInstructionFile` decides. Its items are the labels that are IDs of the model's
 * sections and entries, with their extents, and the leading labels `declaredLabels` reads; an item both name counts once.
 */
export function declaredItems(text: string, path: string): ReadonlyMap<string, Declared> | undefined {
	return parsedItems(path, text)
}

const parsedItems = parsedOnce((path, text): ReadonlyMap<string, Declared> | undefined => {
	const front = read(text).front
	if (front !== undefined && !optsInByFront(front)) return undefined
	const model = parseInstructionFile(text, path)
	if (!model) return undefined
	const seen = new Map<string, Declared>()
	const note = (id: string | undefined, range: InstructionRange) => {
		if (id === undefined || !isLabel(id)) return
		const at = seen.get(id)
		seen.set(id, { count: (at?.count ?? 0) + 1, range: at?.range ?? range })
	}
	for (const s of model.sections) note(s.id, s.range)
	for (const e of model.entries ?? []) note(e.id, e.range)
	// cyber-agentkit reads a bold leading label of a heading or a list item; one that opens a paragraph (R546) is read here
	const labelled = new Map<string, number>()
	for (const l of declaredLabels(text)) labelled.set(l, (labelled.get(l) ?? 0) + 1)
	for (const [id, n] of labelled) {
		const at = seen.get(id)
		seen.set(id, { count: Math.max(at?.count ?? 0, n), range: at?.range })
	}
	return seen
})

const AFTER = /^(?:$|[ .:)|—])/

/** The bold label that opens `text`, when what follows it is a follower (R532, R546). */
function opening(text: string): string | undefined {
	const m = new RegExp(`^\\*\\*(${LABEL})[.:]?\\*\\*`).exec(text)
	return m && AFTER.test(text.slice(m[0].length)) ? m[1] : undefined
}

/**
 * Every label a file's text declares, in order, a label declared twice listed twice (R533, R546): a bold label at a
 * heading's start of any level, at a list item's start, or opening a paragraph; a bare or a backticked label declares none; a table row names an item and declares none; a group
 * heading `### UC18` under `## Criteria` cites and declares nothing; fenced code declares nothing. Whether the file is an AIL file is `declaredItems`'s to say.
 */
export function declaredLabels(text: string): string[] {
	return declaredLabelsAt(text).map((l) => l.label)
}

/** `declaredLabels` with the 1-based line each label opens on, for a check that names where a label sits. */
export function declaredLabelsAt(text: string): { label: string; line: number }[] {
	const doc = read(text)
	const out: { label: string; line: number }[] = []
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
			if (label !== undefined) out.push({ label, line: i + 1 })
		}
		const h = /^#{1,6}\s+(.*)$/.exec(line)
		if (h) {
			push(opening(h[1] as string))
			blank = true
			return
		}
		if (line.startsWith('|')) {
			blank = false
			return
		}
		const b = /^\s*(?:[-*+]|\d+\.)\s+(.*)$/.exec(line)
		if (b) {
			push(opening(b[1] as string))
			return
		}
		if (start && /^ {0,3}\S/.test(line)) push(opening(line.trim()))
	})
	return out
}
