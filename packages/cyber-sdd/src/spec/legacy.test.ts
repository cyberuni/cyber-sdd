import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { disk } from './files.js'
import { makeLegacy } from './legacy.js'
import { definedIds, read } from './markdown.js'
import { specFiles } from './resolve.js'

let root: string
const put = (path: string, text = '') => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const holding = (...ids: string[]) =>
	`<!-- ail 1.0 -->\n\n# S\n\n${ids.map((id) => `- ${id} (approved) text.\n  <!-- ail id: ${id} -->`).join('\n')}\n`
const DESIGN = '.agents/spec/README.md'
const make = () =>
	makeLegacy({
		root,
		fs: disk,
		ids: (file) => {
			const doc = read(disk.read(file))
			return new Set(definedIds(doc.lines, doc.skip))
		},
		specs: () => specFiles(root),
	})
const why = (item: string, file = DESIGN) => make().why(item, join(root, file))
const FUNCTIONAL = '---\nimplements:\n  - ../.agents/spec/README.md\n---\n\n# A\n'

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'legacy-'))
	put('package.json', '{}\n')
	put(DESIGN, holding('R1', 'R2', 'R3', 'G1', 'UC1'))
	put('.agents/spec/feat/README.md', holding('R9'))
	put('src/a.ts', 'export const a = 1\n')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('the read of the forms before the keyed ones (project-spec#R295)', () => {
	it('E1: a decision, a commit, a reference, a URL, and Council and a date resolve by their form', () => {
		for (const item of [
			'Q1 O2',
			'cyber-sdd#289 F4 O3',
			'J12',
			'deadbeef1',
			'cyber-sdd#289',
			'https://example.com/a',
			'Council 2026-12-18',
		])
			expect(why(item), item).toBeUndefined()
		expect(why('1234567')).toMatchObject({ unrecognized: true })
		expect(why('  ')).toEqual({ why: 'it is empty' })
	})
	it('E2: an ID, a wildcard, and a range written with "to" resolve through the spec, its parent, and its children', () => {
		expect(why('R1')).toBeUndefined()
		expect(why('UC*')).toBeUndefined()
		expect(why('R1 to R3')).toBeUndefined()
		expect(why('R9')).toBeUndefined()
		expect(why('R77')).toEqual({ why: 'R77 is no item of the spec, its parent, or its children' })
		expect(why('R1 to R77')).toEqual({
			why: 'an end of the range R1 to R77 is no item of the spec, its parent, or its children',
		})
		put('src/a.spec.md', FUNCTIONAL)
		expect(why('R2', 'src/a.spec.md')).toBeUndefined()
		expect(why('R9', 'src/a.spec.md')).toBeDefined()
		put('src/crlf.spec.md', FUNCTIONAL.replaceAll('\n', '\r\n'))
		expect(why('R2', 'src/crlf.spec.md')).toBeUndefined()
	})
	it('E3: an ID qualified by parent, a path, or a spec name resolves in what it names, by whole path parts', () => {
		put('src/a.spec.md', FUNCTIONAL)
		put('src/b.spec.md', holding('E4'))
		put('src/ab.spec.md', holding('E7'))
		expect(why('parent R1', 'src/a.spec.md')).toBeUndefined()
		expect(why('`src/b.spec.md` E4', 'src/a.spec.md')).toBeUndefined()
		expect(why('b E4', 'src/a.spec.md')).toBeUndefined()
		expect(why('parent R77', 'src/a.spec.md')).toEqual({ why: 'R77 is no item of parent' })
		expect(why('nowhere R1', 'src/a.spec.md')).toEqual({ why: 'nowhere names no spec or file' })
		expect(why('b.spec.md E7', 'src/a.spec.md')).toEqual({ why: 'E7 is no item of b.spec.md' })
		expect(why('ab.spec.md E7', 'src/a.spec.md')).toBeUndefined()
		expect(why('nowhere/b.spec.md E4', 'src/a.spec.md')).toEqual({ why: 'nowhere/b.spec.md names no spec or file' })
		expect(why('src/b.spec.md E4', 'src/a.spec.md')).toBeUndefined()
	})
	it('E4: a path resolves from the package root, and any other item has its reason', () => {
		expect(why('src/a.ts')).toBeUndefined()
		expect(why('src/missing.ts')).toEqual({
			why: 'src/missing.ts is no file under the package root',
			unrecognized: true,
		})
		expect(why('src/')).toMatchObject({ unrecognized: true })
		expect(why('not a thing')).toEqual({
			why: 'not a thing is neither an ID, a path, a decision, a commit, a reference, a URL, nor a Council date',
			unrecognized: true,
		})
	})
	it('E5: a range, a bare ID, and the statements an item names are read through the family', () => {
		const legacy = make()
		const at = join(root, DESIGN)
		expect(legacy.range('R1..R3', ['R1', 'R2', 'R3'], at)).toEqual({
			ok: true,
			covers: ['R1', 'R2', 'R3'].map((id) => ({ file: at, id })),
		})
		expect(legacy.range('R1..R5', ['R1', 'R2', 'R3', 'R4', 'R5'], at)).toEqual({
			ok: false,
			why: 'R5, in the range R1..R5, is no item of the spec, its parent, or its children',
		})
		expect(legacy.idFiles('R1', at)).toContain(join(root, '.agents/spec/feat/README.md'))
		expect(legacy.idFiles('Q280', at)).toEqual([])
		expect(legacy.names('R1 to R3', at, 'from')).toMatchObject({ ids: ['R1', 'R3'] })
		expect(legacy.names('parent R2 to R3', at, 'from')).toMatchObject({ ids: ['R2', 'R3'] })
		expect(legacy.names('R1 to R3', at, 'decided-by')).toBeUndefined()
		expect(legacy.names('what is this', at, 'from')).toBeUndefined()
	})
})
