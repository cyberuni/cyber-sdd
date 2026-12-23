// Reads the edge IDs a code spec declares in its `## Decision graph` section.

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

/** The distinct edge IDs a spec declares, in numeric order. Empty when it has no Decision graph section. */
export function parseGraph(spec: string): string[] {
	const section = graphSection(spec)
	if (section === undefined) return []
	return [...new Set([...mermaidEdges(section), ...listedEdges(section)])].sort(
		(a, b) => Number(a.slice(1)) - Number(b.slice(1)),
	)
}
