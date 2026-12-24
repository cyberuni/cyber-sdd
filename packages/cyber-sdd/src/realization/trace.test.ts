import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { checkTrace, checkTraces, projectSpecs } from './trace.js'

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

// A project spec whose Criteria hold R1 to R4 in force, across two subsections; R5 and R6 sit outside it, R6 outside Criteria.
const spec = `<!-- ail 1.0 -->
# Demo

## Use cases

- R6 (directed) not a criterion, since it sits outside Criteria.
  <!-- ail id: R6 -->

## Criteria

### UC*

- R1 (directed) one.
  <!-- ail id: R1 -->
- R2 (induced) two, its text
  wrapped onto a second line.
  <!-- ail id: R2; sdd.from: UC1 -->

### The plugin's use cases

#### UC1

- R3 (assumed) three.
  <!-- ail id: R3 -->
- R4 (tentative) four.
  <!-- ail id: R4 -->

## Open questions

- R7 (directed) not a criterion either.
  <!-- ail id: R7 -->
`

const section = (n: number) =>
	`## R${n}\n\n- R${n}.1 (induced) Council -> piece: [piece UC1](../../../src/piece/piece.spec.md#uc1--do-it).\n  <!-- ail id: R${n}.1; sdd.from: src/demo.ts -->\n\n`

const realization = (graphed: number[], untraced: string) =>
	`---\nmetadata:\n  ail.implements.spec: ./README.md\n---\n# Realization: demo\n\nProse before the first section.\n\n${graphed.map(section).join('')}## Untraced\n\n${untraced}`

function project(files: Record<string, string>): string {
	const root = makeTemp('trace-')
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(join(root, dirname(path)), { recursive: true })
		writeFileSync(join(root, path), text)
	}
	return root
}

const demo = (real: string | undefined, readme: string | null = spec) =>
	project({
		...(readme === null ? {} : { '.agents/spec/demo/README.md': readme }),
		...(real === undefined ? {} : { '.agents/spec/demo/realization.md': real }),
	})

const kinds = (root: string) =>
	checkTrace(root, 'demo').problems.map((p) => `${p.kind}${p.criterion ? `:${p.criterion}` : ''}`)

const good = realization([1, 3], '- R2\n- R4\n')

describe('each criterion in force is graphed or listed untraced (project-spec#R254)', () => {
	it('E1: the criteria in force are the R statements under Criteria, at any depth of its subsections', () => {
		const r = checkTrace(demo(good), 'demo')
		expect(r.inForce).toEqual(['R1', 'R2', 'R3', 'R4'])
		// A statement whose state cannot be read is in force.
		const unread = spec.replace('- R4 (tentative) four.', '- R4 (tentative four.')
		expect(checkTrace(demo(good, unread), 'demo').inForce).toEqual(['R1', 'R2', 'R3', 'R4'])
	})
	it('E1: every statement under Criteria is in force, whatever its state, and one that no longer reads is too', () => {
		const states = ['approved', 'directed', 'tentative', 'induced', 'assumed', 'retired']
		const criteria = states.map((state, i) => `- R${i + 1} (${state}) text.\n  <!-- ail id: R${i + 1} -->`).join('\n')
		const text = `<!-- ail 1.0 -->\n# Demo\n\n## Criteria\n\n${criteria}\n\n## Open questions\n`
		expect(checkTrace(demo(good, text), 'demo').inForce).toEqual(['R1', 'R2', 'R3', 'R4', 'R5', 'R6'])
	})
	it('E2: a section with an edge is a graph, and a section with no edge is not, and is a problem', () => {
		expect(checkTrace(demo(good), 'demo').graphed).toEqual(['R1', 'R3'])
		const empty = good.replace('## Untraced', '## R2\n\n## Untraced').replace('- R2\n', '')
		expect(checkTrace(demo(empty), 'demo').graphed).toEqual(['R1', 'R3'])
		expect(kinds(demo(empty))).toEqual(['no-edge:R2', 'unlisted:R2'])
	})
	it('E3: the untraced list is one "- R<n>" per line under ## Untraced, and nothing else', () => {
		expect(checkTrace(demo(good), 'demo').untraced).toEqual(['R2', 'R4'])
		expect(kinds(demo(realization([1, 2, 3, 4], '')))).toEqual([])
		expect(kinds(demo(realization([1, 2, 3, 4], '').replace('\n## Untraced\n\n', '\n')))).toEqual([])
		for (const bad of [
			'None: every criterion has a graph.\n',
			'- R2: a reason\n- R4\n',
			'- demo#R2\n- R4\n',
			'- R2\n- R2\n- R4\n',
		]) {
			const r = checkTrace(demo(realization([1, 3], bad)), 'demo')
			expect(r.problems.map((p) => p.kind)).toEqual(['malformed'])
		}
	})
	it('E3: the entries of each ## Untraced section list their criteria, down to the next level-2 heading', () => {
		const twice = realization([1, 3], '- R2\n\n## Untraced\n\n- R4\n')
		expect(checkTrace(demo(twice), 'demo')).toMatchObject({ ok: true, untraced: ['R2', 'R4'] })
		expect(kinds(demo(realization([1, 3], '- R2\n\n## Untraced\n\n- R2\n- R4\n')))).toEqual(['malformed'])
	})
	it('E2: the project spec is the one the front matter declares beside the realization, and none declared is malformed', () => {
		expect(kinds(demo(good.replace('./README.md', './spec.md')))).toEqual(['no-spec'])
		expect(kinds(demo(good.replace(/^---[\s\S]*?---\n/, '')))).toEqual(['malformed'])
		expect(kinds(demo(good.replace('## R1\n', '## demo#R1\n')))).toEqual(['malformed'])
		const declared = project({
			'.agents/spec/demo/spec.md': spec,
			'.agents/spec/demo/realization.md': good.replace('./README.md', './spec.md'),
		})
		expect(checkTrace(declared, 'demo')).toMatchObject({ ok: true, graphed: ['R1', 'R3'] })
	})
	it('E2: a realization keyed spec-integrity traces as one keyed spec, and a key that breaks the key rule is malformed', () => {
		const run = (key: string) =>
			checkTrace(demo(good.replace('ail.implements.spec: ', `ail.implements.${key}: `)), 'demo')
		expect(run('spec-integrity')).toMatchObject({ ok: true, graphed: ['R1', 'R3'] })
		expect(run('spec')).toMatchObject({ ok: true, graphed: ['R1', 'R3'] })
		expect(run('Spec_Key').problems.map((p) => p.kind)).toEqual(['malformed'])
	})
	it('E4: a criterion in force that is neither graphed nor listed is a problem', () => {
		const r = checkTrace(demo(realization([1, 3], '- R4\n')), 'demo')
		expect(r.problems.map((p) => p.kind)).toEqual(['unlisted'])
		expect(r.problems[0]?.message).toMatch(/^\.agents\/spec\/demo\/README\.md:\d+: R2 is in force/)
	})
	it('E5: no spec or a malformed line is one problem, and no realization graphs and lists nothing', () => {
		expect(kinds(demo(good, null))).toEqual(['no-spec'])
		expect(kinds(demo(undefined))).toEqual(['unlisted:R1', 'unlisted:R2', 'unlisted:R3', 'unlisted:R4'])
		const r = checkTrace(demo(realization([1], '').replace('## Untraced', '- not an edge\n\n## Untraced')), 'demo')
		expect(r.problems).toHaveLength(1)
		expect(r.problems[0]?.kind).toBe('malformed')
		expect(r.problems[0]?.message).toContain('.agents/spec/demo/realization.md:')
	})
	it('E6: a section or an entry naming a criterion the spec does not hold is a problem', () => {
		const r = checkTrace(demo(realization([1, 3, 5], '- R2\n- R4\n- R6\n')), 'demo')
		expect(r.problems.map((p) => `${p.kind}:${p.criterion}`)).toEqual(['not-in-force:R5', 'not-in-force:R6'])
		expect(r.problems[0]?.message).toContain('does not hold')
		expect(r.problems[1]?.message).toContain('does not hold')
	})
	it('E7: a criterion both graphed and listed is a problem on the entry', () => {
		const r = checkTrace(demo(realization([1, 2, 3], '- R2\n- R4\n')), 'demo')
		expect(r.problems.map((p) => `${p.kind}:${p.criterion}`)).toEqual(['graphed-and-listed:R2'])
		expect(r.problems[0]?.message).toMatch(/realization\.md:\d+: R2 has a collaboration graph/)
	})
	it('E8: every problem is listed, and the command exits 1 with them, or 0 and ok when clean', () => {
		const run = (root: string) =>
			spawnSync(process.execPath, [script, '--root', root, '--trace', 'demo'], { encoding: 'utf8' })
		const failed = run(demo(realization([1, 5], '- R2\n- R1\n')))
		expect(failed.status).toBe(1)
		const out = JSON.parse(failed.stdout)
		expect(out.ok).toBe(false)
		expect(out.problems.map((p: { kind: string }) => p.kind)).toEqual([
			'not-in-force',
			'graphed-and-listed',
			'unlisted',
			'unlisted',
		])
		const clean = run(demo(good))
		expect(clean.status).toBe(0)
		expect(JSON.parse(clean.stdout)).toMatchObject({ ok: true, graphed: ['R1', 'R3'], untraced: ['R2', 'R4'] })
	})
	it('E9: a key that is not a feature key, or more than one key, is a usage error that prints nothing', () => {
		for (const keys of [['Demo#R1'], ['demo', 'project-spec']]) {
			const r = spawnSync(process.execPath, [script, '--root', demo(good), '--trace', ...keys], { encoding: 'utf8' })
			expect(r.status).toBe(2)
			expect(r.stdout).toBe('')
		}
	})
	it('E10: a section holding no edge is a problem on its line, even when the criterion is listed', () => {
		const listed = good.replace('## Untraced', '## R2\n\n## Untraced')
		const r = checkTrace(demo(listed), 'demo')
		expect(r.problems.map((p) => `${p.kind}:${p.criterion}`)).toEqual(['no-edge:R2'])
		expect(r.problems[0]?.message).toMatch(/realization\.md:\d+: the section R2 holds no edge/)
		const retired = good.replace('## Untraced', '## R5\n\n## Untraced')
		expect(kinds(demo(retired))).toEqual(['no-edge:R5', 'not-in-force:R5'])
	})
	it('E11: with no key, every project spec is checked against its own realization, and any problem fails all', () => {
		const root = project({
			'.agents/spec/README.md': spec,
			'.agents/spec/realization.md': realization([1, 3], '- R2\n- R4\n'),
			'.agents/spec/demo/README.md': spec,
			'.agents/spec/demo/realization.md': good,
			'.agents/spec/bare/README.md': spec,
			'.agents/spec/plain/README.md': '# Plain\n\nNo criteria.\n',
			'.agents/spec/governances/notes.md': '# Not a project spec\n',
		})
		expect(projectSpecs(root)).toEqual(['project-spec', 'bare', 'demo', 'plain'])
		const all = checkTraces(root)
		expect(all.ok).toBe(false)
		expect(all.traces.map((t) => [t.feature, t.problems.length])).toEqual([
			['project-spec', 0],
			['bare', 4],
			['demo', 0],
			['plain', 0],
		])
		const run = spawnSync(process.execPath, [script, '--root', root, '--trace'], { encoding: 'utf8' })
		expect(run.status).toBe(1)
		expect(JSON.parse(run.stdout).traces.map((t: { feature: string }) => t.feature)).toEqual([
			'project-spec',
			'bare',
			'demo',
			'plain',
		])
		writeFileSync(join(root, '.agents/spec/bare/realization.md'), realization([1, 2, 3, 4], ''))
		const clean = spawnSync(process.execPath, [script, '--root', root, '--trace'], { encoding: 'utf8' })
		expect(clean.status).toBe(0)
		expect(JSON.parse(clean.stdout).ok).toBe(true)
	})
	it('this package: every project spec passes the check, so its realizations are not a false alarm (check:trace)', () => {
		const here = resolve(import.meta.dirname, '../..')
		expect(checkTraces(here).traces.flatMap((t) => t.problems)).toEqual([])
	})
})
