import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { projectSpecOf } from './citers.js'
import { specFile } from './markdown.js'
import { checkProject } from './project.js'
import { isRecordPath, recordFileOf } from './record.js'
import { REGISTRY_FILE } from './registry.js'
import { showStatement } from './show.js'
import { type MoveInput, moveSpec, type SpecMoved } from './spec-move.js'
import { validate } from './validate.js'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const maybe = (path: string) => (existsSync(at(path)) ? get(path) : null)
const noHistory = () => []
const stmt = (id: string, ann = '') =>
	`- ${id} (directed) text of ${id}.\n  <!-- ail id: ${id}${ann === '' ? '' : `; ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\nmetadata:\n  ail: "1.0"\n${records}---\n\n# T\n\n## Requirements\n\n${items.join('')}`
/** A project spec: its records, a title, the link to the parent's terms when it has a parent, and its statements. */
const design = (title: string, records: string, up: string | undefined, children: string[], ...items: string[]) =>
	`---\nmetadata:\n  ail: "1.0"\n${records}---\n\n# ${title}\n\n(approved) The outcome of ${title}.\n  <!-- ail -->\n\n${
		up === undefined ? '' : `The terms of the parent project spec, [SDD](${up}), hold here.\n\n`
	}${children.length === 0 ? '' : `| Child | Skill | Loop |\n| --- | --- | --- |\n${children.join('\n')}\n\n`}## Criteria\n\n${items.join('')}`
const ROOT = '.agents/spec/spec.md'
const ALPHA = '.agents/spec/alpha/spec.md'
const BETA = '.agents/spec/beta/spec.md'
const INNER = '.agents/spec/alpha/inner/spec.md'
const A = 'src/a.spec.md'
const LIB = 'src/lib.spec.md'
const REPO = 'https://github.com/cyberuni/cyber-sdd'
const ROOT_TEXT = design(
	'SDD',
	'',
	undefined,
	['| [alpha](alpha/spec.md) | `alpha-skill` | alpha does it |', '| [beta](beta/spec.md) | | beta does it |'],
	stmt('R1'),
	stmt('R2'),
)
const ALPHA_TEXT = design(
	'Alpha',
	'  ail.imports.project-spec: ../spec.md\n  ail.imports.lib: ../../../src/lib.spec.md\n',
	'../spec.md',
	['| [inner](inner/spec.md) | | inner does it |'],
	stmt('R1', 'sdd.from: project-spec#R1'),
	stmt('R2', 'sdd.from: lib#E1, ../../../src/lib.spec.md#E2'),
	stmt('R3', 'sdd.from: R1'),
)
const INNER_TEXT = design(
	'Inner',
	'  ail.imports.alpha: ../spec.md\n',
	'../spec.md',
	[],
	stmt('R1', 'sdd.from: alpha#R1'),
)
const BETA_TEXT = design('Beta', '  ail.imports.project-spec: ../spec.md\n', '../spec.md', [], stmt('R1'))
const REAL_TEXT = `---\nmetadata:\n  ail: "1.0"\n  ail.implements.alpha: ./spec.md\n  ail.imports.lib: ../../../src/lib.spec.md\n---\n\n# Realization\n\n## R1\n\n- E1 (induced) the edge, see [Alpha](spec.md).\n  <!-- ail id: E1; sdd.from: R1, lib#E1 -->\n\n## Untraced\n\n- R2\n`
const A_TEXT = spec(
	`  ail.implements.alpha: ../.agents/spec/alpha/spec.md\n  ail.imports.lib: ./lib.spec.md\n  ail.imports.cyber-sdd: ${REPO}\ntests:\n  - a.test.ts\n`,
	stmt('E1', 'sdd.from: alpha#R1, lib#E1'),
	stmt('E2', 'sdd.from: ./lib.spec.md#E2, ../.agents/spec/alpha/inner/spec.md#R1; sdd.decided-by: cyber-sdd#289 Q1'),
	stmt('E3', 'sdd.from: ./lib.spec.md'),
)
const TESTS = [
	"import { it } from 'vitest'",
	"it('E1: alpha#R1 is read through its key', () => {})",
	"it('E2: lib#{E1, E2} as a group', () => {})",
	'',
].join('\n')
const change = (from: string, to: string, options = {}, more: Partial<MoveInput> = {}) =>
	moveSpec(root, { from, to, cwd: root, ...more }, { history: noHistory, ...options })
type Refusal = Extract<SpecMoved, { moved: false }>
type Done = Extract<SpecMoved, { moved: true }>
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
const refused = (from: string, to: string, options = {}): Refusal => {
	const before = tree()
	const r = change(from, to, options)
	expect(tree()).toEqual(before)
	expect(r.moved).toBe(false)
	return r as Refusal
}
const done = (from: string, to: string, options = {}, more: Partial<MoveInput> = {}): Done => {
	const r = change(from, to, options, more)
	expect(r).toMatchObject({ moved: true })
	return r as Done
}
const valid = () => expect(checkProject(root).failures).toEqual([])
const front = (file: string) => /^---\n([\s\S]*?)\n---\n/.exec(get(file))?.[1] as string
const registryOf = () =>
	JSON.parse(get(REGISTRY_FILE)) as { files: Record<string, { statements: object; retired: string[] }> }

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'spec-move-'))
	put('package.json', '{}\n')
	put(ROOT, ROOT_TEXT)
	put(ALPHA, ALPHA_TEXT)
	put(INNER, INNER_TEXT)
	put('.agents/spec/alpha/realization.md', REAL_TEXT)
	put('.agents/spec/alpha/changes.md', '# Changes\n\n## R1\n\nSource: the Council.\n')
	put('.agents/spec/alpha/verdicts.md', '# Verdicts\n\n| ID | Verdict |\n| --- | --- |\n| R1 | pass |\n')
	put(BETA, BETA_TEXT)
	put(LIB, spec('', stmt('E1'), stmt('E2')))
	put('src/lib.changes.md', '# Changes\n\n## E1\n\nSource: the Council.\n')
	put('src/a.test.ts', TESTS)
	put(A, A_TEXT)
	put('src/c.spec.md', spec('', stmt('E1', 'sdd.from: ./lib.spec.md#E1'), stmt('E2')))
	put('src/d.spec.md', spec('  ail.imports.lib: ./lib.spec.md\n', stmt('E1', 'sdd.from: lib#E2')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('move a code spec (spec-integrity#UC30, spec-integrity#R415, spec-integrity#R440, spec-integrity#R460, spec-integrity#R463, spec-integrity#R464)', () => {
	it('E1: a code spec is at its new path with its changes and verdicts records and gone from the old, every statement keeping its ID, and the check stays valid', () => {
		put('src/lib.verdicts.md', '# Verdicts\n\n| ID | Verdict |\n| --- | --- |\n| E1 | pass |\n')
		valid()
		const r = done(LIB, 'src/shared/core.spec.md')
		expect(r).toMatchObject({ moved: true, kind: 'code', from: LIB, to: 'src/shared/core.spec.md' })
		expect(r.files.map((f) => f.to).sort()).toEqual([
			'src/shared/core.changes.md',
			'src/shared/core.spec.md',
			'src/shared/core.verdicts.md',
		])
		expect(maybe(LIB)).toBeNull()
		expect(maybe('src/lib.changes.md')).toBeNull()
		expect(maybe('src/lib.verdicts.md')).toBeNull()
		expect(get('src/shared/core.spec.md')).toBe(spec('', stmt('E1'), stmt('E2')))
		expect(get('src/shared/core.changes.md')).toContain('## E1')
		valid()
	})
	it('E2: the moved spec’s own implements:, imports:, sources:, and tests: paths name the same files from its new path, its keys and URLs staying', () => {
		const text = spec(
			`  ail.implements.alpha: ../.agents/spec/alpha/spec.md\n  ail.imports.lib: ./lib.spec.md\n  ail.imports.cyber-sdd: ${REPO}\ntests:\n  - a.test.ts\n  - ./sub/b.test.ts\n`,
			stmt('E1', 'sdd.from: alpha#R1, lib#E1'),
			stmt('E2'),
		)
		put(A, text)
		put('src/sub/b.test.ts', "import { it } from 'vitest'\n")
		done(A, 'src/deep/er/a.spec.md')
		expect(front('src/deep/er/a.spec.md')).toBe(
			`metadata:\n  ail: "1.0"\n  ail.implements.alpha: ../../../.agents/spec/alpha/spec.md\n  ail.imports.lib: ../../lib.spec.md\n  ail.imports.cyber-sdd: ${REPO}\ntests:\n  - ../../a.test.ts\n  - ../../sub/b.test.ts`,
		)
		expect(get('src/deep/er/a.spec.md')).toContain('sdd.from: alpha#R1, lib#E1')
		valid()
	})
	it('E3: a path another spec file’s record names the moved file by names its new path, each key and each `<key>#<ID>` reference staying, and a test name staying', () => {
		done(LIB, 'src/shared/core.spec.md')
		expect(front(A)).toContain('  ail.imports.lib: ./shared/core.spec.md\n')
		expect(get(A)).toContain('sdd.from: alpha#R1, lib#E1')
		expect(front('src/d.spec.md')).toContain('lib: ./shared/core.spec.md')
		expect(get('src/d.spec.md')).toContain('sdd.from: lib#E2')
		expect(get('src/a.test.ts')).toBe(TESTS)
		valid()
	})
	it('E4: an item that names the moved file by a path, over an ID, a group, or the whole file, is written through the key the citing file declares, or through an entry the command adds, and the citing statement’s record names the old reference and the new one', () => {
		const r = done(LIB, 'src/shared/core.spec.md', {}, { record: 'Council 2026-12-20.' })
		// A.E2 and A.E3 cite by a path, through the key lib the file declares.
		expect(get(A)).toContain('sdd.from: lib#E2, ../.agents/spec/alpha/inner/spec.md#R1')
		expect(get(A)).toContain('sdd.from: lib -->')
		expect(r.rewritten).toContainEqual({
			file: A,
			line: expect.any(Number),
			list: 'sdd.from',
			from: './lib.spec.md#E2',
			to: 'lib#E2',
		})
		// c.spec.md declares no key: an imports: entry is added under a derived key, never to implements:.
		expect(front('src/c.spec.md')).toContain('  ail.imports.core: ./shared/core.spec.md')
		expect(front('src/c.spec.md')).not.toContain('ail.implements')
		expect(get('src/c.spec.md')).toContain('sdd.from: core#E1')
		expect(r.entries).toEqual([
			{ file: 'src/c.spec.md', record: 'imports', key: 'core', reference: './shared/core.spec.md' },
		])
		expect(get('src/c.changes.md')).toContain('## E1')
		expect(get('src/c.changes.md')).toContain(
			'Council 2026-12-20. The file src/lib.spec.md was moved through the command to src/shared/core.spec.md (src/c.spec.md): sdd.from ./lib.spec.md#E1 became core#E1.',
		)
		expect(get('src/a.changes.md')).toContain('## E2')
		valid()
	})
	it('E27: an entry the move adds whose derived key equals one the citing file holds is refused, the entries named, no number added, and no file changed (spec-integrity#UC30, spec-integrity#R498, spec-integrity#R460)', () => {
		// c.spec.md cites lib by a path and declares no key for it, but holds `core` for another file.
		put(
			'src/c.spec.md',
			spec('  ail.imports.core: ../.agents/spec/spec.md\n', stmt('E1', 'sdd.from: ./lib.spec.md#E1')),
		)
		const r = refused(LIB, 'src/shared/core.spec.md')
		expect(r).toMatchObject({ reason: 'key-collision' })
		expect(r.message).toContain('`core`')
		expect(r.message).toContain('../.agents/spec/spec.md')
		expect(r.message).not.toContain('core-2')
		// The agent gives the key first, through an entry, and the move goes on.
		put(
			'src/c.spec.md',
			spec(
				'  ail.imports.core: ../.agents/spec/spec.md\n  ail.imports.library: ./lib.spec.md\n',
				stmt('E1', 'sdd.from: ./lib.spec.md#E1'),
			),
		)
		done(LIB, 'src/shared/core.spec.md')
		expect(get('src/c.spec.md')).toContain('sdd.from: library#E1')
		valid()
	})
	it('E5: a relative reference the moved spec carries that would no longer resolve is written through a key, an entry added when none declares the file, and one that still resolves is left', () => {
		put(
			'src/other/e.spec.md',
			spec('', stmt('E1', 'sdd.from: ../lib.spec.md#E1, ./sibling.spec.md#E1'), stmt('E2', 'sdd.from: E3'), stmt('E3')),
		)
		put('src/other/sibling.spec.md', spec('', stmt('E1')))
		done('src/other/e.spec.md', 'src/e.spec.md')
		expect(get('src/e.spec.md')).toContain('sdd.from: lib#E1, sibling#E1')
		expect(front('src/e.spec.md')).toContain(
			'  ail.imports.lib: ./lib.spec.md\n  ail.imports.sibling: ./other/sibling.spec.md',
		)
		expect(get('src/e.spec.md')).toContain('sdd.from: E3')
		expect(get('src/e.changes.md')).toContain('## E1')
		valid()
	})
	it('E6: the registry holds the moved file under its new path with its statements and its retired IDs, and none under the old', () => {
		put(
			REGISTRY_FILE,
			`${JSON.stringify({ version: 1, files: { [LIB]: { statements: { E1: { references: [] }, E2: { references: [] } }, retired: ['E9'] } } })}\n`,
		)
		const r = done(LIB, 'src/shared/core.spec.md')
		expect(r.registry).toBe('updated')
		const files = registryOf().files
		expect(files[LIB]).toBeUndefined()
		expect(files['src/shared/core.spec.md']?.retired).toEqual(['E9'])
		expect(Object.keys(files['src/shared/core.spec.md']?.statements ?? {})).toEqual(['E1', 'E2'])
		expect(JSON.stringify(files[A])).toContain('src/shared/core.spec.md#E1')
		expect(JSON.stringify(files)).not.toContain('src/lib.spec.md')
	})
})

describe('move: paths in decided-by and test names, and a move with no effect (spec-integrity#UC30)', () => {
	it('E28: a sdd.decided-by path that would stop resolving is written through a key, one carried by the moved spec and one naming the moved file (spec-integrity#R436)', () => {
		put(
			A,
			A_TEXT.replace('sdd.from: ./lib.spec.md -->', 'sdd.from: ./lib.spec.md; sdd.decided-by: ./lib.spec.md#E1 -->'),
		)
		done(LIB, 'src/x/lib.spec.md')
		expect(get(A)).toContain('sdd.from: lib; sdd.decided-by: lib#E1')
		valid()
		done(A, 'src/y/a.spec.md')
		expect(get('src/y/a.spec.md')).not.toContain('./lib.spec.md')
		valid()
	})

	it('E29: a test name that names a moved file by a path is written through the key the code spec that lists it declares, an entry added when it declares none, and as the bare ID for that spec’s own item (spec-integrity#R460, spec-integrity#R461)', () => {
		put('src/a.test.ts', `${TESTS}it('E3: ./lib.spec.md#E1 and ./lib.spec.md#{E1, E2} and ./lib.spec.md', () => {})\n`)
		put('src/c.spec.md', spec('tests:\n  - c.test.ts\n', stmt('E1')))
		put('src/c.test.ts', "it('E1: ./lib.spec.md#E2, not ./none.spec.md#E1', () => {})\n")
		const r = done(LIB, 'src/x/lib.spec.md')
		expect(get('src/a.test.ts')).toContain("it('E3: lib#E1 and lib#{E1, E2} and lib', () => {})")
		expect(get('src/a.test.ts')).toContain("it('E2: lib#{E1, E2} as a group'")
		expect(get('src/c.test.ts')).toBe("it('E1: lib#E2, not ./none.spec.md#E1', () => {})\n")
		expect(front('src/c.spec.md')).toContain('ail.imports.lib: ./x/lib.spec.md')
		expect(r.rewritten).toContainEqual({
			file: 'src/c.test.ts',
			line: 1,
			list: 'test name',
			from: './lib.spec.md#E2',
			to: 'lib#E2',
		})
		valid()
	})

	it('E29: a test name of the moved code spec that names its own item by a path is written as the bare ID (spec-integrity#R460)', () => {
		put('src/a.test.ts', "it('E1: ./a.spec.md#E2', () => {})\n")
		done(A, 'src/y/b.spec.md')
		expect(get('src/a.test.ts')).toBe("it('E1: E2', () => {})\n")
		valid()
	})

	it('E30: a spec file or folder moved to the path it has now is refused as having no effect (spec-integrity#R535, spec-integrity#UC30.16)', () => {
		for (const [from, to] of [
			[LIB, LIB],
			['.agents/spec/alpha', '.agents/spec/alpha'],
			[ALPHA, '.agents/spec/alpha'],
			[ALPHA, ALPHA],
		] as const) {
			const r = refused(from, to)
			expect(r.reason).toBe('no-effect')
			expect(r.message).toContain('no effect')
		}
	})

	it('E31: a child project spec that gains its first child gains References beside its table of children (spec-integrity#R443)', () => {
		done('.agents/spec/alpha/inner', '.agents/spec/beta/inner')
		expect(get(BETA)).toContain('| Child |')
		expect(get(BETA)).toContain('## References')
		expect(get(ROOT)).not.toContain('## References')
		valid()
	})
})

describe('move a project spec’s folder (spec-integrity#UC30, spec-integrity#R415, spec-integrity#R438, spec-integrity#R440, spec-integrity#R443, spec-integrity#R460, spec-integrity#R461, spec-integrity#R462)', () => {
	it('E7: a project spec’s folder, its records, and the project spec nested in it are at the new path and gone from the old, every statement keeping its ID, and the check stays valid', () => {
		valid()
		const r = done('.agents/spec/alpha', '.agents/spec/beta/alpha')
		expect(r).toMatchObject({ moved: true, kind: 'project', from: '.agents/spec/alpha', to: '.agents/spec/beta/alpha' })
		expect(r.files.map((f) => f.to).sort()).toEqual([
			'.agents/spec/beta/alpha/changes.md',
			'.agents/spec/beta/alpha/inner/spec.md',
			'.agents/spec/beta/alpha/realization.md',
			'.agents/spec/beta/alpha/spec.md',
			'.agents/spec/beta/alpha/verdicts.md',
		])
		expect(existsSync(at('.agents/spec/alpha'))).toBe(false)
		expect(get('.agents/spec/beta/alpha/inner/spec.md')).toBe(INNER_TEXT)
		expect(get('.agents/spec/beta/alpha/verdicts.md')).toContain('| R1 | pass |')
		expect(get('.agents/spec/beta/alpha/spec.md')).toContain('- R3 (directed) text of R3.')
		valid()
	})
	it('E8: a project spec moved under another parent leaves the old parent’s table of children, gets a row in the new parent’s with its cells, and links to the new parent’s terms, adding and re-pointing no entry for a parent', () => {
		const r = done('.agents/spec/alpha', '.agents/spec/beta/alpha')
		expect(r.table).toEqual({ left: { file: ROOT, lost: false }, joined: { file: BETA, gained: true } })
		expect(get(ROOT)).not.toContain('[alpha]')
		expect(get(ROOT)).toContain('| [beta](beta/spec.md) | | beta does it |')
		expect(get(BETA)).toContain(
			'| Child | Skill | Loop |\n| --- | --- | --- |\n| [alpha](alpha/spec.md) | `alpha-skill` | alpha does it |',
		)
		const moved = get('.agents/spec/beta/alpha/spec.md')
		expect(moved).toContain('[Beta](../spec.md)')
		expect(moved).toContain('[inner](inner/spec.md)')
		// The entry for the old parent stays naming the same file under the same key, its path rewritten.
		expect(front('.agents/spec/beta/alpha/spec.md')).toBe(
			'metadata:\n  ail: "1.0"\n  ail.imports.project-spec: ../../spec.md\n  ail.imports.lib: ../../../../src/lib.spec.md',
		)
		expect(front('.agents/spec/beta/alpha/inner/spec.md')).toContain('alpha: ../spec.md')
		expect(front(BETA)).not.toContain('alpha')
		valid()
	})
	it('E9: a path another spec file’s record names the moved project spec by names its new path, and an item that names it by a path is written through a key', () => {
		done('.agents/spec/alpha', '.agents/spec/beta/alpha')
		expect(front(A)).toContain('  ail.implements.alpha: ../.agents/spec/beta/alpha/spec.md\n')
		expect(get(A)).toContain('sdd.from: alpha#R1, lib#E1')
		expect(get(A)).toContain('sdd.from: ./lib.spec.md#E2, inner#R1')
		expect(front(A)).toContain('  ail.imports.inner: ../.agents/spec/beta/alpha/inner/spec.md')
		expect(get('src/a.changes.md')).toContain('## E2')
		valid()
	})
	it('E10: a realization’s implements: and imports: paths name the same files from the new folder, its key, its criterion keys, and a verdict row staying, and a prose link to the moved file follows', () => {
		done('.agents/spec/alpha', '.agents/spec/beta/alpha')
		const real = get('.agents/spec/beta/alpha/realization.md')
		expect(real).toContain('  ail.implements.alpha: ./spec.md\n  ail.imports.lib: ../../../../src/lib.spec.md\n')
		expect(real).toContain('## R1\n')
		expect(real).toContain('- R2\n')
		expect(real).toContain('[Alpha](spec.md)')
		expect(get('.agents/spec/beta/alpha/verdicts.md')).toContain('| R1 | pass |')
		valid()
	})
	it('E11: the last child leaves its parent, which loses its table of children, and a parent with none gains one holding the row (spec-integrity#UC30.9)', () => {
		const r = done('.agents/spec/alpha/inner', '.agents/spec/beta/inner')
		expect(r.table).toEqual({ left: { file: ALPHA, lost: true }, joined: { file: BETA, gained: true } })
		expect(get(ALPHA)).not.toContain('| Child')
		expect(get(ALPHA)).not.toContain('inner')
		expect(get(BETA)).toContain('| [inner](inner/spec.md) |  | inner does it |')
		expect(front('.agents/spec/beta/inner/spec.md')).toContain('alpha: ../../alpha/spec.md')
		expect(get('.agents/spec/beta/inner/spec.md')).toContain('[SDD](../spec.md)')
		valid()
		// And back under the parent that had a table.
		done('.agents/spec/beta/inner', '.agents/spec/alpha/inner')
		expect(get(ALPHA)).toContain('| [inner](inner/spec.md) |  | inner does it |')
		expect(get(BETA)).not.toContain('| Child')
		valid()
	})
	it('E12: a project spec renamed under its parent keeps its row’s cells, its link following the new name, and its children’s links and entries follow', () => {
		const r = done('.agents/spec/alpha', '.agents/spec/gamma')
		expect(r.table).toEqual({})
		expect(get(ROOT)).toContain('| [gamma](gamma/spec.md) | `alpha-skill` | alpha does it |')
		expect(get(ROOT)).toContain('| [beta](beta/spec.md) | | beta does it |')
		expect(front(A)).toContain('alpha: ../.agents/spec/gamma/spec.md')
		valid()
	})
	it('E13: a move to the folder that holds the project’s project specs, or into a project spec’s, is allowed, and a project spec given by its file is moved as its folder', () => {
		done('.agents/spec/alpha/inner', '.agents/spec/inner')
		expect(get(ROOT)).toContain('| [inner](inner/spec.md) |  | inner does it |')
		expect(get(ALPHA)).not.toContain('| Child')
		valid()
		done('.agents/spec/inner/spec.md', '.agents/spec/beta/inner')
		expect(existsSync(at('.agents/spec/inner'))).toBe(false)
		expect(existsSync(at('.agents/spec/beta/inner/spec.md'))).toBe(true)
		valid()
	})
})

describe('refusals (spec-integrity#UC30.1 to spec-integrity#UC30.6, spec-integrity#R416, spec-integrity#R417, spec-integrity#R380)', () => {
	it('E14: a spec file or folder that does not exist, or is no spec file, is said so, and no file is changed (spec-integrity#UC30.1)', () => {
		expect(refused('src/nope.spec.md', 'src/x.spec.md')).toMatchObject({ reason: 'missing', item: 'src/nope.spec.md' })
		expect(refused('.agents/spec/nope', '.agents/spec/x')).toMatchObject({ reason: 'missing' })
		expect(refused('src/a.test.ts', 'src/x.spec.md')).toMatchObject({ reason: 'missing' })
		expect(refused('src', 'src2')).toMatchObject({ reason: 'missing' })
	})
	it('E15: a new path that exists already is refused, named, and no file is changed (spec-integrity#UC30.2, spec-integrity#R416)', () => {
		expect(refused(LIB, A)).toMatchObject({ reason: 'exists', item: A })
		expect(refused('.agents/spec/alpha', '.agents/spec/beta')).toMatchObject({ reason: 'exists' })
		put('src/x.changes.md', 'taken\n')
		expect(refused('src/lib.spec.md', 'src/x.spec.md')).toMatchObject({ reason: 'exists', item: 'src/x.changes.md' })
	})
	it('E16: a new path that cannot hold what moves is refused and says which, and no file is changed (spec-integrity#UC30.3, spec-integrity#R417)', () => {
		// A project spec: a folder that is not in `.agents/spec/`, or not a project spec's folder of it, or one inside itself.
		expect(refused('.agents/spec/alpha', 'src/alpha')).toMatchObject({ reason: 'folder' })
		expect(refused('.agents/spec/alpha', '.agents/spec/missing/alpha')).toMatchObject({ reason: 'folder' })
		expect(refused('.agents/spec/alpha', '.agents/spec/alpha/inner/deeper')).toMatchObject({ reason: 'inside' })
		expect(refused('.agents/spec/alpha', '.agents/spec/alpha/again')).toMatchObject({ reason: 'inside' })
		// A code spec: a name that does not end in .spec.md, or a path outside the project.
		expect(refused(LIB, 'src/lib.md')).toMatchObject({ reason: 'name' })
		expect(refused(LIB, '../elsewhere/lib.spec.md')).toMatchObject({ reason: 'outside' })
		// The project's root project spec.
		expect(refused('.agents/spec', '.agents/spec/x')).toMatchObject({ reason: 'root' })
		expect(refused('.agents/spec/spec.md', '.agents/spec/beta/root')).toMatchObject({ reason: 'root' })
		expect(refused('.agents/spec', '.agents/other')).toMatchObject({ reason: 'root' })
	})
	it('E17: a move that would make a project spec its implements: declares its parent is refused, the entry named (spec-integrity#UC30.3, spec-integrity#R417, spec-integrity#R509)', () => {
		put(
			'.agents/spec/alpha/inner/spec.md',
			design('Inner', '  ail.implements.beta: ../../beta/spec.md\n', '../spec.md', [], stmt('R1')),
		)
		const r = refused('.agents/spec/alpha/inner', '.agents/spec/beta/inner')
		expect(r).toMatchObject({ reason: 'parent', item: 'beta' })
		// The same entry is fine while the project spec's parent is another.
		done('.agents/spec/alpha/inner', '.agents/spec/inner')
		expect(front('.agents/spec/inner/spec.md')).toContain('beta: ../beta/spec.md')
	})
	it('E18: a project spec’s new folder named for a delivery or a layer is refused, and no file is changed (spec-integrity#UC30.4, spec-integrity#R380)', () => {
		for (const name of ['cli', 'lib', 'skill', 'mcp', 'library'])
			expect(refused('.agents/spec/alpha', `.agents/spec/${name}`)).toMatchObject({ reason: 'layer-name', item: name })
		expect(refused('.agents/spec/alpha', '.agents/spec/CLI')).toMatchObject({ reason: 'layer-name' })
	})
	it('E19: a project spec’s folder that holds files that are no Markdown, also in a project spec nested in it, moves with the folder, the bytes unchanged and the files gone from the old path (spec-integrity#UC30.15, spec-integrity#R415, spec-integrity#R320)', () => {
		const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0xff, 0xfe, 0x00, 0xc3, 0x28])
		put('.agents/spec/alpha/data.json', '{}\n')
		put('.agents/spec/alpha/login.feature', 'Feature: login\n')
		writeFileSync(at('.agents/spec/alpha/diagram.png'), png)
		writeFileSync(at('.agents/spec/alpha/inner/inner.png'), png)
		const r = done('.agents/spec/alpha', '.agents/spec/beta/alpha')
		expect(r.files).toContainEqual({
			from: '.agents/spec/alpha/data.json',
			to: '.agents/spec/beta/alpha/data.json',
		})
		expect(get('.agents/spec/beta/alpha/data.json')).toBe('{}\n')
		expect(get('.agents/spec/beta/alpha/login.feature')).toBe('Feature: login\n')
		expect(readFileSync(at('.agents/spec/beta/alpha/diagram.png'))).toEqual(png)
		expect(readFileSync(at('.agents/spec/beta/alpha/inner/inner.png'))).toEqual(png)
		expect(existsSync(at('.agents/spec/alpha'))).toBe(false)
		valid()
	})
	it('E19: nothing is moved when the write fails before it starts, the carried files staying as they were (spec-integrity#UC30.15, spec-integrity#R320)', () => {
		put('.agents/spec/alpha/data.json', '{}\n')
		put(REGISTRY_FILE, '{ not json')
		const r = refused('.agents/spec/alpha', '.agents/spec/beta/alpha')
		expect(r.reason).toBe('registry')
		expect(get('.agents/spec/alpha/data.json')).toBe('{}\n')
		expect(existsSync(at('.agents/spec/beta/alpha'))).toBe(false)
	})
	it('E26: a path an entry of a spec file or of a realization names a carried file that is no Markdown by names its new path, each key staying, and a link to it follows it (spec-integrity#UC30.15, spec-integrity#R440, spec-integrity#R461)', () => {
		put('.agents/spec/alpha/login.feature', 'Feature: login\n')
		put(
			'.agents/spec/alpha/realization.md',
			REAL_TEXT.replace('  ail.imports.lib:', '  ail.imports.login: ./login.feature\n  ail.imports.lib:').replace(
				'see [Alpha](spec.md)',
				'see [Alpha](spec.md) and [the suite](login.feature)',
			),
		)
		put(
			'src/a.spec.md',
			A_TEXT.replace('  ail.imports.', '  ail.imports.login: ../.agents/spec/alpha/login.feature\n  ail.imports.'),
		)
		done('.agents/spec/alpha', '.agents/spec/beta/alpha')
		const real = get('.agents/spec/beta/alpha/realization.md')
		expect(real).toContain('login: ./login.feature')
		expect(real).toContain('[the suite](login.feature)')
		expect(front('src/a.spec.md')).toContain('login: ../.agents/spec/beta/alpha/login.feature')
		expect(get('.agents/spec/beta/alpha/login.feature')).toBe('Feature: login\n')
		// A rename to a folder of another depth rewrites the realization's own path.
		done('.agents/spec/beta/alpha', '.agents/spec/beta/alpha-two')
		expect(front('src/a.spec.md')).toContain('login: ../.agents/spec/beta/alpha-two/login.feature')
		valid()
	})
	it('E20: a file the change writes that another writer changed between the read and the write stops the write, which names it and writes none (spec-integrity#UC30.5, spec-integrity#R364)', () => {
		const edited = `${A_TEXT}\nedited\n`
		const r = change(LIB, 'src/shared/core.spec.md', { afterCheck: () => writeFileSync(at(A), edited) })
		expect(r).toMatchObject({ moved: false, reason: 'changed' })
		expect((r as Refusal).message).toContain(A)
		expect(get(A)).toBe(edited)
		expect(existsSync(at('src/shared/core.spec.md'))).toBe(false)
		expect(get(LIB)).toBe(spec('', stmt('E1'), stmt('E2')))
		expect(maybe(REGISTRY_FILE)).toBeNull()
	})
	it('E21: a failure found before the writes, an unreadable registry or a reference the move would leave invalid, leaves every file as it was and names the cause; a failure during the writes is not undone and the files written are reported (spec-integrity#UC30.6, spec-integrity#R320, spec-integrity#R397)', () => {
		put(REGISTRY_FILE, '{ not json')
		const bad = refused(LIB, 'src/shared/core.spec.md')
		expect(bad.reason).toBe('registry')
		expect(bad.message).toContain(REGISTRY_FILE)
		rmSync(at(REGISTRY_FILE))
		// An item the move cannot write through a key: a file whose `metadata` holds no line for an entry.
		put(
			'src/d.spec.md',
			spec('', stmt('E1', 'sdd.from: ./lib.spec.md#E2'))
				.replace('metadata:\n  ail: "1.0"', 'metadata: none')
				.replace('---\n\n# T', '---\n\n<!-- ail 1.0 -->\n\n# T'),
		)
		const list = refused(LIB, 'src/shared/core.spec.md')
		expect(['form', 'reference']).toContain(list.reason)
		put('src/d.spec.md', spec('  ail.imports.lib: ./lib.spec.md\n', stmt('E1', 'sdd.from: lib#E2')))
		let n = 0
		const r = change(LIB, 'src/shared/core.spec.md', {
			write: (path: string, text: string) => {
				if (++n === 3) throw new Error('disk full')
				mkdirSync(dirname(path), { recursive: true })
				writeFileSync(path, text)
			},
		})
		expect(r).toMatchObject({ moved: false, reason: 'partial-write' })
		expect((r as Refusal).written?.length).toBeGreaterThan(0)
		expect(existsSync(at(REGISTRY_FILE))).toBe(false)
	})
	it('E22: a failure the files held already before the move is not refused, and the check goes on reporting it at the new path', () => {
		put('src/c.spec.md', spec('', stmt('E1', 'sdd.from: ./lib.spec.md#E1'), stmt('E2', 'sdd.from: E9')))
		const before = checkProject(root).failures
		expect(before).toHaveLength(1)
		done('src/c.spec.md', 'src/moved/c.spec.md')
		const after = checkProject(root).failures
		expect(after.map((f) => f.file)).toEqual(['src/moved/c.spec.md'])
		expect(after[0]?.message).toBe(before[0]?.message)
	})
})

describe('rename a project spec’s file to spec.md', () => {
	/** The text of a file that names the project specs by `README.md`, the name the specs written before `spec.md` carry. */
	const readme = (text: string) => text.replace(/(?<![\w.])spec\.md/g, 'README.md')
	const asReadme = () => {
		rmSync(at('.agents'), { recursive: true })
		for (const [path, text] of [
			[ROOT, ROOT_TEXT],
			[ALPHA, ALPHA_TEXT],
			[INNER, INNER_TEXT],
			[BETA, BETA_TEXT],
			['.agents/spec/alpha/realization.md', REAL_TEXT],
		] as const)
			put(readme(path), readme(text))
		put('.agents/spec/alpha/changes.md', '# Changes\n\n## R1\n\nSource: the Council.\n')
		put(A, readme(A_TEXT))
	}
	it('E23: README.md renamed to spec.md in its own folder keeps its folder and records, and each path, link, and row that names it names spec.md, the root project spec’s file included', () => {
		asReadme()
		valid()
		const r = done('.agents/spec/alpha/README.md', '.agents/spec/alpha/spec.md')
		expect(r).toMatchObject({
			kind: 'rename',
			files: [{ from: '.agents/spec/alpha/README.md', to: '.agents/spec/alpha/spec.md' }],
		})
		expect(existsSync(at('.agents/spec/alpha/README.md'))).toBe(false)
		expect(existsSync(at('.agents/spec/alpha/realization.md'))).toBe(true)
		expect(existsSync(at('.agents/spec/alpha/changes.md'))).toBe(true)
		expect(front('.agents/spec/alpha/realization.md')).toContain('alpha: ./spec.md')
		expect(get('.agents/spec/alpha/realization.md')).toContain('[Alpha](spec.md)')
		expect(get('.agents/spec/README.md')).toContain('| [alpha](alpha/spec.md) |')
		expect(get('.agents/spec/README.md')).toContain('| [beta](beta/README.md) |')
		expect(get('.agents/spec/alpha/inner/README.md')).toContain('(../spec.md)')
		expect(front('.agents/spec/alpha/inner/README.md')).toContain('alpha: ../spec.md')
		expect(front(A)).toContain('alpha: ../.agents/spec/alpha/spec.md')
		valid()
		// The root project spec's file is renamed the same way, though its folder moves nowhere.
		done('.agents/spec/README.md', '.agents/spec/spec.md')
		expect(get('.agents/spec/alpha/spec.md')).toContain('[SDD](../spec.md)')
		expect(front('.agents/spec/alpha/spec.md')).toContain('project-spec: ../spec.md')
		expect(front('.agents/spec/beta/README.md')).toContain('project-spec: ../spec.md')
		valid()
	})
})

describe('a project spec named spec.md (spec-integrity#R443, spec-integrity#R484)', () => {
	/** A project of one parent project spec, a child, the child's record and realization, named `name`. */
	const family = (dir: string, name: 'spec.md' | 'README.md') => {
		const put2 = (path: string, text: string) => {
			mkdirSync(dirname(join(dir, path)), { recursive: true })
			writeFileSync(join(dir, path), text)
		}
		put2('package.json', '{}\n')
		put2(
			`.agents/spec/${name}`,
			'<!-- ail 1.0 -->\n\n# P\n\nThe outcome.\n\n| Child | Skill | Loop |\n| --- | --- | --- |\n| [kid](kid/' +
				name +
				') | | x |\n\n## Use cases\n\n### UC1 — A (A1)\n\n## Criteria\n\n- R1 x (UC5).\n',
		)
		put2(
			`.agents/spec/kid/${name}`,
			`<!-- ail 1.0 -->\n\n# K\n\n[parent](../${name})\n\n## Use cases\n\n### UC5 — K (A1)\n\n## Criteria\n\n- R9 x (UC*).\n\n- R8 (directed) text of R8.\n  <!-- ail id: R8 -->\n`,
		)
		put2('.agents/spec/kid/changes.md', '# Changes\n\n## R8\n\nSource: the Council.\n\n## R7\n\nSource: gone.\n')
		put2(
			'.agents/spec/kid/realization.md',
			`---\nmetadata:\n  ail: "1.0"\n  ail.implements.kid: ./${name}\n---\n\n# Realization\n\n## R8\n\n- E1 (induced) the edge.\n  <!-- ail id: E1; sdd.from: R8 -->\n`,
		)
		return dir
	}
	it('E24: a project spec named spec.md is read as one named README.md: its children and their link to its terms, its record file and what the record names, its folder as a spec file, the project spec beside a realization, and the statement a folder names', () => {
		const dirs = (['README.md', 'spec.md'] as const).map(
			(n) => [n, family(mkdtempSync(join(tmpdir(), 'spec-move-name-')), n)] as const,
		)
		try {
			const [[, old], [, renamed]] = dirs as [readonly [string, string], readonly [string, string]]
			const strip = (v: unknown) => JSON.parse(JSON.stringify(v, (k, x) => (k === 'file' ? undefined : x)))
			// validate: the parent finds its child (V5 reads UC5 from it), and the child reads as a child with its record checked.
			const [p0, p1] = [validate(join(old, '.agents/spec')), validate(join(renamed, '.agents/spec'))]
			expect(strip(p1)).toEqual(strip(p0))
			expect(p1.checks.find((c) => c.id === 'V5')?.status).toBe('pass')
			const [k0, k1] = [validate(join(old, '.agents/spec/kid')), validate(join(renamed, '.agents/spec/kid'))]
			expect(k1.kind).toBe('child')
			expect(strip(k1)).toEqual(strip(k0))
			expect(k1.checks.find((c) => c.id === 'V2')?.findings.map((f) => f.message)).toEqual(
				k0.checks.find((c) => c.id === 'V2')?.findings.map((f) => f.message),
			)
			expect(k1.checks.find((c) => c.id === 'V2')?.findings.length).toBeGreaterThan(0)
			// The project check reads both alike: changes.md is a record, no spec file, and a realization's bare ID reaches the project spec.
			const [c0, c1] = [checkProject(old), checkProject(renamed)]
			expect(c1.failures.map((f) => f.message)).toEqual(c0.failures.map((f) => f.message))
			expect(isRecordPath(renamed, '.agents/spec/kid/changes.md')).toBe(true)
			expect(recordFileOf(join(renamed, '.agents/spec/kid/spec.md'))).toBe(join(renamed, '.agents/spec/kid/changes.md'))
			expect(specFile(join(renamed, '.agents/spec/kid'))).toBe(join(renamed, '.agents/spec/kid/spec.md'))
			expect(projectSpecOf(join(renamed, '.agents/spec/kid/realization.md'))).toBe(
				join(renamed, '.agents/spec/kid/spec.md'),
			)
			expect(showStatement(renamed, '.agents/spec/kid#R8', renamed)).toMatchObject({ found: true })
			expect(showStatement(old, '.agents/spec/kid#R8', old)).toMatchObject({ found: true })
		} finally {
			for (const [, d] of dirs) rmSync(d, { recursive: true, force: true })
		}
	})
})

describe('the skill script (spec-integrity#R342)', () => {
	it('E25: rules.mjs move gives the result of moveSpec for the same input, printing it and exiting 0, or printing the refusal and exiting 1, and a wrong usage exits 2', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const exec = (...args: string[]) => spawnSync('node', [script, 'move', ...args], { cwd: root, encoding: 'utf8' })
		const ok = exec(LIB, 'src/shared/core.spec.md', '--record', 'Council 2026-12-20.')
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ moved: true, kind: 'code', to: 'src/shared/core.spec.md' })
		expect(get('src/a.changes.md')).toContain('Council 2026-12-20. The file src/lib.spec.md was moved')
		const before = tree()
		const bad = exec('src/shared/core.spec.md', A)
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ moved: false, reason: 'exists' })
		expect(tree()).toEqual(before)
		expect(exec(LIB).status).toBe(2)
		expect(exec().status).toBe(2)
	})
})

describe('the paths in test names a move rewrites (spec-integrity#R460, spec-integrity#R461)', () => {
	it('E29: a path to a file that is no spec file and does not move is the test’s words, and no entry is added for it', () => {
		put('src/config.json', '{}\n')
		put(
			'src/a.test.ts',
			"it('E1: loads ./config.json at start', () => {})\nit('E2: reads src/config.json', () => {})\n",
		)
		const source = get('src/a.test.ts')
		const r = done(A, 'lib/x/a.spec.md')
		expect(r.rewritten.filter((x) => x.list === 'test name')).toEqual([])
		expect(get('lib/x/a.spec.md')).not.toMatch(/config/)
		expect(get('src/a.test.ts')).toBe(source)
	})
	it('E29: the title itself is rewritten, not the same words written before it on the line, over several lines too', () => {
		put(
			'src/a.test.ts',
			"it.each([['./lib.spec.md#E1']])('./lib.spec.md#E1', () => {})\nit(`E1: over\n./lib.spec.md`, () => {})\n",
		)
		const r = done(LIB, 'src/x/lib.spec.md')
		expect(get('src/a.test.ts')).toBe(
			"it.each([['./lib.spec.md#E1']])('lib#E1', () => {})\nit(`E1: over\nlib`, () => {})\n",
		)
		expect(r.rewritten.filter((x) => x.list === 'test name')).toHaveLength(2)
		valid()
	})
})
