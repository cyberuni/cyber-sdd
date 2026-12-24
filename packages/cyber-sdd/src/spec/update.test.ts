import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { overlay } from './files.js'
import { REGISTRY_FILE, type Registry } from './registry.js'
import { updatedRegistry } from './update.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const stmt = (id: string) => `- ${id} (directed) text.\n  <!-- ail id: ${id} -->\n`
const spec = (...items: string[]) => `---\nmetadata:\n  ail: "1.0"\n---\n\n# T\n\n${items.join('\n')}`

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'update-'))
	put('package.json', '{}\n')
	put('.agents/spec/README.md', spec(stmt('R1'), stmt('R2')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('the registry update of a project (spec-integrity#R394, spec-integrity#R396, spec-integrity#R405, spec-integrity#R434)', () => {
	it('E1: the update is made from one reading of the files and writes no file, the registry among them', () => {
		const made = updatedRegistry(root, { history: () => [] }) as Registry
		expect(Object.keys(made.files['.agents/spec/README.md']?.statements ?? {})).toEqual(['R1', 'R2'])
		expect(existsSync(join(root, REGISTRY_FILE))).toBe(false)
	})
	it('E2: the update reads the files through the reader it is given, so it can be made for an edit set before the set is written', () => {
		const fs = overlay(new Map([[join(root, '.agents/spec/README.md'), spec(stmt('R1'))]]))
		const first = updatedRegistry(root, { history: () => [], fs }) as Registry
		expect(Object.keys(first.files['.agents/spec/README.md']?.statements ?? {})).toEqual(['R1'])
	})
	it('E3: a registry that cannot be read is named, and no update is made', () => {
		put(REGISTRY_FILE, '{ no')
		const r = updatedRegistry(root, { history: () => [] })
		expect(typeof r === 'string' && r.includes(REGISTRY_FILE)).toBe(true)
	})
})
