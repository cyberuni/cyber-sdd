// Reads the edge IDs a code spec names in its `## Decision graph` section. A table row there refers to an edge that a statement declares (spec-integrity R546).

const edgeId = /^E\d+$/

/** The text of the `## Decision graph` section (up to the next `## ` heading), or undefined when the spec has none. */
function graphSection(spec: string): string | undefined {
	const lines = spec.split(/\r?\n/)
	const start = lines.findIndex((l) => /^##\s+Decision graph\s*$/i.test(l))
	if (start < 0) return undefined
	let end = lines.length
	let fence = false
	for (let i = start + 1; i < lines.length; i++) {
		if (/^\s*(```|~~~)/.test(lines[i])) fence = !fence
		if (!fence && /^##\s/.test(lines[i])) {
			end = i
			break
		}
	}
	return lines.slice(start + 1, end).join('\n')
}

/** Edge IDs named in the labels of the Mermaid blocks: `-->|E3: x|`, `-- E3: x -->`, `-.->|E4|`. */
function mermaidEdges(section: string): string[] {
	const ids: string[] = []
	for (const block of section.matchAll(/```mermaid[^\n]*\n([\s\S]*?)```/g)) {
		for (const m of block[1].matchAll(/\|\s*(E\d+)\b[^|]*\|/g)) ids.push(m[1])
		for (const m of block[1].matchAll(/--+\s+(E\d+)\b[^\n>]*?-->/g)) ids.push(m[1])
		for (const m of block[1].matchAll(/-\.+\s+(E\d+)\b[^\n>]*?\.+->/g)) ids.push(m[1])
	}
	return ids
}

/** Edge IDs that open a table row or a bullet outside the Mermaid blocks (tables, state lists, the legend). */
function listedEdges(section: string): string[] {
	const ids: string[] = []
	const text = section.replace(/```[\s\S]*?```/g, '')
	for (const line of text.split('\n')) {
		const row = /^\s*\|\s*`?(E\d+)`?\s*\|/.exec(line)
		const bullet = /^\s*[-*+]\s+\**`?(E\d+)`?\**(?![\w])/.exec(line)
		const id = row?.[1] ?? bullet?.[1]
		if (id && edgeId.test(id)) ids.push(id)
	}
	return ids
}

/** The label each edge of the graph's Mermaid blocks carries, by its ID, with its spaces collapsed. */
export function edgeLabels(spec: string): Map<string, string> {
	const labels = new Map<string, string>()
	for (const block of (graphSection(spec) ?? '').matchAll(/```mermaid[^\n]*\n([\s\S]*?)```/g))
		for (const re of [/\|\s*(E\d+)\b([^|]*)\|/g, /-[-.]+\s+(E\d+)\b([^\n>]*?)[-.]+->/g])
			for (const m of block[1].matchAll(re))
				labels.set(m[1], `${labels.get(m[1]) ?? ''} ${m[2]}`.replace(/\s+/g, ' ').trim())
	return labels
}

/** Each edge a table row of a spec's decision graph names, once, with the 1-based line it is first named on. */
export function edgeRows(spec: string): { id: string; line: number }[] {
	const section = graphSection(spec)
	if (section === undefined) return []
	const from = spec.split(/\r?\n/).findIndex((l) => /^##\s+Decision graph\s*$/i.test(l)) + 1
	const out = new Map<string, number>()
	let fence = false
	section.split('\n').forEach((line, i) => {
		if (/^\s*(?:```|~~~)/.test(line)) fence = !fence
		const id = fence ? undefined : /^\s*\|\s*\**`?(E\d+)`?\**\s*\|/.exec(line)?.[1]
		if (id !== undefined && !out.has(id)) out.set(id, from + i + 1)
	})
	return [...out].map(([id, line]) => ({ id, line }))
}

/** The distinct edge IDs a spec's graph names, in numeric order. Empty when it has no Decision graph section. */
export function parseGraph(spec: string): string[] {
	const section = graphSection(spec)
	if (section === undefined) return []
	return [...new Set([...mermaidEdges(section), ...listedEdges(section)])].sort(
		(a, b) => Number(a.slice(1)) - Number(b.slice(1)),
	)
}
