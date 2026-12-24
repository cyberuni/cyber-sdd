// The reading of a spec file that the spec rules share: front matter, fences, headings, sections, items, links, and the
// IDs a file defines. It judges nothing; each rule's piece spec says what it makes of what is read.
import { execFileSync } from 'node:child_process'
import { existsSync, statSync } from 'node:fs'
import { basename, join } from 'node:path'

export const ID = '[A-Z]{1,3}\\d+(?:\\.\\d+)*(?:-[A-Z]{1,3}\\d+(?:\\.\\d+)*)?'

interface Heading {
	level: number
	text: string
	line: number
}

export interface Doc {
	lines: string[]
	/** True for a line inside the front matter or a code fence, the fence lines included. */
	skip: boolean[]
	headings: Heading[]
	/** The text between the front matter's `---` lines, or undefined when the file has none. */
	front: string | undefined
}

export function read(text: string): Doc {
	const lines = text.split(/\r?\n/)
	const skip: boolean[] = lines.map(() => false)
	const headings: Heading[] = []
	let i = 0
	let front: string | undefined
	if (lines[0] === '---') {
		const close = lines.indexOf('---', 1)
		if (close > 0) {
			front = lines.slice(1, close).join('\n')
			for (; i <= close; i++) skip[i] = true
		}
	}
	let fence: string | undefined
	for (; i < lines.length; i++) {
		const line = lines[i] as string
		const f = /^\s*(```|~~~)/.exec(line)
		if (f) {
			skip[i] = true
			if (fence === undefined) fence = f[1]
			else if (fence === f[1]) fence = undefined
			continue
		}
		if (fence !== undefined) {
			skip[i] = true
			continue
		}
		const h = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line)
		if (h) headings.push({ level: (h[1] as string).length, text: h[2] as string, line: i + 1 })
	}
	return { lines, skip, headings, front }
}

export interface Range {
	/** 0-based index of the first line after the heading, and of the first line after the section. */
	from: number
	to: number
	heading: Heading
}

/** The section under the first heading of the level whose text is the title, up to the next heading of its level or above. */
export function section(doc: Doc, title: string, level = 2): Range | undefined {
	const at = doc.headings.findIndex((h) => h.level === level && h.text.toLowerCase() === title.toLowerCase())
	if (at < 0) return undefined
	const heading = doc.headings[at] as Heading
	const next = doc.headings.slice(at + 1).find((h) => h.level <= level)
	return { from: heading.line, to: next ? next.line - 1 : doc.lines.length, heading }
}

export interface Item {
	/** 1-based line of the first line of the item. */
	line: number
	/** The item's text with its list marker or table pipes removed, continuation lines joined. */
	text: string
}

const bullet = /^([-*+]|\d+\.)\s+(.*)$/

/** Whether a line is an `ail` comment on its own line, indented or not. */
export const isAnnotationComment = (line: string): boolean => /^\s*<!--\s*ail(?:\s.*)?-->\s*$/.test(line)

/** Whether a line is an indented `ail` annotation on its own line, as a list item's is (statement.spec.md E14): no item, and part of none. */
export const isAnnotationLine = (line: string): boolean => /^\s/.test(line) && isAnnotationComment(line)

/** The list items that start at column 0 in a range, and the body rows of its tables. */
export function items(doc: Doc, range: Range): Item[] {
	const out: Item[] = []
	let last: Item | undefined
	let inTable = false
	for (let i = range.from; i < range.to; i++) {
		const line = doc.lines[i] as string
		if (doc.skip[i]) {
			last = undefined
			inTable = false
			continue
		}
		if (line.startsWith('|')) {
			last = undefined
			if (/^\|\s*:?-{3,}/.test(line)) inTable = true
			else if (inTable) out.push({ line: i + 1, text: line.replace(/^\|\s*/, '').replace(/\s*\|\s*$/, '') })
			continue
		}
		inTable = false
		if (isAnnotationLine(line)) {
			last = undefined
			continue
		}
		const b = bullet.exec(line)
		if (b) {
			last = { line: i + 1, text: b[2] as string }
			out.push(last)
		} else if (line.trim() === '') last = undefined
		else if (/^\s+\S/.test(line)) {
			if (last && !/^\s+([-*+]|\d+\.)\s/.test(line)) last.text += ` ${line.trim()}`
		} else last = undefined
	}
	return out
}

const lead = new RegExp(`^\\**\`?(${ID})\`?\\**(?=[\\s:.,;)|]|$)`)

/** A heading's text with the bold marks of its leading label removed: `**UC18** (approved) — T` is `UC18 (approved) — T` (statement.spec.md E31). */
export const unbold = (text: string): string => text.replace(/^\*\*([^*]+)\*\*/, '$1')

/** The ID an item starts with, or undefined. */
export function leadingId(text: string): string | undefined {
	return lead.exec(text.replace(/^\|\s*/, ''))?.[1]
}

export interface Link {
	line: number
	text: string
	target: string
}

export function links(doc: Doc): Link[] {
	const out: Link[] = []
	doc.lines.forEach((line, i) => {
		if (doc.skip[i]) return
		for (const m of line.matchAll(/\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
			out.push({ line: i + 1, text: m[1] as string, target: m[2] as string })
		}
	})
	return out
}

/** The mermaid edges and nodes of the Mermaid blocks in a range. */
export interface Graph {
	edges: { line: number; id: string | undefined; from: string; to: string; label: string }[]
	nodes: Map<string, string>
}

export function graph(doc: Doc, range: Range): Graph {
	const g: Graph = { edges: [], nodes: new Map() }
	let inBlock = false
	const node = (s: string): string => {
		const m = /^\s*([A-Za-z_][\w-]*)\s*([\s\S]*)$/.exec(s)
		if (!m) return s.trim()
		const label = (m[2] as string).replace(/^[[({>]+|[\])}]+$/g, '').replace(/^"|"$/g, '')
		if (label !== '' || !g.nodes.has(m[1] as string))
			g.nodes.set(m[1] as string, label || (g.nodes.get(m[1] as string) ?? ''))
		return m[1] as string
	}
	for (let i = range.from; i < range.to; i++) {
		const line = doc.lines[i] as string
		if (/^\s*```mermaid/.test(line)) {
			inBlock = true
			continue
		}
		if (/^\s*```/.test(line)) {
			inBlock = false
			continue
		}
		if (!inBlock || /^\s*(flowchart|graph|subgraph|end|%%|classDef|class |style )/.test(line)) continue
		const e = /^\s*(.+?)\s*(?:-->|---|-\.->|==>)\s*(?:\|([^|]*)\|\s*)?(.+?)\s*$/.exec(line)
		if (e) {
			const label = (e[2] as string | undefined) ?? ''
			g.edges.push({
				line: i + 1,
				id: /^\s*(E\d+)\b/.exec(label)?.[1],
				from: node(e[1] as string),
				to: node(e[3] as string),
				label,
			})
		} else if (line.trim() !== '') node(line)
	}
	return g
}

/** Whether a text names a node of the graph, by its backticked name or by its label (validate V4's Entry node). */
export function namesNode(g: Graph, text: string): boolean {
	const named = [...text.matchAll(/`([^`]+)`/g)].map((t) => t[1] as string)
	return (
		named.some((n) => g.nodes.has(n)) ||
		[...g.nodes.values()].some((label) => label !== '' && text.toLowerCase().includes(label.toLowerCase()))
	)
}

/** Whether an Extensions text says there are none: `none, <why>` or `none yet` (validate V4, E24). */
export const isNoExtensions = (text: string): boolean => /^(extensions:\s*)?(none,\s*\S|none yet\b)/i.test(text)

/** Every ID the lines define: a list item or table row that starts with one, a heading that starts with one, an edge label. */
export function definedIds(lines: string[], skip?: boolean[]): string[] {
	const out: string[] = []
	let mermaid = false
	lines.forEach((line, i) => {
		if (/^\s*```mermaid/.test(line)) mermaid = true
		else if (/^\s*```/.test(line)) mermaid = false
		if (!skip?.[i]) {
			const b = bullet.exec(line.trimStart())
			const h = /^#{1,6}\s+(.*)$/.exec(line)
			const t = line.startsWith('|') ? line.replace(/^\|\s*/, '') : undefined
			const id = leadingId(b ? (b[2] as string) : (h?.[1] ?? t ?? ''))
			if (id) out.push(id)
		}
		if (!skip?.[i] || mermaid) for (const m of line.matchAll(/\|\s*(E\d+)\b[^|]*\|/g)) out.push(m[1] as string)
	})
	return out
}

/** Whether a file name is a project spec's: `spec.md`, or the `README.md` the specs written before it carry. */
export const isProjectSpecName = (name: string): boolean => name === 'spec.md' || name === 'README.md'

/** The project spec of a folder: its `spec.md`, or its `README.md` (a folder holds one or the other); `isFile` reads the files the caller reads. */
export function projectSpecFileIn(dir: string, isFile: (path: string) => boolean = existsSync): string | undefined {
	return ['spec.md', 'README.md'].map((name) => join(dir, name)).find(isFile)
}

/** The spec file a path names: a folder means its `spec.md` or `README.md`. */
export function specFile(path: string): string | undefined {
	if (!existsSync(path)) return undefined
	return statSync(path).isDirectory() ? projectSpecFileIn(path) : path
}

export function git(cwd: string, ...args: string[]): string | undefined {
	try {
		return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 })
	} catch {
		return undefined
	}
}

/** An Open questions item that says none is open, such as `None open.` (validate E21): no question, and no ID to carry. */
export const isPlaceholder = (text: string): boolean => /^none\b/i.test(text.trim())
/** An item that starts with a list of IDs, such as `Q65, Q66, and Q67 moved to the parent` (validate E22): it points at items held elsewhere and labels none. */
export const isPointer = (text: string): boolean => /^Q\d+(?:(?:,\s*(?:and\s+)?|\s+and\s+)Q\d+)+\b/.test(text.trim())

/**
 * The IDs a file declares: `definedIds`, but a realization's `## R<n>` heading is a key that names a statement of the
 * project spec beside it (R505), so it declares no ID of its own.
 */
export function declaredIds(file: string, doc: Doc): string[] {
	const skip =
		basename(file) === 'realization.md' ? doc.skip.map((s, i) => s || /^##\s/.test(doc.lines[i] as string)) : doc.skip
	return definedIds(doc.lines, skip)
}
