import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { expect, it } from 'vitest'

const script = resolve(import.meta.dirname, '../../skills/implement/scripts/uncovered-edges.mjs')

const spec = (ids: string[]) =>
	`# S\n\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n${ids.map((id) => `  A -->|${id}: x| B`).join('\n')}\n\`\`\`\n`
const evals = (ids: string[]) => `outcome:\n  - id: c\n    prompt: p\n    edges: [${ids.join(', ')}]\n`

function project(files: Record<string, string>): string {
	const cwd = mkdtempSync(join(tmpdir(), 'edges-'))
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(dirname(join(cwd, path)), { recursive: true })
		writeFileSync(join(cwd, path), text)
	}
	return cwd
}

const run = (cwd: string, ...args: string[]) => {
	const r = spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' })
	return { code: r.status, out: r.stdout.trim() }
}

it('E11: checks each skills folder holding a spec by default, or only the folders given, reading evals at any depth', () => {
	const cwd = project({
		'skills/a/a.spec.md': spec(['E1', 'E2']),
		'skills/a/evals/deep/er/evals.yaml': evals(['E1', 'E2']),
		'skills/b/b.spec.md': spec(['E1']),
		'skills/nospec/README.md': 'x',
	})
	const all = run(cwd)
	expect(all.out).toContain('skills/a/a.spec.md: 2 edge(s)')
	expect(all.out).toContain('skills/b/b.spec.md: 1 edge(s)')
	expect(all.out).not.toContain('nospec')
	const given = run(cwd, 'skills/a')
	expect(given.out).not.toContain('skills/b')
	expect(given.code).toBe(0)
})

it('E12: lists uncovered and unknown edges and exits 1; a clean spec says ok and exits 0', () => {
	const bad = run(
		project({ 'skills/a/a.spec.md': spec(['E1', 'E2']), 'skills/a/evals/evals.yaml': evals(['E1', 'E9']) }),
	)
	expect(bad.code).toBe(1)
	expect(bad.out).toContain('uncovered: E2')
	expect(bad.out).toContain('unknown: E9')
	const good = run(project({ 'skills/a/a.spec.md': spec(['E1']), 'skills/a/evals/evals.yaml': evals(['E1']) }))
	expect(good.code).toBe(0)
	expect(good.out).toContain('ok')
})

it('E13: says so and exits 0 when no spec declares an edge', () => {
	const r = run(project({ 'skills/a/a.spec.md': '# S\n\nno graph\n' }))
	expect(r.code).toBe(0)
	expect(r.out).toBe('No spec declares decision-graph edges (1 spec(s) checked).')
})

it('E14: --json prints the reports as a JSON array with the same exit code', () => {
	const r = run(
		project({ 'skills/a/a.spec.md': spec(['E1', 'E2']), 'skills/a/evals/evals.yaml': evals(['E1']) }),
		'--json',
	)
	expect(r.code).toBe(1)
	const [report] = JSON.parse(r.out)
	expect(report).toMatchObject({ declared: ['E1', 'E2'], uncovered: ['E2'], unknown: [] })
	expect(report.spec).toMatch(/a\.spec\.md$/)
})
