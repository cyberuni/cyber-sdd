import { describe, expect, it } from 'vitest'
import { entryLine, isKey, readEntries } from './entries.js'

const meta = (...lines: string[]) => `metadata:\n  ail: "1.0"\n${lines.map((l) => `  ${l}\n`).join('')}`

describe('the keyed records of a front matter (spec-integrity#R446)', () => {
	it('E1: reads each ail.implements.<key> and ail.imports.<key> line under metadata as an entry, a key to a reference', () => {
		const e = readEntries(
			meta('ail.implements.root: ../a.md', 'ail.imports.spec: ../README.md', 'ail.imports.research: https://x.test/r'),
		)
		expect([...e.implements]).toEqual([['root', '../a.md']])
		expect([...e.imports]).toEqual([
			['spec', '../README.md'],
			['research', 'https://x.test/r'],
		])
		expect(e.problems).toEqual([])
	})
	it('E2: a key is 1 to 64 lowercase letters, digits, and hyphens, beginning with a letter, not ending with a hyphen, never two together', () => {
		for (const k of ['a', 'spec', 'a7982b5e', 'a-b', 'x0', 'x'.repeat(64)]) expect(isKey(k), k).toBe(true)
		for (const k of ['', '-a', 'a-', 'a--b', 'A', 'a_b', 'a.b', '0', '0037-x', 'x'.repeat(65)])
			expect(isKey(k), k).toBe(false)
		expect(readEntries(meta('ail.imports.Bad: ../a.md', 'ail.implements.0037-x: ../b.md')).problems).toEqual([
			{ kind: 'bad-key', record: 'imports', key: 'Bad' },
			{ kind: 'bad-key', record: 'implements', key: '0037-x' },
		])
	})
	it('E3: a key declared twice, in two records or in one, and a file or repository declared under two keys, are problems', () => {
		const twice = readEntries(meta('ail.implements.a: ../x.md', 'ail.imports.a: ../y.md'))
		expect(twice.problems).toContainEqual({ kind: 'key-twice', key: 'a', records: ['implements', 'imports'] })
		const file = readEntries(meta('ail.imports.a: ./x.md', 'ail.imports.b: x.md'))
		expect(file.problems).toEqual([{ kind: 'file-twice', reference: 'x.md', keys: ['a', 'b'] }])
		const across = readEntries(meta('ail.implements.a: ./x.md', 'ail.imports.b: x.md'))
		expect(across.problems).toEqual([{ kind: 'file-twice', reference: 'x.md', keys: ['a', 'b'] }])
	})
	it('E7: a key declared twice in one record keeps its first entry, hides no other, and is found at its last line', () => {
		const front = meta('ail.imports.a: ./x.md', 'ail.imports.b: ./z.md', 'ail.imports.a: ./y.md')
		const e = readEntries(front)
		expect([...e.imports]).toEqual([
			['a', './x.md'],
			['b', './z.md'],
		])
		expect(e.problems).toEqual([{ kind: 'key-twice', key: 'a', records: ['imports', 'imports'] }])
		expect(entryLine(`---\n${front}---\n`.split('\n'), 'a')).toBe(6)
		// Any other key written twice stays an error of the YAML.
		expect(readEntries(`${meta('ail.imports.a: ./x.md')}  other: 1\n  other: 2\n`).imports.size).toBe(0)
	})
	it('E4: an entry that is no string is a problem, and is no key', () => {
		const e = readEntries(meta('ail.imports.a: 5'))
		expect(e.imports.size).toBe(0)
		expect(e.problems).toEqual([{ kind: 'bad-entry', record: 'imports', key: 'a' }])
	})
	it('E5: an absent or broken front matter holds no key and no problem', () => {
		expect(readEntries(undefined).problems).toEqual([])
		expect(readEntries('a: [').imports.size).toBe(0)
	})
	it('E6: a top-level implements:, imports:, or sources: record is a problem of the old form, and holds no key', () => {
		const e = readEntries('implements:\n  a: ../x.md\nimports:\n  - ../y.md\nsources:\n  r: https://x.test/r\n')
		expect(e.implements.size + e.imports.size).toBe(0)
		expect(e.problems).toEqual([
			{ kind: 'old-form', record: 'implements' },
			{ kind: 'old-form', record: 'imports' },
			{ kind: 'old-form', record: 'sources' },
		])
	})
})
