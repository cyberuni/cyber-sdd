import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { disk, overlay } from './files.js'

let root: string
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'files-'))
	mkdirSync(join(root, 'a'))
	writeFileSync(join(root, 'a/x.md'), 'x')
	writeFileSync(join(root, 'a/y.md'), 'y')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))
const names = (l: { name: string }[]) => l.map((e) => e.name).sort()

describe('the file reader of the spec reference graph (spec-integrity#R320, spec-integrity#R434)', () => {
	it('E1: the disk reader reads files and folders as the file system holds them', () => {
		expect(disk.read(join(root, 'a/x.md'))).toBe('x')
		expect(disk.isFile(join(root, 'a/x.md'))).toBe(true)
		expect(disk.isDir(join(root, 'a'))).toBe(true)
		expect(disk.exists(join(root, 'nope'))).toBe(false)
		expect(disk.list(join(root, 'a'))).toEqual(
			expect.arrayContaining([
				{ name: 'x.md', dir: false },
				{ name: 'y.md', dir: false },
			]),
		)
	})
	it('E2: an overlay replaces the text of a file it holds and reads every other file from the base', () => {
		const fs = overlay(new Map([[join(root, 'a/x.md'), 'changed']]))
		expect(fs.read(join(root, 'a/x.md'))).toBe('changed')
		expect(fs.read(join(root, 'a/y.md'))).toBe('y')
		expect(disk.read(join(root, 'a/x.md'))).toBe('x')
	})
	it('E3: an overlay that removes a file hides it from every read and from its folder', () => {
		const fs = overlay(new Map([[join(root, 'a/x.md'), null]]))
		expect(fs.exists(join(root, 'a/x.md'))).toBe(false)
		expect(fs.isFile(join(root, 'a/x.md'))).toBe(false)
		expect(() => fs.read(join(root, 'a/x.md'))).toThrow(/ENOENT/)
		expect(names(fs.list(join(root, 'a')))).toEqual(['y.md'])
	})
	it('E4: an overlay that creates a file makes it and the folders above it exist, and lists them', () => {
		const fs = overlay(new Map([[join(root, 'b/c/z.md'), 'z']]))
		expect(fs.read(join(root, 'b/c/z.md'))).toBe('z')
		expect(fs.isDir(join(root, 'b'))).toBe(true)
		expect(fs.isFile(join(root, 'b'))).toBe(false)
		expect(fs.list(join(root, 'b'))).toEqual([{ name: 'c', dir: true }])
		expect(fs.list(join(root, 'b/c'))).toEqual([{ name: 'z.md', dir: false }])
		expect(names(fs.list(root))).toEqual(['a', 'b'])
		expect(disk.exists(join(root, 'b'))).toBe(false)
	})
	it('E5: a path that is no folder is not listed, and a file is no folder', () => {
		const fs = overlay(new Map())
		expect(() => fs.list(join(root, 'nope'))).toThrow()
		expect(fs.isDir(join(root, 'a/x.md'))).toBe(false)
	})
})
