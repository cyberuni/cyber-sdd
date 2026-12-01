#!/usr/bin/env node
// Lists, for each functional spec, the decision-graph edges no eval case covers and the edges a case names that the graph does not declare.
// Usage: uncovered-edges.mjs [--json] [<skill folder>...]  (default: every skills/*/ folder holding a *.spec.md)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { compare, type EdgeReport, evalsCoverage, isClean } from '../../edges/coverage.js'
import { parseGraph } from '../../edges/parse-graph.js'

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

const results: Array<{ spec: string } & EdgeReport> = []
for (const dir of dirs) {
	const covered = evalFiles(join(dir, 'evals')).flatMap((f) => evalsCoverage(readFileSync(f, 'utf8')))
	for (const spec of specsIn(dir)) {
		results.push({ spec, ...compare(parseGraph(readFileSync(spec, 'utf8')), covered) })
	}
}

if (json) out(JSON.stringify(results, null, 2))
else if (results.every((r) => r.declared.length === 0 && r.unknown.length === 0)) {
	out(`No spec declares decision-graph edges (${results.length} spec(s) checked).`)
} else {
	for (const r of results) {
		out(`${r.spec}: ${r.declared.length} edge(s)`)
		for (const id of r.uncovered) out(`  uncovered: ${id}`)
		for (const id of r.unknown) out(`  unknown: ${id} (named by a case, not declared in the graph)`)
		if (isClean(r)) out('  ok')
	}
}
process.exitCode = results.every(isClean) ? 0 : 1
