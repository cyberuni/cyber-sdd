import { describe, expect, it } from 'vitest'
import { isKey, readEntries } from './entries.js'

describe('the keyed records of a front matter (R446)', () => {
	it('E1: reads implements:, imports:, and sources: as maps from a key to a reference', () => {
		const e = readEntries(
			'implements:\n  root: ../a.md\nimports:\n  spec: ../README.md\nsources:\n  research: https://x.test/r\n',
		)
		expect([...e.implements]).toEqual([['root', '../a.md']])
		expect([...e.imports]).toEqual([['spec', '../README.md']])
		expect([...e.sources]).toEqual([['research', 'https://x.test/r']])
		expect(e.problems).toEqual([])
	})
	it('E2: a key is 1 to 64 lowercase letters, digits, and hyphens, not at either end, never two together', () => {
		for (const k of ['a', 'spec', 'a7982b5e', 'a-b', '0', 'x'.repeat(64)]) expect(isKey(k), k).toBe(true)
		for (const k of ['', '-a', 'a-', 'a--b', 'A', 'a_b', 'a.b', 'x'.repeat(65)]) expect(isKey(k), k).toBe(false)
		expect(readEntries('imports:\n  Bad: ../a.md\n').problems).toEqual([
			{ kind: 'bad-key', record: 'imports', key: 'Bad' },
		])
	})
	it('E3: a key declared in two records, and a file declared under two keys, are problems', () => {
		const twice = readEntries('implements:\n  a: ../x.md\nimports:\n  a: ../y.md\n')
		expect(twice.problems).toContainEqual({ kind: 'key-twice', key: 'a', records: ['implements', 'imports'] })
		const file = readEntries('imports:\n  a: ./x.md\n  b: x.md\n')
		expect(file.problems).toEqual([{ kind: 'file-twice', reference: 'x.md', keys: ['a', 'b'] }])
		// R504, UC24.13: a `sources:` entry beside an `implements:` or `imports:` entry for one file is no problem.
		expect(readEntries('imports:\n  a: ./x.md\nsources:\n  b: x.md\n').problems).toEqual([])
	})
	it('E4: an entry that is no string is a problem, and is no key', () => {
		const e = readEntries('imports:\n  a: 5\n')
		expect(e.imports.size).toBe(0)
		expect(e.problems).toEqual([{ kind: 'bad-entry', record: 'imports', key: 'a' }])
	})
	it('E5: the list form holds no key, and an absent or broken front matter holds none', () => {
		const e = readEntries('implements:\n  - ../x.md\nimports:\n  - ../y.md\n')
		expect(e.implements.size + e.imports.size).toBe(0)
		expect(e.problems).toEqual([])
		expect(readEntries(undefined).problems).toEqual([])
		expect(readEntries('a: [').imports.size).toBe(0)
	})
})
