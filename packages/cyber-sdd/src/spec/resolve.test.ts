import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { isBareId, makeResolver, packageRootOf, specFiles } from './resolve.js'

let root: string
const put = (path: string, text = '') => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
/** A design spec holding the given IDs as statements. */
const holding = (...ids: string[]) =>
	`# S\n\n${ids.map((id) => `- ${id} (approved) text.\n  <!-- ail id: ${id} -->`).join('\n')}\n`
const DESIGN = '.agents/spec/README.md'
const why = (item: string, file = DESIGN, removed?: Map<string, Set<string>>) =>
	makeResolver(root, removed).why(item, join(root, file))

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'resolve-'))
	put('package.json', '{}\n')
	put(DESIGN, holding('R1', 'R2', 'R3', 'G1', 'UC1'))
	put('.agents/spec/feat/README.md', holding('R9'))
	put('src/a.ts', 'export const a = 1\n')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('whether an item of sdd.from or sdd.serves resolves (parent R295)', () => {
	it('E1: a decision, a finding, a commit, a reference, a URL, and Council and a date resolve by their form', () => {
		for (const item of [
			'Q1 O2',
			'cyber-sdd#289 Q65 O189',
			'F84',
			'J12',
			'deadbeef1',
			'cyber-sdd#289',
			'https://example.com/a',
			'Council 2026-12-18',
		])
			expect(why(item), item).toBeUndefined()
		expect(why('1234567')).not.toBeUndefined()
	})
	it('E2: an ID, a wildcard, and a range resolve when the spec, its parent, or its children define them', () => {
		expect(why('R1')).toBeUndefined()
		expect(why('UC*')).toBeUndefined()
		expect(why('R1 to R3')).toBeUndefined()
		expect(why('R9', DESIGN)).toBeUndefined()
		expect(why('R77')).toBe('R77 is no item of the spec, its parent, or its children')
		expect(why('K*')).toBe('K* is no item of the spec, its parent, or its children')
		expect(why('R1 to R77')).toBe('an end of the range R1 to R77 is no item of the spec, its parent, or its children')
		// a functional spec reaches the design spec it implements
		put('src/a.spec.md', '---\nimplements:\n  - ../.agents/spec/README.md\n---\n\n# A\n')
		expect(why('R2', 'src/a.spec.md')).toBeUndefined()
		expect(why('R9', 'src/a.spec.md')).not.toBeUndefined()
	})
	it('E3: an ID qualified by parent, a path, or a spec name resolves in what it names', () => {
		put('src/a.spec.md', '---\nimplements:\n  - ../.agents/spec/README.md\n---\n\n# A\n')
		put('src/b.spec.md', holding('E4'))
		expect(why('parent R1', 'src/a.spec.md')).toBeUndefined()
		expect(why('`src/b.spec.md` E4', 'src/a.spec.md')).toBeUndefined()
		expect(why('b E4', 'src/a.spec.md')).toBeUndefined()
		expect(why('parent R77', 'src/a.spec.md')).toBe('R77 is no item of parent')
		expect(why('nowhere R1', 'src/a.spec.md')).toBe('nowhere names no spec or file')
	})
	it('E4: a path resolves when the file exists under the package root', () => {
		expect(why('src/a.ts')).toBeUndefined()
		expect(why('src/missing.ts')).toBe('src/missing.ts is no file under the package root')
	})
	it('E5: any other item, and an empty one, has a reason', () => {
		expect(why('not a thing')).toBe(
			'not a thing is neither an ID, a path, a decision, a commit, a reference, a URL, nor a Council date',
		)
		expect(why('  ')).toBe('it is empty')
	})
	it('E6: an ID the migration removes from a file no longer resolves there', () => {
		const removed = new Map([[join(root, DESIGN), new Set(['R2'])]])
		expect(why('R2', DESIGN, removed)).toBe('R2 is no item of the spec, its parent, or its children')
		expect(why('R1', DESIGN, removed)).toBeUndefined()
	})
	it('E7: the spec files of a folder are its specs and design-spec Markdown, in name order, with records and stubs left out', () => {
		put('src/b.spec.md', holding('E1'))
		put('src/a.spec.md', holding('E1'))
		put('src/a.changes.md', '# Changes\n')
		put('.agents/spec/changes.md', '# Changes\n')
		put('skills/s/evals/stubs/x.spec.md', 'a reply\n')
		put('node_modules/p/z.spec.md', 'dependency\n')
		put('docs/readme.md', 'not a spec\n')
		expect(specFiles(root).map((p) => p.slice(root.length + 1))).toEqual([
			'.agents/spec/feat/README.md',
			'.agents/spec/README.md',
			'src/a.spec.md',
			'src/b.spec.md',
		])
		expect(specFiles(join(root, 'nowhere'))).toEqual([])
	})
	it('E8: the package root is the nearest folder with a package.json, and a bare ID is no decision', () => {
		put('pkg/package.json', '{}\n')
		put('pkg/src/x.md')
		expect(packageRootOf(join(root, 'pkg/src/x.md'))).toBe(join(root, 'pkg'))
		expect(packageRootOf(join(root, 'src/a.ts'))).toBe(root)
		expect(isBareId('R12')).toBe(true)
		expect(isBareId('E3-E1')).toBe(true)
		expect(isBareId('Q12')).toBe(false)
		expect(isBareId('src/a.ts')).toBe(false)
	})
})
