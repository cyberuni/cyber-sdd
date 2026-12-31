import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkTrace } from '../realization/trace.js'
import { checkFolder } from './folder-check.js'
import { checkProject } from './project.js'
import { REGISTRY_FILE } from './registry.js'
import {
	type CodeSpecInput,
	createCodeSpec,
	createProjectSpec,
	createRealization,
	type ProjectSpecInput,
	type SpecCreated,
} from './spec-create.js'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const maybe = (path: string) => (existsSync(at(path)) ? get(path) : null)
const noHistory = () => []
const ROOT = '.agents/spec/spec.md'
const CODE = '## Use cases\n\nNone yet.\n\n## Decision graph\n\n```mermaid\nflowchart TD\n```\n'
const stmt = (id: string, state = 'decided') => `- **${id}** (${state}) text of ${id}.\n  <!-- ail -->\n`
const rootSpec = (extra = '') =>
	`---\nmetadata:\n  ail: "0.1"\n---\n\n# SDD\n\n(approved) The root outcome.\n  <!-- ail -->\n\n${extra}## Requirements\n\n${stmt('R1')}`
const design = (input: Partial<ProjectSpecInput> = {}, options = {}) =>
	createProjectSpec(
		root,
		{ name: 'billing', title: 'Billing', outcome: 'Customers are billed.', cwd: root, ...input },
		{ history: noHistory, ...options },
	)
const functional = (input: Partial<CodeSpecInput> = {}, options = {}) =>
	createCodeSpec(root, { path: 'src/a.spec.md', title: 'A', cwd: root, ...input }, { history: noHistory, ...options })
/** Every file of the project with its text, to tell that a refusal changed none. */
const tree = (dir = root, out: Record<string, string> = {}): Record<string, string> => {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, e.name)
		if (e.isDirectory()) tree(p, out)
		else out[p.slice(root.length + 1)] = readFileSync(p, 'utf8')
	}
	return out
}
/** Asserts a refusal that changed no file. */
const refused = (run: () => SpecCreated): Extract<SpecCreated, { created: false }> => {
	const before = tree()
	const r = run()
	expect(tree()).toEqual(before)
	expect(r.created).toBe(false)
	return r as Extract<SpecCreated, { created: false }>
}
const created = (r: SpecCreated): Extract<SpecCreated, { created: true }> => {
	expect(r).toMatchObject({ created: true })
	return r as Extract<SpecCreated, { created: true }>
}
const table = (text: string) => text.split('\n').filter((l) => l.startsWith('|'))

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'spec-create-'))
	put('package.json', '{}\n')
	put(ROOT, rootSpec())
	put('src/code.spec.md', `---\nmetadata:\n  ail: "0.1"\n---\n\n# Code\n\n${stmt('E1')}`)
	put('src/other/code.spec.md', `---\nmetadata:\n  ail: "0.1"\n---\n\n# Code\n\n${stmt('E1')}`)
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('create a spec (spec-integrity#UC26, spec-integrity#R377, spec-integrity#R438, spec-integrity#R443)', () => {
	it('E1: a child is in its place with its title, outcome, link to the parent’s terms, and a table of children made for a parent with none, and no entry for the parent', () => {
		const r = created(design())
		expect(r).toMatchObject({ kind: 'project', file: '.agents/spec/billing/spec.md', parent: ROOT, table: true })
		const child = get('.agents/spec/billing/spec.md')
		expect(child).toContain('# Billing\n\n(assumed) Customers are billed.\n<!-- ail -->')
		expect(child).toContain('[SDD](../spec.md)')
		expect(child).toMatch(
			/## Use cases\n\nNone yet\.\n\n## Criteria\n\nNone yet\.\n\n## Open questions\n\nNone yet\.\n\n## References\n\nNone yet\.\n$/,
		)
		expect(child).toContain('metadata:\n  ail: "0.1"')
		expect(child).not.toMatch(/^(imports|implements|sources):/m)
		expect(table(get(ROOT))).toEqual([
			'| Child | Skill | Loop |',
			'| --- | --- | --- |',
			'| [billing](billing/spec.md) |  | Customers are billed. |',
		])
		expect(get(ROOT)).toContain('<!-- ail -->\n\n| Child')
		expect(get(ROOT)).toContain('## Requirements')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E2: a second child adds its row to the parent’s table, after the rows it has, with the skill the agent gives', () => {
		created(design())
		created(
			design({
				name: 'tax',
				title: 'Tax',
				outcome: 'Tax is computed | exactly.',
				skill: '`/tax`',
				state: 'derived',
				from: ['https://example.com/tax'],
			}),
		)
		expect(table(get(ROOT))).toEqual([
			'| Child | Skill | Loop |',
			'| --- | --- | --- |',
			'| [billing](billing/spec.md) |  | Customers are billed. |',
			'| [tax](tax/spec.md) | `/tax` | Tax is computed \\| exactly. |',
		])
		expect(get('.agents/spec/tax/spec.md')).toContain('(derived) Tax is computed | exactly.')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E3: a child of a child, named by its folder or its file, links the parent’s own file, and a parent written as README.md is found', () => {
		put(
			'.agents/spec/legacy/README.md',
			'<!-- ail 0.1 -->\n\n# Legacy\n\n(assumed) Old.\n  <!-- ail -->\n\n## Use cases\n',
		)
		created(design({ name: 'part', title: 'Part', parent: '.agents/spec/legacy' }))
		expect(get('.agents/spec/legacy/part/spec.md')).toContain('[Legacy](../README.md)')
		expect(table(get('.agents/spec/legacy/README.md'))[2]).toBe('| [part](part/spec.md) |  | Customers are billed. |')
		created(design({ name: 'deep', parent: '.agents/spec/legacy/part/spec.md', title: 'Deep' }))
		expect(get('.agents/spec/legacy/part/deep/spec.md')).toContain('[Part](../spec.md)')
		expect(table(get('.agents/spec/legacy/part/spec.md')).slice(2)).toEqual([
			'| [deep](deep/spec.md) |  | Customers are billed. |',
		])
		expect(get(ROOT)).toBe(rootSpec())
	})
	it('E4: the project’s root spec is created with no parent, no link, and no table', () => {
		rmSync(at(ROOT))
		const r = created(design({ name: undefined, title: 'SDD', outcome: 'The root outcome.' }))
		expect(r).toMatchObject({ file: ROOT })
		expect(r.parent).toBeUndefined()
		const text = get(ROOT)
		expect(text).toContain('# SDD\n\n(assumed) The root outcome.')
		expect(text).toContain('metadata:\n  ail: "0.1"')
		expect(text).not.toContain('terms of the parent')
		expect(text).not.toContain('|')
	})
	it('E5: the registry is written with the files when the project holds one, and the file adds no statement', () => {
		const r = created(design())
		expect(r.files).toEqual(['.agents/spec/billing/spec.md', '.agents/spec/billing/changes.md', ROOT])
		expect(r.registry).toBe('created')
		const registry = JSON.parse(get(REGISTRY_FILE)) as { files: Record<string, { statements: object }> }
		expect(registry.files['.agents/spec/billing/spec.md']?.statements).toEqual({})
		expect(registry.files[ROOT]?.statements).toHaveProperty('R1')
	})
})

describe('the sections and the record of a new spec (spec-integrity#UC26)', () => {
	const sections = (text: string) => [...text.matchAll(/^## (.+)\n\nNone yet\.$/gm)].map((m) => m[1])
	const headings = (text: string) => [...text.matchAll(/^## (.+)$/gm)].map((m) => m[1])

	it('E29: the outcome sentence of a new spec has its record entry beside it', () => {
		created(design())
		expect(get('.agents/spec/billing/changes.md')).toContain(
			'## Section: Billing\n\nCreated through the command (assumed)',
		)
	})
	it('E30: a root project spec holds the sections check 1 requires, in order, each with its placeholder', () => {
		rmSync(at(ROOT))
		created(design({ name: undefined, title: 'SDD' }))
		const want = [
			'What',
			'Key terms',
			'Goals',
			'Non-goals',
			'Actors',
			'Use cases',
			'Criteria',
			'Open questions',
			'References',
		]
		expect(sections(get(ROOT))).toEqual(want)
		expect(headings(get(ROOT))).toEqual(want)
		expect(checkFolder(at(ROOT)).checks.filter((c) => c.status === 'fail')).toEqual([])
	})
	it('E31: a feature spec holds the sections of a root spec, so create finds each one', () => {
		created(design())
		const file = '.agents/spec/billing/spec.md'
		const want = [
			'What',
			'Key terms',
			'Goals',
			'Non-goals',
			'Actors',
			'Use cases',
			'Criteria',
			'Open questions',
			'References',
		]
		expect(sections(get(file))).toEqual(want)
		expect(headings(get(file))).toEqual(want)
		expect(checkFolder(at(file)).checks.filter((c) => c.status === 'fail')).toEqual([])
	})
	it('E32: a code spec holds Use cases with its placeholder and an empty Decision graph', () => {
		created(functional())
		expect(get('src/a.spec.md')).toContain(
			'# A\n\n## Use cases\n\nNone yet.\n\n## Decision graph\n\n```mermaid\nflowchart TD\n```\n',
		)
		expect(checkFolder(at('src/a.spec.md')).ok).toBe(true)
	})
})

describe('refuse to create a spec (spec-integrity#UC26.1, spec-integrity#UC26.2, spec-integrity#UC26.3)', () => {
	it('E6: a child whose folder already exists is refused, the folder named, and no file changes (spec-integrity#UC26.1, spec-integrity#R378)', () => {
		put('.agents/spec/billing/notes.md', 'x\n')
		const r = refused(() => design())
		expect(r).toMatchObject({ reason: 'exists', item: '.agents/spec/billing' })
		expect(r.message).toContain('.agents/spec/billing')
	})
	it('E7: a root project spec that already exists is refused, the file named (spec-integrity#UC26.1, spec-integrity#R378)', () => {
		const r = refused(() => design({ name: undefined }))
		expect(r).toMatchObject({ reason: 'exists', item: ROOT })
	})
	it('E8: a parent that does not exist is refused, named, and no file changes (spec-integrity#UC26.2, spec-integrity#R379)', () => {
		const r = refused(() => design({ parent: '.agents/spec/nowhere' }))
		expect(r).toMatchObject({ reason: 'missing-parent', item: '.agents/spec/nowhere' })
		expect(r.message).toContain('.agents/spec/nowhere')
		expect(refused(() => design({ parent: '.agents/spec/nowhere/spec.md' })).reason).toBe('missing-parent')
		rmSync(at(ROOT))
		expect(refused(() => design()).reason).toBe('missing-parent')
	})
	it('E9: a parent that is no spec of the project’s tree is refused', () => {
		expect(refused(() => design({ parent: 'src/code.spec.md' })).reason).toBe('not-project-spec')
		put('docs/spec.md', '# Docs\n')
		expect(refused(() => design({ parent: 'docs' })).reason).toBe('not-project-spec')
	})
	it('E10: a child named for a delivery or a layer is refused, whatever its case (spec-integrity#UC26.3, spec-integrity#R380)', () => {
		for (const name of ['cli', 'lib', 'LIB', 'skill', 'mcp', 'library']) {
			const r = refused(() => design({ name }))
			expect(r).toMatchObject({ reason: 'layer-name', item: name })
		}
		created(design({ name: 'client' }))
	})
	it('E11: no title, no outcome, no state, a folder name that is no name, or a parent with no name is refused as usage', () => {
		expect(refused(() => design({ title: ' ' })).reason).toBe('usage')
		expect(refused(() => design({ outcome: 'one\ntwo' })).reason).toBe('usage')
		expect(refused(() => design({ state: 'maybe' })).reason).toBe('usage')
		expect(refused(() => design({ name: '../x' })).reason).toBe('usage')
		expect(refused(() => design({ name: undefined, parent: '.agents/spec' })).reason).toBe('usage')
	})
})

describe('create a code spec (spec-integrity#UC26, spec-integrity#R377, spec-integrity#R446, spec-integrity#R467, spec-integrity#R498)', () => {
	it('E12: the file is in its place with its title and an `implements:` that declares a key and a path for each file, the key derived from the file when the agent gives none', () => {
		created(design())
		const r = created(
			functional({
				implements: [{ path: '.agents/spec/billing/spec.md' }, { path: '.agents/spec/spec.md', key: 'root' }],
			}),
		)
		expect(r.entries).toEqual([
			{ record: 'implements', key: 'billing', reference: '../.agents/spec/billing/spec.md', derived: true },
			{ record: 'implements', key: 'root', reference: '../.agents/spec/spec.md', derived: false },
		])
		expect(get('src/a.spec.md')).toBe(
			'---\nmetadata:\n  ail: "0.1"\n  ail.implements.billing: ../.agents/spec/billing/spec.md\n  ail.implements.root: ../.agents/spec/spec.md\n---\n\n# A\n\n' +
				CODE,
		)
		expect(checkProject(root).failures).toEqual([])
	})
	it('E13: a path in the spec’s own folder is written `./`, a path read from another folder is read from the spec’s, and the file is made with its folders', () => {
		put('.agents/spec/billing/spec.md', '<!-- ail 0.1 -->\n\n# Billing\n\n(assumed) x.\n  <!-- ail -->\n')
		const r = created(
			functional({ path: 'pkg/deep/b.spec.md', implements: [{ path: '.agents/spec/billing/spec.md' }] }),
		)
		expect(r.entries[0]?.reference).toBe('../../.agents/spec/billing/spec.md')
		const sibling = created(
			functional({ path: '.agents/spec/billing/c.spec.md', implements: [{ path: '.agents/spec/billing/spec.md' }] }),
		)
		expect(sibling.entries[0]?.reference).toBe('./spec.md')
		expect(get('.agents/spec/billing/c.spec.md')).toContain('  ail.implements.billing: ./spec.md')
		expect(checkProject(root).failures).toEqual([])
	})
	it('E14: a code spec with no files to implement has its title, the opt-in, and its sections alone', () => {
		const r = created(functional())
		expect(r.entries).toEqual([])
		expect(get('src/a.spec.md')).toBe(`---\nmetadata:\n  ail: "0.1"\n---\n\n# A\n\n${CODE}`)
	})
	it('E15: two files that derive one key are refused, both named, no key is derived for either, and the same input gives the same refusal (spec-integrity#R498, spec-integrity#R503)', () => {
		put('a/x.spec.md', '# A\n')
		put('b/x.spec.md', '# A\n')
		const r = refused(() => functional({ implements: [{ path: 'a/x.spec.md' }, { path: 'b/x.spec.md' }] }))
		expect(r.reason).toBe('key-collision')
		expect(r.message).toContain('`x`')
		expect(r.message).toContain('b/x.spec.md')
		expect(r.message).not.toContain('x-2')
		expect(refused(() => functional({ implements: [{ path: 'a/x.spec.md' }, { path: 'b/x.spec.md' }] })).message).toBe(
			r.message,
		)
		// The agent's next call gives a key to each entry that has none.
		const again = created(
			functional({
				implements: [
					{ path: 'a/x.spec.md', key: 'x-a' },
					{ path: 'b/x.spec.md', key: 'x-b' },
				],
			}),
		)
		expect(again.entries.map((e) => `${e.key}:${e.derived}`)).toEqual(['x-a:false', 'x-b:false'])
	})
	it('E16: a key the agent gives is kept, and a key derived for another entry that equals it refuses, the entries named, and the command adds no number', () => {
		put('a/x.spec.md', '# A\n')
		put('b/x.spec.md', '# A\n')
		const r = refused(() => functional({ implements: [{ path: 'a/x.spec.md' }, { path: 'b/x.spec.md', key: 'x' }] }))
		expect(r).toMatchObject({ reason: 'key-collision' })
		expect(r.message).toContain('b/x.spec.md')
		const kept = created(functional({ implements: [{ path: 'a/x.spec.md', key: 'first' }, { path: 'b/x.spec.md' }] }))
		expect(kept.entries.map((e) => `${e.key}:${e.derived}`)).toEqual(['first:false', 'x:true'])
	})
})

describe('refuse to create a code spec (spec-integrity#UC26.1, spec-integrity#UC26.11)', () => {
	it('E17: a file that already exists is refused, named, and no file changes (spec-integrity#UC26.1, spec-integrity#R378)', () => {
		const r = refused(() => functional({ path: 'src/code.spec.md' }))
		expect(r).toMatchObject({ reason: 'exists', item: 'src/code.spec.md' })
		mkdirSync(at('src/dir.spec.md'))
		expect(refused(() => functional({ path: 'src/dir.spec.md' })).reason).toBe('exists')
	})
	it('E18: a path that is no `.spec.md`, a path outside the project, or no title is refused as usage or outside', () => {
		expect(refused(() => functional({ path: 'src/a.md' })).reason).toBe('usage')
		expect(refused(() => functional({ title: '' })).reason).toBe('usage')
		expect(refused(() => functional({ path: '../elsewhere.spec.md' })).reason).toBe('outside')
	})
	it('E19: a key that breaks the key rule is refused, named, and no file changes (spec-integrity#UC26.11, spec-integrity#R446)', () => {
		for (const key of ['Bad_Key', '-x', 'x-', 'a--b', 'a'.repeat(65), '']) {
			const r = refused(() => functional({ implements: [{ path: 'src/code.spec.md', key }] }))
			expect(r).toMatchObject({ reason: 'key', item: key })
		}
	})
	it('E20: a key twice is refused, the key named (spec-integrity#UC26.11, spec-integrity#R503)', () => {
		const r = refused(() =>
			functional({
				implements: [
					{ path: 'src/code.spec.md', key: 'x' },
					{ path: 'src/other/code.spec.md', key: 'x' },
				],
			}),
		)
		expect(r).toMatchObject({ reason: 'key', item: 'x' })
	})
	it('E21: a second entry for one file is refused, the entry named, written alike or through another path (spec-integrity#UC26.11, spec-integrity#R504)', () => {
		const r = refused(() =>
			functional({
				implements: [
					{ path: 'src/code.spec.md', key: 'one' },
					{ path: './src/../src/code.spec.md', key: 'two' },
				],
			}),
		)
		expect(r).toMatchObject({ reason: 'duplicate-file', item: './src/../src/code.spec.md' })
	})
	it('E22: an entry whose path names no file, or leaves the project, would create an invalid reference and is refused by the write step (spec-integrity#UC26.5, spec-integrity#R384)', () => {
		for (const path of ['src/missing.spec.md', '../outside.spec.md']) {
			const r = refused(() => functional({ implements: [{ path }] }))
			expect(r.reason).toBe('reference')
			expect(r.problems?.length).toBeGreaterThan(0)
		}
	})
})

describe('refuse an entry that names no spec file (spec-integrity#R446)', () => {
	it('E23: an entry whose path names a file that is no spec file is refused, the entry named (spec-integrity#R446, spec-integrity#R507)', () => {
		expect(refused(() => functional({ implements: [{ path: 'package.json' }] }))).toMatchObject({
			reason: 'not-spec',
			item: 'package.json',
		})
	})
})

describe('refuse or fail a write (spec-integrity#UC26.4, spec-integrity#UC26.5)', () => {
	it('E24: a parent changed by another writer after the command read it is refused, the parent named, and the new file is not written (spec-integrity#UC26.4, spec-integrity#R364)', () => {
		const edited = `${rootSpec()}\nedited by another writer\n`
		const r = design({}, { afterCheck: () => writeFileSync(at(ROOT), edited) })
		expect(r).toMatchObject({ created: false, reason: 'changed' })
		expect((r as { problems?: { file: string }[] }).problems?.map((p) => p.file)).toEqual([ROOT])
		expect(r.created === false && r.message).toContain(ROOT)
		expect(existsSync(at('.agents/spec/billing'))).toBe(false)
		expect(get(ROOT)).toBe(edited)
		expect(maybe(REGISTRY_FILE)).toBeNull()
	})
	it('E25: a registry that cannot be read refuses the creation and names the registry, no file changes (spec-integrity#UC26.5, spec-integrity#R397)', () => {
		put(REGISTRY_FILE, '{ not json')
		const r = refused(() => design())
		expect(r.reason).toBe('registry')
		expect(r.message).toContain(REGISTRY_FILE)
		expect(refused(() => functional()).reason).toBe('registry')
	})
	it('E26: a failure during the writes is not undone, and the command names the files it wrote (spec-integrity#UC26.5, spec-integrity#R320)', () => {
		let n = 0
		const r = design(
			{},
			{
				write: (path: string, text: string) => {
					if (++n === 2) throw new Error('disk full')
					mkdirSync(dirname(path), { recursive: true })
					writeFileSync(path, text)
				},
			},
		)
		expect(r).toMatchObject({ created: false, reason: 'partial-write', written: ['.agents/spec/billing/spec.md'] })
		expect(existsSync(at('.agents/spec/billing/spec.md'))).toBe(true)
		expect(get(ROOT)).toBe(rootSpec())
	})
	it('E27: a created code spec is written with the registry, and a project with no registry gets one made from the files (spec-integrity#R391, spec-integrity#R396)', () => {
		expect(maybe(REGISTRY_FILE)).toBeNull()
		const r = created(functional({ implements: [{ path: '.agents/spec/spec.md' }] }))
		expect(r.registry).toBe('created')
		expect(maybe(REGISTRY_FILE)).not.toBeNull()
	})
})

describe('the skill script (spec-integrity#R342)', () => {
	it('E28: rules.mjs create-spec gives the result of the two functions for the same input, printing it and exiting 0, or printing the refusal and exiting 1', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const exec = (...args: string[]) =>
			spawnSync('node', [script, 'create-spec', ...args], { cwd: root, encoding: 'utf8' })
		const d = exec('project', 'billing', '--title', 'Billing', '--outcome', 'Customers are billed.')
		expect(d.status).toBe(0)
		expect(JSON.parse(d.stdout)).toMatchObject({
			created: true,
			kind: 'project',
			file: '.agents/spec/billing/spec.md',
			table: true,
		})
		expect(get('.agents/spec/billing/spec.md')).toContain('# Billing')
		const f = exec(
			'code',
			'src/n.spec.md',
			'--title',
			'N',
			'--implements',
			'b=.agents/spec/billing/spec.md',
			'--implements',
			'.agents/spec/spec.md',
		)
		expect(f.status).toBe(0)
		expect(JSON.parse(f.stdout)).toMatchObject({ created: true, kind: 'code' })
		expect(get('src/n.spec.md')).toContain(
			'  ail.implements.b: ../.agents/spec/billing/spec.md\n  ail.implements.project-spec: ../.agents/spec/spec.md',
		)
		const before = tree()
		const bad = exec('project', 'cli', '--title', 'Cli', '--outcome', 'x')
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ created: false, reason: 'layer-name' })
		expect(tree()).toEqual(before)
		expect(exec('code', 'src/m.spec.md').status).toBe(2)
		expect(exec('nonsense').status).toBe(2)
	})
})

describe('create a child of a child (spec-integrity#UC26)', () => {
	it('E33: a feature spec that gains its first child gains References, and the root and a second child add none (spec-integrity#R443)', () => {
		created(design())
		expect(get(ROOT)).not.toContain('## References')
		created(design({ name: 'part', title: 'Part', parent: '.agents/spec/billing' }))
		created(design({ name: 'other', title: 'Other', parent: '.agents/spec/billing' }))
		const parent = get('.agents/spec/billing/spec.md')
		expect(parent).toContain('| Child |')
		expect(parent.match(/^## References$/gm)).toHaveLength(1)
		expect(parent).toMatch(/## Open questions\n\nNone yet\.\n\n## References\n\nNone yet\.\n$/)
		expect(checkProject(root).failures).toEqual([])
	})
})

describe('create a realization (spec-integrity#UC36)', () => {
	const make = (spec: string) => createRealization(root, { spec, cwd: root }, { history: noHistory })
	const REAL = '.agents/spec/billing/realization.md'
	beforeEach(() => {
		design()
		const spec = '.agents/spec/billing/spec.md'
		put(
			spec,
			get(spec).replace(
				'## Criteria\n\nNone yet.\n',
				`## Criteria\n\n${stmt('R1', 'assumed')}${stmt('R2', 'assumed')}`,
			),
		)
	})
	it('E34: it declares the spec beside it and lists each criterion untraced, and the graph and the trace pass', () => {
		expect(created(make('.agents/spec/billing'))).toMatchObject({ kind: 'realization', file: REAL })
		expect(get(REAL)).toBe(
			'---\nmetadata:\n  ail: "0.1"\n  ail.implements.billing: ./spec.md\n---\n\n# Realization: Billing\n\n## Untraced\n\n- R1\n- R2\n',
		)
		expect(checkProject(root).valid).toBe(true)
		expect(checkTrace(root, 'billing')).toMatchObject({ ok: true, untraced: ['R1', 'R2'] })
	})
	it('E35: a realization that exists, and a path that is no spec, are refused', () => {
		created(make('.agents/spec/billing'))
		expect(refused(() => make('.agents/spec/billing/spec.md')).reason).toBe('exists')
		expect(refused(() => make('src/code.spec.md')).reason).toBe('not-project-spec')
		expect(refused(() => make('.agents/spec/none')).reason).toBe('missing-parent')
	})
})
