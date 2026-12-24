import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { compare, isClean, testTitleCoverage } from './coverage.js'
import { parseGraph } from './parse-graph.js'

const src = join(import.meta.dirname, '..')

function specs(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const p = join(dir, e.name)
		return e.isDirectory() ? specs(p) : e.name.endsWith('.spec.md') ? [p] : []
	})
}

// R194: a piece spec under src/ lists its vitest files in `tests:`; each edge of its decision graph is named by a test
// whose title starts `E<n>:`, and no test names an edge the graph does not declare.
describe('piece specs under src/ (R167, R194)', () => {
	for (const spec of specs(src)) {
		it(`every edge of ${relative(src, spec)} is named by a test, and no test names another`, () => {
			const text = readFileSync(spec, 'utf8')
			const front = parse(/^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '') as { tests?: string[] }
			expect(front.tests?.length, 'the spec lists its tests').toBeGreaterThan(0)
			const covered = (front.tests ?? []).flatMap((t) =>
				testTitleCoverage(readFileSync(join(dirname(spec), t), 'utf8'), t),
			)
			const report = compare(parseGraph(text), covered)
			expect(report.uncovered).toEqual([])
			expect(report.unknown).toEqual([])
			expect(isClean(report)).toBe(true)
		})
	}
})
