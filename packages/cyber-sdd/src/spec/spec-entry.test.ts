import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { REGISTRY_FILE } from './registry.js'
import { changeEntry, type EntryChange, type EntryChanged } from './spec-entry.js'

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
	`---\n${records}metadata:\n  ail: "1.0"\n---\n\n# T\n\n## Requirements\n\n${items.join('')}`
const markFile = (text: string) => text.replace('  ail: "1.0"\n', '  ail: "1.0"\n  sdd:\n    removing: "gone soon"\n')
const ROOT = '.agents/spec/spec.md'
const A = 'src/a.spec.md'
const B = 'src/b.spec.md'
const REPO = 'https://github.com/cyberuni/cyber-sdd'
const TESTS = [
	"import { it } from 'vitest'",
	"it('E1: lib#E1 is read through its key', () => {})",
	"it('E2: mylib#E1 and project-spec#R1 stay', () => {})",
	"it('E3: lib#{E1, E2} as a group', () => {})",
	'',
].join('\n')
const A_TEXT = spec(
	`implements:\n  project-spec: ../.agents/spec/spec.md\nimports:\n  lib: ./lib.spec.md\nsources:\n  cyber-sdd: ${REPO}\ntests:\n  - a.test.ts\n`,
	stmt('E1', 'sdd.from: lib#E1'),
	stmt('E2', 'sdd.from: lib#{E1, E2}, project-spec#R1; sdd.decided-by: cyber-sdd#289 Q1'),
	stmt('E3', 'sdd.from: lib'),
)
const change = (change: EntryChange, file = A, options = {}) =>
	changeEntry(root, { file, cwd: root, ...change }, { history: noHistory, ...options })
type Refusal = Extract<EntryChanged, { done: false }>
type Done = Extract<EntryChanged, { done: true }>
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
const refused = (c: EntryChange, file = A, options = {}): Refusal => {
	const before = tree()
	const r = change(c, file, options)
	expect(tree()).toEqual(before)
	expect(r.done).toBe(false)
	return r as Refusal
}
const done = (c: EntryChange, file = A, options = {}): Done => {
	const r = change(c, file, options)
	expect(r).toMatchObject({ done: true })
	return r as Done
}
const valid = () => expect(checkProject(root).failures).toEqual([])
const front = (file: string) => /^---\n([\s\S]*?)\n---\n/.exec(get(file))?.[1] as string

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'spec-entry-'))
	put('package.json', '{}\n')
	put('src/data.json', '{}\n')
	put(ROOT, spec('', stmt('R1'), stmt('R2')))
	put('src/lib.spec.md', spec('', stmt('E1'), stmt('E2')))
	put('src/other.spec.md', spec('', stmt('E1')))
	put('src/a.test.ts', TESTS)
	put(A, A_TEXT)
	put(B, spec('imports:\n  other: ./other.spec.md\n', stmt('E1')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('add an entry (spec-integrity UC32, R465, R467, R498)', () => {
	it('E1: an entry added to a record is written with a key derived as R498 says, its path read from the spec file’s folder, and the check stays valid', () => {
		valid()
		const r = done({ action: 'add', into: 'imports', reference: 'other.spec.md' })
		expect(r).toMatchObject({ file: A, key: 'other', record: 'imports', reference: './other.spec.md', derived: true })
		expect(front(A)).toContain('imports:\n  lib: ./lib.spec.md\n  other: ./other.spec.md\n')
		expect(get(A).split('\n---\n').slice(1).join('\n---\n')).toBe(A_TEXT.split('\n---\n').slice(1).join('\n---\n'))
		const second = done({ action: 'add', into: 'implements', reference: '../.agents/spec/spec.md' }, B)
		expect(second).toMatchObject({ key: 'project-spec', record: 'implements' })
		expect(front(B)).toContain('implements:\n  project-spec: ../.agents/spec/spec.md')
		valid()
	})
	it('E2: a key the agent gives is kept, and a key derived for another entry never takes it', () => {
		const r = done({ action: 'add', into: 'imports', reference: './other.spec.md', key: 'other-2' })
		expect(r).toMatchObject({ key: 'other-2', derived: false })
		expect(done({ action: 'add', into: 'imports', reference: '../src/data.json' }, B)).toMatchObject({ key: 'data' })
		put('src/c.spec.md', spec('imports:\n  other: ./other.spec.md\n'))
		const taken = done({ action: 'add', into: 'imports', reference: './data.json', key: 'data' }, 'src/c.spec.md')
		expect(taken.key).toBe('data')
		put('src/d.spec.md', spec('imports:\n  data: ./other.spec.md\n'))
		// The key derived for an entry equals the one another entry holds: refused, both named, the file as it was.
		const clash = refused({ action: 'add', into: 'imports', reference: './data.json' }, 'src/d.spec.md')
		expect(clash).toMatchObject({ reason: 'key-collision' })
		expect(clash.message).toContain('./other.spec.md')
		expect(clash.message).not.toContain('data-2')
		// The agent's next call gives it a key.
		expect(
			done({ action: 'add', into: 'imports', reference: './data.json', key: 'data-file' }, 'src/d.spec.md').key,
		).toBe('data-file')
		valid()
	})
	it('E3: an entry written as a URL is added to any of the three records, checked by its form and never derived (UC24.31, R514)', () => {
		const imports = done({ action: 'add', into: 'imports', reference: 'https://example.com/docs/guide.md' })
		expect(imports).toMatchObject({ key: 'guide', record: 'imports' })
		const sources = done({ action: 'add', into: 'sources', reference: 'https://github.com/cyberuni/other-repo' })
		expect(sources).toMatchObject({ key: 'other-repo', record: 'sources' })
		const implemented = done({ action: 'add', into: 'implements', reference: 'https://example.com/spec/x.spec.md' }, B)
		expect(implemented).toMatchObject({ key: 'x', record: 'implements' })
		expect(front(A)).toContain('guide: https://example.com/docs/guide.md')
		expect(front(A)).toContain('other-repo: https://github.com/cyberuni/other-repo')
		valid()
	})
	it('E4: a key that breaks the key rule is refused, the key named, and no file is changed (UC32.1, R446, R467)', () => {
		for (const key of ['Bad', 'a--b', '-a', 'a_b', 'has space', 'x'.repeat(65)])
			expect(refused({ action: 'add', into: 'imports', reference: './other.spec.md', key })).toMatchObject({
				reason: 'key',
				item: key,
			})
		expect(refused({ action: 'rekey', key: 'lib', newKey: 'Bad--' })).toMatchObject({ reason: 'key', item: 'Bad--' })
	})
	it('E5: a key the file declares in any record, to add or to re-key to, is refused, the key named, and no file is changed (UC32.4, R468, R503)', () => {
		for (const key of ['lib', 'project-spec', 'cyber-sdd']) {
			const r = refused({ action: 'add', into: 'imports', reference: './other.spec.md', key })
			expect(r).toMatchObject({ reason: 'key-in-use', item: key })
			expect(r.message).toContain(key)
			expect(refused({ action: 'rekey', key: 'lib', newKey: key }).reason).toBe(
				key === 'lib' ? 'unchanged' : 'key-in-use',
			)
		}
	})
	it('E6: a reference that names no file, leaves the project, or is an absolute path is refused, the entry named, and no file is changed (UC32.5, R469, R517, R500)', () => {
		expect(refused({ action: 'add', into: 'imports', reference: './nope.spec.md' })).toMatchObject({
			reason: 'missing-reference',
			item: './nope.spec.md',
		})
		expect(refused({ action: 'add', into: 'imports', reference: '../../outside.md' })).toMatchObject({
			reason: 'outside',
			item: '../../outside.md',
		})
		const abs = refused({ action: 'add', into: 'imports', reference: '/etc/hosts' })
		expect(abs).toMatchObject({ reason: 'absolute', item: '/etc/hosts' })
		expect(abs.message).toContain('absolute path')
	})
	it('E7: an implements: entry names a spec file, and an imports: or sources: entry any file (UC32.5, R446, R507)', () => {
		expect(done({ action: 'add', into: 'implements', reference: './other.spec.md' }, A)).toMatchObject({
			record: 'implements',
		})
		const r = refused({ action: 'add', into: 'implements', reference: '../src/data.json' }, B)
		expect(r).toMatchObject({ reason: 'not-spec', item: '../src/data.json' })
		expect(done({ action: 'add', into: 'imports', reference: './data.json' })).toMatchObject({ key: 'data' })
		expect(done({ action: 'add', into: 'sources', reference: './data.json', key: 'notes' }, B)).toMatchObject({
			key: 'notes',
			record: 'sources',
		})
		valid()
	})
	it('E8: a file `implements:` or `imports:` already declares, under any key, is refused, the entry that declares it named, and no file is changed (UC32.9, R504)', () => {
		const r = refused({ action: 'add', into: 'imports', reference: './lib.spec.md', key: 'again' })
		expect(r).toMatchObject({ reason: 'duplicate-file', item: 'lib: ./lib.spec.md' })
		expect(refused({ action: 'add', into: 'implements', reference: 'lib.spec.md', key: 'again' }).reason).toBe(
			'duplicate-file',
		)
		// R504, UC24.13: `sources:` is no record a file is declared once across, in either direction.
		expect(done({ action: 'add', into: 'sources', reference: './lib.spec.md', key: 'lib-source' })).toMatchObject({
			record: 'sources',
		})
		expect(done({ action: 'add', into: 'imports', reference: REPO, key: 'repo-import' })).toMatchObject({
			record: 'imports',
		})
		valid()
	})
	it('E9: a child project spec’s entry for its parent is added to imports: and never to implements:, added or moved (UC32.8, R509)', () => {
		put('.agents/spec/feat/spec.md', spec(''))
		const child = '.agents/spec/feat/spec.md'
		const r = refused({ action: 'add', into: 'implements', reference: '../spec.md' }, child)
		expect(r).toMatchObject({ reason: 'parent', item: '../spec.md' })
		expect(done({ action: 'add', into: 'imports', reference: '../spec.md' }, child)).toMatchObject({
			key: 'project-spec',
			record: 'imports',
		})
		expect(refused({ action: 'move', key: 'project-spec' }, child)).toMatchObject({
			reason: 'parent',
			item: 'project-spec',
		})
		valid()
	})
})

describe('remove an entry (UC32.2, R466)', () => {
	it('E10: an entry no item cites through is removed, its record too when it holds none after, and the check stays valid', () => {
		const r = done({ action: 'remove', key: 'other' }, B)
		expect(r).toMatchObject({ file: B, key: 'other', record: 'imports', reference: './other.spec.md' })
		expect(front(B)).not.toContain('imports')
		expect(get(B)).toContain('# T')
		done({ action: 'add', into: 'sources', reference: 'https://example.com/n', key: 'notes' }, B)
		expect(front(B)).toContain('sources:\n  notes: https://example.com/n')
		const kept = done({ action: 'remove', key: 'notes' }, B)
		expect(kept.record).toBe('sources')
		expect(front(B)).not.toContain('sources')
		expect(refused({ action: 'remove', key: 'notes' }, B).reason).toBe('missing-entry')
	})
	it('E11: an entry an item cites through is refused, each citing item named with its file and line, in a reference list or a test name, and no file is changed', () => {
		const r = refused({ action: 'remove', key: 'lib' })
		expect(r.reason).toBe('cited')
		expect(r.citers).toEqual([
			{ file: A, line: 18, item: 'lib#E1' },
			{ file: A, line: 20, item: 'lib#{E1, E2}' },
			{ file: A, line: 22, item: 'lib' },
			{ file: 'src/a.test.ts', line: 2, item: 'E1: lib#E1 is read through its key' },
			{ file: 'src/a.test.ts', line: 4, item: 'E3: lib#{E1, E2} as a group' },
		])
		expect(r.message).toContain(`${A}:18`)
		const source = refused({ action: 'remove', key: 'cyber-sdd' })
		expect(source.citers).toEqual([{ file: A, line: 20, item: 'cyber-sdd#289 Q1' }])
		const decided = refused({ action: 'remove', key: 'project-spec' })
		expect(decided.citers).toEqual([
			{ file: A, line: 20, item: 'project-spec#R1' },
			{ file: 'src/a.test.ts', line: 3, item: 'E2: mylib#E1 and project-spec#R1 stay' },
		])
	})
	it('E12: a spec file that does not exist, or a key no record declares, is said so and no file is changed (UC32.3, R322)', () => {
		expect(refused({ action: 'add', into: 'imports', reference: './other.spec.md' }, 'src/nope.spec.md')).toMatchObject(
			{
				reason: 'missing-file',
			},
		)
		expect(refused({ action: 'add', into: 'imports', reference: './other.spec.md' }, 'src/data.json').reason).toBe(
			'missing-file',
		)
		for (const c of [
			{ action: 'remove', key: 'zzz' },
			{ action: 'rekey', key: 'zzz', newKey: 'yyy' },
			{ action: 'move', key: 'zzz' },
			{ action: 'move', key: 'cyber-sdd' },
		] as const)
			expect(refused(c)).toMatchObject({ reason: 'missing-entry', item: c.key })
	})
})

describe('give an entry a new key (UC32, R465, R387, R518)', () => {
	it('E13: a new key replaces the old in each item that cites through it, in place, in a group, alone, in a decision source, and in a test name, with a record paragraph for each citing statement', () => {
		const r = done({ action: 'rekey', key: 'lib', newKey: 'core' }, A)
		expect(r).toMatchObject({ key: 'core', record: 'imports', reference: './lib.spec.md' })
		expect(front(A)).toContain('imports:\n  core: ./lib.spec.md\nsources:')
		const text = get(A)
		expect(text).toContain('<!-- ail sdd.from: core#E1 -->')
		expect(text).toContain('sdd.from: core#{E1, E2}, project-spec#R1; sdd.decided-by: cyber-sdd#289 Q1 -->')
		expect(text).toContain('<!-- ail sdd.from: core -->')
		expect(get('src/a.test.ts')).toBe(TESTS.replace('E1: lib#E1', 'E1: core#E1').replace('E3: lib#{', 'E3: core#{'))
		expect(r.rewritten.map((x) => `${x.file}:${x.line} ${x.from}>${x.to}`)).toEqual([
			`${A}:18 lib#E1>core#E1`,
			`${A}:20 lib#{E1, E2}>core#{E1, E2}`,
			`${A}:22 lib>core`,
			'src/a.test.ts:2 lib#>core#',
			'src/a.test.ts:4 lib#>core#',
		])
		const record = get('src/a.changes.md')
		expect(record).toMatch(
			/## E1\n\nThe key lib was changed through the command to core \(src\/a\.spec\.md\): sdd\.from lib#E1 became core#E1\./,
		)
		expect(record).toContain('## E2')
		expect(record).toContain('sdd.from lib#{E1, E2} became core#{E1, E2}')
		expect(record).toContain('sdd.from lib became core')
		valid()
	})
	it('E14: a key whose entry is a URL, or a decision source’s key, is re-keyed in each decision that cites it, in place', () => {
		const r = done({ action: 'rekey', key: 'cyber-sdd', newKey: 'repo' }, A)
		expect(r).toMatchObject({ key: 'repo', record: 'sources', reference: REPO })
		expect(front(A)).toContain(`sources:\n  repo: ${REPO}\n`)
		expect(get(A)).toContain('sdd.decided-by: repo#289 Q1 -->')
		expect(get('src/a.test.ts')).toBe(TESTS)
		const web = done({ action: 'add', into: 'imports', reference: 'https://example.com/docs/guide.md' }, B)
		expect(web.key).toBe('guide')
		put(B, get(B).replace(stmt('E1'), stmt('E1', 'sdd.from: guide#{E1}, other#E1')))
		expect(done({ action: 'rekey', key: 'guide', newKey: 'docs' }, B).rewritten).toEqual([
			{ file: B, line: 13, list: 'sdd.from', from: 'guide#{E1}', to: 'docs#E1' },
		])
		expect(get(B)).toContain('sdd.from: docs#E1, other#E1')
		valid()
	})
	it('E15: a re-key changes no item through another key, no key of another file, and no test name that only ends like the key, and re-keying back restores the file', () => {
		put('src/c.spec.md', spec('imports:\n  lib: ./lib.spec.md\n', stmt('E1', 'sdd.from: lib#E1')))
		const r = done({ action: 'rekey', key: 'lib', newKey: 'core' })
		expect(r.rewritten.length).toBe(5)
		expect(get('src/c.spec.md')).toContain('sdd.from: lib#E1')
		expect(get('src/a.test.ts')).toContain('mylib#E1')
		expect(get(A)).toContain('project-spec#R1')
		expect(done({ action: 'rekey', key: 'core', newKey: 'lib' }).key).toBe('lib')
		// an annotation the command writes has no `id`, which the bold label replaces
		expect(get(A)).toBe(A_TEXT.replaceAll(/(<!-- ail) id: E\d+; (sdd\.from: [^;>]*(?:lib|core))/g, '$1 $2'))
		expect(get('src/a.test.ts')).toBe(TESTS)
		expect(refused({ action: 'rekey', key: 'lib', newKey: 'lib' }).reason).toBe('unchanged')
	})
})

describe('move an entry between implements: and imports: (UC32.8, R497)', () => {
	it('E16: an entry moves to the other record with its key and its reference, each key reference that uses it stays as it is, and the check stays valid', () => {
		const to = done({ action: 'move', key: 'project-spec' })
		expect(to).toMatchObject({ key: 'project-spec', record: 'imports', from: 'implements' })
		expect(front(A)).not.toContain('implements:')
		expect(front(A)).toContain('imports:\n  lib: ./lib.spec.md\n  project-spec: ../.agents/spec/spec.md\n')
		expect(get(A)).toContain('sdd.from: lib#{E1, E2}, project-spec#R1')
		valid()
		expect(done({ action: 'move', key: 'project-spec' })).toMatchObject({ record: 'implements', from: 'imports' })
		expect(front(A)).toContain('implements:\n  project-spec: ../.agents/spec/spec.md\n')
		valid()
		expect(get('src/a.test.ts')).toBe(TESTS)
	})
	it('E17: an entry written as a URL moves with its reference as written', () => {
		done({ action: 'add', into: 'implements', reference: 'https://example.com/spec/x.spec.md' }, B)
		expect(done({ action: 'move', key: 'x' }, B)).toMatchObject({
			record: 'imports',
			from: 'implements',
			reference: 'https://example.com/spec/x.spec.md',
		})
		expect(front(B)).toContain('x: https://example.com/spec/x.spec.md')
		valid()
	})
})

describe('a project spec’s realization (UC32.11, R515)', () => {
	const REAL = '.agents/spec/feat/realization.md'
	const realization = `---\nimplements:\n  design: ./spec.md\nimports:\n  lib: ../../../src/lib.spec.md\nmetadata:\n  ail: "1.0"\n---\n\n# Realization\n`
	it('E18: a realization’s entries change as a spec file’s do, and the entry that declares the project spec beside it is not removed or moved to imports:, the entry named', () => {
		put('.agents/spec/feat/spec.md', spec(''))
		put(REAL, realization)
		expect(refused({ action: 'remove', key: 'design' }, REAL)).toMatchObject({ reason: 'realization', item: 'design' })
		expect(refused({ action: 'move', key: 'design' }, REAL)).toMatchObject({ reason: 'realization', item: 'design' })
		expect(done({ action: 'rekey', key: 'design', newKey: 'feat' }, REAL)).toMatchObject({ key: 'feat' })
		expect(done({ action: 'move', key: 'lib' }, REAL)).toMatchObject({ record: 'implements' })
		expect(done({ action: 'remove', key: 'lib' }, REAL)).toMatchObject({ key: 'lib' })
		expect(front(REAL)).toContain('implements:\n  feat: ./spec.md')
	})
})

describe('key the records written as lists (R446, R498, R504)', () => {
	it('E25: records written as lists are keyed with derived keys, a file `imports:` declares keeps its key there and its imports: entry goes, and a keyed file is refused', () => {
		put(
			A,
			spec(
				'implements:\n  - ../.agents/spec/spec.md\n  - ./lib.spec.md\nimports:\n  root: ../.agents/spec/spec.md\n  other: ./other.spec.md\n',
				stmt('E1', 'sdd.from: root#R1, other#E1'),
			),
		)
		const r = done({ action: 'key' })
		expect(r.keyed).toEqual([
			{ record: 'implements', key: 'root', reference: '../.agents/spec/spec.md', adopted: true },
			{ record: 'implements', key: 'lib', reference: './lib.spec.md', adopted: false },
		])
		expect(front(A)).toBe(
			'implements:\n  root: ../.agents/spec/spec.md\n  lib: ./lib.spec.md\nimports:\n  other: ./other.spec.md\nmetadata:\n  ail: "1.0"',
		)
		valid()
		// With no imports: entry for the file the keys are derived (the root project spec is project-spec, R498), and imports: goes when it is empty.
		put(B, spec('implements:\n  - ../.agents/spec/spec.md\nimports:\n  - ./other.spec.md\n', stmt('E1')))
		expect(done({ action: 'key' }, B).keyed?.map((k) => k.key)).toEqual(['project-spec', 'other'])
		expect(front(B)).toContain(
			'implements:\n  project-spec: ../.agents/spec/spec.md\nimports:\n  other: ./other.spec.md',
		)
		valid()
		const again = refused({ action: 'key' }, B)
		expect(again.reason).toBe('unchanged')
		const exec = (...args: string[]) =>
			spawnSync(
				'node',
				[join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs'), 'entry', ...args],
				{
					cwd: root,
					encoding: 'utf8',
				},
			)
		put(B, spec('implements:\n  - ../.agents/spec/spec.md\n', stmt('E1')))
		expect(JSON.parse(exec('key', B).stdout)).toMatchObject({ done: true, action: 'key', key: 'project-spec' })
		expect(exec('key', B, 'extra').status).toBe(2)
	})
})

describe('refuse or fail a write (UC32.6, UC32.7, R320, R364, R391)', () => {
	it('E19: a file the change writes that another writer changed between the command’s read and its write stops the write, which names the file and writes none', () => {
		const edited = `${A_TEXT}\nedited by another writer\n`
		const r = change({ action: 'rekey', key: 'lib', newKey: 'core' }, A, {
			afterCheck: () => writeFileSync(at('src/a.test.ts'), `${TESTS}// edited\n`),
		})
		expect(r).toMatchObject({ done: false, reason: 'changed' })
		expect((r as Refusal).problems?.map((p) => p.file)).toEqual(['src/a.test.ts'])
		expect(get(A)).toBe(A_TEXT)
		const spec2 = change({ action: 'add', into: 'imports', reference: './other.spec.md' }, A, {
			afterCheck: () => writeFileSync(at(A), edited),
		})
		expect(spec2).toMatchObject({ done: false, reason: 'changed' })
		expect(get(A)).toBe(edited)
		expect(maybe(REGISTRY_FILE)).toBeNull()
	})
	it('E20: a failure found before the writes, a registry that cannot be read or a reference the change would leave invalid, leaves every file as it was and names the cause', () => {
		put(REGISTRY_FILE, '{ not json')
		const r = refused({ action: 'add', into: 'imports', reference: './other.spec.md' })
		expect(r.reason).toBe('registry')
		expect(r.message).toContain(REGISTRY_FILE)
		rmSync(at(REGISTRY_FILE))
		put(A, A_TEXT.replace('imports:\n  lib: ./lib.spec.md\n', 'imports:\n  - ./lib.spec.md\n'))
		const list = refused({ action: 'add', into: 'imports', reference: './other.spec.md' })
		expect(list.reason).toBe('form')
		expect(list.message).toContain('written as a list')
	})
	it('E21: a failure during the writes is not undone, and the command reports the files it wrote', () => {
		let n = 0
		const r = change({ action: 'rekey', key: 'lib', newKey: 'core' }, A, {
			write: (path: string, text: string) => {
				if (++n === 2) throw new Error('disk full')
				mkdirSync(dirname(path), { recursive: true })
				writeFileSync(path, text)
			},
		})
		expect(r).toMatchObject({ done: false, reason: 'partial-write' })
		expect((r as Refusal).written?.length).toBe(1)
		expect(existsSync(at(REGISTRY_FILE))).toBe(false)
	})
	it('E22: the registry is written with the files, and a project with no registry gets one made from the files', () => {
		expect(maybe(REGISTRY_FILE)).toBeNull()
		expect(done({ action: 'rekey', key: 'lib', newKey: 'core' }).registry).toBe('created')
		const registry = JSON.parse(get(REGISTRY_FILE)) as { files: Record<string, unknown> }
		expect(Object.keys(registry.files)).toContain(A)
		expect(done({ action: 'rekey', key: 'core', newKey: 'lib' }).registry).toBe('updated')
	})
})

describe('the skill script (R342)', () => {
	it('E23: rules.mjs entry gives the result of changeEntry for the same input, printing it and exiting 0, or printing the refusal and exiting 1, and a wrong usage exits 2', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const exec = (...args: string[]) => spawnSync('node', [script, 'entry', ...args], { cwd: root, encoding: 'utf8' })
		const add = exec('add', A, 'imports', './other.spec.md')
		expect(add.status).toBe(0)
		expect(JSON.parse(add.stdout)).toMatchObject({
			done: true,
			action: 'add',
			key: 'other',
			record: 'imports',
			derived: true,
		})
		const keyed = exec('add', B, 'sources', 'https://example.com/n', '--key', 'notes')
		expect(JSON.parse(keyed.stdout)).toMatchObject({ done: true, key: 'notes', record: 'sources', derived: false })
		const rekey = exec('rekey', A, 'lib', 'core', '--record', 'Council 2026-12-19.')
		expect(JSON.parse(rekey.stdout)).toMatchObject({ done: true, key: 'core' })
		expect(get('src/a.changes.md')).toContain('Council 2026-12-19. The key lib was changed')
		const moved = exec('move', A, 'project-spec')
		expect(JSON.parse(moved.stdout)).toMatchObject({ done: true, record: 'imports', from: 'implements' })
		expect(JSON.parse(exec('remove', A, 'cyber-sdd').stdout)).toMatchObject({ done: false, reason: 'cited' })
		const before = tree()
		const bad = exec('remove', A, 'core')
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ done: false, reason: 'cited' })
		expect(tree()).toEqual(before)
		expect(exec('add', A, 'imports').status).toBe(2)
		expect(exec('rekey', A, 'core').status).toBe(2)
		expect(exec('nonsense', A, 'x').status).toBe(2)
		expect(exec().status).toBe(2)
	})
	it('E24: an entry that names a spec file marked to be removed is refused with the mark named, and the entries the file holds already do not block another change (UC27.11, R496)', () => {
		put(ROOT, markFile(spec('', stmt('R1'), stmt('R2'))))
		const r = refused({ action: 'add', into: 'implements', reference: '../.agents/spec/spec.md' }, B)
		expect(r).toMatchObject({ reason: 'marked-file' })
		expect(r.message).toContain('gone soon')
		done({ action: 'add', into: 'imports', reference: './other.spec.md' })
	})
	it('E26: list entries that derive one key, or one a key the file holds, are refused, the entries named, none keyed, and no file changes (UC32, R498)', () => {
		put('src/x/data.json', '{}\n')
		put(A, spec('imports:\n  - ./data.json\n  - ./x/data.json\n', stmt('E1')))
		const r = refused({ action: 'key' })
		expect(r).toMatchObject({ reason: 'key-collision' })
		expect(r.message).toContain('`data`')
		expect(r.message).not.toContain('data-2')
	})
})

describe('a statement whose text opens on the next line (UC32, R320)', () => {
	it('E27: a statement whose words open on the line after its ID and state is read whole by a re-key, and its lines stay', () => {
		const wrapped =
			'- **E4** (directed)\n  words that open on the line after the state,\n  and wrap on.\n  <!-- ail sdd.from: lib#E1 -->\n'
		put(A, `${A_TEXT}${wrapped}`)
		const r = done({ action: 'rekey', key: 'lib', newKey: 'core' }, A)
		expect(r).toMatchObject({ key: 'core', record: 'imports' })
		expect(get(A)).toContain(wrapped.replace('lib#E1', 'core#E1'))
	})
})
