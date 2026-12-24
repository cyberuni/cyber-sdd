import { parse } from 'yaml'
import { testTitles } from '../realization/test-titles.js'

/** A place that says which edges tests cover. The evals file is the only one today. */
export type CoverageSource = (input: string) => string[]

/** Edge IDs named by the `edges` field of the cases in an evals.yaml (any list of cases, `outcome` included). */
export const evalsCoverage: CoverageSource = (yamlText) => {
	const doc: unknown = parse(yamlText)
	const ids: string[] = []
	const walk = (node: unknown): void => {
		if (Array.isArray(node)) {
			for (const n of node) walk(n)
			return
		}
		if (node === null || typeof node !== 'object') return
		for (const [key, value] of Object.entries(node)) {
			if (key === 'edges' && Array.isArray(value)) {
				for (const v of value) if (typeof v === 'string') ids.push(v.trim())
			} else walk(value)
		}
	}
	walk(doc)
	return ids
}

/** The ids of the cases of an evals.yaml that a judge model decides in part: each with a `judge` check. */
export const evalsJudged = (yamlText: string): string[] => {
	const ids: string[] = []
	const hasJudge = (node: unknown): boolean =>
		Array.isArray(node)
			? node.some(hasJudge)
			: node !== null && typeof node === 'object' && ('judge' in node || Object.values(node).some(hasJudge))
	const walk = (node: unknown): void => {
		if (Array.isArray(node)) node.forEach(walk)
		else if (node !== null && typeof node === 'object') {
			const { id, checks } = node as { id?: unknown; checks?: unknown }
			if (typeof id === 'string' && hasJudge(checks)) ids.push(id)
			else Object.values(node).forEach(walk)
		}
	}
	walk(parse(yamlText))
	return ids
}

/** The IDs the cases of an evals.yaml grade: each name in a `criteria` list, and each key of a `checks` map. */
export const evalsGraded: CoverageSource = (yamlText) => {
	const ids: string[] = []
	const walk = (node: unknown): void => {
		if (Array.isArray(node)) {
			for (const n of node) walk(n)
			return
		}
		if (node === null || typeof node !== 'object') return
		for (const [key, value] of Object.entries(node)) {
			if (key === 'criteria' && Array.isArray(value)) ids.push(...value.filter((v) => typeof v === 'string'))
			else if (key === 'checks' && value !== null && typeof value === 'object') ids.push(...Object.keys(value))
			else walk(value)
		}
	}
	walk(parse(yamlText))
	return ids
}

/** The titles of the `it` and `test` calls that run a test: a skipped, to-do, or exclusive one covers nothing. */
const runTitles = (source: string, file: string): string[] =>
	testTitles(source, file)
		.filter((t) => t.fn !== 'describe' && !t.modifiers.some((m) => ['skip', 'todo', 'only'].includes(m)))
		.map((t) => t.title.trimStart())

const idsAt = (titles: string[], start: RegExp): string[] => titles.flatMap((t) => start.exec(t)?.[1] ?? [])

/** Edge IDs from test titles that start with `E<n>:`, for a future vitest/jest coverage source. */
export const testTitleCoverage = (source: string, file = 'a.test.ts'): string[] =>
	idsAt(runTitles(source, file), /^(E\d+):/)

/**
 * Edge IDs from test titles that start with a code spec's name, a space, an edge ID, and a colon
 * (`spec-controller E57: ...`), for the spec of that name. A plain `E57:` title and a title of another name do not count.
 */
export function namedTestCoverage(source: string, specName: string, file = 'a.test.ts'): string[] {
	const name = specName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
	return idsAt(runTitles(source, file), new RegExp(`^${name} (E\\d+):`))
}

export interface EdgeReport {
	declared: string[]
	uncovered: string[]
	unknown: string[]
}

/** Compares the declared edges with the covered ones. */
export function compare(declared: string[], covered: string[]): EdgeReport {
	const d = new Set(declared)
	const c = new Set(covered)
	return {
		declared,
		uncovered: declared.filter((id) => !c.has(id)),
		unknown: [...c].filter((id) => !d.has(id)),
	}
}

export function isClean(report: EdgeReport): boolean {
	return report.uncovered.length === 0 && report.unknown.length === 0
}
