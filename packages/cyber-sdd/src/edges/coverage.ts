import { parse } from 'yaml'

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

/** Edge IDs from test titles that start with `E<n>:`, for a future vitest/jest coverage source. */
export const testTitleCoverage: CoverageSource = (source) =>
	[...source.matchAll(/\b(?:it|test)\s*\(\s*(['"`])\s*(E\d+):/g)].map((m) => m[2])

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
