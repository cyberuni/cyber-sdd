import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { findCopyGroups } from './copies.js'

// Temp dirs made by these tests; removed once the file's tests are done.
const tempDirs: string[] = []
const makeTemp = (prefix: string): string => {
	const dir = mkdtempSync(join(tmpdir(), prefix))
	tempDirs.push(dir)
	return dir
}
afterAll(() => {
	for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true })
})

const skillsRoot = resolve(import.meta.dirname, '../../skills')

function plant(files: Record<string, string>) {
	const root = makeTemp('copies-')
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(join(root, path, '..'), { recursive: true })
		writeFileSync(join(root, path), text)
	}
	return root
}

describe('bundled reference copies', () => {
	it('E1: every skill that ships a copy of the same default ships the same bytes', () => {
		const unequal = findCopyGroups(skillsRoot).flatMap((group) => (group.differing.length ? group.files : []))
		expect(unequal, 'these copies of one default are not identical').toEqual([])
	})

	it('E2: finds each shared default itself, with no list to keep', () => {
		const names = findCopyGroups(skillsRoot).map((group) => group.name)
		expect(names).toContain('sdd.controllers.default.md')
		expect(names).toContain('sdd.oracle.default.md')
	})

	it('E3: names the copy that differs, and a default only one skill ships is not a group', () => {
		const root = plant({
			'a/references/x.default.md': 'one',
			'b/references/x.default.md': 'two',
			'c/references/x.default.md': 'one',
			'a/references/solo.default.md': 'only',
		})
		const groups = findCopyGroups(root)
		expect(groups.map((group) => group.name)).toEqual(['x.default.md'])
		expect(groups[0].differing).toEqual([join(root, 'b/references/x.default.md')])
	})
})
