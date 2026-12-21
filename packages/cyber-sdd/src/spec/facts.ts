// The facts of a spec file (facts.spec.md): what the skill reads instead of parsing the spec itself.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { definedIds, links, read, specFile } from './markdown.js'
import { isSettled, isStatementLine, parseAt } from './statement.js'

export interface Facts {
	file: string
	title: string | undefined
	sections: { level: number; title: string; line: number }[]
	ids: Record<string, string[]>
	/** Each statement with its state and line, and the values of its annotation (E2, E10). */
	statements: { id: string; state: string; line: number; from: string[]; serves: string[]; why?: string }[]
	states: Record<string, number>
	unsettled: { id: string; state: string; line: number }[]
	malformed: number
	links: {
		line: number
		text: string
		target: string
		kind: 'external' | 'anchor' | 'relative'
		resolves: boolean | null
	}[]
}

const prefixOf = (id: string): string => /^[A-Z]+/.exec(id)?.[0] ?? id

export function facts(path: string): Facts {
	const file = specFile(path)
	if (!file) throw new Error(`no spec at ${path}`)
	const doc = read(readFileSync(file, 'utf8'))
	const out: Facts = {
		file,
		title: doc.headings.find((h) => h.level === 1)?.text,
		sections: doc.headings.map((h) => ({ level: h.level, title: h.text, line: h.line })),
		ids: {},
		statements: [],
		states: {},
		unsettled: [],
		malformed: 0,
		links: [],
	}
	for (const id of [...new Set(definedIds(doc.lines, doc.skip))]) (out.ids[prefixOf(id)] ??= []).push(id)
	for (const list of Object.values(out.ids)) list.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
	doc.lines.forEach((line, i) => {
		if (doc.skip[i] || !isStatementLine(line)) return
		const p = parseAt(doc, i)
		if (!p.ok || p.id === undefined) {
			out.malformed++
			return
		}
		const { id, state, from, serves, why } = p
		out.statements.push({ id, state, line: i + 1, from, serves, ...(why !== undefined ? { why } : {}) })
		out.states[state] = (out.states[state] ?? 0) + 1
		if (!isSettled(state)) out.unsettled.push({ id, state, line: i + 1 })
	})
	for (const l of links(doc)) {
		const kind = /^[a-z][a-z0-9+.-]*:/i.test(l.target) ? 'external' : l.target.startsWith('#') ? 'anchor' : 'relative'
		const target = l.target.split('#')[0] as string
		out.links.push({
			...l,
			kind,
			resolves: kind === 'relative' ? existsSync(resolve(dirname(file), decodeURIComponent(target))) : null,
		})
	}
	return out
}
