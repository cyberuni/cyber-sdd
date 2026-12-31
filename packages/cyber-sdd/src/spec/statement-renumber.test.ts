import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { REGISTRY_FILE, type Registry } from './registry.js'
import { type RenumberInput, renumberStatement } from './statement-renumber.js'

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
const IMP = '  ail.imports.spec: ../.agents/spec/README.md\n'
const DESIGN = '.agents/spec/README.md'
const FN = 'src/a.spec.md'
const RECORD = '.agents/spec/changes.md'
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
/** The spec of most tests: R4 cites R1, R2 and R3; R5 cites R4; R6 stands alone. */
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
const snapshot = () => ({ design: get(DESIGN), fn: get(FN), registry: maybe(REGISTRY_FILE), record: maybe(RECORD) })
const run = (newId: string, statement = 'R4', input: Partial<RenumberInput> = {}) =>
	renumberStatement(root, { statement, newId, cwd: root, ...input }, { history: noHistory })
type Refusal = Extract<ReturnType<typeof run>, { done: false }>
type Done = Extract<ReturnType<typeof run>, { done: true }>
/** Asserts a refusal that changed no file. */
const refused = (newId: string, statement = 'R4', input: Partial<RenumberInput> = {}): Refusal => {
	const before = snapshot()
	const r = run(newId, statement, input)
	expect(snapshot()).toEqual(before)
	expect(r.done).toBe(false)
	return r as Refusal
}
const done = (newId: string, statement = 'R4', input: Partial<RenumberInput> = {}): Done => {
	const r = run(newId, statement, input)
	expect(r).toMatchObject({ done: true })
	return r as Done
}
const realization = (...sections: string[]) =>
	`---\nmetadata:\n  ail: "0.1"\n  ail.implements.spec: ./README.md\n---\n\n# Realization\n\n${sections.join('\n')}`

/** A code spec whose use case, in the form of project-spec R199, cites R2 of the spec through `sdd.serves`. */
const ucSpec = (serves = 'spec#R2') =>
	`---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Use cases\n\n### **UC1** — Keep a note (A1)\n<!-- ail sdd.serves: ${serves} -->\n\n(approved)\n\n- **Trigger:** x.\n`

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'statement-renumber-'))
	put('package.json', '{}\n')
	base()
	put(FN, spec(IMP, stmt('E1', 'from: spec#R4'), stmt('E2', 'from: spec#R1')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('renumber a statement and repair its citers (spec-integrity#UC22)', () => {
	it('E1: a sdd.decided-by item that cites the statement cites the new ID, in a braced group too, and an item that names a decision is left as written', () => {
		put(
			FN,
			spec(
				`${IMP}  ail.imports.repo: https://github.com/o/r\n`,
				stmt('E1', 'sdd.decided-by: spec#R4, repo#388 {Q57}'),
				stmt('E2', 'sdd.decided-by: spec#{R1, R4}'),
			),
		)
		const r = done('R9')
		expect(r.rewritten).toContainEqual(
			expect.objectContaining({ list: 'sdd.decided-by', from: 'spec#R4', to: 'spec#R9' }),
		)
		expect(ann('E1', FN)).toBe('<!-- ail sdd.decided-by: spec#R9, repo#388 {Q57} -->')
		expect(ann('E2', FN)).toBe('<!-- ail sdd.decided-by: spec#{R1, R9} -->')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E1: the statement carries the new ID in its line, annotation, and record entry, a citer cites the new ID with no record paragraph, and the old ID is retired', () => {
		put(RECORD, '# Changes\n\n## R4\n\nSource: the Council.\n\n## R6\n\nSource: elsewhere.\n')
		const r = done('R9', 'R4')
		expect(r).toMatchObject({ id: 'R4', newId: 'R9', file: DESIGN, registry: 'created' })
		expect(r.rewritten).toContainEqual({ file: DESIGN, line: 18, list: 'sdd.from', from: 'R4', to: 'R9' })
		const design = get(DESIGN)
		expect(design).toContain('- **R9** (derived) text of R4.')
		expect(design).not.toContain('- R4 (')
		expect(ann('R9')).toBe('<!-- ail from: R1, R2; sdd.serves: R3 -->')
		expect(ann('R5')).toBe('<!-- ail from: R9 -->')
		const record = get(RECORD)
		expect(record).not.toContain('## R4\n')
		// R292: the entry moves under the new ID, and no paragraph is added to it or to a citer.
		expect(record).toContain('## R9\n\nSource: the Council.\n\n## R6\n\nSource: elsewhere.')
		expect(record).not.toContain('through the command')
		expect(retired()).toEqual(['R4'])
		expect(registry().files[DESIGN]?.statements.R9).toBeDefined()
		expect(checkProject(root).failures).toEqual([])
	})
	it('E1: a statement already in the bold form is renumbered and stays so, each citer cites the new ID with no id key', () => {
		put(DESIGN, boldForm(get(DESIGN)))
		done('R9')
		expect(get(DESIGN)).toContain('- **R9** (derived) text of R4.\n  <!-- ail from: R1, R2; sdd.serves: R3 -->')
		expect(ann('R5')).toBe('<!-- ail from: R9 -->')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E2: a citer in a code spec or another spec cites the new ID through the key it already uses', () => {
		put(
			'src/b.spec.md',
			spec('  ail.imports.d: ../.agents/spec/README.md\n', stmt('E1', 'from: d#R4; sdd.serves: d#R4')),
		)
		const r = done('R9')
		expect(ann('E1', FN)).toBe('<!-- ail from: spec#R9 -->')
		expect(ann('E1', 'src/b.spec.md')).toBe('<!-- ail from: d#R9; sdd.serves: d#R9 -->')
		expect(r.rewritten.map((x) => x.file)).toEqual([DESIGN, FN, 'src/b.spec.md', 'src/b.spec.md'])
		expect(maybe('src/b.changes.md')).toBeNull()
		expect(checkProject(root).failures).toEqual([])
	})
	it('E3: for an E ID of a code spec, the decision-graph edge label that defines it carries the new ID', () => {
		put(
			FN,
			`---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n  U([Do it])\n  U -->|E1: one| o1[One]\n  U -->|E2: two| o2[Two]\n\`\`\`\n\n${stmt('E1')}${stmt('E2')}`,
		)
		const r = done('E7', `${FN}#E2`)
		const text = get(FN)
		expect(text).toContain('U -->|E7: two| o2[Two]')
		expect(text).toContain('U -->|E1: one| o1[One]')
		expect(text).not.toContain('|E2')
		expect(r.renamed).toContain(`the decision-graph edge label E2 in ${FN}:15`)
		expect(retired(FN)).toEqual(['E2'])
		expect(checkProject(root).failures).toEqual([])
	})
	it('E3: the row of a decision graph written as a table carries the new ID', () => {
		put(
			FN,
			`---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Decision graph\n\n| Edge | When |\n| --- | --- |\n| E1 | one |\n| **E2** | two |\n\n## Rest\n\n${stmt('E1')}${stmt('E2')}`,
		)
		done('E7', `${FN}#E2`)
		expect(get(FN)).toContain('| **E7** | two |')
		expect(get(FN)).toContain('| E1 | one |')
		expect(checkProject(root).failures).toEqual([])
	})
	const codeGraph = (graph: string, items: string) =>
		`---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Decision graph\n\n${graph}\n\n## Rest\n\n${items}`

	it('E3: every edge form that defines the ID is renamed, each label of a line keeping its own list', () => {
		const graph =
			'```mermaid\nflowchart TD\n  U([Do it]) -->|E1, E2.1: one| o1[E2.1 kept] -->|E3: two| o2[y]\n  U -.->|E2.1: three| o3[y]\n  U ==>|E2.1: four| o4[y]\n  U -- E2.1: five --> o5[y]\n```'
		put(FN, codeGraph(graph, stmt('E1') + stmt('E2.1') + stmt('E3')))
		done('E2.7', `${FN}#E2.1`)
		expect(get(FN)).toContain('U([Do it]) -->|E1, E2.7: one| o1[E2.1 kept] -->|E3: two| o2[y]')
		expect(get(FN)).toContain('U -.->|E2.7: three| o3[y]')
		expect(get(FN)).toContain('U ==>|E2.7: four| o4[y]')
		expect(get(FN)).toContain('U -- E2.7: five --> o5[y]')
	})

	it('E22: an item that wraps, or that opens with a bold name, is found', () => {
		put(FN, codeGraph('- **idle** (start): to busy\n  when E2\n- busy', stmt('E2')))
		expect(done('E7', `${FN}#E2`).toEdit).toEqual([expect.stringContaining('state-list item on line')])
	})

	it('E22: a numbered item and a later paragraph of an item are found', () => {
		put(FN, codeGraph('1) idle to busy: E2\n\n- busy\n\n  back on E2', stmt('E2')))
		expect(done('E7', `${FN}#E2`).toEdit).toHaveLength(2)
	})

	it('E22: a state-list item that names the statement is left, and the command says to edit it (spec-integrity#R573)', () => {
		put(FN, codeGraph('- idle to busy: E2', stmt('E2')))
		const r = done('E7', `${FN}#E2`)
		expect(get(FN)).toContain('- idle to busy: E2')
		expect(r.toEdit).toEqual([expect.stringContaining('state-list item')])
	})

	it("E4: a new ID in use in the statement's spec file, or used there before and removed, is refused", () => {
		const held = refused('R6')
		expect(held).toMatchObject({ reason: 'in-use' })
		expect(held.message).toContain('R6 is held by')
		// the same ID in another spec file is no obstacle
		put('src/b.spec.md', spec('', stmt('R9')))
		expect(run('R9')).toMatchObject({ done: true })
		// R4 was retired by the renumbering: it is never taken again
		const again = refused('R4', `${DESIGN}#R9`)
		expect(again).toMatchObject({ reason: 'used-before' })
		// the history of the file counts as the registry does
		put(DESIGN, get(DESIGN))
		const r = renumberStatement(root, { statement: 'R5', newId: 'R20', cwd: root }, { history: () => ['R20'] })
		expect(r).toMatchObject({ done: false, reason: 'used-before' })
	})
	it('E5: an ID that is an end of a cited range is refused, the range named, and no file changes', () => {
		put(
			DESIGN,
			spec('', stmt('R1'), stmt('R2'), stmt('R3'), stmt('R4'), stmt('R5'), stmt('R7', 'from: R1..R5', 'derived')),
		)
		expect(refused('R9', 'R5')).toMatchObject({ reason: 'range', item: 'R1..R5' })
		expect(refused('R9', 'R1')).toMatchObject({ reason: 'range' })
		// a braced group names the range as written
		put(FN, spec(IMP, stmt('E1', 'from: spec#{R1..R5, R4}', 'derived')))
		expect(refused('R9', 'R5').item).toBe('R1..R5')
	})
	it('E6: an ID inside a cited range without being an end leaves the range as it is, and the check reports it valid', () => {
		put(
			DESIGN,
			spec('', stmt('R1'), stmt('R2'), stmt('R3'), stmt('R4'), stmt('R5'), stmt('R7', 'from: R1..R5', 'derived')),
		)
		const r = done('R60', 'R3')
		expect(r.rewritten).toEqual([])
		expect(ann('R7')).toBe('<!-- ail from: R1..R5 -->')
		expect(get(DESIGN)).toContain('- **R60** (decided) text of R3.')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E7: an old ID that does not exist, a key, an ambiguous bare ID, and a line with no ID are refused and name what is wrong', () => {
		expect(refused('R9', 'R99')).toMatchObject({ reason: 'missing' })
		expect(refused('R9', 'spec#R4').reason).toBe('key-name')
		expect(refused('R9', '.agents/nothing.md#R4').reason).toBe('missing')
		expect(refused('R9', 'R1 Trigger').reason).toBe('missing')
		put(FN, spec(IMP, stmt('R4'), stmt('E1')))
		const amb = refused('R9', 'R4')
		expect(amb).toMatchObject({ reason: 'ambiguous' })
		expect(amb.candidates).toHaveLength(2)
		// named by its path, it is renumbered
		expect(run('R9', `${FN}#R4`)).toMatchObject({ done: true, id: 'R4', file: FN })
		expect(refused('', 'R5').reason).toBe('usage')
	})
	it('E8: a new ID of another prefix, of another level, or naming a place in another spec is refused', () => {
		expect(refused('E9').message).toContain('another prefix')
		expect(refused('R9.1').reason).toBe('prefix')
		expect(refused('9').reason).toBe('usage')
		expect(refused('nine').reason).toBe('usage')
		const other = refused(`${FN}#R9`)
		expect(other).toMatchObject({ reason: 'other-spec' })
		expect(other.message).toContain(FN)
		expect(refused('spec#R9').reason).toBe('key-name')
		// the path of its own spec file is fine
		expect(run(`${DESIGN}#R9`)).toMatchObject({ done: true, newId: 'R9' })
		// an extension keeps its use case
		put(
			DESIGN,
			`${spec('', stmt('R1'))}\n## Use cases\n\n### **UC1** — Do it (A1)\n<!-- ail from: R1 -->\n\n(derived)\n\n- Extensions:\n  - **UC1.1** (derived) one.\n    <!-- ail from: R1 -->\n`,
		)
		expect(refused('UC2.1', 'UC1.1').reason).toBe('prefix')
		expect(run('UC1.4', 'UC1.1')).toMatchObject({ done: true })
	})
	it('E9: a new ID that is the old ID is reported and nothing changes', () => {
		const r = refused('R4')
		expect(r).toMatchObject({ reason: 'unchanged' })
		expect(r.message).toContain('already has the ID R4')
		expect(refused(`${DESIGN}#R4`).reason).toBe('unchanged')
	})
	it('E10: a use case that holds extensions, or a statement that holds others, is refused and names what it holds', () => {
		const uc =
			'### **UC1** — Do it (A1)\n<!-- ail from: R1 -->\n\n(derived)\n\n- Extensions:\n  - **UC1.1** (derived) one.\n    <!-- ail from: R1 -->\n  - **UC1.2** (derived) two.\n    <!-- ail from: R1 -->\n\n### Next\n\n'
		put(DESIGN, `${spec('', stmt('R1'))}\n## Use cases\n\n${uc}`)
		const r = refused('UC5', 'UC1')
		expect(r).toMatchObject({ reason: 'holds', item: 'UC1.1, UC1.2' })
		expect(r.message).toContain('UC1.1, UC1.2')
		// an extension alone is renumbered
		expect(run('UC1.3', 'UC1.2')).toMatchObject({ done: true })
		expect(get(DESIGN)).toContain('**UC1.3** (derived) two.')
		put(DESIGN, spec('', '- **R1** (decided) outer.\n  - **R2** (decided) inner.\n    <!-- ail -->\n  <!-- ail -->\n'))
		expect(refused('R9', 'R1')).toMatchObject({ reason: 'holds', item: 'R2' })
	})
	it('E11: the realization key, its edge lines, the annotation items that cited the ID, the Untraced line, and the verdicts row carry the new ID', () => {
		put(
			'.agents/spec/realization.md',
			realization(
				'## R4\n\n- **R4.1** (derived) one.\n  <!-- ail from: R4, ../../src/a.spec.md -->\n- **R4.2** (derived) two.\n  <!-- ail from: ../../src/a.spec.md -->\n',
				'## R5\n\n- **R5.1** (derived) three.\n  <!-- ail from: R5, R4 -->\n',
				'## Untraced\n\n- R3\n',
			),
		)
		put(
			'.agents/spec/verdicts.md',
			'# Verdicts\n\n| Criterion | Verdict |\n| --- | --- |\n| R4 | holds |\n| R6 | holds |\n',
		)
		put(RECORD, '# Changes\n\n## R4.1\n\nSource: edge.\n')
		const r = done('R9')
		const real = get('.agents/spec/realization.md')
		expect(real).toContain('## R9\n\n- **R9.1** (derived) one.\n  <!-- ail from: R9, ../../src/a.spec.md -->')
		expect(real).toContain('- **R9.2** (derived) two.\n  <!-- ail from: ../../src/a.spec.md -->')
		expect(real).toContain('<!-- ail from: R5, R9 -->')
		expect(real).toContain('## Untraced\n\n- R3\n')
		expect(real).not.toContain('R4')
		expect(get('.agents/spec/verdicts.md')).toBe(
			'# Verdicts\n\n| Criterion | Verdict |\n| --- | --- |\n| R9 | holds |\n| R6 | holds |\n',
		)
		expect(r.renamed).toEqual(
			expect.arrayContaining([
				'the verdicts row of R4 in .agents/spec/verdicts.md',
				'the realization key R4 in .agents/spec/realization.md',
			]),
		)
		// a criterion with no section keeps its Untraced line under the new ID
		done('R8', 'R3')
		expect(get('.agents/spec/realization.md')).toContain('## Untraced\n\n- R8\n')
		expect(get(RECORD)).toContain('## R9.1\n\nSource: edge.')
		expect(get(RECORD)).not.toContain('through the command')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E12: each test name of a test file a code spec lists that cites the ID cites the new ID, and a verdicts row of a code spec follows', () => {
		put(
			FN,
			`---\ntests:\n  - a.test.ts\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n${stmt('E1')}${stmt('E2')}${stmt('E3')}${stmt('E10')}`,
		)
		put(
			'src/a.test.ts',
			[
				"describe('a', () => {",
				"  it('E1: does it', () => {})",
				"  it('E1, E2: does both', () => {})",
				"  it('E3 and E1: other', () => {})",
				"  it('E10: another', () => {})",
				'})',
				'',
			].join('\n'),
		)
		put('src/a.verdicts.md', '# V\n\n| Criterion | Verdict |\n| --- | --- |\n| E1 | holds |\n| E2 | holds |\n')
		const r = done('E7', `${FN}#E1`)
		expect(get('src/a.test.ts')).toBe(
			[
				"describe('a', () => {",
				"  it('E7: does it', () => {})",
				"  it('E7, E2: does both', () => {})",
				"  it('E3 and E7: other', () => {})",
				"  it('E10: another', () => {})",
				'})',
				'',
			].join('\n'),
		)
		expect(r.rewritten).toContainEqual({ file: 'src/a.test.ts', line: 2, list: 'test name', from: 'E1', to: 'E7' })
		expect(get('src/a.verdicts.md')).toContain('| E7 | holds |')
		expect(get('src/a.verdicts.md')).not.toContain('| E1 |')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E12: a test name after each or skipIf is rewritten on its own line', () => {
		put(FN, `---\ntests:\n  - a.test.ts\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n${stmt('E1')}`)
		const test = (id: string) =>
			[
				`it.each([1])('${id}: row %i', () => {})`,
				'it.skipIf(false)(',
				`  '${id}: skips',`,
				'  () => {},',
				')',
				'',
			].join('\n')
		put('src/a.test.ts', test('E1'))
		const r = done('E7', `${FN}#E1`)
		expect(get('src/a.test.ts')).toBe(test('E7'))
		expect(r.rewritten).toContainEqual({ file: 'src/a.test.ts', line: 3, list: 'test name', from: 'E1', to: 'E7' })
	})
	it('E13: an item keeps its place and its group, in the lists of the statements that cite the ID', () => {
		put('src/b.spec.md', spec('', stmt('E1'), stmt('E2')))
		put(
			FN,
			spec(
				`${IMP}  ail.imports.b: ./b.spec.md\n`,
				stmt('E1', 'from: spec#{R1, R4}, b#E1', 'derived'),
				stmt('E2', 'from: spec#R3, b#E2; sdd.serves: spec#R4'),
			),
		)
		done('R9')
		expect(ann('E1', FN)).toBe('<!-- ail from: spec#{R1, R9}, b#E1 -->')
		expect(ann('E2', FN)).toBe('<!-- ail from: spec#R3, b#E2; sdd.serves: spec#R9 -->')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E14: a use case field bullet that cites the ID is rewritten, its paragraph in the use case entry (spec-integrity#R402)', () => {
		put(
			DESIGN,
			`${spec('', stmt('R1'), stmt('R2'))}\n## Use cases\n\n### **UC1** — Do it (A1)\n<!-- ail from: R1 -->\n\n(derived)\n\n- Success (derived) it is done.\n  <!-- ail from: R2, R1 -->\n`,
		)
		put(FN, spec(IMP, stmt('E1')))
		done('R9', 'R2')
		expect(get(DESIGN)).toContain('<!-- ail from: R9, R1 -->')
		expect(maybe(RECORD) ?? '').not.toContain('through the command')
		expect(refused('R9', 'UC1 Success').reason).toBe('usage')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E15: a reference that is invalid elsewhere in the spec set does not block the renumbering, and the check goes on reporting it', () => {
		put(FN, spec(IMP, stmt('E1', 'from: spec#R4'), stmt('E2', 'from: spec#R77')))
		expect(run('R9')).toMatchObject({ done: true })
		expect(ann('E1', FN)).toBe('<!-- ail from: spec#R9 -->')
		expect(
			checkProject(root)
				.failures.map((f) => f.message)
				.join(),
		).toContain('R77')
	})
	it('E16: a file another writer changed after it was read stops the write, which names it and writes none', () => {
		const before = snapshot()
		const r = renumberStatement(
			root,
			{ statement: 'R4', newId: 'R9', cwd: root },
			{ history: noHistory, afterCheck: () => put(FN, `${get(FN)}\nchanged\n`) },
		)
		expect(r).toMatchObject({ done: false, reason: 'changed' })
		expect(r.done === false && r.message).toContain('src/a.spec.md changed since it was read')
		expect(get(DESIGN)).toBe(before.design)
		expect(existsSync(at(RECORD))).toBe(false)
	})
	it('E17: a failure found before the writes leaves every file, and one during them is reported with the files written', () => {
		put(REGISTRY_FILE, '{not json')
		const reg = refused('R9')
		expect(reg).toMatchObject({ reason: 'registry' })
		expect(reg.message).toContain('registry.json')
		rmSync(at(REGISTRY_FILE))
		let n = 0
		const r = renumberStatement(
			root,
			{ statement: 'R4', newId: 'R9', cwd: root },
			{
				history: noHistory,
				write: (p, t) => {
					if (++n === 2) throw new Error('disk full')
					writeFileSync(p, t)
				},
			},
		)
		expect(r).toMatchObject({ done: false, reason: 'partial-write' })
		expect(r.done === false && r.written).toHaveLength(1)
		expect(r.done === false && r.message).toContain('not undone')
	})
	it('E18: rules.mjs renumber gives the result of renumberStatement for the same input', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const exec = (...args: string[]) =>
			spawnSync('node', [script, 'renumber', ...args], { cwd: root, encoding: 'utf8' })
		expect(exec(`${at(DESIGN)}#R4`, 'R9', '--record', 'By the Council.').status).toBe(2)
		const ok = exec(`${at(DESIGN)}#R4`, 'R9')
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ done: true, id: 'R4', newId: 'R9' })
		expect(get(DESIGN)).toContain('**R9** (derived)')
		const before = get(DESIGN)
		const bad = exec('R5', 'R6')
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ done: false, reason: 'in-use' })
		expect(get(DESIGN)).toBe(before)
		expect(exec('R5').status).toBe(2)
	})
	it('E19: a line address names the statement to renumber when its file holds its ID twice, and a line with no ID is refused', () => {
		put(
			DESIGN,
			spec(
				'',
				stmt('R1'),
				stmt('R2'),
				stmt('R2', 'from: R1'),
				'(derived) Opens with its state.\n  <!-- ail from: R1 -->\n',
			),
		)
		const idle = refused('R7', `${at(DESIGN)}:16`)
		expect(idle.message).toContain('no statement with an ID')
		expect(refused('R7', `${at(DESIGN)}:8`).message).toContain('is no statement line')
		const r = done('R7', `${at(DESIGN)}:14`)
		expect(r.done).toBe(true)
		expect(ann('R7')).toBe('<!-- ail from: R1 -->')
		expect(get(DESIGN)).toContain('- **R7** (decided) text of R2.')
		expect(get(DESIGN)).toContain('- **R2** (decided) text of R2.')
	})
	it('E20: a use case of a code spec that cites the statement has its sdd.serves rewritten, and renumbering the use case writes its heading and its entry', () => {
		put(FN, ucSpec())
		put('src/a.changes.md', '# Changes\n\n## UC1\n\nRecord before 2026-12-20: the heading.\n')
		const r = done('R7', 'R2')
		expect(r.rewritten).toContainEqual({ file: FN, line: 11, list: 'sdd.serves', from: 'spec#R2', to: 'spec#R7' })
		expect(get(FN)).toContain('### **UC1** — Keep a note (A1)\n<!-- ail sdd.serves: spec#R7 -->\n\n(approved)')
		const uc = done('UC9', `${at(FN)}#UC1`)
		expect(uc).toMatchObject({ id: 'UC1', newId: 'UC9' })
		expect(get(FN)).toContain('### **UC9** — Keep a note (A1)\n<!-- ail sdd.serves: spec#R7 -->\n\n(approved)')
		expect(get('src/a.changes.md')).toContain('## UC9\n\nRecord before 2026-12-20: the heading.')
		expect(get('src/a.changes.md')).not.toContain('## UC1\n')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E2: a parent that cites its own statement keeps the citation when a child renumbers its statement of the same ID', () => {
		const child = '.agents/spec/feat/README.md'
		put(DESIGN, spec('', stmt('R1'), stmt('R2', 'from: R1')))
		put(child, spec('', stmt('R1'), stmt('R3', 'from: R1')))
		const parent = get(DESIGN)
		const r = done('R7', `${at(child)}#R1`)
		expect(r.rewritten.map((c) => c.file)).toEqual([child])
		expect(get(DESIGN)).toBe(parent)
		expect(get(child)).toContain('from: R7')
	})
})

describe('renumber: verdict rows (spec-integrity#UC22)', () => {
	const rows = (a: string, b: string) =>
		`# Verdicts\n\n| Criterion | Verdict | Inputs |\n| --- | --- | --- |\n| ${a} | holds | .agents/spec/README.md#R4@abc, R4 |\n| R6 | holds | .agents/spec/README.md#R4@def |\n\n## Coverage marks\n\n| Criterion | Mark | Inputs |\n| --- | --- | --- |\n| ${b} | thin | R4 |\n`
	it('E11: a renumber takes every verdict row of the ID and leaves each Inputs cell as it was (spec-integrity#R536, spec-integrity#R480)', () => {
		put('.agents/spec/verdicts.md', rows('R4', 'R4'))
		done('R9')
		expect(get('.agents/spec/verdicts.md')).toBe(rows('R9', 'R9'))
	})
	it('E21: the findings of an open review of the spec name the new ID, and nothing else of the review changes', () => {
		const review = (id: string) =>
			`# Verdicts\n\n| Criterion | Verdict | Inputs |\n| --- | --- | --- |\n\n## Review rounds\n\n| Spec | Findings | Left | Council | Found |\n| --- | --- | --- | --- | --- |\n| README.md | 1 | [case] ${id}, R6: C4 a \\| b, unlike R40 and x#R4 | #9 R4 | [case] ${id}: C4 a |\n| other.md | 1 | [case] R4: C4 a | | |\n\n## Readiness\n\n| Spec | Left |\n| --- | --- |\n| README.md | R4 |\n`
		put('.agents/spec/verdicts.md', review('R4'))
		done('R9')
		expect(get('.agents/spec/verdicts.md')).toBe(review('R9'))
	})
})

describe('the test names and verdict rows a renumbering rewrites (spec-integrity#R370, spec-integrity#R387)', () => {
	const code = (items = `${stmt('E1')}${stmt('E2')}`) =>
		`---\ntests:\n  - a.test.ts\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n${items}`
	const lines = (...l: string[]) => `${l.join('\n')}\n`
	const renumber = () => done('E7', `${FN}#E1`)
	beforeEach(() => base())

	it('E12: the title itself is rewritten, not the same words written before it on the line, and over several lines', () => {
		put(FN, code())
		const source = (id: string) =>
			lines(
				"it.each([['E1']])('E1', () => {})",
				`it.each([['(E1)']])('(E1) row', () => {})`,
				`const s = 'E1: x'; it('E1: x', () => {})`,
				'it(`over two',
				`lines (${id})\`, () => {})`,
			)
		put('src/a.test.ts', source('E1'))
		renumber()
		expect(get('src/a.test.ts')).toBe(
			lines(
				"it.each([['E1']])('E7', () => {})",
				`it.each([['(E1)']])('(E7) row', () => {})`,
				`const s = 'E1: x'; it('E7: x', () => {})`,
				'it(`over two',
				'lines (E7)`, () => {})',
			),
		)
	})
	it('E12: every mention of the ID as a whole token of a title is rewritten, wherever it stands, and no other key’s', () => {
		put(FN, code())
		put(
			'src/a.test.ts',
			lines(
				"it('E2, E1: gives E1 back', () => {})",
				"it('spec-controller E1: reads it (see E1)', () => {})",
				"it('a#E1, XE1, E10, E1.1, E1..E3 and spec#{E1} stay', () => {})",
			),
		)
		renumber()
		expect(get('src/a.test.ts')).toBe(
			lines(
				"it('E2, E7: gives E7 back', () => {})",
				"it('spec-controller E7: reads it (see E7)', () => {})",
				"it('a#E1, XE1, E10, E1.1, E1..E3 and spec#{E1} stay', () => {})",
			),
		)
	})
	it('E12: a test file two code specs list does not stop the renumbering', () => {
		put(FN, code())
		put('src/b.spec.md', code())
		put('src/a.test.ts', lines("it('E2: two', () => {})", "it('E1: one', () => {})"))
		renumber()
		expect(get('src/a.test.ts')).toBe(lines("it('E2: two', () => {})", "it('E7: one', () => {})"))
	})
	it('E12: a verdicts row written bold or as code follows with its marks', () => {
		put(FN, code())
		put(
			'src/a.verdicts.md',
			lines('| Criterion | Verdict |', '| --- | --- |', '| **E1** | holds |', '| `E1` | holds |'),
		)
		renumber()
		expect(get('src/a.verdicts.md')).toContain(lines('| **E7** | holds |', '| `E7` | holds |'))
	})
	it('E12: a keyed cell of a verdicts row does not stop the renumbering of what it names', () => {
		put(FN, code())
		put('src/a.verdicts.md', lines('| Criterion | Verdict |', '| --- | --- |', '| spec#R3 | holds |'))
		done('R9', 'R3')
		expect(get('src/a.verdicts.md')).toContain('| spec#R3 | holds |')
	})
})
