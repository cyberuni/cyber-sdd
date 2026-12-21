import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { type CreateInput, createStatement } from './create.js'
import { checkProject } from './project.js'
import { loadRegistry, REGISTRY_FILE } from './registry.js'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const stmt = (id: string, ann = '') =>
	`- ${id} (directed) text.\n  <!-- ail id: ${id}${ann === '' ? '' : `; ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\n${records}metadata:\n  ail: "1.0"\n---\n\n# T\n\n## Requirements\n\n${items.join('')}\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n  A([a]) -->|E1: x| o1[y]\n\`\`\`\n\n## Notes\n\nplain.\n`
const IMP = 'imports:\n  spec: ../.agents/spec/README.md\n'
const DESIGN = '.agents/spec/README.md'
const FN = 'src/a.spec.md'
const noHistory = () => []
const maybe = (path: string) => (existsSync(at(path)) ? get(path) : null)
const snapshot = () => ({
	design: get(DESIGN),
	fn: get(FN),
	registry: maybe(REGISTRY_FILE),
	record: maybe('.agents/spec/changes.md'),
})
const make = (input: Partial<CreateInput>, file = DESIGN) =>
	createStatement(
		root,
		{
			spec: at(file),
			section: 'Requirements',
			prefix: 'R',
			state: 'induced',
			text: 'new text.',
			from: ['R1'],
			...input,
		},
		{ history: noHistory },
	)

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'create-'))
	put('package.json', '{}\n')
	put(DESIGN, spec('', stmt('R1'), stmt('R2')))
	put(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R1')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

/** Asserts a refusal that changed no file. */
const refused = (input: Partial<CreateInput>, file = DESIGN) => {
	const before = snapshot()
	const r = make(input, file)
	expect(snapshot()).toEqual(before)
	expect(r.created).toBe(false)
	return r as Extract<ReturnType<typeof make>, { created: false }>
}

describe('create a statement through the spec reference graph (spec-integrity UC18)', () => {
	it('E1: the statement, its annotation, its record entry, and the registry are written in one run with the next ID', () => {
		const r = make({ from: ['R1'], serves: ['R2'], why: 'because', record: 'Council said so.' })
		expect(r).toMatchObject({
			created: true,
			id: 'R3',
			file: DESIGN,
			record: '.agents/spec/changes.md',
			registry: 'created',
		})
		expect(get(DESIGN)).toContain(
			'- R2 (directed) text.\n  <!-- ail id: R2 -->\n- **R3** (induced) new text.\n  <!-- ail sdd.from: R1; sdd.serves: R2; sdd.why: because -->\n\n## Decision graph',
		)
		expect(get('.agents/spec/changes.md')).toMatch(/## R3\n\nCouncil said so\.\n$/)
		const loaded = loadRegistry(root)
		expect(loaded.state === 'ok' && Object.keys(loaded.registry.files[DESIGN]?.statements ?? {})).toEqual([
			'R1',
			'R2',
			'R3',
		])
		expect(checkProject(root).valid).toBe(true)
		// the next one counts R3 and, once R3 is removed, still does not offer it (R444)
		expect(make({})).toMatchObject({ created: true, id: 'R4', registry: 'updated' })
	})
	it('E2: a prefix that is an ID gives the next extension, after the last extension, with its indentation', () => {
		put(
			DESIGN,
			spec(
				'',
				stmt('UC1'),
				'  - UC1.1 (induced) one.\n    <!-- ail id: UC1.1; sdd.from: R1 -->\n  - UC1.2 (induced) two.\n    <!-- ail id: UC1.2; sdd.from: R1 -->\n',
				stmt('R1'),
			),
		)
		const r = make({ prefix: 'UC1', from: ['R1'] })
		expect(r).toMatchObject({ created: true, id: 'UC1.3' })
		expect(get(DESIGN)).toContain(
			'    <!-- ail id: UC1.2; sdd.from: R1 -->\n  - **UC1.3** (induced) new text.\n    <!-- ail sdd.from: R1 -->\n- R1',
		)
	})
	it('E3: an E ID of an implementation spec is written with its edge label, and refused with none', () => {
		const none = refused({ prefix: 'E', from: ['spec#R1'] }, FN)
		expect(none).toMatchObject({ reason: 'usage' })
		expect(none.message).toContain('--edge')
		const r = make({ prefix: 'E', from: ['spec#R1'], edge: 'A -->|{id}: a new case| o2[z]' }, FN)
		expect(r).toMatchObject({ created: true, id: 'E2' })
		expect(get(FN)).toContain('  A -->|E2: a new case| o2[z]\n```')
		expect(get('src/a.changes.md')).toContain('## E2')
		expect(checkProject(root).valid).toBe(true)
	})
	it('E4: an ID asked for that is the next is accepted', () => {
		expect(make({ id: 'R3' })).toMatchObject({ created: true, id: 'R3' })
	})
	it('E5: an ID a statement of the file holds now is refused, the holder named, the next offered', () => {
		const r = refused({ id: 'R2' })
		expect(r).toMatchObject({ reason: 'id-held', offer: 'R3', heldBy: { file: DESIGN } })
		expect(r.message).toContain('R2 is held by .agents/spec/README.md:')
	})
	it('E6: an ID the file used before and removed is refused and the next offered', () => {
		make({}) // R3
		put(DESIGN, spec('', stmt('R1'), stmt('R2')))
		const r = refused({ id: 'R3' })
		expect(r).toMatchObject({ reason: 'id-removed', offer: 'R4' })
	})
	it('E7: an ID that is not the next is refused and the next offered', () => {
		expect(refused({ id: 'R9' })).toMatchObject({ reason: 'id-not-next', offer: 'R3' })
	})
	it('E8: a reference that does not resolve is refused, each named, and no file is changed', () => {
		const r = refused({ from: ['R1', 'R99', 'spec#R98'], serves: ['R3'] })
		expect(r.problems?.length).toBeGreaterThanOrEqual(2)
		expect(r.message).toContain('R99')
	})
	it('E9: a line that breaks the form is refused and what is wrong is said', () => {
		expect(refused({ state: 'decided', text: 'x.' }).message).toContain('is not a state')
		expect(refused({ from: [], text: 'x.' }).message).toContain('induced and names no source')
		expect(refused({ why: 'a; b' }).message).toContain('cannot hold')
		expect(refused({ text: 'two\nlines.' }).reason).toBe('form')
	})
	it('E21: a section named by a use case ID that two headings carry is the criteria group for a criterion and the use case for its extension (R303, R540)', () => {
		const design = [
			'---\nmetadata:\n  ail: "1.0"\n---\n\n# T\n\n## Use cases\n',
			'### UC27 (approved) — Remove a spec file (A1)\n  <!-- ail id: UC27 -->\n',
			'- **Trigger:** an agent removes a file.\n',
			'- **Extensions:**\n',
			'  - UC27.1 (induced) one.\n    <!-- ail id: UC27.1; sdd.from: R1 -->\n',
			'  - UC27.2 (induced) two.\n    <!-- ail id: UC27.2; sdd.from: R1 -->\n\n',
			'## Criteria\n\n### UC27\n\n',
			stmt('R1'),
			stmt('R2'),
			'\n### UC28\n\n',
			stmt('R3'),
		].join('')
		put(DESIGN, design)
		const r = make({ section: 'UC27', prefix: 'R', from: ['R1'] })
		expect(r).toMatchObject({ created: true, id: 'R4' })
		const text = get(DESIGN)
		expect(text.indexOf('- **R4** (induced) new text.')).toBeGreaterThan(text.indexOf('- R2 (directed)'))
		expect(text.indexOf('- **R4** (induced) new text.')).toBeLessThan(text.indexOf('### UC28'))
		expect(text.indexOf('- **R4** (induced) new text.')).toBeGreaterThan(text.indexOf('## Criteria'))
		// The extension of the use case goes under the use case's heading, after the last extension.
		const e = make({ section: 'UC27', prefix: 'UC27', from: ['R1'] })
		expect(e).toMatchObject({ created: true, id: 'UC27.3' })
		const after = get(DESIGN)
		expect(after.indexOf('- **UC27.3** (induced)')).toBeGreaterThan(after.indexOf('- UC27.2 (induced)'))
		expect(after.indexOf('- **UC27.3** (induced)')).toBeLessThan(after.indexOf('## Criteria'))
		// A section only one heading carries is taken as before.
		expect(make({ section: 'UC28', prefix: 'R', from: ['R1'] })).toMatchObject({ created: true, id: 'R5' })
		expect(checkProject(root).failures).toEqual([])
	})
	it('E21: with bold IDs and no id in the annotations, a section named by a use case ID that two headings carry is the criteria group for a criterion and the use case for its extension (R303, R540)', () => {
		const design = [
			'---\nmetadata:\n  ail: "1.0"\n---\n\n# T\n\n## Use cases\n',
			'### **UC27** (approved) — Remove a spec file (A1)\n  <!-- ail -->\n',
			'- **Trigger:** an agent removes a file.\n',
			'- **Extensions:**\n',
			'  - **UC27.1** (induced) one.\n    <!-- ail sdd.from: R1 -->\n',
			'  - **UC27.2** (induced) two.\n    <!-- ail sdd.from: R1 -->\n\n',
			'## Criteria\n\n### UC27\n\n',
			stmt('R1'),
			stmt('R2'),
			'\n### UC28\n\n',
			stmt('R3'),
		].join('')
		put(DESIGN, design)
		const r = make({ section: 'UC27', prefix: 'R', from: ['R1'] })
		expect(r).toMatchObject({ created: true, id: 'R4' })
		const text = get(DESIGN)
		expect(text.indexOf('- **R4** (induced) new text.')).toBeGreaterThan(text.indexOf('- R2 (directed)'))
		expect(text.indexOf('- **R4** (induced) new text.')).toBeLessThan(text.indexOf('### UC28'))
		expect(text.indexOf('- **R4** (induced) new text.')).toBeGreaterThan(text.indexOf('## Criteria'))
		// The extension of the use case goes under the use case's heading, after the last extension.
		const e = make({ section: 'UC27', prefix: 'UC27', from: ['R1'] })
		expect(e).toMatchObject({ created: true, id: 'UC27.3' })
		const after = get(DESIGN)
		expect(after.indexOf('- **UC27.3** (induced)')).toBeGreaterThan(after.indexOf('- **UC27.2** (induced)'))
		expect(after.indexOf('- **UC27.3** (induced)')).toBeLessThan(after.indexOf('## Criteria'))
		// A section only one heading carries is taken as before.
		expect(make({ section: 'UC28', prefix: 'R', from: ['R1'] })).toMatchObject({ created: true, id: 'R5' })
		expect(checkProject(root).failures).toEqual([])
	})
	it('E10: a spec file or a section that does not exist is refused and named', () => {
		expect(refused({ section: 'Nowhere' }).message).toContain('has no section Nowhere')
		expect(refused({}, 'src/nope.spec.md').message).toContain('no spec file at')
	})
	it('E11: a spec file marked to be removed is refused, with its mark named', () => {
		put(DESIGN, spec('', stmt('R1')).replace('  ail: "1.0"', '  ail: "1.0"\n  sdd:\n    removing: replaced by other'))
		const r = refused({})
		expect(r).toMatchObject({ reason: 'marked-file' })
		expect(r.message).toContain('replaced by other')
	})
	it('E12: a reference to a statement marked to be removed is refused, the statement and its mark named', () => {
		put(DESIGN, spec('', stmt('R1', 'sdd.removing: gone soon'), stmt('R2')))
		const r = refused({ from: ['R1'] })
		expect(r).toMatchObject({ reason: 'marked-reference' })
		expect(r.message).toContain('marked to be removed')
		expect(r.message).toContain('gone soon')
	})
	it('E13: a path to another file is written through a key, an entry added when none is declared', () => {
		put('src/hash.ts', '// x\n')
		const r = make({ from: ['../../src/a.spec.md#E1'], prefix: 'R' }, '.agents/spec/README.md')
		expect(r).toMatchObject({
			created: true,
			entries: [{ record: 'imports', key: 'a', reference: '../../src/a.spec.md' }],
		})
		expect(get(DESIGN)).toContain('imports:\n  a: ../../src/a.spec.md\nmetadata:')
		expect(get(DESIGN)).toContain('sdd.from: a#E1')
		const again = make({ from: ['../../src/a.spec.md#E1'] })
		expect(again).toMatchObject({ created: true, entries: [] })
		expect(get(DESIGN)).toContain('sdd.from: a#E1 -->')
		expect(get(DESIGN)).not.toContain('../../src/a.spec.md#E1')
		expect(checkProject(root).valid).toBe(true)
	})
	it('E13: a key derived for an entry that equals one the file holds refuses, the entries named, and writes nothing (R498)', () => {
		put(DESIGN, spec('imports:\n  a: ./other.spec.md\n', stmt('R1')))
		const before = get(DESIGN)
		const r = make({ from: ['../../src/a.spec.md#E1'], prefix: 'R' })
		expect(r).toMatchObject({ created: false, reason: 'key-collision' })
		expect((r as { message: string }).message).toContain('R498')
		expect((r as { message: string }).message).not.toContain('a-2')
		expect(get(DESIGN)).toBe(before)
	})
	it('E14: the items of one key are written as one braced group', () => {
		put(FN, spec(IMP, stmt('E1'), stmt('E2'), stmt('E3')))
		const r = make({ prefix: 'E', from: ['E1', 'E3', 'spec#R1', 'spec#R2'], edge: 'A -->|{id}: z| o9[z]' }, FN)
		expect(r).toMatchObject({ created: true, id: 'E4' })
		expect(get(FN)).toContain('sdd.from: E1, E3, spec#{R1, R2}')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E15: valid decisions are written, the labels of one source as one group, and an invalid item is refused', () => {
		put(DESIGN, spec('sources:\n  cyber-sdd: https://github.com/cyberuni/cyber-sdd\n', stmt('R1')))
		const ok = make({ from: [], decidedBy: ['cyber-sdd#289 Q1', 'cyber-sdd#289 O2', 'Council 2026-12-20'] })
		expect(ok).toMatchObject({ created: true })
		expect(get(DESIGN)).toContain('sdd.decided-by: cyber-sdd#289 {Q1, O2}, Council 2026-12-20')
		const bad = refused({ from: [], decidedBy: ['nokey#12 Q1'] })
		expect(bad.message).toContain('nokey#12')
	})
	it('E16: a URL item is written through an entry holding the URL, and one no key form carries as given', () => {
		const r = make({ from: ['https://agentskills.io/specification', 'https://x.io/a#section'] })
		expect(r).toMatchObject({
			created: true,
			entries: [{ key: 'specification', reference: 'https://agentskills.io/specification' }],
		})
		expect(r.created && r.kept).toHaveLength(1)
		expect(get(DESIGN)).toContain('sdd.from: specification, https://x.io/a#section')
	})
	it('E20: a key and a URL given for a file of another project add the entry with the statement, and a key given none is refused', () => {
		const r = make({
			from: [],
			decidedBy: ['research#12 Q1'],
			entries: [{ key: 'research', url: 'https://github.com/acme/research' }],
		})
		expect(r).toMatchObject({
			created: true,
			entries: [{ record: 'sources', key: 'research', reference: 'https://github.com/acme/research' }],
		})
		expect(get(DESIGN)).toContain('sources:\n  research: https://github.com/acme/research\n')
		expect(get(DESIGN)).toContain('sdd.decided-by: research#12 Q1')
		const imp = make({ from: ['other#1'], entries: [{ key: 'other', url: 'https://github.com/acme/other' }] })
		expect(imp).toMatchObject({ created: true, entries: [{ record: 'imports', key: 'other' }] })
		const none = refused({ from: [], decidedBy: ['nokey#5 Q1'] })
		expect(none.message).toContain('nokey#5')
		expect(refused({ entries: [{ key: 'x', url: 'https://x.io/a' }] }).reason).toBe('usage')
		expect(
			refused({ from: ['other#2'], entries: [{ key: 'other', url: 'https://github.com/acme/changed' }] }).reason,
		).toBe('entry')
		expect(refused({ from: ['r#3'], entries: [{ key: 'r', url: 'not a url' }] }).reason).toBe('entry')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E17: a file another writer changed after it was read stops the write, which names it and writes none', () => {
		const before = snapshot()
		const r = createStatement(
			root,
			{ spec: at(DESIGN), section: 'Requirements', prefix: 'R', state: 'induced', text: 'x.', from: ['R1'] },
			{ history: noHistory, afterCheck: () => put(DESIGN, `${get(DESIGN)}\nchanged\n`) },
		)
		expect(r).toMatchObject({ created: false })
		expect(r.created === false && r.message).toContain('.agents/spec/README.md changed since it was read')
		expect(get(FN)).toBe(before.fn)
		expect(existsSync(at('.agents/spec/changes.md'))).toBe(false)
	})
	it('E18: a registry that cannot be read refuses the command, names it, and changes no file', () => {
		put(REGISTRY_FILE, '{not json')
		const r = refused({})
		expect(r).toMatchObject({ reason: 'registry' })
		expect(r.message).toContain('registry.json')
	})
	it('E19: rules.mjs create gives the result of createStatement for the same input', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const run = (...args: string[]) =>
			spawnSync('node', [script, 'create', at(DESIGN), ...args], { cwd: root, encoding: 'utf8' })
		const ok = run(
			'--section',
			'Requirements',
			'--prefix',
			'R',
			'--state',
			'induced',
			'--text',
			'via the script.',
			'--from',
			'R1',
			'--from',
			'R2',
		)
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ created: true, id: 'R3', files: expect.arrayContaining([DESIGN]) })
		expect(get(DESIGN)).toContain('- **R3** (induced) via the script.\n  <!-- ail sdd.from: R1, R2 -->')
		const before = get(DESIGN)
		const bad = run('--section', 'Requirements', '--id', 'R9', '--state', 'induced', '--text', 'x.', '--from', 'R1')
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ created: false, reason: 'id-not-next', offer: 'R4' })
		expect(get(DESIGN)).toBe(before)
		expect(run('--prefix', 'R').status).toBe(2)
	})
})
