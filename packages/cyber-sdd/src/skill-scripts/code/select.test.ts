import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

// Temp dirs made by these tests; removed once the file's tests are done.
const tempDirs: string[] = []
const makeTemp = (prefix: string): string => {
	const dir = mkdtempSync(join(tmpdir(), prefix))
	tempDirs.push(dir)
	return dir
}
afterAll(() => {
	for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true })
})

const script = resolve(import.meta.dirname, '../../../skills/code-controller/scripts/select.mjs')

const realization = (extra = '') => `---
metadata:
  ail.implements.spec: ./README.md
---
# Realization: demo

## R1

- R1.1 (induced) Council -> demo: [demo UC1](../../../skills/demo/demo.spec.md#uc1). Tests: demo cases \`a\`, \`b\`.
  <!-- ail id: R1.1; sdd.from: mapping.md R1 -->
- R1.2 (induced) demo -> script \`src/rules\`: [demo UC2](../../../skills/demo/demo.spec.md#uc2). The script has no piece spec yet.
  <!-- ail id: R1.2; sdd.from: src/rules/rules.ts gate -->
${extra}
## R2

- R2.1 (induced) Council -> demo: [demo UC1](../../../skills/demo/demo.spec.md#uc1). Tests: demo cases \`c\`.
  <!-- ail id: R2.1; sdd.from: src/demo.ts -->
`

function project(text = realization()): string {
	const root = makeTemp('select-')
	mkdirSync(join(root, '.agents/spec/demo'), { recursive: true })
	writeFileSync(join(root, '.agents/spec/demo/realization.md'), text)
	return root
}

const run = (root: string, ...args: string[]) => {
	const r = spawnSync(process.execPath, [script, '--root', root, ...args], { encoding: 'utf8' })
	return { code: r.status, out: r.stdout, err: r.stderr }
}

describe('select.mjs', () => {
	it('E1: prints the edges and tests of each referenced criterion as JSON, for a list after a feature name and for --criteria', () => {
		const root = project()
		for (const args of [['demo#R1,R2'], ['--criteria', 'demo#R1,R2'], ['demo#R1,', 'R2?']]) {
			const r = run(root, ...args)
			expect(r.code).toBe(0)
			const json = JSON.parse(r.out)
			expect(json.criteria.map((c: { ref: string }) => c.ref)).toEqual(['demo#R1', 'demo#R2'])
			expect(json.criteria[0].edges.map((e: { id: string }) => e.id)).toEqual(['R1.1', 'R1.2'])
			expect(json.involved).toEqual([
				{ owner: 'demo', kind: 'cases', id: 'a' },
				{ owner: 'demo', kind: 'cases', id: 'b' },
				{ owner: 'demo', kind: 'cases', id: 'c' },
			])
		}
	})
	it('E20: a vitest test carries the pattern its runner selects it by', () => {
		const root = project(
			realization().replace('Tests: demo cases `a`', 'Tests: vitest tests `src/a.test.ts#R1: row %s (x)`'),
		)
		const json = JSON.parse(run(root, 'demo#R1').out)
		const pattern = '(?:^|\\s)R1: row [\\s\\S]*? \\(x\\)(?::|$)'
		expect(json.involved[0]).toEqual({ owner: 'vitest', kind: 'tests', id: 'src/a.test.ts#R1: row %s (x)', pattern })
		expect(json.criteria[0].tests[0].pattern).toBe(pattern)
		expect(json.involved[1]).not.toHaveProperty('pattern')
	})
	it('E5: lists an untraced criterion with no edges, and exits 0', () => {
		const r = run(project(), 'demo#R9', 'ghost#R1')
		expect(r.code).toBe(0)
		expect(JSON.parse(r.out).criteria.map((c: { traced: boolean }) => c.traced)).toEqual([false, false])
	})
	it('E3: --verbose adds the readable form on stderr and leaves stdout as JSON', () => {
		const r = run(project(), 'demo#R1', '--verbose')
		expect(r.err).toContain('R1.1 Council -> demo (demo UC1): demo cases: a, b')
		expect(() => JSON.parse(r.out)).not.toThrow()
	})
	it('E2: a malformed reference is a usage error (exit 2) that prints nothing on stdout', () => {
		const r = run(project(), 'create things')
		expect(r.code).toBe(2)
		expect(r.out).toBe('')
		expect(r.err).toContain('not a project-criterion reference')
	})
	it('E7: --touches prints only the criteria a changed file stands on, and E11 the files no edge covers', () => {
		const r = run(project(), '--touches', 'src/rules/rules.ts', 'docs/x.md')
		expect(r.code).toBe(0)
		expect(JSON.parse(r.out)).toEqual({ touches: ['demo#R1'], unmatched: ['docs/x.md'] })
	})
	it('E18: --touches --edges adds the edges and what matched each', () => {
		const r = run(project(), '--touches', '--edges', 'src/rules/rules.ts', 'docs/x.md')
		expect(r.code).toBe(0)
		expect(JSON.parse(r.out)).toEqual({
			touches: [{ ref: 'demo#R1', edges: [{ id: 'R1.2', via: ['src/rules/rules.ts'] }] }],
			unmatched: ['docs/x.md'],
		})
	})
	it('E10: --touches --piece names the criteria whose edges call the piece', () => {
		const r = run(project(), '--touches', '--piece', 'demo')
		expect(JSON.parse(r.out).touches).toEqual(['demo#R1', 'demo#R2'])
	})
	it('--touches with nothing to look up is a usage error', () => {
		expect(run(project(), '--touches').code).toBe(2)
	})
	it('E13: a malformed edge line fails loudly (exit 1), naming the file and line, in both modes', () => {
		const root = project(realization('- R1.3 (induced) not an edge\n  <!-- ail id: R1.3; sdd.from: src/demo.ts -->\n'))
		for (const args of [['demo#R1'], ['--touches', 'src/rules/rules.ts']]) {
			const r = run(root, ...args)
			expect(r.code).toBe(1)
			expect(r.out).toBe('')
			expect(r.err).toContain('.agents/spec/demo/realization.md:13: not an edge line')
		}
	})
	it('E13: an edge line with no annotation, an annotation the form refuses, and an orphan annotation fail loudly (exit 1)', () => {
		for (const [line, message] of [
			['- R1.3 (induced) demo -> demo: [x](a.md).\n', 'R1.3 has no ail annotation line under it'],
			['- R1.3 (induced) demo -> demo: [x](a.md).\n  <!-- ail id: R1.3; sdd.nope: a -->\n', 'R1.3'],
			['  <!-- ail id: R1.3; sdd.from: src/demo.ts -->\n', 'not an edge line'],
		] as const) {
			const r = run(project(realization(line)), 'demo#R1')
			expect(r.code, line).toBe(1)
			expect(r.out).toBe('')
			expect(r.err).toContain('.agents/spec/demo/realization.md:13:')
			expect(r.err).toContain(message)
		}
	})
	it('this package: its realizations read, so the real project-spec#R7 selects its tests', () => {
		const r = spawnSync(process.execPath, [script, 'project-spec#R7'], {
			encoding: 'utf8',
			cwd: resolve(import.meta.dirname, '../../..'),
		})
		expect(r.status).toBe(0)
		expect(JSON.parse(r.stdout).criteria[0].tests.map((t: { id: string }) => t.id)).toContain('gate-holds')
	})
})
