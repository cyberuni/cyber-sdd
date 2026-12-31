// The decision graph of a code spec, chart by chart (spec-integrity R571), the reader the commands and the check share: the form of the
// edge that defines an `E` ID (create.spec.md E35), the chart an edge belongs to (E36, E37), the labels a renumbering,
// move, or removal rewrites, and what a check reports (folder-check.spec.md E46, E47). The criterion coverage in
// `edges/` reads edges on its own, in fewer forms.
import { entries } from './conservative.js'
import { read } from './markdown.js'

interface EdgeLine {
	/** The line's index in the file, from 0. */
	index: number
	/** The nodes it starts from: more than one when they are joined by `&`. */
	from: string[]
	/** The nodes it ends in. */
	to: string[]
	/** The IDs its label opens with, so that it defines them. */
	ids: string[]
	/** How many nodes the line names: more than two when it holds more than one edge. */
	nodes: number
}

export interface Chart {
	/** The indexes of the opening and closing fence. */
	open: number
	close: number
	/** The heading the chart is under. */
	section: string
	/** The nodes the chart gives a shape, or names on a line of their own, and the nodes an edge of it ends in. */
	known: ReadonlySet<string>
	/** How many lines name each node, a `style`, `class`, `click`, or `subgraph` line among them. */
	names: ReadonlyMap<string, number>
	edges: EdgeLine[]
}

/** A statement that is no node or link: `direction` is one only before a direction, else it names a node. */
const DIRECTIVE =
	/^(?:%%|(?:flowchart|graph|subgraph|end|classDef|class|style|linkStyle|click)(?=\s|;|$)|direction\s+(?:TB|TD|BT|RL|LR))/
/** A directive that refers to nodes by name, its list of them. */
const REFERRING = /^(?:style|class|click|subgraph)\s+([^\s;§]+)/
/** A name Mermaid reads as no node, so that no edge given names it. */
const RESERVED =
	/^(?:(?:end|class|style|click|classDef|linkStyle|graph|flowchart|subgraph|interpolate)(?![\p{L}\p{N}_])|(?:href|call)$)/u
/** A character of a node's name, as Mermaid reads it: a `-` or `.` of it starts no link, and `:::` starts a class. */
const CHAR = String.raw`(?:[^\s\[\](){}|;&<>=~@^"§\uE000:.\-]|:(?!::)|-(?![-.>])|\.(?!-+>))`
const NAME = `${CHAR}+`
const STARTING_NAME = new RegExp(String.raw`^\s*(${NAME})\s*(§)?`, 'u')
/** The head of a link: an arrow, or a circle or cross, which takes the `o` or `x` a node follows too, as `--ob`. */
const HEAD = String.raw`(?:>|[xo])`
/** The head a link may start with, as `<-->`, and `o--o` after a space: `x-->` starts at a node named `x`. */
const TAIL = String.raw`(?:<|(?<=\s)[xo](?=(?:-{2,}|-\.+-|={2,})[xo]))?`
const LINK = String.raw`${TAIL}(?:-{2,}${HEAD}|-{3,}|-\.+-${HEAD}?|\.+->|={2,}${HEAD}|={3,}|~{3,})`
const ARROW = new RegExp(String.raw`\s*${LINK}\s*`)
/** An edge label, in either form: `-->|E1: x|` or `-- E1: x -->`, the latter in a plain, dotted, or thick link. */
const PIPED = new RegExp(String.raw`(${LINK})\s*\|(\s*"[^"]*"\s*|[^|]*)\|`, 'g')
// The head an inline label's link starts with, as `o-- text --o`.
const inline = (open: string, close: string): RegExp =>
	new RegExp(String.raw`(?<![-.=])(?:<|(?<=\s)[xo])?${open}\s*("[^"]*"|.*?)\s*(?:${close})`, 'g')
// A head after `--` or `==` ends the link there, so it opens no label; `-.o` is no link.
const INLINE = [
	inline('--(?![-.=>xo])', String.raw`-{2,}${HEAD}|-{3,}`),
	inline(String.raw`-\.(?![-.=>])`, String.raw`-?\.+-${HEAD}?`),
	inline('==(?![-.=>xo])', String.raw`={2,}${HEAD}|={3,}`),
]
const LEADING_IDS = /^[\s"`]*(E\d+(?:\.\d+)*(?:\s*,\s*E\d+(?:\.\d+)*)*)/

const idsOf = (label: string): string[] => LEADING_IDS.exec(label)?.[1]?.split(/\s*,\s*/) ?? []

const CLOSERS: Record<string, string> = { '[': ']', '(': ')', '{': '}' }

/** Where the shape opened at `i` closes, quoted text passed over, or -1 when it does not. */
function shapeEnd(line: string, i: number): number {
	const opened = [CLOSERS[line[i] as string] ?? ']']
	for (let k = i + 1; k < line.length; k++) {
		const c = line[k] as string
		if (c === '"') {
			const end = line.indexOf('"', k + 1)
			if (end < 0) return -1
			k = end
		} else if (c in CLOSERS) opened.push(CLOSERS[c] as string)
		else if (c === opened.at(-1)) {
			opened.pop()
			if (opened.length === 0) return k
		}
	}
	return -1
}

const AFTER_LINK = new RegExp(String.raw`${LINK}\s*$`)
/** A character a name may end in before its shape: a `-` is left out, since `->` ends a link. */
const ENDS_NAME = /[^\s[\](){}|;&<>=~@^"-]/

/**
 * The line with each node's words set aside as a mark, so that no arrow, bar, or ID in them is read (R571), and what
 * puts them back. A shape follows its node's name with no space: `a[x]`, `a(x)`, `a{x}`, `a>x]`, `a@{ … }`.
 */
function setAside(line: string): { text: string; restore: (s: string) => string } {
	const words: string[] = []
	let text = ''
	for (let i = 0; i < line.length; i++) {
		const c = line[i] as string
		// A label between bars or quotes is kept: it is what is read.
		if ((c === '|' && AFTER_LINK.test(text)) || c === '"') {
			const from = c === '|' && /^\s*"/.test(line.slice(i + 1)) ? line.indexOf('"', line.indexOf('"', i + 1) + 1) : i
			const end = line.indexOf(c, from + 1)
			if (end > i) {
				text += line.slice(i, end + 1)
				i = end
				continue
			}
		}
		const named = ENDS_NAME.test(line[i - 1] ?? '')
		const at = c === '@' && line[i + 1] === '{' ? i + 1 : i
		if (named && ((line[at] as string) in CLOSERS || c === '>')) {
			const end = shapeEnd(line, at)
			if (end >= 0) {
				text += `[\uE000${words.length}]`
				words.push(line.slice(i, end + 1))
				i = end
				continue
			}
		}
		text += c
	}
	return { text, restore: (s) => s.replace(/\[\uE000(\d+)\]/g, (_, n: string) => words[Number(n)] as string) }
}

/** Each node's words, one mark. */
const masked = (text: string): string => text.replace(/"[^"]*"/g, '').replace(/\[\uE000\d+\]/g, '§')

interface Line {
	/** The nodes the line's links start from, and those they end in. */
	from: string[]
	to: string[]
	/** Each node the line names, as often as it does. */
	nodes: string[]
	/** The nodes a statement of the line names alone. */
	alone: string[]
	shaped: string[]
	ids: string[]
	/** The labels of its links, as written. */
	labels: string[]
	/** The statements of the line that are directives. */
	directives: string[]
	/** The line without its labels, each node's words one mark. */
	bare: string
}

/** One line of a chart, statement by statement: the nodes of each end of its links, and its labels and their IDs. */
function parseLine(line: string): Line {
	const labels: string[] = []
	const { text, restore } = setAside(line.trim())
	let unlabeled = text
		// An edge's own name, `e1@-->`, is no node.
		.replace(/(?<=\s)\w+@(?=[<xo]?[-=])/g, '')
		.replace(PIPED, (_, link: string, label: string) => {
			labels.push(restore(label))
			return `${link} `
		})
	for (const form of INLINE)
		unlabeled = unlabeled.replace(form, (_, label: string) => {
			labels.push(restore(label))
			return '-->'
		})
	const bare = masked(unlabeled).trim()
	const out: Line = {
		from: [],
		to: [],
		nodes: [],
		alone: [],
		shaped: [],
		ids: labels.flatMap(idsOf),
		labels,
		directives: [],
		bare,
	}
	// A comment runs to the end of its line, whatever it holds.
	for (const statement of bare.startsWith('%%') ? [bare] : bare.split(';').map((s) => s.trim())) {
		if (DIRECTIVE.test(statement)) {
			out.directives.push(statement)
			continue
		}
		const groups = statement
			.split(ARROW)
			.map((part) =>
				part.split('&').flatMap((one) => {
					const m = STARTING_NAME.exec(one)
					if (!m) return []
					if (m[2]) out.shaped.push(m[1] as string)
					return [m[1] as string]
				}),
			)
			.filter((group) => group.length > 0)
		const nodes = groups.flat()
		out.nodes.push(...nodes)
		if (nodes.length === 1) out.alone.push(nodes[0] as string)
		if (groups.length > 1) {
			out.from.push(...(groups[0] as string[]))
			out.to.push(...groups.slice(1).flat())
		}
	}
	return out
}

/** The lines the `## Decision graph` section holds, none when the file has no such section (R573). */
function graphRange(lines: string[], skip: boolean[]): { from: number; to: number; section: boolean } {
	const from = lines.findIndex((l, i) => !skip[i] && /^##\s+Decision graph\s*$/i.test(l))
	if (from < 0) return { from: lines.length, to: lines.length, section: false }
	const to = lines.findIndex((l, i) => i > from && !skip[i] && /^##\s/.test(l))
	return { from, to: to < 0 ? lines.length : to, section: true }
}

/** The Mermaid charts of a spec's decision graph. */
export function chartsOf(text: string): Chart[] {
	const doc = read(text)
	const { from, to } = graphRange(doc.lines, doc.skip)
	const charts: Chart[] = []
	let section = ''
	for (let i = 0; i < to; i++) {
		const line = doc.lines[i] as string
		const heading = !doc.skip[i] ? /^#{1,6}\s+(.*)$/.exec(line) : null
		if (heading) section = (heading[1] as string).trim()
		const fence = i < from ? undefined : /^\s*(`{3,}|~{3,})\s*mermaid\b/i.exec(line)?.[1]
		if (fence === undefined) continue
		const closing = new RegExp(`^\\s*${fence}${fence[0]}*\\s*$`)
		let close = i + 1
		while (close < doc.lines.length && !closing.test(doc.lines[close] as string)) close++
		if (close >= doc.lines.length) break
		const known = new Set<string>()
		const names = new Map<string, number>()
		const name = (list: readonly string[]) => {
			for (const n of new Set(list)) names.set(n, (names.get(n) ?? 0) + 1)
		}
		const edges: EdgeLine[] = []
		for (let k = i + 1; k < close; k++) {
			const p = parseLine((doc.lines[k] as string).trim())
			for (const d of p.directives) {
				const referred = REFERRING.exec(d)?.[1]
				if (referred !== undefined) name(referred.split(','))
			}
			name(p.nodes)
			for (const n of [...p.shaped, ...p.to, ...p.alone]) known.add(n)
			if (p.from.length > 0) edges.push({ index: k, from: p.from, to: p.to, ids: p.ids, nodes: p.nodes.length })
		}
		charts.push({ open: i, close, section, known, names, edges })
		i = close
	}
	return charts
}

export const chartName = (c: Chart): string => `the chart on line ${c.open + 1} under ${c.section || 'no heading'}`

/** What a code spec's decision graph is (R573): no section, a section with no chart, or one with a chart. */
export function graphKind(text: string): 'none' | 'no-chart' | 'chart' {
	const doc = read(text)
	if (!graphRange(doc.lines, doc.skip).section) return 'none'
	return chartsOf(text).length > 0 ? 'chart' : 'no-chart'
}

/** The lines of the `## Decision graph` section, by index, fenced ones left out. */
export function graphLines(text: string): number[] {
	const doc = read(text)
	const { from, to, section } = graphRange(doc.lines, doc.skip)
	if (!section) return []
	return Array.from({ length: to - from }, (_, i) => from + i).filter((i) => !doc.skip[i])
}

const NODE = String.raw`${NAME}§?(?::::[\w-]+)?`
const ONE_EDGE = new RegExp(String.raw`^${NODE}\s*${LINK}\s*${NODE}\s*;?$`, 'u')
const escaped = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Why a given edge is not one that defines the ID (R578), or undefined when it is one. */
export function edgeFormProblem(edge: string, id: string): string | undefined {
	const p = parseLine(edge.replaceAll('{id}', id).trim())
	const condition = new RegExp(String.raw`^[\s"\x60]*${escaped(id)}\s*:\s*[^\s"\x60\\]`)
	return !/[\r\n]/.test(edge) &&
		p.labels.length === 1 &&
		p.ids.length === 1 &&
		// Mermaid takes a quote in a label only around it.
		/^\s*(?:"[^"]*"|[^"]*)\s*$/.test(p.labels[0] as string) &&
		p.directives.length === 0 &&
		!p.nodes.some((n) => RESERVED.test(n)) &&
		condition.test(p.labels[0] as string) &&
		ONE_EDGE.test(p.bare)
		? undefined
		: `the edge ${JSON.stringify(edge)} is not one edge between two nodes, as \`<node> -->|{id}: <when>| <node>\`, whose label opens with ${id} alone and gives its condition`
}

/** The nodes a line of a chart gives a shape. */
const shapedNodes = (line: string): ReadonlySet<string> => new Set(parseLine(line.trim()).shaped)

/**
 * Whether a chart takes an edge: it declares or reaches each node the edge starts from (R571), or the edge declares it
 * and the chart is the only one (R572) or held that declaration on the line the edge replaces, `replaced` (R567).
 */
export function takes(chart: Chart, charts: readonly Chart[], edge: string, replaced = ''): boolean {
	const p = parseLine(edge.trim())
	const kept = shapedNodes(replaced)
	return p.from.every((n) => chart.known.has(n) || (p.shaped.includes(n) && (charts.length === 1 || kept.has(n))))
}

export type Placed = { ok: true; chart: Chart } | { ok: false; message: string }

/** The chart an edge goes to, the one that takes it (R579). */
export function chartFor(text: string, edge: string): Placed {
	const charts = chartsOf(text)
	if (charts.length === 0) return { ok: false, message: 'holds no chart in its decision graph for the edge' }
	const holds = charts.filter((c) => takes(c, charts, edge))
	if (holds.length === 1) return { ok: true, chart: holds[0] as Chart }
	const from = parseLine(edge.trim()).from.join(' & ')
	if (holds.length > 1)
		return {
			ok: false,
			message: `holds the node ${from}, which the edge starts from, in ${holds.map(chartName).join(' and ')}, so no one chart takes it`,
		}
	return {
		ok: false,
		message: `has no chart that declares the node ${from}, which the edge starts from: ${charts.map(chartName).join(', ')}`,
	}
}

/** The text with the edge as the last line of the chart. */
export function withEdge(text: string, chart: Chart, edge: string): string {
	const out = text.split('\n')
	out.splice(chart.close, 0, `  ${edge.trim()}`)
	return out.join('\n')
}

/** The lines of the decision graph whose label defines an ID, each with the index it is on. */
export function definingEdges(text: string, id: string): (EdgeLine & { text: string })[] {
	const lines = text.split('\n')
	return chartsOf(text).flatMap((c) =>
		c.edges.filter((e) => e.ids.includes(id)).map((e) => ({ ...e, text: (lines[e.index] as string).trim() })),
	)
}

/**
 * The line with the ID written as `to` in each label that defines it, or gone from a label it shares when `to` is not
 * given; the other IDs of a label and the nodes' words are left.
 */
export function relabel(line: string, id: string, to?: string): string {
	const label = (text: string): string =>
		text.replace(LEADING_IDS, (all, list: string) => {
			const ids = list.split(/\s*,\s*/)
			if (!ids.includes(id)) return all
			const next = ids.flatMap((x) => (x !== id ? [x] : to === undefined ? [] : [to]))
			return `${all.slice(0, all.length - list.length)}${next.join(', ')}`
		})
	const aside = setAside(line)
	let out = aside.text.replace(PIPED, (all, _link: string, l: string) => all.replace(l, () => label(l)))
	for (const form of INLINE) out = out.replace(form, (all, l: string) => all.replace(l, () => label(l)))
	return aside.restore(out)
}

/** The line with the node its link ends in named `to`, the nodes' words and the labels left. */
export function renameEnd(line: string, name: string, to: string): string {
	const aside = setAside(line)
	const labels: string[] = []
	const hide = (all: string, label: string): string => all.replace(label, () => `\uE001${labels.push(label) - 1}`)
	let text = aside.text.replace(PIPED, (all, _link: string, l: string) => hide(all, l))
	for (const form of INLINE) text = text.replace(form, hide)
	// The link before the node: one of its own, or what closes a hidden inline label, as `.-x`.
	const link = String.raw`(?:${LINK}(?:\s*\|[^|]*\|)?|\uE001\d+\s*-?\.+-${HEAD}?)`
	const end = new RegExp(String.raw`(${link}\s*)${escaped(name)}(?!${CHAR})`, 'u')
	text = text.replace(end, (_, lead: string) => `${lead}${to}`)
	return aside.restore(text.replace(/\uE001(\d+)/g, (_, n: string) => labels[Number(n)] as string))
}

/** The E ID test of a code spec's statement: the one kind an edge defines. */
export const isEdgeStatement = (spec: string, id: string): boolean =>
	spec.endsWith('.spec.md') && /^E\d+(\.\d+)*$/.test(id)

/** The first cell of a table row as it is read: its text without the emphasis and code marks around it (R450). */
export const firstCell = (line: string): string => (line.split('|')[1] ?? '').trim().replace(/^[*`]+|[*`]+$/g, '')

/** An edge that starts from a node its own chart neither declares nor reaches (R568). */
export interface FailingEdge {
	index: number
	from: string
	chart: Chart
}

export const failingEdges = (text: string): FailingEdge[] =>
	chartsOf(text).flatMap((chart) =>
		chart.edges.flatMap((e) =>
			e.from.filter((n) => !chart.known.has(n)).map((from) => ({ index: e.index, from, chart })),
		),
	)

/** An edge as the same edge across a change: its chart's place, its start node, and its line without the labels. */
function failureKeys(text: string): { key: string; failing: FailingEdge }[] {
	const charts = chartsOf(text)
	const lines = text.split('\n')
	return failingEdges(text).map((f) => ({
		key: [charts.findIndex((c) => c.open === f.chart.open), f.from, parseLine(lines[f.index] as string).bare].join(
			'\u0000',
		),
		failing: f,
	}))
}

/**
 * Each edge that fails the check of the code spec after a change and did not before (R574), named. `carried` is a line
 * that already failed where the change brought it from.
 */
export function newlyFailing(before: string, after: string, carried?: string): string[] {
	const were = failureKeys(before).map((f) => f.key)
	const lines = after.split('\n')
	return failureKeys(after).flatMap(({ key, failing: f }) => {
		const at = were.indexOf(key)
		if (at >= 0) {
			were.splice(at, 1)
			return []
		}
		const line = (lines[f.index] as string).trim()
		if (line === carried) return []
		return [
			`line ${f.index + 1}, ${line}: it starts at ${f.from}, which ${chartName(f.chart)} neither declares nor reaches`,
		]
	})
}

/** An accepted departure from a check, which decides nothing and takes no edge. */
const DEPARTURE = /^[A-Z]{2,5}-\d+: /
export const isDeparture = (text: string): boolean => DEPARTURE.test(text)

export interface GraphFinding {
	/** From 1; none for a statement with no edge. */
	line?: number
	message: string
}

/**
 * What a check of a code spec reports of its graph: an edge whose first node its own chart neither declares nor
 * reaches, and an `E` statement whose ID no edge label defines. A graph written with no chart, as a table, is not read,
 * and a spec with no `## Decision graph` section is not covered (R573).
 */
export function graphFindings(text: string): GraphFinding[] {
	const charts = chartsOf(text)
	if (graphKind(text) !== 'chart') return []
	const findings: GraphFinding[] = []
	for (const f of failingEdges(text))
		findings.push({
			line: f.index + 1,
			message: `Decision graph: the edge starts at ${f.from}, which ${chartName(f.chart)} neither declares nor reaches`,
		})
	const defined = new Set(charts.flatMap((c) => c.edges.flatMap((e) => e.ids)))
	// A table row of the graph names an edge as a chart's label does.
	const doc = read(text)
	const graph = graphRange(doc.lines, doc.skip)
	for (let k = graph.from; k < graph.to; k++) {
		const line = (doc.lines[k] as string).trimStart()
		if (!doc.skip[k] && line.startsWith('|')) defined.add(firstCell(line))
	}
	for (const [id, held] of entries(text).byId)
		if (/^E\d+(\.\d+)*$/.test(id) && !defined.has(id) && !DEPARTURE.test(held.text))
			findings.push({ message: `${id}: no edge label of the decision graph defines it` })
	return findings
}
