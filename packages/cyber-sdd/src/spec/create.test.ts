import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { type CreateInput, createStatement } from './create.js'
import { checkFolder } from './folder-check.js'
import { checkProject } from './project.js'
import { loadRegistry, REGISTRY_FILE } from './registry.js'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const stmt = (id: string, ann = '') => `- **${id}** (decided) text.\n  <!-- ail${ann === '' ? '' : ` ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\nmetadata:\n  ail: "0.1"\n${records}---\n\n# T\n\n## Requirements\n\n${items.join('')}\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n  A([a]) -->|E1: x| o1[y]\n\`\`\`\n\n## Notes\n\nplain.\n`
const IMP = '  ail.imports.spec: ../.agents/spec/README.md\n'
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
			state: 'derived',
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
	put(FN, spec(IMP, stmt('E1', 'from: spec#R1')))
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

describe('create a statement through the spec reference graph (spec-integrity#UC18)', () => {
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
			'- **R2** (decided) text.\n  <!-- ail -->\n- **R3** (derived) new text.\n  <!-- ail from: R1; sdd.serves: R2; sdd.why: because -->\n\n## Decision graph',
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
	it('E33: a statement of a spec returns what is left to the writer, first, and a code spec nothing', () => {
		const first = make({})
		expect(Object.keys(first)[1]).toBe('next')
		const next = (first as { next?: string }).next
		expect(next).toContain('`assumed` or ask it')
		expect(next).not.toMatch(/judge|reader/)
		expect(
			make({ section: 'Requirements', prefix: 'E', from: ['spec#R1'], edge: 'A -->|{id}: z| z[z]' }, FN),
		).not.toHaveProperty('next')
	})
	it('E2: a prefix that is an ID gives the next extension, after the last extension, with its indentation', () => {
		put(
			DESIGN,
			spec(
				'',
				stmt('UC1'),
				'  - **UC1.1** (derived) one.\n    <!-- ail from: R1 -->\n  - **UC1.2** (derived) two.\n    <!-- ail from: R1 -->\n',
				stmt('R1'),
			),
		)
		const r = make({ prefix: 'UC1', from: ['R1'] })
		expect(r).toMatchObject({ created: true, id: 'UC1.3' })
		expect(get(DESIGN)).toContain(
			'    <!-- ail from: R1 -->\n  - **UC1.3** (derived) new text.\n    <!-- ail from: R1 -->\n- **R1**',
		)
	})
	it('E3: an E ID of a code spec is written with its edge label, and refused with none', () => {
		const none = refused({ prefix: 'E', from: ['spec#R1'] }, FN)
		expect(none).toMatchObject({ reason: 'usage' })
		expect(none.message).toContain('--edge')
		const r = make({ prefix: 'E', from: ['spec#R1'], edge: 'A -->|{id}: a new case| o2[z]' }, FN)
		expect(r).toMatchObject({ created: true, id: 'E2' })
		expect(get(FN)).toContain('  A -->|E2: a new case| o2[z]\n```')
		expect(get('src/a.changes.md')).toContain('## E2')
		expect(checkProject(root).valid).toBe(true)
	})
	it('E3: an accepted departure from a check is written with no edge, and other text with none is refused', () => {
		const r = make({ prefix: 'E', from: ['spec#R1'], text: 'SHP-25: the copy is generated.' }, FN)
		expect(r).toMatchObject({ created: true, id: 'E2' })
		expect(get(FN)).toContain('SHP-25: the copy is generated.')
		expect(get(FN)).not.toContain('|E2')
		expect(checkProject(root).valid).toBe(true)
		expect(refused({ prefix: 'E', from: ['spec#R1'], text: 'the SHP-25: copy' }, FN)).toMatchObject({ reason: 'usage' })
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
		expect(refused({ state: 'directed', text: 'x.' }).message).toContain(
			'"directed" is not a state; it is now "decided"',
		)
		expect(refused({ state: 'induced', text: 'x.' }).message).toContain('"induced" is not a state; it is now "derived"')
		expect(refused({ state: 'borrowed', from: [], text: 'x.' }).message).toContain('borrowed and names no source')
		expect(refused({ from: [], text: 'x.' }).message).toContain('derived and names no source')
		expect(refused({ why: 'a; b' }).message).toContain('cannot hold')
		expect(refused({ text: 'two\nlines.' }).reason).toBe('form')
	})
	it('E21: a section named by a use case ID that two headings carry is the criteria group for a criterion and the use case for its extension (spec-integrity#R303, spec-integrity#R540)', () => {
		const design = [
			'---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n## Use cases\n',
			'### **UC27** — Remove a spec file (A1)\n  <!-- ail -->\n\n(approved)\n\n',
			'- **Trigger:** an agent removes a file.\n',
			'- **Extensions:**\n',
			'  - **UC27.1** (derived) one.\n    <!-- ail from: R1 -->\n',
			'  - **UC27.2** (derived) two.\n    <!-- ail from: R1 -->\n\n',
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
		expect(text.indexOf('- **R4** (derived) new text.')).toBeGreaterThan(text.indexOf('- **R2** (decided)'))
		expect(text.indexOf('- **R4** (derived) new text.')).toBeLessThan(text.indexOf('### UC28'))
		expect(text.indexOf('- **R4** (derived) new text.')).toBeGreaterThan(text.indexOf('## Criteria'))
		// The extension of the use case goes under the use case's heading, after the last extension.
		const e = make({ section: 'UC27', prefix: 'UC27', from: ['R1'] })
		expect(e).toMatchObject({ created: true, id: 'UC27.3' })
		const after = get(DESIGN)
		expect(after.indexOf('- **UC27.3** (derived)')).toBeGreaterThan(after.indexOf('- **UC27.2** (derived)'))
		expect(after.indexOf('- **UC27.3** (derived)')).toBeLessThan(after.indexOf('## Criteria'))
		// A section only one heading carries is taken as before.
		expect(make({ section: 'UC28', prefix: 'R', from: ['R1'] })).toMatchObject({ created: true, id: 'R5' })
		expect(checkProject(root).failures).toEqual([])
	})
	it('E21: with bold IDs and no id in the annotations, a section named by a use case ID that two headings carry is the criteria group for a criterion and the use case for its extension (spec-integrity#R303, spec-integrity#R540)', () => {
		const design = [
			'---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n## Use cases\n',
			'### **UC27** — Remove a spec file (A1)\n  <!-- ail -->\n\n(approved)\n\n',
			'- **Trigger:** an agent removes a file.\n',
			'- **Extensions:**\n',
			'  - **UC27.1** (derived) one.\n    <!-- ail from: R1 -->\n',
			'  - **UC27.2** (derived) two.\n    <!-- ail from: R1 -->\n\n',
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
		expect(text.indexOf('- **R4** (derived) new text.')).toBeGreaterThan(text.indexOf('- **R2** (decided)'))
		expect(text.indexOf('- **R4** (derived) new text.')).toBeLessThan(text.indexOf('### UC28'))
		expect(text.indexOf('- **R4** (derived) new text.')).toBeGreaterThan(text.indexOf('## Criteria'))
		// The extension of the use case goes under the use case's heading, after the last extension.
		const e = make({ section: 'UC27', prefix: 'UC27', from: ['R1'] })
		expect(e).toMatchObject({ created: true, id: 'UC27.3' })
		const after = get(DESIGN)
		expect(after.indexOf('- **UC27.3** (derived)')).toBeGreaterThan(after.indexOf('- **UC27.2** (derived)'))
		expect(after.indexOf('- **UC27.3** (derived)')).toBeLessThan(after.indexOf('## Criteria'))
		// A section only one heading carries is taken as before.
		expect(make({ section: 'UC28', prefix: 'R', from: ['R1'] })).toMatchObject({ created: true, id: 'R5' })
		expect(checkProject(root).failures).toEqual([])
	})
	it('E10: a spec file or a section that does not exist is refused and named', () => {
		expect(refused({ section: 'Nowhere' }).message).toContain('has no section Nowhere')
		expect(refused({}, 'src/nope.spec.md').message).toContain('no spec file at')
	})
	it('E11: a spec file marked to be removed is refused, with its mark named', () => {
		put(DESIGN, spec('', stmt('R1')).replace('  ail: "0.1"', '  ail: "0.1"\n  sdd:\n    removing: replaced by other'))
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
		expect(get(DESIGN)).toContain('  ail.imports.a: ../../src/a.spec.md\n---')
		expect(get(DESIGN)).toContain('from: a#E1')
		const again = make({ from: ['../../src/a.spec.md#E1'] })
		expect(again).toMatchObject({ created: true, entries: [] })
		expect(get(DESIGN)).toContain('from: a#E1 -->')
		expect(get(DESIGN)).not.toContain('../../src/a.spec.md#E1')
		expect(checkProject(root).valid).toBe(true)
	})
	it('E13: a key derived for an entry that equals one the file holds refuses, the entries named, and writes nothing (spec-integrity#R498)', () => {
		put(DESIGN, spec('  ail.imports.a: ./other.spec.md\n', stmt('R1')))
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
		expect(get(FN)).toContain('from: E1, E3, spec#{R1, R2}')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E15: valid decisions are written, the labels of one source as one group, and an invalid item is refused', () => {
		put(DESIGN, spec('  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd\n', stmt('R1')))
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
		expect(get(DESIGN)).toContain('from: specification, https://x.io/a#section')
	})
	it('E20: a key and a URL given for a file of another project add the entry with the statement, and a key given none is refused', () => {
		const r = make({
			from: [],
			decidedBy: ['research#12 Q1'],
			entries: [{ key: 'research', url: 'https://github.com/acme/research' }],
		})
		expect(r).toMatchObject({
			created: true,
			entries: [{ record: 'imports', key: 'research', reference: 'https://github.com/acme/research' }],
		})
		expect(get(DESIGN)).toContain('  ail.imports.research: https://github.com/acme/research\n')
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
			{ spec: at(DESIGN), section: 'Requirements', prefix: 'R', state: 'derived', text: 'x.', from: ['R1'] },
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
			'derived',
			'--text',
			'via the script.',
			'--from',
			'R1',
			'--from',
			'R2',
		)
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ created: true, id: 'R3', files: expect.arrayContaining([DESIGN]) })
		expect(get(DESIGN)).toContain('- **R3** (derived) via the script.\n  <!-- ail from: R1, R2 -->')
		const before = get(DESIGN)
		const bad = run('--section', 'Requirements', '--id', 'R9', '--state', 'derived', '--text', 'x.', '--from', 'R1')
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ created: false, reason: 'id-not-next', offer: 'R4' })
		expect(get(DESIGN)).toBe(before)
		expect(run('--prefix', 'R').status).toBe(2)
	})
})

/** A spec as a new one is: each section holding its placeholder. */
const empty = (graphSection = '') =>
	`---\nmetadata:\n  ail: "0.1"\n---\n\n# Config\n\n(assumed) Change a setting.\n  <!-- ail -->\n\n## Actors\n\n- **A1** (assumed) the user.\n  <!-- ail -->\n\n## Use cases\n\nNone yet.\n\n${graphSection}## Criteria\n\nNone yet.\n\n## Open questions\n\nNone.\n`
const GRAPH =
	'## Decision graph\n\n```mermaid\nflowchart TD\n  C([Change a setting]) -->|E1: valid| w[Written]\n```\n\n'
const PS = '.agents/spec/cfg/spec.md'
const PSR = '.agents/spec/cfg/changes.md'
const RECORD = '# Changes\n\n## Section: Config\n\nThe outcome.\n\n## A1\n\nThe actor.\n'

const fields = {
	trigger: 'the user changes a setting.',
	entryPoints: '`set` (primary).',
	inputs: 'the key and the value.',
	success: 'the setting holds the value.',
	extensions: 'none yet.',
}
const useCase = (input: Partial<CreateInput> = {}, file = PS) =>
	make(
		{
			section: 'Use cases',
			prefix: 'UC',
			text: 'Change a setting',
			from: ['A1'],
			actors: ['A1'],
			fields,
			...input,
		},
		file,
	)
const psRefused = (input: Partial<CreateInput>) => {
	const before = [get(PS), get(PSR)]
	const r = useCase(input)
	expect(r.created).toBe(false)
	expect([get(PS), get(PSR)]).toEqual(before)
	return r as Extract<ReturnType<typeof make>, { created: false }>
}
const extension = (input: Partial<CreateInput> = {}) =>
	make(
		{ section: 'Use cases', prefix: 'UC1', text: 'the key is unknown: nothing is written.', from: ['UC1'], ...input },
		PS,
	)
const criterion = (input: Partial<CreateInput> = {}) =>
	make({ section: 'Criteria', prefix: 'R', text: 'a set value is read back.', from: ['UC1'], ...input }, PS)
const failing = () =>
	checkFolder(at(PS))
		.checks.filter((c) => ['V2', 'V4', 'V5'].includes(c.id) && c.status === 'fail')
		.flatMap((c) => c.findings.map((f) => f.message))

describe('create a use case through the spec reference graph (spec-integrity#UC18)', () => {
	beforeEach(() => {
		put(PS, empty())
		put(PSR, RECORD)
	})

	it('E34: a settled statement is created only with the Council decision it rests on', () => {
		for (const state of ['approved', 'decided', 'accepted']) {
			const r = refused({ prefix: 'R', state, text: 'a new rule.', from: ['R1'] })
			expect(r).toMatchObject({ reason: 'settled' })
			expect((r as { message: string }).message).toContain('--decided-by')
		}
		const made = make({ prefix: 'R', state: 'decided', text: 'a new rule.', decidedBy: ['Council 2026-01-01'] })
		expect(made).toMatchObject({ created: true })
	})
	it('E22: a use case is written as its heading, its annotation, its field bullets, and its record entry', () => {
		const r = useCase({ actors: ['A1', 'A2.1'] })
		expect(r).toMatchObject({ created: true, id: 'UC1', file: PS, record: PSR })
		const ann = '  <!-- ail from: A1 -->'
		expect(get(PS)).toContain(
			[
				'### **UC1** — Change a setting (A1, A2.1)',
				'',
				'<!-- ail from: A1 -->',
				'',
				'(derived)',
				'',
				'- Trigger (derived) the user changes a setting.',
				ann,
				'- Entry points (derived) `set` (primary).',
				ann,
				'- Inputs (derived) the key and the value.',
				ann,
				'- Success (derived) the setting holds the value.',
				ann,
				'- Extensions (derived) none yet.',
				ann,
				'',
				'## Criteria',
			].join('\n'),
		)
		expect(r.created && get(PS).split('\n')[r.line - 1]).toContain('### **UC1**')
		expect(get(PSR)).toContain('## UC1\n')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E22: a code spec takes a use case the same way, its Entry node written when given', () => {
		put(FN, spec(IMP, stmt('E1', 'from: spec#R1')).replace('## Notes', '## Use cases\n\n## Notes'))
		const r = useCase({ from: ['spec#R1'], serves: ['spec#R1'], fields: { ...fields, entryNode: '`A`.' } }, FN)
		expect(r).toMatchObject({ created: true, id: 'UC1' })
		expect(get(FN)).toContain('<!-- ail from: spec#R1; sdd.serves: spec#R1 -->\n\n(derived)\n\n- Trigger (derived)')
		expect(get(FN)).toContain('- Entry node (derived) `A`.\n  <!-- ail from: spec#R1 -->\n- Entry points')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E23: a use case the validator would fail is refused, each thing missing or wrong named', () => {
		const all = psRefused({ actors: [], fields: {} })
		expect(all).toMatchObject({ reason: 'usage' })
		for (const name of ['--actor', '--trigger', '--entry-points', '--inputs', '--success', '--extensions'])
			expect(all.message).toContain(name)
		expect(all.message).not.toContain('--entry-node')
		expect(psRefused({ actors: ['user'] }).message).toContain('user')
		expect(psRefused({ fields: { ...fields, extensions: 'the key is unknown.' } }).message).toContain('none, <why>')
		expect(psRefused({ fields: { ...fields, trigger: 'two\nlines' } }).message).toContain('one line')
		expect(psRefused({ text: ' ' }).message).toContain('--text')
		put(PS, empty(GRAPH))
		expect(psRefused({}).message).toContain('--entry-node')
		expect(psRefused({ fields: { ...fields, entryNode: '`Z`.' } }).message).toContain('no node')
		expect(useCase({ fields: { ...fields, entryNode: '`C`.' } })).toMatchObject({ created: true })
	})
	it('E24: a use case outside Use cases, or its fields on another statement, is refused', () => {
		expect(psRefused({ section: 'Criteria' }).message).toContain('## Use cases')
		expect(psRefused({ section: 'Criteria', prefix: 'R' }).message).toContain('--actor')
	})
	it('E25: use cases are appended in order, the placeholder replaced', () => {
		useCase()
		expect(get(PS)).not.toContain('## Use cases\n\nNone yet.')
		expect(useCase({ text: 'Read a setting' })).toMatchObject({ created: true, id: 'UC2' })
		expect(get(PS)).toMatch(
			/## Use cases\n\n### \*\*UC1\*\*[\s\S]*none yet\.\n {2}<!--[^\n]*\n\n### \*\*UC2\*\*[\s\S]*\n\n## Criteria/,
		)
	})
	it('E26: an extension is written under the Extensions bullet, after the last one, the none line replaced', () => {
		useCase()
		useCase({ text: 'Read a setting' })
		expect(extension()).toMatchObject({ created: true, id: 'UC1.1' })
		expect(extension({ section: 'UC1', text: 'two.' })).toMatchObject({ created: true, id: 'UC1.2' })
		expect(get(PS)).toContain(
			'- Extensions:\n  - **UC1.1** (derived) the key is unknown: nothing is written.\n    <!-- ail from: UC1 -->\n  - **UC1.2** (derived) two.\n    <!-- ail from: UC1 -->\n\n### **UC2**',
		)
		expect(get(PSR)).toContain('- Extensions (derived) none yet.')
		expect(failing()).toEqual([])
		expect(checkProject(root).failures).toEqual([])
	})
	it('E26: a bold Extensions bullet keeps its form, and an ID asked for lands the same place', () => {
		put(
			PS,
			empty().replace(
				'None yet.',
				'### **UC1** — T (A1)\n<!-- ail from: A1 -->\n\n(derived)\n\n- **Extensions:** none, one path.',
			),
		)
		expect(extension({ prefix: undefined, id: 'UC1.1' })).toMatchObject({ created: true, id: 'UC1.1' })
		expect(get(PS)).toContain('- **Extensions:**\n  - **UC1.1** (derived)')
	})
	it('E27: an extension of a use case the section does not hold is refused', () => {
		const r = extension({ prefix: 'UC7', from: ['A1'] })
		expect(r).toMatchObject({ created: false, reason: 'missing-section' })
		expect(r.created === false && r.message).toContain('UC7')
		expect(get(PS)).toBe(empty())
	})
	it('E28: a criterion goes in the group of its use case, made when missing', () => {
		useCase()
		useCase({ text: 'Read a setting' })
		expect(criterion({ section: 'UC2', from: ['UC2'], text: 'two.' })).toMatchObject({ created: true, id: 'R1' })
		expect(criterion()).toMatchObject({ created: true, id: 'R2' })
		expect(criterion({ text: 'again.' })).toMatchObject({ created: true, id: 'R3' })
		expect(get(PS)).toMatch(
			/## Criteria\n\n### UC2\n\n- \*\*R1\*\*[^\n]*\n[^\n]*\n\n### UC1\n\n- \*\*R2\*\*[^\n]*\n[^\n]*\n- \*\*R3\*\*/,
		)
		expect(failing()).toEqual([])
	})
	it('E28: criteria that stand under no heading stay a plain list, unless the section names the use case', () => {
		useCase()
		criterion({ text: 'one.' })
		put(PS, get(PS).replace('### UC1\n\n', ''))
		expect(criterion({ text: 'two.' })).toMatchObject({ created: true, id: 'R2' })
		expect(get(PS)).toMatch(/## Criteria\n\n- \*\*R1\*\*[^\n]*\n[^\n]*\n- \*\*R2\*\* \(derived\) two\.\n/)
		expect(get(PS)).not.toContain('### UC1')
		expect(failing()).toEqual([])
		expect(criterion({ section: 'UC1', text: 'three.' })).toMatchObject({ created: true, id: 'R3' })
		expect(get(PS)).toContain('### UC1\n\n- **R3**')
	})
	it('E29: the placeholder of Criteria is removed by the first criterion', () => {
		useCase()
		criterion()
		expect(get(PS)).toContain('## Criteria\n\n### UC1\n\n- **R1**')
	})
	it('E31: a statement removes the placeholder of the section it is written in', () => {
		put(PS, empty().replace('## Actors', '## Goals\n\nNone yet.\n\n## Actors'))
		make({ section: 'Goals', prefix: 'G', text: 'a goal.', from: ['A1'] }, PS)
		expect(get(PS)).toMatch(/## Goals\n\n- \*\*G\d+\*\*/)
	})
	it('E32: an open question is refused, since it is not a statement, and no file is changed', () => {
		put(PS, empty())
		const before = get(PS)
		const r = make({ section: 'Open questions', prefix: 'Q', text: 'which?', from: ['A1'] }, PS)
		expect(r).toMatchObject({ created: false, reason: 'usage' })
		expect(!r.created && r.message).toContain('by hand')
		expect(get(PS)).toBe(before)
	})
})

describe('from create-spec, commands alone reach a spec with no failing check (spec-integrity#UC18, spec-integrity#UC26)', () => {
	const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
	const run = (...args: string[]) => {
		const r = spawnSync('node', [script, ...args], { cwd: root, encoding: 'utf8' })
		expect(r.status, r.stdout + r.stderr).toBe(0)
	}
	const create = (file: string, section: string, prefix: string, text: string, ...more: string[]) =>
		run('create', file, '--section', section, '--prefix', prefix, '--text', text, '--state', 'derived', ...more)
	const failed = (file: string) =>
		checkFolder(at(file))
			.checks.filter((c) => c.status === 'fail')
			.map((c) => [c.id, c.findings])
	const ROOT_SPEC = '.agents/spec/spec.md'
	const actorAndGoal = () => {
		create(ROOT_SPEC, 'Actors', 'A', 'the user.', '--decided-by', 'Council 2026-12-22')
		create(
			ROOT_SPEC,
			'Goals',
			'G',
			'a changed setting takes effect.',
			'--serves',
			'A1',
			'--decided-by',
			'Council 2026-12-22',
		)
	}
	/** A use case, its extension, and a criterion of each way of naming its group. */
	const behaviour = (file: string, actor: string) => {
		create(
			file,
			'Use cases',
			'UC',
			'Change a setting',
			...['--from', actor, '--actor', 'A1', '--trigger', fields.trigger, '--entry-points', fields.entryPoints],
			...['--inputs', fields.inputs, '--success', fields.success, '--extensions', fields.extensions],
		)
		create(file, 'Use cases', 'UC1', 'the key is unknown.', '--from', 'UC1')
		create(file, 'Criteria', 'R', 'a set value is read back.', '--from', 'UC1')
		create(file, 'UC1', 'R', 'an unknown key is refused.', '--from', 'UC1.1')
	}
	beforeEach(() => {
		// A project with no spec yet.
		for (const dir of ['.agents', 'src']) rmSync(at(dir), { recursive: true })
		run('create-spec', 'project', '--title', 'Config', '--outcome', 'Change a setting.', '--root', root)
		actorAndGoal()
	})

	it('E30: from a new root spec, the options of the command line reach it', () => {
		behaviour(ROOT_SPEC, 'A1')
		expect(failed(ROOT_SPEC)).toEqual([])
		expect(checkProject(root).failures).toEqual([])
	}, 30_000)
	it('E22: a feature spec, whose actor its parent holds', () => {
		run('create-spec', 'project', 'keys', '--title', 'Keys', '--outcome', 'Name a key.', '--root', root)
		const child = '.agents/spec/keys/spec.md'
		behaviour(child, '../spec.md#A1')
		expect(checkFolder(at(child)).kind).toBe('child')
		expect(failed(child)).toEqual([])
		expect(failed(ROOT_SPEC)).toEqual([])
		expect(checkProject(root).failures).toEqual([])
	}, 30_000)
	it('E3: a code spec takes a use case and an edge', () => {
		run('create-spec', 'code', 'src/a.spec.md', '--title', 'A', '--root', root)
		create(
			'src/a.spec.md',
			'Use cases',
			'UC',
			'Read a setting',
			...['--from', '../.agents/spec/spec.md#A1', '--actor', 'A1', '--trigger', fields.trigger],
			...['--entry-points', fields.entryPoints, '--inputs', fields.inputs, '--success', fields.success],
			...['--extensions', 'none, one path.'],
		)
		create(
			'src/a.spec.md',
			'Decision graph',
			'E',
			'a key is read.',
			...['--from', 'UC1', '--edge', 'S([a key]) -->|{id}: known| v[its value]'],
		)
		expect(failed('src/a.spec.md')).toEqual([])
		expect(checkProject(root).failures).toEqual([])
	}, 30_000)
})

describe('an edge of a code spec (spec-integrity R578, R579)', () => {
	const two = `---\nmetadata:\n  ail: "0.1"\n${IMP}---\n\n# T\n\n## Requirements\n\n${stmt('E1', 'from: spec#R1')}\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n  F([A change]) -->|E1: x| an[y]\n\`\`\`\n\n### A finding of a review\n\n\`\`\`mermaid\nflowchart TD\n  Fg([A finding]) --> an[Answered]\n\`\`\`\n`
	const edge = (e: string): Partial<CreateInput> => ({ prefix: 'E', from: ['spec#R1'], edge: e })
	const graphFailures = () =>
		checkFolder(at(FN))
			.checks.flatMap((c) => c.findings.map((f) => f.message))
			.filter((m) => m.startsWith('Decision graph'))
	const charts = (text: string) =>
		text
			.split('```mermaid')
			.slice(1)
			.map((c) => c.split('```')[0] as string)

	it.each(['F[a] --> an[b] -->|{id}: w| x[y]', 'F -->|{id}: w| x[y] --> p[z]', 'F & an -->|{id}: w| x'])(
		'E35: the line %s holds more than one edge, so it is refused',
		(e) => {
			put(FN, two)
			expect(refused(edge(e), FN).reason).toBe('form')
		},
	)

	it('E36: the edge goes into the chart that declares the node it starts from, not the first (cyber-sdd#473)', () => {
		put(FN, two)
		expect(make({ section: 'A finding of a review', ...edge('Fg -->|{id}: a case| an') }, FN).created).toBe(true)
		const [first, second] = charts(get(FN))
		expect(first).not.toContain('a case')
		expect(second).toContain('  Fg -->|E2: a case| an\n')
		expect(graphFailures()).toEqual([])
	})

	it('E37: a start node of no chart is refused, and the charts are named', () => {
		put(FN, two)
		const r = refused(edge('Z -->|{id}: a case| an'), FN)
		expect(r.message).toContain('no chart that declares the node Z')
		expect(r.message).toContain('under Decision graph')
		expect(r.message).toContain('under A finding of a review')
	})

	it('E37: a start node of more than one chart is refused, and those charts are named', () => {
		put(FN, two)
		const r = refused(edge('an -->|{id}: a case| b'), FN)
		expect(r.message).toMatch(/holds the node an.*under Decision graph and .*under A finding of a review/)
	})

	it.each([
		'A -.->|{id}: a case| b',
		'A ==>|{id}: a case| b',
		'A -- {id}: a case --> b',
		'A -->|"{id}: a case"| b',
		'A -->|{id}: a case| b[y];',
		'A -->|"{id}: a | c"| b[x]',
		'A <-->|{id}: c| b',
		'A o--o|{id}: c| b',
		'A --{id}: c--> b',
		'A e1@-->|{id}: c| b',
		'A -->|{id}: c| b@{ shape: rect }',
	])('E35: the edge %s, written another way, is taken (spec-integrity#R578)', (e) => {
		expect(make(edge(e), FN).created).toBe(true)
		expect(get(FN)).toContain(`  ${e.replace('{id}', 'E2')}\n`)
	})

	it.each(['s.1', 's/1', "s'1"])(
		'E36: an edge from the node %s goes into the chart that declares it (spec-integrity#R571)',
		(node) => {
			put(FN, two.replace('F([A change])', `${node}([A change])`))
			expect(make(edge(`${node} -->|{id}: x| b`), FN).created).toBe(true)
			expect(graphFailures()).toEqual([])
		},
	)

	it.each([
		'a o-- {id}: x --o b',
		'a x-- {id}: x --x b',
		'a o-. {id}: x .-o b',
		'a o== {id}: x ==o b',
		'A -- {id}: x | y --> b',
		'direction -->|{id}: x| b',
	])('E35: the edge %s, which Mermaid reads, is taken (spec-integrity#R578)', (e) => {
		const node = e.split(' ')[0] as string
		put(FN, two.replace('F([A change])', `${node}([A change])`))
		expect(make(edge(e), FN).created).toBe(true)
		expect(graphFailures()).toEqual([])
	})

	it.each([
		'L -->|"{id}: x| b',
		'L -->|{id}: say "x"| b',
		'class -->|{id}: x| b',
		'style -->|{id}: x| b',
		'click -->|{id}: x| b',
		'end -->|{id}: x| b',
		'A -->|{id}: x| end',
		'A -->|{id}: x| class.1',
		'graph -->|{id}: x| b',
	])('E35: the edge %s, which Mermaid does not read, is refused (spec-integrity#R578)', (e) => {
		expect(refused(edge(e), FN).reason).toBe('form')
	})

	it.each(['A -->|{id}, E1: a case| b', 'A -->|E9: a case| b'])(
		'E35: the edge %s does not open with the ID alone, so it is refused',
		(e) => {
			expect(refused(edge(e), FN).reason).toBe('form')
		},
	)

	it('E39: a chart in any fence form is a chart, so its edge is asked for', () => {
		coded('## Decision graph\n\n~~~mermaid\nflowchart TD\n  A([a]) -->|E1: x| b\n~~~\n\n')
		expect(refused({ prefix: 'E', from: ['spec#R1'] }, FN).message).toContain('--edge')
	})

	it('E36: a node named x keeps its name before a link with no space', () => {
		coded('## Decision graph\n\n```mermaid\nflowchart TD\n  x([A])\n```\n\n')
		expect(make(edge('x-->|{id}: y| b'), FN).created).toBe(true)
		expect(JSON.stringify(checkFolder(at(FN)))).not.toContain('E2: no edge label')
	})

	it('E3: an extension of an E ID needs its edge too', () => {
		expect(refused({ prefix: 'E1', from: ['spec#R1'] }, FN).reason).toBe('usage')
		expect(make(edge('A -->|{id}: a case| b'), FN).created).toBe(true)
		expect(make({ ...edge('A -->|{id}: x| c'), prefix: 'E1' }, FN)).toMatchObject({ created: true, id: 'E1.1' })
	})

	it('E38: an edge for a statement that is no E statement of a code spec is refused', () => {
		expect(refused({ edge: 'A -->|{id}: z| b' }).reason).toBe('usage')
		expect(refused({ prefix: 'R', from: ['spec#R1'], edge: 'A -->|{id}: z| b' }, FN).reason).toBe('usage')
	})

	const coded = (graph: string) =>
		put(FN, spec(IMP, stmt('E1', 'from: spec#R1')).replace(/## Decision graph[\s\S]*?(?=## Notes)/, graph))

	it('E39: with a graph that has no chart the statement is created with no edge, and its row is asked for', () => {
		coded('## Decision graph\n\n| Edge | When |\n| --- | --- |\n| E1 | x |\n\n')
		const r = make({ prefix: 'E', from: ['spec#R1'] }, FN)
		expect(r).toMatchObject({ created: true, id: 'E2', next: expect.stringContaining('row or item of E2') })
	})

	it('E40: a code spec with no decision graph section takes no E statement but an accepted departure', () => {
		coded('')
		expect(refused({ prefix: 'E', from: ['spec#R1'] }, FN).message).toContain('no ## Decision graph section')
		expect(refused(edge('A -->|{id}: z| b'), FN).reason).toBe('usage')
		expect(make({ prefix: 'E', from: ['spec#R1'], text: 'SHP-25: copied.' }, FN).created).toBe(true)
	})

	it.each(['L -->\\|{id}: none\\| n[Nothing]', 'nonsense {id}', 'A -->|a case| b', 'A -->|{id}: a case|', 'A --> b'])(
		'E35: the edge %s defines no ID, so it is refused and nothing is written (cyber-sdd#451)',
		(e) => {
			const r = refused(edge(e), FN)
			expect(r.reason).toBe('form')
			expect(r.message).toContain('<node> -->|{id}: <when>| <node>')
		},
	)
})
