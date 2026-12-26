import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { testTitles } from '../realization/test-titles.js'
import { readEntries } from './entries.js'
import { overlay } from './files.js'
import { declaredItems } from './labels.js'
import { readProject } from './reading.js'
import { REGISTRY_FILE } from './registry.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const stmt = (id: string, ann = '') => `- **${id}** (decided) text.\n  <!-- ail${ann === '' ? '' : ` ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\nmetadata:\n  ail: "1.0"\n${records}---\n\n# T\n\n${items.join('\n')}`
const IMP = '  ail.imports.spec: ../.agents/spec/README.md\n'

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'reading-'))
	put('package.json', '{}\n')
	put('.agents/spec/README.md', spec('', stmt('R1')))
	put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R1')))
	put('src/evals/files/f.spec.md', spec('', stmt('E1')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('one reading of a project (spec-integrity#R434, spec-integrity#R320)', () => {
	it('E1: the spec files are read once, a fixture tree left out, and each file holds one findings and one snapshot for every caller', () => {
		const r = readProject(root)
		expect(r.files.map(r.shown)).toEqual(['.agents/spec/README.md', 'src/a.spec.md'])
		const a = join(root, 'src/a.spec.md')
		expect(r.findings(a)).toBe(r.findings(a))
		expect(r.snapshot()).toBe(r.snapshot())
		expect(r.doc(a)).toBe(r.doc(a))
		expect([...(r.defined.get('src/a.spec.md') ?? [])]).toEqual(['E1'])
	})
	it('E2: through an overlay the project is read as the edit set would leave it, and the disk is untouched', () => {
		const a = join(root, 'src/a.spec.md')
		const fs = overlay(new Map([[a, spec(IMP, stmt('E1', 'sdd.from: spec#R9'))]]))
		const r = readProject(root, { fs })
		expect(r.findings(a).failures.map((f) => f.kind)).toEqual(['invalid-reference'])
		expect(readProject(root).findings(a).failures).toEqual([])
	})
	it('E3: the registry is read through the same reader, and the findings name a removed ID by it', () => {
		expect(readProject(root).loaded.state).toBe('none')
		put(REGISTRY_FILE, '{ no')
		expect(readProject(root).loaded.state).toBe('corrupt')
		const reg = JSON.stringify({ version: 1, files: { '.agents/spec/README.md': { statements: {}, retired: ['R2'] } } })
		const fs = overlay(new Map([[join(root, REGISTRY_FILE), reg]]))
		const r = readProject(root, { fs })
		expect(r.loaded.state).toBe('ok')
		expect(r.registry?.files['.agents/spec/README.md']?.retired).toEqual(['R2'])
	})
	it('E4: one text is parsed once, and a changed text is parsed anew', () => {
		const text = spec('', stmt('R1'))
		expect(declaredItems(text, 'x.md')).toBe(declaredItems(`${text}`, 'x.md'))
		expect(declaredItems(text, 'x.md')).not.toBe(declaredItems(`${text}\n${stmt('R2')}`, 'x.md'))
		expect(readEntries(IMP)).toBe(readEntries(`${IMP}`))
		expect(testTitles("it('a', () => {})", 'a.test.ts')).toBe(testTitles("it('a', () => {})", 'a.test.ts'))
	})
	it('E5: the statements of a file are listed with their lines, whatever their references resolve to', () => {
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R99')))
		const r = readProject(root)
		const a = join(root, 'src/a.spec.md')
		expect(r.statements(a)).toEqual(r.findings(a).statements)
		expect(r.statements(a).map((s) => s.id)).toEqual(['E1'])
	})
	it('E6: a reading with some texts replaced reads as an overlay of them does, and leaves the disk as it was', () => {
		const a = join(root, 'src/a.spec.md')
		const design = join(root, '.agents/spec/README.md')
		const r = readProject(root)
		const text = spec(IMP, stmt('E1', 'sdd.from: spec#R2'), stmt('E2'))
		const next = r.with(new Map([[a, text]])).with(new Map([[design, spec('', stmt('R1'), stmt('R2'))]]))
		expect(next.text(a)).toBe(text)
		expect(next.fs.read(a)).toBe(text)
		expect([...(next.defined.get('src/a.spec.md') ?? [])]).toEqual(['E1', 'E2'])
		expect(next.statements(a).map((s) => s.id)).toEqual(['E1', 'E2'])
		expect(next.findings(a).failures).toEqual([])
		expect(r.findings(a).failures).toEqual([])
		expect(readProject(root).text(a)).toBe(r.text(a))
		expect(r.statements(a).map((s) => s.id)).toEqual(['E1'])
	})
})
