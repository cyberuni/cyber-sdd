import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { loadRegistry, REGISTRY_FILE } from './registry.js'
import { type Edit, refreshRegistry, WriteFailure, writeEdits } from './write.js'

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
	`---\nmetadata:\n  ail: "1.0"\n${records}---\n\n# T\n\n${items.join('\n')}`
const IMP = '  ail.imports.spec: ../.agents/spec/README.md\n'
const DESIGN = '.agents/spec/README.md'
const FN = 'src/a.spec.md'
/** An edit of a file the project holds now. */
const edit = (path: string, after: string | null): Edit => ({ path, before: get(path), after })
const noHistory = () => []
const markFile = (text: string) => text.replace('  ail: "1.0"\n', '  ail: "1.0"\n  sdd:\n    removing: "gone soon"\n')

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'write-'))
	put('package.json', '{}\n')
	put(DESIGN, spec('', stmt('R1'), stmt('R2')))
	put(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R1')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('the write step of the spec reference graph (spec-integrity#R320, spec-integrity#R384, spec-integrity#R342, spec-integrity#R345, spec-integrity#R364, spec-integrity#R434, spec-integrity#R397, spec-integrity#R412)', () => {
	it('E1: an edit set is written together with the updated registry', () => {
		const next = spec(IMP, stmt('E1', 'sdd.from: spec#R1'), stmt('E2', 'sdd.from: spec#R2'))
		const r = writeEdits(root, [edit(FN, next)], { history: noHistory })
		expect(r).toEqual({ written: true, files: [FN], registry: 'created' })
		expect(get(FN)).toBe(next)
		const reg = loadRegistry(root)
		expect(reg.state).toBe('ok')
		if (reg.state === 'ok') expect(Object.keys(reg.registry.files[FN]?.statements ?? {})).toEqual(['E1', 'E2'])
		// the registry now exists, so the next write updates it
		const again = writeEdits(root, [edit(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R1')))], { history: noHistory })
		expect(again).toMatchObject({ written: true, registry: 'updated' })
	})
	it('E2: a set that creates an invalid reference is refused with each, and no file is written', () => {
		const bad = spec(IMP, stmt('E1', 'sdd.from: spec#R9'), stmt('E2', 'sdd.from: E2'))
		const before = get(FN)
		const r = writeEdits(root, [edit(FN, bad), edit(DESIGN, spec('', stmt('R1'), stmt('R2'), stmt('R3')))], {
			history: noHistory,
		})
		expect(r).toMatchObject({ written: false, reason: 'invalid' })
		if (!r.written) {
			expect(r.problems.map((p) => [p.file, p.kind])).toEqual([
				[FN, 'invalid-reference'],
				[FN, 'self-citation'],
			])
			expect(r.message).toContain('spec#R9')
		}
		expect(get(FN)).toBe(before)
		expect(get(DESIGN)).not.toContain('R3')
		expect(existsSync(at(REGISTRY_FILE))).toBe(false)
	})
	it('E3: an invalid reference already present elsewhere does not block the write, and the check goes on reporting it', () => {
		put('src/b.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R9')))
		expect(checkProject(root).valid).toBe(false)
		const next = spec(IMP, stmt('E1', 'sdd.from: spec#R1'), stmt('E2', 'sdd.from: spec#R2'))
		expect(writeEdits(root, [edit(FN, next)], { history: noHistory })).toMatchObject({ written: true })
		expect(checkProject(root).failures.map((f) => f.file)).toEqual(['src/b.spec.md'])
	})
	it('E4: a registry that cannot be read refuses the write, names the registry, and writes no file', () => {
		put(REGISTRY_FILE, '{ not json')
		const before = get(FN)
		const r = writeEdits(root, [edit(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R2')))], { history: noHistory })
		expect(r).toMatchObject({ written: false, reason: 'registry' })
		if (!r.written) expect(r.message).toContain(REGISTRY_FILE)
		expect(get(FN)).toBe(before)
		expect(get(REGISTRY_FILE)).toBe('{ not json')
		// once the agent removes the registry, the next write creates it again from the files (R396)
		rmSync(at(REGISTRY_FILE))
		expect(
			writeEdits(root, [edit(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R2')))], { history: noHistory }),
		).toMatchObject({
			written: true,
			registry: 'created',
		})
	})
	it('E5: a file another writer changed after the caller read it stops the write, which names it', () => {
		const e = edit(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R2')))
		put(FN, `${get(FN)}\nhand edit\n`)
		const r = writeEdits(root, [e, edit(DESIGN, spec('', stmt('R1')))], { history: noHistory })
		expect(r).toMatchObject({ written: false, reason: 'changed' })
		if (!r.written) expect(r.problems.map((p) => p.file)).toEqual([FN])
		expect(get(DESIGN)).toContain('R2')
		expect(get(FN)).toContain('hand edit')
		// the registry too: changed between the plan and the write
		writeEdits(root, [edit(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R1'), stmt('E5', 'sdd.from: spec#R1')))], {
			history: noHistory,
		})
		const r2 = writeEdits(root, [edit(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R2')))], {
			history: noHistory,
			// another writer changes the registry after the check and before the writes
			afterCheck: () => writeFileSync(at(REGISTRY_FILE), `${get(REGISTRY_FILE)} `),
		})
		expect(r2).toMatchObject({ written: false, reason: 'changed' })
		if (!r2.written) expect(r2.problems.map((p) => p.file)).toEqual([REGISTRY_FILE])
		expect(get(FN)).toContain('E5')
	})
	it('E6: a reference added to a statement marked to be removed is refused, naming the statement and its mark; one already there does not block', () => {
		put(DESIGN, spec('', stmt('R1'), stmt('R2', 'sdd.removing: no longer needed')))
		put(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R2')))
		const keep = spec(IMP, stmt('E1', 'sdd.from: spec#R2'), stmt('E3', 'sdd.from: spec#R1'))
		expect(writeEdits(root, [edit(FN, keep)], { history: noHistory })).toMatchObject({ written: true })
		const add = spec(
			IMP,
			stmt('E1', 'sdd.from: spec#R2'),
			stmt('E3', 'sdd.from: spec#R1'),
			stmt('E4', 'sdd.from: spec#R2'),
		)
		const before = get(FN)
		const r = writeEdits(root, [edit(FN, add)], { history: noHistory })
		expect(r).toMatchObject({ written: false, reason: 'marked' })
		if (!r.written) {
			expect(r.message).toContain('no longer needed')
			expect(r.problems).toEqual([expect.objectContaining({ file: FN, kind: 'marked-reference' })])
			expect(r.message).toContain('.agents/spec/README.md#R2')
		}
		expect(get(FN)).toBe(before)
	})
	it('E7: a project with no registry gets one made from the files, the removed IDs retired; a folder with no spec folder gets none', () => {
		const ok = writeEdits(root, [edit(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R2')))], {
			history: (rel) => (rel === DESIGN ? ['R1', 'R2', 'R7'] : []),
		})
		expect(ok).toMatchObject({ written: true, registry: 'created' })
		const reg = loadRegistry(root)
		if (reg.state === 'ok') expect(reg.registry.files[DESIGN]?.retired).toEqual(['R7'])
		const lone = mkdtempSync(join(tmpdir(), 'lone-'))
		try {
			writeFileSync(join(lone, 'a.md'), 'one\n')
			expect(writeEdits(lone, [{ path: 'a.md', before: 'one\n', after: 'two\n' }])).toEqual({
				written: true,
				files: ['a.md'],
				registry: 'none',
			})
			expect(existsSync(join(lone, REGISTRY_FILE))).toBe(false)
		} finally {
			rmSync(lone, { recursive: true, force: true })
		}
	})
	it('E8: a statement the set removes is retired in the registry, and one still cited is refused as a reference to a removed statement', () => {
		writeEdits(root, [edit(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R1'), stmt('E2', 'sdd.from: spec#R1')))], {
			history: noHistory,
		})
		const r = writeEdits(root, [edit(DESIGN, spec('', stmt('R1')))], { history: noHistory })
		expect(r).toMatchObject({ written: true, registry: 'updated' })
		const reg = loadRegistry(root)
		if (reg.state === 'ok') {
			expect(reg.registry.files[DESIGN]?.retired).toEqual(['R2'])
			expect(Object.keys(reg.registry.files[DESIGN]?.statements ?? {})).toEqual(['R1'])
		}
		const cited = writeEdits(root, [edit(DESIGN, spec('', stmt('R3')))], { history: noHistory })
		expect(cited).toMatchObject({ written: false, reason: 'invalid' })
		expect(get(DESIGN)).toContain('R1')
	})
	it('E9: a failure during the writes is not undone and names the files written; the caller may ask for them restored', () => {
		const files = [
			edit(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R2'))),
			edit(DESIGN, spec('', stmt('R1'), stmt('R2'), stmt('R3'))),
		]
		const failing = (n: { left: number }) => (p: string, t: string) => {
			if (n.left-- === 0) throw new Error('disk full')
			writeFileSync(p, t)
		}
		const kept = files.map((f) => f.before)
		let caught: unknown
		try {
			writeEdits(root, files, { history: noHistory, write: failing({ left: 1 }) })
		} catch (e) {
			caught = e
		}
		expect(caught).toBeInstanceOf(WriteFailure)
		expect((caught as WriteFailure).written).toEqual([FN])
		expect(get(FN)).toContain('spec#R2')
		expect(get(DESIGN)).toBe(kept[1])
		put(FN, kept[0] as string)
		const again = [
			edit(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R2'))),
			edit(DESIGN, spec('', stmt('R1'), stmt('R2'), stmt('R3'))),
		]
		expect(() => writeEdits(root, again, { history: noHistory, write: failing({ left: 1 }), restore: true })).toThrow(
			/every file is restored/,
		)
		expect(get(FN)).toBe(kept[0])
		expect(get(DESIGN)).toBe(kept[1])
		expect(existsSync(at(REGISTRY_FILE))).toBe(false)
	})
	it('E10: a file outside the project is refused and nothing is written', () => {
		const r = writeEdits(root, [{ path: join(tmpdir(), 'elsewhere.md'), before: undefined, after: 'x' }], {
			history: noHistory,
		})
		expect(r).toMatchObject({ written: false, reason: 'outside' })
		expect(existsSync(join(tmpdir(), 'elsewhere.md'))).toBe(false)
	})
	it('E11: a set may create a file and remove one, both as part of the one check', () => {
		const r = writeEdits(
			root,
			[{ path: 'src/c.spec.md', before: undefined, after: spec(IMP, stmt('E1', 'sdd.from: spec#R2')) }, edit(FN, null)],
			{ history: noHistory },
		)
		expect(r).toMatchObject({ written: true, files: ['src/c.spec.md', FN] })
		expect(existsSync(at(FN))).toBe(false)
		expect(get('src/c.spec.md')).toContain('E1')
	})
	it('E12: a set that changes nothing writes no file, and leaves the registry as it is', () => {
		const same = get(FN)
		expect(writeEdits(root, [{ path: FN, before: same, after: same }], { history: noHistory })).toEqual({
			written: true,
			files: [],
			registry: 'none',
		})
		expect(existsSync(at(REGISTRY_FILE))).toBe(false)
	})
	it('E13: refreshRegistry writes the registry alone, from the files, the history retired, and no spec file', () => {
		const r = refreshRegistry(root, { history: (rel) => (rel === DESIGN ? ['R1', 'R2', 'R7'] : []) })
		expect(r).toEqual({ written: true, files: [], registry: 'created' })
		const reg = loadRegistry(root)
		if (reg.state === 'ok') expect(reg.registry.files[DESIGN]?.retired).toEqual(['R7'])
		expect(refreshRegistry(root, { history: noHistory })).toEqual({ written: true, files: [], registry: 'unchanged' })
	})
	it('E14: a set that adds a reference to a statement of a spec file marked to be removed, or an entry that names the file, is refused with the mark named; what the project holds already does not block (spec-integrity#R496)', () => {
		put(DESIGN, markFile(spec('', stmt('R1'), stmt('R2'))))
		const keep = spec(IMP, stmt('E1', 'sdd.from: spec#R1'), stmt('E3'))
		expect(writeEdits(root, [edit(FN, keep)], { history: noHistory })).toMatchObject({ written: true })
		const before = get(FN)
		const add = spec(IMP, stmt('E1', 'sdd.from: spec#R1'), stmt('E3', 'sdd.from: spec#R2'))
		const r = writeEdits(root, [edit(FN, add)], { history: noHistory })
		expect(r).toMatchObject({ written: false, reason: 'marked-file' })
		if (!r.written) {
			expect(r.message).toContain('gone soon')
			expect(r.message).toContain(`${DESIGN}#R2`)
			expect(r.problems).toEqual([expect.objectContaining({ file: FN, kind: 'marked-file-reference' })])
		}
		expect(get(FN)).toBe(before)
		put('src/b.spec.md', spec('', stmt('E1')))
		const entry = writeEdits(root, [edit('src/b.spec.md', spec(IMP, stmt('E1')))], { history: noHistory })
		expect(entry).toMatchObject({ written: false, reason: 'marked-file' })
		if (!entry.written) {
			expect(entry.message).toContain('gone soon')
			expect(entry.problems).toEqual([expect.objectContaining({ file: 'src/b.spec.md', kind: 'marked-file-entry' })])
		}
		// the record beside the marked file may name it, as the command's own record paragraph does
		const record = writeEdits(
			root,
			[{ path: '.agents/spec/changes.md', before: undefined, after: spec('  ail.implements.spec: ./README.md\n') }],
			{ history: noHistory },
		)
		expect(record).toMatchObject({ written: true })
	})
})
