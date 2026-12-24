// The table of children of a project spec (spec-integrity R438, R443, R462): a table whose first column is `Child`, one row
// for each child project spec, its first cell the link to the child's file. `spec-create.ts` adds a row when it creates a
// child, and `spec-move.ts` takes a row out of one parent's table, puts it in another's, or follows a rename.
import { resolve } from 'node:path'
import { read } from './markdown.js'
import { isStateLine, statementSpan } from './statement.js'

/** The text of a table row, its cells escaped. */
const row = (cells: string[]): string => `| ${cells.map((c) => c.replaceAll('|', '\\|')).join(' | ')} |`

/** The cells of a table row as written, unescaped. */
const cellsOf = (line: string): string[] =>
	line
		.trim()
		.replace(/^\||\|$/g, '')
		.split(/(?<!\\)\|/)
		.map((c) => c.replaceAll('\\|', '|').trim())

/** A table of children of a text: its header line, its last row, each as an index. */
interface Table {
	header: number
	end: number
}

/** The tables of children of a text, in order. */
function tablesOf(text: string): { lines: string[]; tables: Table[] } {
	const doc = read(text)
	const lines = [...doc.lines]
	const isRow = (k: number): boolean => !doc.skip[k] && /^\s*\|/.test(lines[k] as string)
	const tables: Table[] = []
	for (let k = 0; k < lines.length - 1; k++) {
		if (!isRow(k) || (k > 0 && isRow(k - 1))) continue
		let end = k
		while (end + 1 < lines.length && isRow(end + 1)) end++
		if ((cellsOf(lines[k] as string)[0] ?? '').toLowerCase() === 'child' && end >= k + 1)
			tables.push({ header: k, end })
		k = end
	}
	return { lines, tables }
}

/**
 * The parent's text with the child's row in its table of children, the table made when it has none (R438, UC26.8): a
 * table whose first column is `Child`, else after the parent's outcome sentence.
 */
export function withChildRow(
	text: string,
	cells: { link: string; skill: string; outcome: string },
): { ok: true; text: string; table: boolean } | { ok: false; message: string } {
	const doc = read(text)
	const { lines, tables } = tablesOf(text)
	const first = tables[0]
	if (first) {
		const n = cellsOf(lines[first.header] as string).length
		const out = Array.from({ length: n }, () => '')
		out[0] = cells.link
		if (n > 2) out[1] = cells.skill
		if (n > 1) out[n - 1] = cells.outcome
		lines.splice(first.end + 1, 0, row(out))
		return { ok: true, text: lines.join('\n'), table: false }
	}
	const h1 = doc.headings.find((h) => h.level === 1)
	if (!h1) return { ok: false, message: 'it has no title, so it holds no table of children' }
	// After the outcome sentence and its annotation line, which follow the title.
	let at = h1.line
	let k = h1.line
	while (k < lines.length && (lines[k] as string).trim() === '') k++
	if (k < lines.length && isStateLine(lines[k] as string)) at = statementSpan(doc, k).end
	lines.splice(
		at,
		0,
		'',
		'| Child | Skill | Loop |',
		'| --- | --- | --- |',
		row([cells.link, cells.skill, cells.outcome]),
	)
	return { ok: true, text: lines.join('\n'), table: true }
}

/** Whether a text holds a table of children (R443). */
export const hasChildTable = (text: string): boolean => tablesOf(text).tables.length > 0

/** The text with a `References` section at its end when it has none, which a project spec with both a parent and children carries (R443). */
export function withReferences(text: string): string {
	if (read(text).headings.some((h) => h.level === 2 && h.text.toLowerCase() === 'references')) return text
	return `${text.replace(/\n*$/, '')}\n\n## References\n\nNone yet.\n`
}

/** A row of a table of children, found by the file its first cell links to. */
export interface ChildRow {
	/** The index of its line. */
	line: number
	cells: string[]
	/** The link of its first cell: its text and its target as written. */
	link: { text: string; target: string }
}

/** The row of a table of children whose first cell links to `target`, a path read from `dir` (R462), or none. */
export function findChildRow(text: string, dir: string, target: string): ChildRow | undefined {
	const { lines, tables } = tablesOf(text)
	for (const t of tables)
		for (let k = t.header + 2; k <= t.end; k++) {
			const cells = cellsOf(lines[k] as string)
			const m = /\[([^\]]*)\]\(([^)\s#]+)(?:#[^)\s]*)?\)/.exec(cells[0] ?? '')
			if (m && resolve(dir, m[2] as string) === resolve(target))
				return { line: k, cells, link: { text: m[1] as string, target: m[2] as string } }
		}
	return undefined
}

/** The text with a row's first cell replaced, the other cells kept (R462). */
export function withFirstCell(text: string, at: ChildRow, cell: string): string {
	const lines = text.split('\n')
	lines[at.line] = row([cell, ...at.cells.slice(1)])
	return lines.join('\n')
}

/** The text without a row, and without its table when no row is left, which is how a project spec loses its table of children (R438, UC30.9). */
export function withoutChildRow(text: string, at: ChildRow): { text: string; lost: boolean } {
	const { lines, tables } = tablesOf(text)
	const t = tables.find((x) => at.line > x.header && at.line <= x.end) as Table
	if (t.end - t.header - 1 > 1) {
		lines.splice(at.line, 1)
		return { text: lines.join('\n'), lost: false }
	}
	const before = t.header > 0 && (lines[t.header - 1] as string).trim() === '' ? 1 : 0
	lines.splice(t.header - before, t.end - t.header + 1 + before)
	return { text: lines.join('\n'), lost: true }
}
