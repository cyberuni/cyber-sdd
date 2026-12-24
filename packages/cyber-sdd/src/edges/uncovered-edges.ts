// Lists, for each code spec, the decision-graph edges no eval case or vitest test covers and the edges a case or test names that the graph does not declare.
// A vitest test covers an edge of a code spec when its title starts with the spec's name, a space, the edge ID, and a colon (`spec-controller E57: ...`); the script reads every *.test.ts under src/.
// Usage: tsx src/edges/uncovered-edges.ts [--json] [<skill folder>...]  (default: every skills/*/ folder holding a *.spec.md)
// Run at the package root as `pnpm check:edges`. It is the repository's check, so no skill ships it.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { compare, type EdgeReport, evalsCoverage, isClean, namedTestCoverage } from './coverage.js'
import { parseGraph } from './parse-graph.js'

function specsIn(dir: string): string[] {
	return readdirSync(dir)
		.filter((f) => f.endsWith('.spec.md'))
		.map((f) => join(dir, f))
}

function evalFiles(dir: string): string[] {
	if (!existsSync(dir)) return []
	return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const p = join(dir, e.name)
		if (e.isDirectory()) return evalFiles(p)
		return e.name === 'evals.yaml' ? [p] : []
	})
}

function testFiles(dir: string): string[] {
	if (!existsSync(dir)) return []
	return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const p = join(dir, e.name)
		if (e.isDirectory()) return testFiles(p)
		return e.name.endsWith('.test.ts') ? [p] : []
	})
}

function findSkillDirs(): string[] {
	const root = resolve('skills')
	if (!existsSync(root)) return []
	return readdirSync(root)
		.map((n) => join(root, n))
		.filter((p) => statSync(p).isDirectory() && specsIn(p).length > 0)
}

const out = (s: string): void => {
	process.stdout.write(`${s}\n`)
}

const args = process.argv.slice(2)
const json = args.includes('--json')
const given = args.filter((a) => a !== '--json').map((a) => resolve(a))
const dirs = given.length > 0 ? given : findSkillDirs()

const testSources = testFiles(resolve('src')).map((f) => ({ file: f, text: readFileSync(f, 'utf8') }))
const results: Array<{ spec: string } & EdgeReport> = []
for (const dir of dirs) {
	const covered = evalFiles(join(dir, 'evals')).flatMap((f) => evalsCoverage(readFileSync(f, 'utf8')))
	for (const spec of specsIn(dir)) {
		const name = basename(spec, '.spec.md')
		const named = testSources.flatMap((t) => namedTestCoverage(t.text, name, t.file))
		results.push({ spec, ...compare(parseGraph(readFileSync(spec, 'utf8')), [...covered, ...named]) })
	}
}

if (json) out(JSON.stringify(results, null, 2))
else if (results.every((r) => r.declared.length === 0 && r.unknown.length === 0)) {
	out(`No spec declares decision-graph edges (${results.length} spec(s) checked).`)
} else {
	for (const r of results) {
		out(`${r.spec}: ${r.declared.length} edge(s)`)
		for (const id of r.uncovered) out(`  uncovered: ${id}`)
		for (const id of r.unknown) out(`  unknown: ${id} (named by a case or test, not declared in the graph)`)
		if (isClean(r)) out('  ok')
	}
}
process.exitCode = results.every(isClean) ? 0 : 1
