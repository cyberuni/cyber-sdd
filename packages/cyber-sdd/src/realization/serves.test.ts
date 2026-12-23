import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { parseRealization } from './parse.js'
import { describeServes, serves } from './serves.js'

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

const script = resolve(import.meta.dirname, '../../skills/code-controller/scripts/select.mjs')

const text = `---
metadata:
  ail.implements.spec: ./README.md
---
# Realization: demo

## R1

- R1.1 (induced) Council -> demo: [demo UC1](../../../skills/demo/demo.spec.md#uc1). Tests: demo cases \`a\`.
  <!-- ail id: R1.1; sdd.from: src/demo.ts -->
- R1.2 (induced) demo -> script \`src/sel\`: [sel UC1](../../../src/sel/sel.spec.md#uc1). Tests: vitest tests \`src/sel/sel.test.ts#E1\`, \`src/sel/sel.test.ts#E2\`.
  <!-- ail id: R1.2; sdd.from: src/demo.ts -->

## R2

- R2.1 (induced) demo -> script \`src/sel\`: [sel UC2](../../../src/sel/sel.spec.md#uc2). Tests: vitest tests \`src/sel/sel.test.ts#E2\`.
  <!-- ail id: R2.1; sdd.from: src/demo.ts -->
- R2.2 (induced) demo -> script \`src/sel\`: integration test \`test/flow.test.ts\` \`flow works\`.
  <!-- ail id: R2.2; sdd.from: src/demo.ts -->
`
const realizations = new Map([['demo', parseRealization(text, 'demo')]])
const refs = (q: string) =>
	serves(realizations, [q])[0]?.serves.map((s) => `${s.ref}:${s.edges.map((e) => `${e.id}/${e.via}`).join('+')}`)

describe('the project criteria a piece or a test serves', () => {
	it('E1: a piece serves the criteria whose edges call it', () => {
		expect(refs('demo')).toEqual(['demo#R1:R1.1/callee'])
		expect(refs('src/sel')).toEqual(['demo#R1:R1.2/callee', 'demo#R2:R2.1/callee+R2.2/callee'])
	})
	it('E2: a piece named by its spec file serves the criteria whose edges cite it', () => {
		expect(refs('src/sel/sel.spec.md')).toEqual(['demo#R1:R1.2/cite', 'demo#R2:R2.1/cite'])
		expect(refs('skills/demo/demo.spec.md')).toEqual(['demo#R1:R1.1/cite'])
	})
	it('E3: a test serves the criteria whose edges carry it, by ID, by file, or as skill:case', () => {
		expect(refs('src/sel/sel.test.ts#E2')).toEqual(['demo#R1:R1.2/test', 'demo#R2:R2.1/test'])
		expect(refs('src/sel/sel.test.ts')).toEqual(['demo#R1:R1.2/test file', 'demo#R2:R2.1/test file'])
		expect(refs('demo:a')).toEqual(['demo#R1:R1.1/test'])
		expect(refs('a')).toEqual([])
		expect(refs('test/flow.test.ts#flow works')).toEqual(['demo#R2:R2.2/test'])
	})
	it('E4: a criterion several edges reach is listed once, with each edge', () => {
		expect(refs('src/sel')?.filter((r) => r.startsWith('demo#R2'))).toHaveLength(1)
		expect(describeServes(serves(realizations, ['src/sel']))).toContain('R2.1 by callee, R2.2 by callee')
	})
	describe('the command', () => {
		const project = (body: string) => {
			const root = makeTemp('serves-')
			mkdirSync(join(root, '.agents/spec/demo'), { recursive: true })
			writeFileSync(join(root, '.agents/spec/demo/realization.md'), body)
			return root
		}
		const run = (root: string, ...args: string[]) =>
			spawnSync(process.execPath, [script, '--root', root, '--serves', ...args], { encoding: 'utf8' })
		it('E5: a malformed line fails with the file and line, and prints nothing', () => {
			const r = run(
				project(`${text}\n- R2.3 (induced) nope\n  <!-- ail id: R2.3; sdd.from: src/demo.ts -->\n`),
				'src/sel',
			)
			expect(r.status).toBe(1)
			expect(r.stdout).toBe('')
			expect(r.stderr).toContain('.agents/spec/demo/realization.md:')
		})
		it('E6: no name is a usage error', () => {
			expect(run(project(text)).status).toBe(2)
		})
		it('E7: a name no edge stands on is listed with no criteria, and the command exits 0', () => {
			const r = run(project(text), 'src/sel', 'src/none')
			expect(r.status).toBe(0)
			const out = JSON.parse(r.stdout)
			expect(out.served.map((s: { serves: unknown[] }) => s.serves.length)).toEqual([2, 0])
		})
	})
})

describe('the spec root (Q226 O346)', () => {
	it('E8: an edge of the parent realization cites a file resolved from .agents/spec/', () => {
		const parent =
			'---\nmetadata:\n  ail.implements.spec: ./README.md\n---\n# Realization: parent\n\n## R6\n\n- R6.1 (induced) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1). Tests: sdd cases `a`.\n  <!-- ail id: R6.1; sdd.from: src/demo.ts -->\n'
		const map = new Map([['project-spec', parseRealization(parent, 'project-spec')]])
		expect(serves(map, ['skills/sdd/sdd.spec.md'])[0]?.serves.map((s) => s.ref)).toEqual(['project-spec#R6'])
	})
})
