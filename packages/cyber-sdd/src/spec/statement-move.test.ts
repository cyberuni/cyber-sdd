import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { REGISTRY_FILE, type Registry } from './registry.js'
import { type MoveStatementInput, moveStatement } from './statement-move.js'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const maybe = (path: string) => (existsSync(at(path)) ? get(path) : null)
const stmt = (id: string, ann = '', state = 'decided') =>
	`- **${id}** (${state}) text of ${id}.\n  <!-- ail${ann === '' ? '' : ` ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\nmetadata:\n  ail: "0.1"\n${records}---\n\n# T\n\n## Requirements\n\n${items.join('')}\n## Notes\n\nplain.\n`
const DESIGN = '.agents/spec/README.md'
const OTHER = '.agents/spec/other/README.md'
const FN = 'src/a.spec.md'
const FN2 = 'src/b.spec.md'
const RECORD = '.agents/spec/changes.md'
const OTHER_RECORD = '.agents/spec/other/changes.md'
const IMP = '  ail.imports.spec: ../.agents/spec/README.md\n'
const noHistory = () => []
const registry = (): Registry => JSON.parse(get(REGISTRY_FILE)) as Registry
const retired = (file = DESIGN) => registry().files[file]?.retired ?? []
/** The spec written in the bold form: each ID in bold and no `id` key in any annotation (statement.spec.md E15, E31). */
const boldForm = (text: string) =>
	text
		.replace(/^(\s*- )([A-Z]{1,3}\d+(?:\.\d+)*) \(/gm, '$1**$2** (')
		.replace(/(<!-- ail) id: [A-Z0-9.]+; /g, '$1 ')
		.replace(/(<!-- ail) id: [A-Z0-9.]+ -->/g, '$1 -->')
/** The annotation under the line of a statement, whose ID is bold or bare, or undefined. */
const ann = (id: string, file = DESIGN) => {
	const lines = get(file).split('\n')
	const at = lines.findIndex((l) =>
		new RegExp(`^\\s*- (?:\\*\\*${id.replace('.', '\\.')}\\*\\*|${id.replace('.', '\\.')}) \\(`).test(l),
	)
	return at < 0 ? undefined : /<!--[\s\S]*?-->/.exec(lines[at + 1] ?? '')?.[0]
}
const realization = (...sections: string[]) =>
	`---\nmetadata:\n  ail: "0.1"\n  ail.implements.spec: ./README.md\n---\n\n# Realization\n\n${sections.join('\n')}`

/** The source feature spec: R4 cites R1 and R2 and serves R3; R5 cites R4; R6 stands alone. */
const base = () =>
	put(
		DESIGN,
		spec(
			'',
			stmt('R1'),
			stmt('R2'),
			stmt('R3'),
			stmt('R4', 'from: R1, R2; sdd.serves: R3', 'derived'),
			stmt('R5', 'from: R4', 'derived'),
			stmt('R6'),
		),
	)
/** The destination, a feature spec holding R1 and R2 of its own. */
const child = (records = '') => put(OTHER, spec(records, stmt('R1'), stmt('R2')))
const snapshot = () => ({
	design: get(DESIGN),
	other: get(OTHER),
	fn: get(FN),
	registry: maybe(REGISTRY_FILE),
	record: maybe(RECORD),
	otherRecord: maybe(OTHER_RECORD),
})
const run = (statement = 'R4', to = OTHER, input: Partial<MoveStatementInput> = {}) =>
	moveStatement(root, { statement, to, cwd: root, ...input }, { history: noHistory })
type Refusal = Extract<ReturnType<typeof run>, { moved: false }>
type Done = Extract<ReturnType<typeof run>, { moved: true }>
/** Asserts a refusal that changed no file. */
const refused = (statement = 'R4', to = OTHER, input: Partial<MoveStatementInput> = {}): Refusal => {
	const before = snapshot()
	const r = run(statement, to, input)
	expect(snapshot()).toEqual(before)
	expect(r.moved).toBe(false)
	return r as Refusal
}
const done = (statement = 'R4', to = OTHER, input: Partial<MoveStatementInput> = {}): Done => {
	const r = run(statement, to, input)
	expect(r).toMatchObject({ moved: true })
	return r as Done
}

/** A code spec whose use case, in the form of project-spec R199, cites R4 of the spec through `sdd.serves`. */
const ucSpec = (serves = 'spec#R4') =>
	`---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Use cases\n\n### **UC1** — Keep a note (A1)\n<!-- ail sdd.serves: ${serves} -->\n\n(approved)\n\n- **Trigger:** x.\n`

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'statement-move-'))
	put('package.json', '{}\n')
	base()
	child()
	put(FN, spec(IMP, stmt('E1', 'from: spec#R4'), stmt('E2', 'from: spec#R1')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('move a statement to another spec (spec-integrity#UC25)', () => {
	it('E1: the statement, its annotation, and its record entry are in the destination under its next ID, gone from the source, and the old ID is retired', () => {
		put(RECORD, '# Changes\n\n## R4\n\nSource: the Council.\n\n## R6\n\nSource: elsewhere.\n')
		const r = done('R4', OTHER)
		expect(r).toMatchObject({ id: 'R4', newId: 'R3', destination: `${OTHER}#R3`, file: OTHER, registry: 'created' })
		expect(get(DESIGN)).not.toContain('R4 (derived)')
		expect(get(DESIGN)).not.toContain('ail id: R4;')
		expect(get(OTHER)).toContain('- **R3** (derived) text of R4.')
		expect(ann('R3', OTHER)).toBe('<!-- ail from: project-spec#{R1, R2}; sdd.serves: project-spec#R3 -->')
		expect(get(RECORD)).not.toContain('## R4')
		expect(get(RECORD)).toContain('## R6\n\nSource: elsewhere.')
		// R455: the entry moves under the new ID, with no paragraph added.
		expect(get(OTHER_RECORD)).toMatch(/## R3\n\nSource: the Council\.\n*$/)
		expect(retired()).toContain('R4')
		expect(checkProject(root).failures).toEqual([])
	})

	it('E1: a statement in the bold form is moved under its next ID in the bold form, its annotation with no id key', () => {
		put(DESIGN, boldForm(get(DESIGN)))
		done()
		expect(get(OTHER)).toContain('- **R3** (derived) text of R4.')
		expect(ann('R3', OTHER)).toBe('<!-- ail from: project-spec#{R1, R2}; sdd.serves: project-spec#R3 -->')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E2: a bare citation in the source, and a citation qualified by the source, name the new ID through the key the citing file declares for the destination, an entry added when it declares none', () => {
		put(RECORD, '# Changes\n\n## R5\n\nSource: the Council.\n')
		put(
			FN,
			spec(
				`${IMP}  ail.imports.other: ../.agents/spec/other/README.md\n`,
				stmt('E1', 'from: spec#R4'),
				stmt('E2', 'from: spec#R1'),
			),
		)
		const r = done()
		// the source cites it bare: through a key added for the destination
		expect(ann('R5')).toBe('<!-- ail from: other#R3 -->')
		expect(get(DESIGN)).toContain('  ail.imports.other: ./other/README.md\n')
		expect(r.entries).toContainEqual({ file: DESIGN, record: 'imports', key: 'other', reference: './other/README.md' })
		// a file that declares the key for the destination adds nothing
		expect(ann('E1', FN)).toBe('<!-- ail from: other#R3 -->')
		expect(get(FN).match(/other:/g)).toHaveLength(1)
		expect(r.entries.some((e) => e.file === FN)).toBe(false)
		expect(r.rewritten).toContainEqual({ file: DESIGN, line: 18, list: 'sdd.from', from: 'R4', to: 'other#R3' })
		// the citing statement's record entry gets no paragraph (R455)
		expect(get(RECORD)).not.toContain('through the command')
		expect(checkProject(root).failures).toEqual([])
	})
	it("E3: a citation in the destination's own file becomes the bare new ID, and an item that leaves a braced group leaves the others as they are", () => {
		put(OTHER, spec('  ail.imports.up: ../README.md\n', stmt('R1'), stmt('R2', 'from: up#{R4, R6}')))
		put(
			FN,
			spec(
				`${IMP}  ail.imports.other: ../.agents/spec/other/README.md\n`,
				stmt('E1', 'from: spec#{R1, R4}, other#R1'),
				stmt('E2', 'from: spec#{R1, R4}'),
			),
		)
		const r = done()
		expect(r.newId).toBe('R3')
		expect(ann('R2', OTHER)).toBe('<!-- ail from: up#R6, R3 -->')
		expect(r.entries.some((e) => e.file === OTHER)).toBe(false)
		// an item goes into the first group of its file's key, and the group it left keeps its other members
		expect(ann('E1', FN)).toBe('<!-- ail from: spec#R1, other#{R1, R3} -->')
		expect(ann('E2', FN)).toBe('<!-- ail from: spec#R1, other#R3 -->')
		// the moved statement's own items keep naming what they named, through the key the destination declares
		expect(ann('R3', OTHER)).toBe('<!-- ail from: up#{R1, R2}; sdd.serves: up#R3 -->')
		expect(checkProject(root).failures).toEqual([])
	})
	it("E4: a relative reference or a path read from the citing file's folder that names the statement is written through a key, an entry added", () => {
		put(
			FN2,
			spec(
				'',
				stmt('E1', 'from: ../.agents/spec/README.md#R4'),
				stmt('E2', 'from: ../.agents/spec/README.md#{R1, R4}'),
			),
		)
		const r = done()
		expect(ann('E1', FN2)).toBe('<!-- ail from: other#R3 -->')
		expect(ann('E2', FN2)).toBe('<!-- ail from: ../.agents/spec/README.md#R1, other#R3 -->')
		expect(get(FN2)).toContain('  ail.imports.other: ../.agents/spec/other/README.md\n')
		expect(r.entries).toContainEqual({
			file: FN2,
			record: 'imports',
			key: 'other',
			reference: '../.agents/spec/other/README.md',
		})
		expect(checkProject(root).failures).toEqual([])
	})
	it('E5: an item the statement carries that would not resolve from the destination is written to name what it named, and no record paragraph is added', () => {
		put(
			DESIGN,
			spec(
				'  ail.imports.fn: ../../src/a.spec.md\n  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd\n',
				stmt('R1'),
				stmt('R2'),
				stmt('R3'),
				stmt(
					'R4',
					'from: R1, fn#E1, ../../src/a.spec.md#E2, R2..R3; sdd.decided-by: Council 2026-12-19, cyber-sdd#289 Q1',
					'derived',
				),
			),
		)
		const r = done()
		expect(ann('R3', OTHER)).toBe(
			'<!-- ail from: project-spec#{R1, R2..R3}, a#{E1, E2}; sdd.decided-by: Council 2026-12-19, cyber-sdd#289 Q1 -->',
		)
		const front = get(OTHER).split('---')[1]
		expect(front).toContain('project-spec: ../README.md')
		expect(front).toContain('a: ../../../src/a.spec.md')
		expect(front).toContain('cyber-sdd: https://github.com/cyberuni/cyber-sdd')
		expect(
			r.entries
				.filter((e) => e.file === OTHER)
				.map((e) => `${e.record} ${e.key}`)
				.sort(),
		).toEqual(['imports a', 'imports cyber-sdd', 'imports project-spec'])
		expect(maybe(OTHER_RECORD) ?? '').not.toContain('through the command')
		expect(checkProject(root).failures).toEqual([])
	})

	it("E6: each test name that cites the statement cites the new ID, written as the name's code spec writes it, and a verdicts row follows it", () => {
		// The longer ID a name holds is a statement too, so the check reads the name as valid.
		put('.agents/spec/README.md', `${get('.agents/spec/README.md')}${stmt('R44')}`)
		put(FN2, `---\ntests:\n  - b.test.ts\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n${stmt('E1')}`)
		put(
			'src/b.test.ts',
			[
				"describe('b', () => {",
				"  it('spec#R4: does it', () => {})",
				"  it('spec#R4, spec#R1: both', () => {})",
				"  it('spec#R44: other', () => {})",
				'})',
				'',
			].join('\n'),
		)
		put(
			'.agents/spec/verdicts.md',
			'# Verdicts\n\n| Criterion | Verdict |\n| --- | --- |\n| R4 | holds |\n| R6 | holds |\n',
		)
		const r = done()
		expect(get('src/b.test.ts')).toBe(
			[
				"describe('b', () => {",
				"  it('other#R3: does it', () => {})",
				"  it('other#R3, spec#R1: both', () => {})",
				"  it('spec#R44: other', () => {})",
				'})',
				'',
			].join('\n'),
		)
		expect(r.rewritten).toContainEqual({
			file: 'src/b.test.ts',
			line: 2,
			list: 'test name',
			from: 'spec#R4',
			to: 'other#R3',
		})
		expect(get('.agents/spec/verdicts.md')).toBe(
			'# Verdicts\n\n| Criterion | Verdict |\n| --- | --- |\n| R6 | holds |\n',
		)
		expect(get('.agents/spec/other/verdicts.md')).toBe(
			'# Verdicts: other\n\n| Criterion | Verdict |\n| --- | --- |\n| R3 | holds |\n',
		)
		expect(get(FN2)).toContain('other: ../.agents/spec/other/README.md')
		expect(checkProject(root).failures).toEqual([])
		// a verdict record the destination holds takes the row under its table
		put(
			'.agents/spec/verdicts.md',
			'# Verdicts\n\n| Criterion | Verdict |\n| --- | --- |\n| R5 | holds |\n| R6 | holds |\n',
		)
		put('.agents/spec/other/verdicts.md', '# V\n\n| Criterion | Verdict |\n| --- | --- |\n| R1 | holds |\n\nafter\n')
		done('R5')
		expect(get('.agents/spec/other/verdicts.md')).toBe(
			'# V\n\n| Criterion | Verdict |\n| --- | --- |\n| R1 | holds |\n| R4 | holds |\n\nafter\n',
		)
	})
	it("E7: the realization key, its edge lines, and the annotation items that cite the statement move to the destination's realization, an Untraced line with them", () => {
		put(
			'.agents/spec/realization.md',
			realization(
				'## R4\n\n- **R4.1** (derived) one.\n  <!-- ail from: R4, ../../src/a.spec.md -->\n- **R4.2** (derived) two.\n  <!-- ail from: R4, R1 -->\n',
				'## R5\n\n- **R5.1** (derived) three.\n  <!-- ail from: R5, R4 -->\n',
				'## Untraced\n\n- R6\n',
			),
		)
		put(RECORD, '# Changes\n\n## R4.1\n\nSource: edge.\n\n## R5.1\n\nSource: three.\n')
		const r = done()
		const gone = get('.agents/spec/realization.md')
		expect(gone).not.toContain('R4.1')
		expect(gone).not.toContain('## R4')
		expect(gone).toContain('<!-- ail from: R5, other#R3 -->')
		expect(gone).toContain('  ail.imports.other: ./other/README.md\n')
		const real = get('.agents/spec/other/realization.md')
		expect(real).toContain('  ail.implements.spec: ./README.md\n')
		expect(real).toContain('## R3\n\n- **R3.1** (derived) one.\n  <!-- ail from: R3, a -->')
		expect(real).toContain('- **R3.2** (derived) two.\n  <!-- ail from: R3, project-spec#R1 -->')
		expect(real).toContain('a: ../../../src/a.spec.md')
		expect(get(OTHER_RECORD)).toContain('## R3.1\n\nSource: edge.')
		expect(get(RECORD)).not.toContain('R4.1')
		expect(r.carried).toContain(
			'the realization key R4 of .agents/spec/realization.md as R3 in .agents/spec/other/realization.md',
		)
		expect(checkProject(root).failures).toEqual([])
		// a criterion with no section moves its Untraced line
		done('R6')
		expect(get('.agents/spec/realization.md')).toContain('## Untraced')
		expect(get('.agents/spec/realization.md')).not.toContain('- R6')
		expect(get('.agents/spec/other/realization.md')).toMatch(/## Untraced\n\n- R4\n/)
		expect(checkProject(root).failures).toEqual([])
	})

	it("E8: a code spec's statement moves to another code spec with its decision-graph edge label, its test names, and its verdicts row, under the next E ID", () => {
		const graph = (...edges: string[]) =>
			`## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n  U([Do])\n${edges.map((e) => `  ${e}\n`).join('')}\`\`\`\n\n`
		const fspec = (records: string, tests: string, edges: string[], ...items: string[]) =>
			`---\nmetadata:\n  ail: "0.1"\n${records}tests:\n  - ${tests}\n---\n\n# T\n\n${graph(...edges)}${items.join('')}`
		put(
			FN,
			fspec(
				'',
				'a.test.ts',
				['U -->|E1: one| o1[One]', 'U -->|E2: two| o2[Two]', 'U -->|E3: three| o3[Three]'],
				stmt('E1'),
				stmt('E2', 'from: E1'),
				stmt('E3', 'from: E1, E2'),
			),
		)
		put(
			FN2,
			fspec(
				'  ail.imports.a: ./a.spec.md\n',
				'b.test.ts',
				['U -->|E1: one| o1[One]', 'U -->|E2: two| o2[Two]'],
				stmt('E1', 'from: a#E2'),
				stmt('E2', 'from: a#E3'),
			),
		)
		put('src/a.test.ts', "describe('a', () => {\n  it('E2: does it', () => {})\n  it('E1, E2: both', () => {})\n})\n")
		put('src/b.test.ts', "describe('b', () => {\n  it('a#E2: does it', () => {})\n})\n")
		put('src/a.verdicts.md', '# V\n\n| Criterion | Verdict |\n| --- | --- |\n| E1 | holds |\n| E2 | holds |\n')
		put('src/a.changes.md', '# Changes\n\n## E2\n\nSource: two.\n\n## E3\n\nSource: three.\n')
		const r = moveStatement(root, { statement: `${FN}#E2`, to: FN2, cwd: root }, { history: noHistory })
		expect(r).toMatchObject({ moved: true, id: 'E2', newId: 'E3', destination: `${FN2}#E3`, file: FN2 })
		const a = get(FN)
		expect(a).not.toContain('E2: two')
		expect(a).not.toContain('- E2 (')
		// the statement cited bare in the source is cited through the key for the destination
		expect(ann('E3', FN)).toBe('<!-- ail from: E1, b#E3 -->')
		expect(a).toContain('  ail.imports.b: ./b.spec.md\n')
		const b = get(FN2)
		expect(b).toContain('U -->|E3: two| o3[Two]')
		expect(b).toContain('U -->|E2: two| o2[Two]')
		expect(b).toContain('- **E3** (decided) text of E2.')
		expect(ann('E3', FN2)).toBe('<!-- ail from: a#E1 -->')
		// a citation through the source's key in the destination's own file becomes bare
		expect(ann('E1', FN2)).toBe('<!-- ail from: E3 -->')
		expect(ann('E2', FN2)).toBe('<!-- ail from: a#E3 -->')
		expect(get('src/a.test.ts')).toContain("it('b#E3: does it'")
		expect(get('src/a.test.ts')).toContain("it('E1, b#E3: both'")
		expect(get('src/b.test.ts')).toContain("it('E3: does it'")
		expect(get('src/a.verdicts.md')).not.toContain('| E2 |')
		expect(get('src/b.verdicts.md')).toContain('| E3 | holds |')
		expect(get('src/a.changes.md')).not.toContain('## E2\n\nSource: two.')
		expect(get('src/b.changes.md')).toContain('## E3\n\nSource: two.')
		expect(registry().files[FN]?.retired ?? []).toContain('E2')
		expect(checkProject(root).failures).toEqual([])
	})

	it('E9: a statement or a destination spec that does not exist is named, and no file changes', () => {
		const statement = refused('R99')
		expect(statement).toMatchObject({ reason: 'missing' })
		expect(statement.message).toContain('R99 names no statement')
		const dest = refused('R4', '.agents/spec/nope/README.md')
		expect(dest).toMatchObject({ reason: 'missing', item: '.agents/spec/nope/README.md' })
		expect(dest.message).toContain('.agents/spec/nope/README.md does not exist')
		expect(dest.message).toContain('create-spec')
		mkdirSync(at('.agents/spec/empty'), { recursive: true })
		expect(refused('R4', '.agents/spec/empty')).toMatchObject({ reason: 'missing' })
		expect(refused('', OTHER)).toMatchObject({ reason: 'usage' })
		expect(refused('R4', '')).toMatchObject({ reason: 'usage' })
	})
	it('E8: the row of a decision graph written as a table moves to the table of the destination, and with none there the move is refused', () => {
		const table = `---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Decision graph\n\n| Edge | When |\n| --- | --- |\n| E1 | one |\n| **E2** | two |\n\n## Rest\n\n${stmt('E1')}${stmt('E2')}`
		put(FN, table)
		put(FN2, table)
		done(`${FN}#E2`, FN2)
		expect(get(FN)).not.toContain('E2')
		expect(get(FN2)).toContain('| **E2** | two |\n| **E3** | two |\n')
		expect(checkProject(root).failures).toEqual([])
		put(FN, table)
		put(FN2, spec(IMP, stmt('E1')))
		const r = run(`${FN}#E2`, FN2)
		expect(JSON.stringify(r)).toContain('holds no decision-graph table')
		expect(get(FN)).toBe(table)
	})
	it('E25: the edge of a moved E statement goes into the chart that holds its start node, else the first, and says so', () => {
		const code = (charts: string, items: string) =>
			`---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Decision graph\n\n${charts}## Rest\n\n${items}`
		const chart = (...lines: string[]) =>
			`\`\`\`mermaid\nflowchart TD\n${lines.map((l) => `  ${l}\n`).join('')}\`\`\`\n\n`
		put(FN, code(chart('V([A])', 'V -->|E1: one| o1[One]', 'V -->|E2: two| o2[Two]'), stmt('E1') + stmt('E2')))
		put(
			FN2,
			code(chart('U([Do])', 'U -->|E1: a| a1[A]') + chart('V([A])', 'V -->|E2: b| b1[B]'), stmt('E1') + stmt('E2')),
		)
		done(`${FN}#E2`, FN2)
		expect(get(FN2)).toContain('  V -->|E2: b| b1[B]\n  V -->|E3: two| o2[Two]\n')
		put(FN2, code(chart('U([Do])', 'U -->|E1: a| a1[A]'), stmt('E1')))
		const r = done(`${FN}#E1`, FN2)
		expect(get(FN2)).toMatch(/V -->\|E\d+: one\| o1\[One\]/)
		expect(JSON.stringify(r)).toContain('no chart that declares the node V')
	})
	it('E8: an edge in any form that defines the ID moves with its statement', () => {
		const code = (line: string, items: string) =>
			`---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n  V([A])\n  ${line}\n\`\`\`\n\n## Rest\n\n${items}`
		for (const line of ['V -.->|E2: x| o2[y]', 'V ==>|E2: x| o2[y]', 'V -- E2: x --> o2[y]']) {
			put(FN, code(line, stmt('E1') + stmt('E2')))
			put(FN2, code('V -->|E1: a| a1[A]', stmt('E1')))
			done(`${FN}#E2`, FN2)
			expect(get(FN)).not.toContain('o2[y]')
			// The destination's number grows with each pass, since a retired ID is not used again.
			expect(get(FN2).replace(/E\d+(?=: x)/, 'E2')).toContain(line)
		}
	})

	const codeGraph = (graph: string, items: string) =>
		`---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Decision graph\n\n${graph}\n\n## Rest\n\n${items}`
	const chartOf = (...lines: string[]) => `\`\`\`mermaid\nflowchart TD\n${lines.map((l) => `  ${l}\n`).join('')}\`\`\``
	const dest = () => put(FN2, codeGraph(chartOf('V([A])', 'V -->|E1: a| a1[A]'), stmt('E1')))

	it('E8: only the label is renamed, and the words of a node are left', () => {
		put(FN, codeGraph(chartOf('V([after E3]) -->|E3: x| o3[y]'), stmt('E3')))
		put(FN2, codeGraph(chartOf('V([A])', 'V -->|E1: a| a1[A]'), stmt('E1')))
		done(`${FN}#E3`, FN2)
		expect(get(FN2)).toContain('  V([after E3]) -->|E2: x| o3[y]\n')
	})

	it.each(['.-', '.-x', '.-o'])(
		'E8: the end node of a dotted link closed by %s is renamed when the chart names another by it (spec-integrity#R577)',
		(close) => {
			put(FN, codeGraph(chartOf('V([A])', `V -. E2: x ${close} t`), stmt('E2') + stmt('E3')))
			put(FN2, codeGraph(chartOf('V -->|E1: a| t[z]'), stmt('E1')).replace('V -->', 'V([A])\n  V -->'))
			done(`${FN}#E2`, FN2)
			expect(get(FN2)).toContain(`  V -. E2: x ${close} o2\n`)
		},
	)

	it('E25: a destination with a chart but no decision graph section is refused (spec-integrity#R569)', () => {
		const flow = codeGraph(chartOf('V([A])'), stmt('E1')).replace('## Decision graph', '## Flow')
		put(FN, codeGraph(chartOf('V([A]) -->|E2: x| o2[y]'), stmt('E2') + stmt('E3')))
		put(FN2, flow)
		expect(JSON.stringify(run(`${FN}#E2`, FN2))).toContain('holds no chart')
		expect(get(FN2)).toBe(flow)
	})

	it.each([
		['a line that defines another ID', chartOf('V([A]) -->|E2, E3: x| o2[y]')],
		['a line that holds another edge', chartOf('V([A]) -->|E2: x| o2[y] --> p[z]')],
		['two edges that define the ID', chartOf('V([A]) -->|E2: x| o2[y]', 'V -.->|E2: z| o4[w]')],
		['an edge and a table row', `${chartOf('V([A]) -->|E2: x| o2[y]')}\n\n| Edge | When |\n| --- | --- |\n| E2 | x |`],
	])('E26: %s refuses the move, and no file changes (spec-integrity#R575)', (_, graph) => {
		put(FN, codeGraph(graph, stmt('E2') + stmt('E3')))
		dest()
		expect(refused(`${FN}#E2`, FN2).reason).toBe('form')
	})

	it('E25: the command says which chart the edge went into (spec-integrity#R574)', () => {
		put(FN, codeGraph(chartOf('V([A])', 'V -->|E2: x| o2[y]'), stmt('E2')))
		dest()
		const r = done(`${FN}#E2`, FN2)
		expect(r.carried.join('\n')).toMatch(
			/the edge is in the chart on line \d+ under Decision graph of src\/b\.spec\.md/,
		)
		expect(r.failing).toBeUndefined()
	})

	it('E27: an edge the move leaves failing the check is named, in the source and the destination (spec-integrity#R574)', () => {
		put(FN, codeGraph(chartOf('V([A])', 'V -->|E2: x| o2[y]', 'o2 -->|E3: z| o3[w]'), stmt('E2') + stmt('E3')))
		put(FN2, codeGraph(chartOf('U([A])', 'U -->|E1: a| a1[A]'), stmt('E1')))
		const r = done(`${FN}#E2`, FN2)
		expect(r.failing).toEqual([
			expect.stringMatching(/^src\/a\.spec\.md line \d+, o2 -->\|E3: z\| o3\[w\]: it starts at o2/),
			expect.stringMatching(/^src\/b\.spec\.md line \d+, V -->\|E2: x\| o2\[y\]: it starts at V/),
		])
	})

	it('E27: an edge that already failed in another chart does not hide the one the move breaks', () => {
		put(FN, codeGraph(chartOf('V([A])', 'V -->|E2: x| o2[y]'), stmt('E2')))
		put(
			FN2,
			codeGraph(
				`${chartOf('U([A])', 'U -->|E1: x| q')}\n\n${chartOf('W([A])', 'W --> q2', 'V -->|E3: k| q2')}`,
				stmt('E1') + stmt('E3'),
			),
		)
		expect(done(`${FN}#E2`, FN2).failing).toEqual([expect.stringContaining('V -->|E4: x| o2[y]')])
	})

	it('E25: an end node that is also the start node keeps its name', () => {
		put(FN, codeGraph(chartOf('V([A]) -->|E2: retry| V'), stmt('E2')))
		dest()
		done(`${FN}#E2`, FN2)
		expect(get(FN2)).toContain('  V([A]) -->|E2: retry| V\n')
	})

	it("E25: renaming the end node leaves the start node's words, and a spec's only chart takes an edge declaring its start", () => {
		put(FN, codeGraph(chartOf('V["go --> t"] -->|E2: x| t[y]'), stmt('E2')))
		put(FN2, codeGraph(chartOf('U([A])', 'U -->|E1: a| t[A]'), stmt('E1')))
		const r = done(`${FN}#E2`, FN2)
		expect(get(FN2)).toContain('  V["go --> t"] -->|E2: x| o2[y]\n')
		expect(r.carried.join('\n')).not.toContain('no chart that declares')
	})

	it.each(['V -->|"E2: a | c"| t[y]', 'V -- "E2: go --> t" --> t[y]'])(
		'E25: the end node of %s is renamed, and the label left',
		(line) => {
			put(FN, codeGraph(chartOf('V([A])', line), stmt('E2')))
			put(FN2, codeGraph(chartOf('V([A])', 'V -->|E1: a| t[z]'), stmt('E1')))
			done(`${FN}#E2`, FN2)
			expect(get(FN2)).toContain(`  ${line.replace(/ t\[y\]$/, ' o2[y]')}\n`)
		},
	)

	it('E25: a destination with no chart is refused', () => {
		put(FN, codeGraph(chartOf('V([A])', 'V -->|E2: x| o2[y]'), stmt('E2')))
		put(FN2, codeGraph('- idle', stmt('E1')))
		expect(refused(`${FN}#E2`, FN2).message).toContain('holds no chart')
	})

	it('E29: a moved E statement no edge or row names is named when the destination has a chart (spec-integrity#R574)', () => {
		put(FN, codeGraph(chartOf('V([A])', 'V -->|E3: x| o2[y]'), stmt('E2') + stmt('E3')))
		put(FN2, codeGraph(chartOf('U([A])', 'U -->|E1: a| a1[A]'), stmt('E1')))
		expect(done(`${FN}#E2`, FN2).failing).toEqual(['src/b.spec.md E2: no edge label of the decision graph defines it'])
	})

	it.each([
		['V([A])', 'V -->|E2: x| é[y]', 'V -->|E1: a| é[other]', ' V -->|E2: x| o2[y]\n'],
		['V([A])', 'V -->|E2: x| t[y]', 'V -->|E1: a t b| u', ' V -->|E2: x| t[y]\n'],
		['V([A])', 'V -->|E2: x| b[y]', 'V -->|E1: a| b-c', ' V -->|E2: x| b[y]\n'],
		['V([see t])', 'V -->|E2: x| t[y]', 'V -->|E1: a| t', ' V -->|E2: x| o2[y]\n'],
	])('E25: the end node is matched by its name, not by words (%s, %s, %s)', (start, edge, held, expected) => {
		put(FN, codeGraph(chartOf(start, edge), stmt('E2')))
		put(FN2, codeGraph(chartOf('V([A])', held), stmt('E1')))
		done(`${FN}#E2`, FN2)
		expect(get(FN2)).toContain(expected)
	})

	it('E25: a renamed end node does not take the name of the node its edge starts from', () => {
		put(FN, codeGraph(chartOf('o2([A])', 'o2 -->|E2: x| t[y]'), stmt('E2')))
		put(FN2, codeGraph(chartOf('V([A])', 'V -->|E1: a| t'), stmt('E1')))
		done(`${FN}#E2`, FN2)
		expect(get(FN2)).toContain(' o2 -->|E2: x| o2_2[y]\n')
	})

	it('E29: an accepted departure from a check is not named', () => {
		put(
			FN,
			codeGraph(
				chartOf('V([A])', 'V -->|E3: x| o2[y]'),
				stmt('E2').replace('text of E2.', 'SHP-25: it does not apply.') + stmt('E3'),
			),
		)
		put(FN2, codeGraph(chartOf('U([A])', 'U -->|E1: a| a1[A]'), stmt('E1')))
		expect(done(`${FN}#E2`, FN2).failing).toBeUndefined()
		expect(get(FN2)).toContain('SHP-25')
	})

	it('E28: a state-list item that names the statement is left, and the command says to edit it (spec-integrity#R573)', () => {
		put(FN, codeGraph('- idle to busy: E2', stmt('E2')))
		put(FN2, codeGraph('- idle', stmt('E1')))
		const r = done(`${FN}#E2`, FN2)
		expect(get(FN)).toContain('- idle to busy: E2')
		expect(r.toEdit).toEqual([expect.stringContaining('state-list item')])
	})

	it("E10: a project or feature spec's statement moves only to a project or feature spec of the project tree, and between a project or feature spec and a code spec nothing moves", () => {
		put('docs/README.md', '# Docs\n')
		const outside = refused('R4', 'docs/README.md')
		expect(outside).toMatchObject({ reason: 'not-in-tree', item: 'docs/README.md' })
		expect(outside.message).toContain('no project or feature spec of the project tree')
		const toFn = refused('R4', FN)
		expect(toFn).toMatchObject({ reason: 'kind' })
		expect(toFn.message).toContain('.agents/spec/README.md is a project or feature spec and src/a.spec.md a code spec')
		const fromFn = refused(`${FN}#E1`, OTHER)
		expect(fromFn).toMatchObject({ reason: 'kind' })
		expect(fromFn.message).toContain('src/a.spec.md is a code spec and')
		expect(refused(`${FN}#E1`, 'package.json')).toMatchObject({ reason: 'kind' })
		expect(refused('R4', DESIGN)).toMatchObject({ reason: 'same-spec' })
	})
	it('E11: a statement that holds others, a use case with its extensions or a heading, is refused with what it holds named', () => {
		put(
			DESIGN,
			spec('', '- **R1** (decided) outer.\n  - **R1.1** (decided) inner.\n    <!-- ail -->\n  <!-- ail -->\n'),
		)
		expect(refused(`${DESIGN}#R1`)).toMatchObject({ reason: 'holds', item: 'R1.1' })
		put(
			DESIGN,
			`---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n## Requirements\n\n### **UC1** — over criteria\n<!-- ail -->\n\n(decided)\n\n- **UC1.1** (decided) under.\n  <!-- ail -->\n`,
		)
		expect(refused(`${DESIGN}#UC1`)).toMatchObject({ reason: 'holds', item: 'UC1.1' })
		// an extension alone moves
		put(
			DESIGN,
			spec('', '- **R1** (decided) outer.\n  - **R1.1** (decided) inner.\n    <!-- ail -->\n  <!-- ail -->\n'),
		)
		put(OTHER, spec('', '- **R1** (decided) outer.\n  - **R1.1** (decided) kept.\n    <!-- ail -->\n  <!-- ail -->\n'))
		expect(run(`${DESIGN}#R1.1`)).toMatchObject({ moved: true, newId: 'R1.2' })
		expect(get(OTHER)).toContain('**R1.2** (decided) inner.')
	})
	it('E12: a cited range that has the statement as an end, or holds it between its ends, refuses the move and names the range', () => {
		put(FN, spec(IMP, stmt('E1', 'from: spec#{R3..R5}')))
		const inside = refused()
		expect(inside).toMatchObject({ reason: 'range', item: 'spec#{R3..R5}' })
		put(FN, spec(IMP, stmt('E1', 'from: spec#{R4..R6}')))
		expect(refused()).toMatchObject({ reason: 'range', item: 'spec#{R4..R6}' })
		// a range that holds neither end nor inside is no obstacle
		put(FN, spec(IMP, stmt('E1', 'from: spec#{R1..R3}')))
		expect(run()).toMatchObject({ moved: true })
		expect(ann('E1', FN)).toBe('<!-- ail from: spec#{R1..R3} -->')
	})
	it('E13: a bare ID that more than one statement holds, a key, or a destination named by a key is refused, with the candidates named', () => {
		put(OTHER, spec('', stmt('R1'), stmt('R4')))
		const ambiguous = refused('R4')
		expect(ambiguous).toMatchObject({ reason: 'ambiguous' })
		expect(ambiguous.candidates).toHaveLength(2)
		expect(refused('spec#R4')).toMatchObject({ reason: 'key-name' })
		put(OTHER, spec(''))
		expect(refused('R4', 'other')).toMatchObject({ reason: 'key-name' })
		expect(run(`${DESIGN}#R4`)).toMatchObject({ moved: true })
	})
	it('E14: a destination marked to be removed is refused, with the mark named', () => {
		put(OTHER, '---\nmetadata:\n  ail: "0.1"\n  sdd:\n    removing: gone for good\n---\n\n# T\n\n## Requirements\n\n')
		const r = refused()
		expect(r).toMatchObject({ reason: 'marked-file' })
		expect(r.message).toContain('metadata.sdd.removing: gone for good')
	})
	it('E15: the section it goes under is the one that holds its prefix, the one of its own heading, or the one named, and a destination with none is refused', () => {
		put(OTHER, '---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n## Other\n\nplain.\n')
		const r = refused()
		expect(r).toMatchObject({ reason: 'section' })
		expect(r.message).toContain('name the section')
		expect(refused('R4', OTHER, { section: 'Nope' })).toMatchObject({ reason: 'section' })
		expect(run('R4', OTHER, { section: 'Other' })).toMatchObject({ moved: true, newId: 'R1' })
		expect(get(OTHER)).toContain('## Other\n\nplain.\n\n- **R1** (derived) text of R4.')
		// the heading of its own section is enough
		put(OTHER, '---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n## Notes\n\nplain.\n\n## Requirements\n\nnone yet.\n')
		// the IDs a file used before are never offered again
		const r6 = done('R6')
		expect(r6.newId).toBe('R2')
		expect(get(OTHER)).toContain('## Requirements\n\n- **R2** (decided) text of R6.')
	})
	describe('a use case, and the criteria of one', () => {
		const PARENT = `---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n## Actors\n\n- **A1** (approved) the maintainer.\n  <!-- ail -->\n\n## Use cases\n\n### **UC1** — Keep (A1)\n<!-- ail from: A1 -->\n\n(approved)\n\n- Trigger (approved) kept.\n  <!-- ail -->\n\n### **UC2** — Restore (A1)\n<!-- ail from: A1 -->\n\n(approved)\n\n- Trigger (approved) asked.\n  <!-- ail from: A1 -->\n- Extensions:\n  - **UC2.1** (approved) not found.\n    <!-- ail from: UC2 -->\n\n## Criteria\n\n### UC1\n\n- **R1** (approved) kept.\n  <!-- ail from: UC1 -->\n\n### UC2\n\n- **R2** (approved) back.\n  <!-- ail from: UC2, UC2.1 -->\n- **R3** (approved) told.\n  <!-- ail from: UC2.1 -->\n`
		const KID = `---\nmetadata:\n  ail: "0.1"\n---\n\n# Kid\n\n## Use cases\n\nNone yet.\n\n## Criteria\n\nNone yet.\n`
		beforeEach(() => {
			put(DESIGN, PARENT)
			put(OTHER, KID)
			put(FN, '---\nmetadata:\n  ail: "0.1"\n---\n\n# A\n')
			put(RECORD, '# Changes\n\n## UC2\n\nThe use case.\n\n## UC2.1\n\nThe extension.\n')
		})
		it('E21: a use case moves whole, its fields and extensions with it, and each citation of either names its new ID', () => {
			expect(run('UC2')).toMatchObject({ moved: true, newId: 'UC1', line: 11 })
			expect(get(OTHER)).toContain(
				'## Use cases\n\n### **UC1** — Restore (A1)\n<!-- ail from: project-spec#A1 -->\n\n(approved)\n\n- Trigger (approved) asked.\n  <!-- ail from: project-spec#A1 -->\n- Extensions:\n  - **UC1.1** (approved) not found.\n    <!-- ail from: UC1 -->\n\n## Criteria',
			)
			expect(get(DESIGN)).not.toContain('Restore')
			expect(ann('R2')).toBe('<!-- ail from: other#{UC1, UC1.1} -->')
			expect(ann('R3')).toBe('<!-- ail from: other#UC1.1 -->')
			expect(get(OTHER_RECORD)).toContain('## UC1.1\n\nThe extension.')
			expect(get(RECORD)).not.toContain('The extension.')
			expect(checkProject(root).failures).toEqual([])
		})
		it('E22: a criterion goes in the group of the use case it cites, made when missing, and the last one takes its old group with it', () => {
			run('UC2')
			expect(run('R2')).toMatchObject({ moved: true, newId: 'R1' })
			expect(get(DESIGN)).toContain('### UC2\n\n- **R3**')
			expect(run('R3')).toMatchObject({ moved: true, newId: 'R2' })
			expect(get(OTHER)).toContain(
				'## Criteria\n\n### UC1\n\n- **R1** (approved) back.\n  <!-- ail from: UC1, UC1.1 -->\n- **R2** (approved) told.\n  <!-- ail from: UC1.1 -->\n',
			)
			expect(get(DESIGN)).not.toContain('### UC2')
			expect(retired()).toEqual(expect.arrayContaining(['UC2', 'UC2.1']))
			expect(get(DESIGN)).toContain('### UC1\n\n- **R1**')
			expect(checkProject(root).failures).toEqual([])
		})
		it('E22: a criterion goes at the end of a Criteria whose criteria stand under no heading', () => {
			run('UC2')
			run('R2')
			put(OTHER, get(OTHER).replace('## Criteria\n\n### UC1\n\n', '## Criteria\n\n'))
			expect(run('R3')).toMatchObject({ moved: true, newId: 'R2' })
			expect(get(OTHER)).toMatch(/## Criteria\n\n- \*\*R1\*\* [^\n]*\n[^\n]*\n- \*\*R2\*\* \(approved\) told\.\n/)
			expect(checkProject(root).failures).toEqual([])
		})
		it('E21: a cited range that holds an extension, or a destination with no Use cases, refuses the move', () => {
			put(DESIGN, PARENT.replace('from: UC2, UC2.1', 'from: UC1..UC2'))
			expect(run('UC2')).toMatchObject({ moved: false, reason: 'range' })
			put(DESIGN, PARENT)
			put(OTHER, KID.replace('## Use cases', '## Cases'))
			expect(run('UC2')).toMatchObject({ moved: false, reason: 'section' })
		})
	})
	it('E16: a file another writer changed after it was read stops the write, which names it and writes none', () => {
		const before = snapshot()
		const r = moveStatement(
			root,
			{ statement: 'R4', to: OTHER, cwd: root },
			{ history: noHistory, afterCheck: () => put(FN, `${get(FN)}\nchanged\n`) },
		)
		expect(r).toMatchObject({ moved: false, reason: 'changed' })
		expect(r.moved === false && r.message).toContain('src/a.spec.md changed since it was read')
		expect(get(DESIGN)).toBe(before.design)
		expect(get(OTHER)).toBe(before.other)
		expect(existsSync(at(OTHER_RECORD))).toBe(false)
	})
	it('E17: a failure found before the writes leaves every file, and one during them is reported with the files written', () => {
		put(REGISTRY_FILE, '{not json')
		const reg = refused()
		expect(reg).toMatchObject({ reason: 'registry' })
		expect(reg.message).toContain('registry.json')
		rmSync(at(REGISTRY_FILE))
		let n = 0
		const r = moveStatement(
			root,
			{ statement: 'R4', to: OTHER, cwd: root },
			{
				history: noHistory,
				write: (p, t) => {
					if (++n === 2) throw new Error('disk full')
					writeFileSync(p, t)
				},
			},
		)
		expect(r).toMatchObject({ moved: false, reason: 'partial-write' })
		expect(r.moved === false && r.written).toHaveLength(1)
		expect(r.moved === false && r.message).toContain('not undone')
	})
	it('E18: a move that cannot be completed for one file names it, and no file changes', () => {
		// the citing file's front matter has a `metadata` that is no map, which holds no line for an entry (R446)
		put(
			FN2,
			spec('', stmt('E1', 'from: ../.agents/spec/README.md#R4'))
				.replace('metadata:\n  ail: "0.1"', 'metadata: none')
				.replace('---\n\n# T', '---\n\n<!-- ail 0.1 -->\n\n# T'),
		)
		const r = refused()
		expect(r).toMatchObject({ reason: 'form' })
		expect(r.message).toContain('src/b.spec.md')
		expect(existsSync(at(OTHER_RECORD))).toBe(false)
	})
	it('E19: rules.mjs move-statement gives the result of moveStatement for the same input', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const exec = (...args: string[]) =>
			spawnSync('node', [script, 'move-statement', ...args], { cwd: root, encoding: 'utf8' })
		expect(exec(`${at(DESIGN)}#R4`, at(OTHER), '--record', 'By the Council.').status).toBe(2)
		const ok = exec(`${at(DESIGN)}#R4`, at(OTHER))
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ moved: true, id: 'R4', newId: 'R3' })
		expect(get(OTHER)).toContain('**R3** (derived)')
		const before = get(DESIGN)
		const bad = exec('R99', at(OTHER))
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ moved: false, reason: 'missing' })
		expect(get(DESIGN)).toBe(before)
		expect(exec('R5').status).toBe(2)
	})
	it('E20: a use case of a code spec that cites the moved statement has its sdd.serves item written through the key of the new spec', () => {
		put(FN, ucSpec())
		const r = done()
		expect(r.rewritten).toContainEqual({ file: FN, line: 11, list: 'sdd.serves', from: 'spec#R4', to: 'other#R3' })
		expect(get(FN)).toContain(
			'  ail.imports.spec: ../.agents/spec/README.md\n  ail.imports.other: ../.agents/spec/other/README.md\n',
		)
		expect(get(FN)).toContain('### **UC1** — Keep a note (A1)\n<!-- ail sdd.serves: other#R3 -->\n\n(approved)')
		expect(checkProject(root).failures).toEqual([])
	})
})

describe('move: every range and every verdict row (spec-integrity#UC25)', () => {
	it('E23: a refused move names every range in the way, not only the first (spec-integrity#R485)', () => {
		put(FN, spec(IMP, stmt('E1', 'from: spec#{R3..R5}'), stmt('E2', 'from: spec#{R4..R6}')))
		put(FN2, spec(IMP, stmt('E1', 'from: spec#{R2..R4}')))
		const r = refused()
		expect(r).toMatchObject({ reason: 'range', item: 'spec#{R3..R5}, spec#{R4..R6}, spec#{R2..R4}' })
		for (const range of ['spec#{R3..R5}', 'spec#{R4..R6}', 'spec#{R2..R4}']) expect(r.message).toContain(range)
		expect(r.message).toContain(`${FN}:`)
		expect(r.message).toContain(`${FN2}:`)
	})
	it('E24: every verdict row of the statement goes to the destination under its new ID (spec-integrity#R536)', () => {
		put(
			'.agents/spec/verdicts.md',
			'# Verdicts\n\n| Criterion | Verdict |\n| --- | --- |\n| R4 | holds |\n| R6 | holds |\n\n## Marks\n\n| Criterion | Mark |\n| --- | --- |\n| R4 | thin |\n',
		)
		done()
		expect(get('.agents/spec/verdicts.md')).toBe(
			'# Verdicts\n\n| Criterion | Verdict |\n| --- | --- |\n| R6 | holds |\n\n## Marks\n\n| Criterion | Mark |\n| --- | --- |\n',
		)
		expect(get('.agents/spec/other/verdicts.md')).toBe(
			'# Verdicts: other\n\n| Criterion | Verdict |\n| --- | --- |\n| R3 | holds |\n\n| Criterion | Mark |\n| --- | --- |\n| R3 | thin |\n',
		)
	})
	it('E6: a move leaves a verdict row’s Inputs cell as it was (spec-integrity#R480)', () => {
		put(
			'.agents/spec/verdicts.md',
			'# Verdicts\n\n| Criterion | Verdict | Inputs |\n| --- | --- | --- |\n| R4 | holds | .agents/spec/README.md#R4@abc, R4 |\n| R6 | holds | .agents/spec/README.md#R4@def |\n',
		)
		done()
		expect(get('.agents/spec/verdicts.md')).toContain('| R6 | holds | .agents/spec/README.md#R4@def |')
		expect(get('.agents/spec/other/verdicts.md')).toContain('| R3 | holds | .agents/spec/README.md#R4@abc, R4 |')
		expect(checkProject(root).failures).toEqual([])
	})
})

describe('the test names and verdict rows a move rewrites (spec-integrity#R376, spec-integrity#R387)', () => {
	const code = (test: string, ...items: string[]) =>
		`---\ntests:\n  - ${test}\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n\`\`\`mermaid\nflowchart TD\n  U([Do it])\n${items
			.map((_, i) => `  U -->|E${i + 1}: n| o${i + 1}[N]`)
			.join('\n')}\n\`\`\`\n\n${items.join('')}`
	beforeEach(() => base())

	it('E6: the title itself is rewritten, not the same words written before it on the line', () => {
		put(FN, code('a.test.ts', stmt('E1'), stmt('E2')))
		put(FN2, code('b.test.ts', stmt('E1')))
		put('src/a.test.ts', "it.each([['E2']])('E2', () => {})\n")
		expect(run(`${FN}#E2`, FN2)).toMatchObject({ moved: true })
		expect(get('src/a.test.ts')).toBe("it.each([['E2']])('b#E2', () => {})\n")
	})
	it('E6: a verdicts row written bold moves with its marks', () => {
		put(FN, code('a.test.ts', stmt('E1'), stmt('E2')))
		put(FN2, code('b.test.ts', stmt('E1')))
		put('src/a.verdicts.md', '# V\n\n| Criterion | Verdict |\n| --- | --- |\n| **E2** | holds |\n')
		expect(run(`${FN}#E2`, FN2)).toMatchObject({ moved: true })
		expect(get('src/b.verdicts.md')).toContain('| **E2** | holds |')
		expect(get('src/a.verdicts.md')).not.toContain('E2')
	})
	it('E6: a mention of the ID after other words is rewritten too', () => {
		put(FN, code('a.test.ts', stmt('E1'), stmt('E2')))
		put(FN2, code('b.test.ts', stmt('E1')))
		put('src/a.test.ts', "it('spec-controller E2: does it', () => {})\n")
		expect(run(`${FN}#E2`, FN2)).toMatchObject({ moved: true })
		expect(get('src/a.test.ts')).toBe("it('spec-controller b#E2: does it', () => {})\n")
	})
	it('E6: a member of a braced group whose key would change refuses the move, naming the test file and line', () => {
		child()
		put(FN, code('a.test.ts', stmt('E1', 'from: spec#R1')))
		put('src/a.test.ts', "it('E1: one', () => {})\nit('spec#{R4, R1}: both', () => {})\n")
		const before = snapshot()
		const r = run('R4', OTHER) as Refusal
		expect(r).toMatchObject({ moved: false, reason: 'form' })
		expect(r.message).toContain('src/a.test.ts:2 writes spec#R4 inside a braced group')
		expect(snapshot()).toEqual(before)
	})
})
