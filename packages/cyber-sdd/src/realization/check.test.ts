import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { checkRealization } from './check.js'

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

// The front matter each realization opens with, declaring the spec beside it.
const FRONT = '---\nmetadata:\n  ail.implements.spec: ./README.md\n---\n'

const edge = (id: string, tail: string) =>
	`- **${id}** (derived) Council -> piece: [piece UC1](../../../src/piece/piece.spec.md#uc1--do-it). ${tail}\n  <!-- ail sdd.from: src/demo.ts -->\n`

// The titles are built, so this file does not name an edge of its own spec by writing a fixture.
const title = (id: string) => `${'it'}('${id}: works', () => {})\n`

function project(realization: string | undefined, files: Record<string, string> = {}): string {
	const root = makeTemp('check-')
	const all: Record<string, string> = {
		'src/piece/piece.spec.md': '# Piece\n\n### **UC1** — Do it\n',
		'src/piece/piece.test.ts': title('E1') + title('E10'),
		'skills/demo/evals/a/evals.yaml': 'cases:\n  - id: case-a\n',
		...files,
	}
	if (realization !== undefined) all['.agents/spec/demo/realization.md'] = `${FRONT}${realization}`
	for (const [path, text] of Object.entries(all)) {
		mkdirSync(join(root, dirname(path)), { recursive: true })
		writeFileSync(join(root, path), text)
	}
	return root
}

const good = `# Realization: demo\n\n## R1\n\n${edge('R1.1', 'Tests: vitest tests `src/piece/piece.test.ts#E1`.')}${edge('R1.2', 'Tests: demo cases `case-a`.')}\n## R2\n\n${edge('R2.1', 'The script has no piece spec yet.')}`

const kinds = (root: string, ...criteria: string[]) =>
	checkRealization(root, 'demo', criteria).problems.map((p) => `${p.kind}${p.edge ? `:${p.edge}` : ''}`)

describe('check the realization an code Write produced', () => {
	it('E1: a criterion with no section, or a section with no edge, is unrealized', () => {
		const root = project(`${good}\n## R3\n`)
		expect(kinds(root, 'R1', 'R2')).toEqual([])
		expect(kinds(root, 'R1', 'R9', 'R3')).toEqual(['no-section', 'no-edges'])
	})
	it('E2: no file, or a malformed line, is one problem naming the file and line, and nothing else is checked', () => {
		expect(kinds(project(undefined), 'R1')).toEqual(['no-file'])
		const root = project(`${good}\n- **R2.2** (derived) not an edge\n  <!-- ail sdd.from: src/demo.ts -->\n`, {
			'src/piece/piece.spec.md': '',
		})
		const r = checkRealization(root, 'demo', ['R1', 'R9'])
		expect(r.problems).toHaveLength(1)
		expect(r.problems[0]?.kind).toBe('malformed')
		expect(r.problems[0]?.message).toContain('.agents/spec/demo/realization.md:')
	})
	it('E3: a cite to a missing file or a missing heading is a problem; a URL is not judged', () => {
		const spec =
			'- **R1.1** (derived) Council -> piece: [x](../../../src/gone/gone.spec.md).\n  <!-- ail sdd.from: src/demo.ts -->\n'
		expect(kinds(project(`## R1\n\n${spec}`), 'R1')).toEqual(['no-piece-spec:R1.1'])
		const heading =
			'- **R1.1** (derived) Council -> piece: [x](../../../src/piece/piece.spec.md#uc9--other).\n  <!-- ail sdd.from: src/demo.ts -->\n'
		expect(kinds(project(`## R1\n\n${heading}`), 'R1')).toEqual(['no-heading:R1.1'])
		const url =
			'- **R1.1** (derived) Council -> piece: [x](https://example.com/a#b).\n  <!-- ail sdd.from: src/demo.ts -->\n'
		expect(kinds(project(`## R1\n\n${url}`), 'R1')).toEqual([])
	})
	it('code-controller E163: an edge may name a file that has no code spec, by citing the file itself', () => {
		const files = { 'skills/demo/references/demo.run.md': '# Run\n', 'skills/demo/scripts/run.sh': '' }
		const edges = (file: string) =>
			`## R1\n\n- **R1.1** (derived) piece -> run: [run](../../../${file}). Tests: demo cases \`case-a\`.\n  <!-- ail sdd.from: src/demo.ts -->\n- **R1.2** (derived) piece -> script \`skills/demo/scripts/run.sh\`: [run.sh](../../../skills/demo/scripts/run.sh). The script has no piece spec yet.\n  <!-- ail sdd.from: src/demo.ts -->\n`
		expect(kinds(project(edges('skills/demo/references/demo.run.md'), files), 'R1')).toEqual([])
		expect(kinds(project(edges('skills/demo/references/gone.md'), files), 'R1')).toEqual(['no-piece-spec:R1.1'])
	})
	it('E4: a vitest or integration test needs its file and a test titled with the ID', () => {
		const tests = (t: string) => `## R1\n\n${edge('R1.1', t)}`
		expect(kinds(project(tests('Tests: vitest tests `src/piece/piece.test.ts#E1`.')), 'R1')).toEqual([])
		expect(kinds(project(tests('Tests: vitest tests `src/piece/piece.test.ts#E2`.')), 'R1')).toEqual(['no-test:R1.1'])
		expect(
			kinds(project(tests('Tests: vitest tests `src/piece/piece.test.ts#E1`, `src/x.test.ts#E1`.')), 'R1'),
		).toEqual(['no-test-file:R1.1'])
		const integration =
			'## R1\n\n- **R1.1** (derived) Council -> piece: integration test `src/piece/piece.test.ts` `E10`.\n  <!-- ail sdd.from: src/demo.ts -->\n'
		expect(kinds(project(integration), 'R1')).toEqual([])
	})
	it('E4: only the first # of an ID separates the file from the title, so a title may hold one', () => {
		const titled = (title: string) => {
			const root = project(`## R1\n\n${edge('R1.1', `Tests: vitest tests \`src/piece/hash.test.ts#${title}\`.`)}`)
			writeFileSync(join(root, 'src/piece/hash.test.ts'), "it('R171: keeps the id (#732)', () => {})\n")
			return kinds(root, 'R1')
		}
		expect(titled('R171: keeps the id (#732)')).toEqual([])
		expect(titled('R171: keeps the id (#733)')).toEqual(['no-test:R1.1'])
	})
	it('E4: a test written through each, for, skipIf, runIf, or a tagged table is found by the title as written', () => {
		// Built, so this file does not name an edge of its own spec by writing a fixture.
		const written = [
			`IT.each([true, false])('R1: leaves out a folder (root in git: %s)', (inGit) => {})`,
			`IT.skipIf(process.platform === 'win32')(\n\t'R2: judges a linked folder by where it leads',\n\t() => {},\n)`,
			`IT.each\`\n\ta\n\t\${1}\n\`('R3: $a', () => {})`,
			`IT.runIf(true)('R4: run', () => {})`,
			`describe.each([1])('R5: group %i', () => {})`,
		]
			.join('\n')
			.replace(/\bIT\b/g, 'it')
		for (const title of [
			'R1: leaves out a folder (root in git: %s)',
			'R2: judges a linked folder by where it leads',
			'R3',
			'R4: run',
			'R5: group %i',
		]) {
			const root = project(`## R1\n\n${edge('R1.1', `Tests: vitest tests \`src/piece/each.test.ts#${title}\`.`)}`, {
				'src/piece/each.test.ts': written,
			})
			expect(kinds(root, 'R1'), title).toEqual([])
		}
	})
	it('E5: an eval case needs an id in the owner evals', () => {
		const cases = (id: string) => `## R1\n\n${edge('R1.1', `Tests: demo cases \`${id}\`.`)}`
		expect(kinds(project(cases('case-a')), 'R1')).toEqual([])
		expect(kinds(project(cases('case-b')), 'R1')).toEqual(['no-case:R1.1'])
	})
	it('E6: an unknown runner, an owner with no evals, and an outside link are not judged', () => {
		const other = `## R1\n\n${edge('R1.1', 'Tests: bats tests `x.bats#a`.')}${edge('R1.2', 'Tests: nobody cases `c`.')}`
		expect(kinds(project(other), 'R1')).toEqual([])
	})
	it('E7: a new realization with no git history is read from disk', () => {
		const r = checkRealization(project(good), 'demo', ['R1', 'R2'])
		expect(r.ok).toBe(true)
	})
	it('this package: its realizations pass the check, so a real file is not a false alarm', () => {
		const here = resolve(import.meta.dirname, '../..')
		expect(checkRealization(here, 'project-spec', ['R7', 'R30']).problems).toEqual([])
		expect(checkRealization(here, 'implement', ['R100', 'R101', 'R102']).problems).toEqual([])
		expect(checkRealization(here, 'session', ['R47']).problems).toEqual([])
	})
	it('E8: every problem is listed, and the command exits 1 with them, or 0 when clean', () => {
		const run = (root: string, design: string) =>
			spawnSync(process.execPath, [script, '--root', root, '--check', 'demo', '--criteria', design], {
				encoding: 'utf8',
			})
		const bad = project(`${good}\n## R3\n\n${edge('R3.1', 'Tests: demo cases `nope`.')}`)
		const failed = run(bad, 'R1,R3,R8')
		expect(failed.status).toBe(1)
		const out = JSON.parse(failed.stdout)
		expect(out.ok).toBe(false)
		expect(out.problems.map((p: { kind: string }) => p.kind)).toEqual(['no-case', 'no-section'])
		const clean = run(project(good), 'R1,R2')
		expect(clean.status).toBe(0)
		expect(JSON.parse(clean.stdout).ok).toBe(true)
	})
	it('E9: a criterion that is not an ID is a usage error that prints nothing', () => {
		const r = spawnSync(process.execPath, [script, '--root', project(good), '--check', 'demo', '--criteria', 'one'], {
			encoding: 'utf8',
		})
		expect(r.status).toBe(2)
		expect(r.stdout).toBe('')
	})
})

describe('the spec root', () => {
	it('E10: the key project-spec checks .agents/spec/realization.md, with its cites resolved from .agents/spec/', () => {
		const root = project(undefined, {
			'.agents/spec/realization.md':
				FRONT +
				'# Realization: parent\n\n## R6\n\n- **R6.1** (derived) Council -> piece: [piece UC1](../../src/piece/piece.spec.md#uc1--do-it). Tests: vitest tests `src/piece/piece.test.ts#E1`.\n  <!-- ail sdd.from: src/demo.ts -->\n',
		})
		expect(checkRealization(root, 'project-spec', ['R6']).problems).toEqual([])
		expect(checkRealization(root, 'project-spec', ['R7']).problems.map((p) => p.kind)).toEqual(['no-section'])
	})
})
