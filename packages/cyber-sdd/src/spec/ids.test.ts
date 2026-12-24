import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { nextId } from './ids.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })
const commit = (msg: string) => {
	git('add', '-A')
	git('commit', '-q', '-m', msg)
}
const p = (path: string) => join(root, path)
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'ids-'))
	git('init', '-q')
	git('config', 'user.email', 'a@b.c')
	git('config', 'user.name', 'a')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('the next free ID', () => {
	it('E1: is the highest number of the prefix among the IDs the file defines, plus one', () => {
		put('README.md', '# T\n\n- **R1** (approved) a\n- **R4** (approved) b\n- **K9** (approved) c\n')
		expect(nextId(p('README.md'), 'R')).toMatchObject({ id: 'R5', highest: 4, from: 'file' })
		expect(nextId(p('README.md'), 'K').id).toBe('K10')
		expect(nextId(p('README.md'), 'Q').id).toBe('Q1')
	})
	it('E3: an ID the history removed still counts', () => {
		put('README.md', '- **R1** (approved) a\n- **R2** (approved) b\n- **R3** (approved) c\n')
		commit('three')
		put('README.md', '- **R1** (approved) a\n')
		commit('remove two')
		expect(nextId(p('README.md'), 'R')).toMatchObject({ id: 'R4', from: 'history' })
	})
	it('E5: the next number is above the highest, never a gap', () => {
		put('README.md', '- **R1** (approved) a\n- **R5** (approved) b\n')
		expect(nextId(p('README.md'), 'R').id).toBe('R6')
	})
	it('E6: a prefix that is an ID gives its next extension', () => {
		put(
			'README.md',
			'## Use cases\n\n### **UC1** — A (A1)\n\n- **Extensions:**\n  - UC1.1 one\n  - UC1.2 two\n\n### **UC2** — B (A1)\n',
		)
		expect(nextId(p('README.md'), 'UC1').id).toBe('UC1.3')
		expect(nextId(p('README.md'), 'UC2').id).toBe('UC2.1')
		expect(nextId(p('README.md'), 'UC').id).toBe('UC3')
	})
	it('E7: an ID cited in prose, a fence, or the front matter defines nothing', () => {
		put(
			'README.md',
			'---\nR50: x\n---\n- **R1** (approved) cites R30 and E9 in its text\n```\n- **R40** (approved) in a fence\n```\n',
		)
		expect(nextId(p('README.md'), 'R').id).toBe('R2')
		expect(nextId(p('README.md'), 'E').id).toBe('E1')
	})
	it('E7: an edge label defines an edge', () => {
		put('README.md', '```mermaid\nflowchart TD\n  A --> |E3: x| B\n  A -->|E8: y| C\n```\n')
		expect(nextId(p('README.md'), 'E').id).toBe('E9')
	})
	it('E7: a row of a table names an edge and defines none', () => {
		put('README.md', '## Decision graph\n\n| Edge | When | Then |\n| --- | --- | --- |\n| E4 | a | b |\n')
		expect(nextId(p('README.md'), 'E').id).toBe('E1')
	})
	it('E9: an ID in an annotation, as its id or among its sdd.from or sdd.serves, defines nothing', () => {
		put(
			'spec.md',
			[
				'- **R2** (approved) two',
				'  <!-- ail sdd.from: R40, parent R50, Q9 O7; sdd.serves: R60, G3 -->',
				'- R3 (retired) gone',
				'  <!-- ail sdd.why: replaced by R70 -->',
			].join('\n'),
		)
		expect(nextId(p('spec.md'), 'R')).toMatchObject({ id: 'R4', highest: 3 })
		expect(nextId(p('spec.md'), 'G')).toMatchObject({ id: 'G1', highest: 0 })
		expect(nextId(p('spec.md'), 'Q')).toMatchObject({ id: 'Q1', highest: 0 })
	})
	it('E8: a bad prefix or a missing file is refused', () => {
		put('README.md', '- **R1** (approved) a\n')
		expect(() => nextId(p('README.md'), 'r')).toThrow('prefix')
		expect(() => nextId(p('missing.md'), 'R')).toThrow()
	})
	it('E10: an ID the project registry holds for the file, in use or retired, counts, a corrupt registry refuses, and no registry counts none', () => {
		put('.agents/spec/README.md', '- **R1** (approved) a\n')
		const reg = {
			version: 1,
			files: { '.agents/spec/README.md': { statements: { R1: { references: [] } }, retired: ['R7'] } },
		}
		expect(nextId(p('.agents/spec/README.md'), 'R')).toMatchObject({ id: 'R2' })
		put('.agents/spec/registry.json', JSON.stringify(reg))
		expect(nextId(p('.agents/spec/README.md'), 'R')).toMatchObject({ id: 'R8', highest: 7, from: 'registry' })
		put('.agents/spec/registry.json', '{ no')
		expect(() => nextId(p('.agents/spec/README.md'), 'R')).toThrow(/registry\.json/)
	})
})
