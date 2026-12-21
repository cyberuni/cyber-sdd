import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { LookupError, lookup, readDeclaration, readDeclarations } from './lookup.js'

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

const script = resolve(import.meta.dirname, '../../skills/sdd/scripts/rules.mjs')
const pluginSkills = resolve(import.meta.dirname, '../../skills')

const skill = (metadata: string) => `---\nname: x\ndescription: "By name only"\n${metadata}---\n\n# X\n`

function skills(files: Record<string, string>): string {
	const dir = makeTemp('workflows-')
	for (const [name, text] of Object.entries(files)) {
		mkdirSync(join(dir, name), { recursive: true })
		writeFileSync(join(dir, name, 'SKILL.md'), text)
	}
	return dir
}

const run = (...args: string[]) => {
	const r = spawnSync(process.execPath, [script, 'workflows', ...args], { encoding: 'utf8' })
	return { code: r.status, out: r.stdout.trim(), err: r.stderr }
}

describe('the lookup over workflow declarations', () => {
	it('E1: reads metadata.reads and metadata.owns, and names the workflow by its folder', () => {
		const d = readDeclaration(skill('metadata:\n  reads: "spec"\n  owns: "code agent"\n'), 'implement')
		expect(d).toEqual({ workflow: 'implement', reads: ['spec'], owns: ['code', 'agent'] })
	})
	it('E2: splits each value on spaces, and an absent key is an empty list', () => {
		expect(readDeclaration(skill('metadata:\n  owns: "  mockups   spec "\n'), 'w')).toEqual({
			workflow: 'w',
			reads: [],
			owns: ['mockups', 'spec'],
		})
	})
	it('E3: a value that is not a string is an error naming the skill and the key', () => {
		expect(() => readDeclaration(skill('metadata:\n  reads: [spec]\n'), 'w')).toThrow(LookupError)
		expect(() => readDeclaration(skill('metadata:\n  reads: [spec]\n'), 'w')).toThrow('w: metadata.reads')
		const dir = skills({ w: skill('metadata:\n  owns: 3\n') })
		const r = run('code', '--skills', dir)
		expect(r.code).toBe(2)
		expect(r.err).toContain('w: metadata.owns')
	})
	it('E4: no front matter, or metadata with neither key, declares no workflow', () => {
		expect(readDeclaration('# X\n', 'x')).toBeUndefined()
		expect(readDeclaration(skill('metadata:\n  references: "sdd.oracle"\n'), 'x')).toBeUndefined()
		expect(readDeclaration(skill(''), 'x')).toBeUndefined()
	})
	it('E5: reads every skill folder holding a SKILL.md, in folder name order', () => {
		const dir = skills({
			zeta: skill('metadata:\n  reads: "spec"\n'),
			alpha: skill('metadata:\n  owns: "spec"\n'),
			ctrl: skill(''),
		})
		mkdirSync(join(dir, 'empty'))
		writeFileSync(join(dir, 'README.md'), 'not a skill')
		expect(readDeclarations(dir).map((d) => d.workflow)).toEqual(['alpha', 'zeta'])
	})
	it('E6: lists the owners of a set first, then its readers, each workflow once', () => {
		const decl = [
			{ workflow: 'a', reads: ['spec'], owns: [] },
			{ workflow: 'b', reads: ['spec'], owns: ['spec'] },
			{ workflow: 'c', reads: [], owns: ['spec', 'code'] },
		]
		expect(lookup(decl, ['spec'])).toEqual([
			{
				set: 'spec',
				workflows: [
					{ workflow: 'b', role: 'owns' },
					{ workflow: 'c', role: 'owns' },
					{ workflow: 'a', role: 'reads' },
				],
			},
		])
	})
	it('E7: a set no workflow declares gets an empty list', () => {
		expect(lookup([{ workflow: 'a', reads: ['spec'], owns: [] }], ['prd'])).toEqual([{ set: 'prd', workflows: [] }])
	})
	it('E8: a call with no set is a usage error', () => {
		const r = run()
		expect(r.code).toBe(2)
		expect(r.err).toContain('workflows takes one or more sets')
	})
	it('E9: prints the sets and the workflows to run as JSON, and writes no file', () => {
		const dir = skills({
			implement: skill('metadata:\n  reads: "spec"\n  owns: "code agent"\n'),
			other: skill('metadata:\n  owns: "spec"\n'),
		})
		const before = readdirSync(dir).map((n) => statSync(join(dir, n, 'SKILL.md')).mtimeMs)
		const r = run('spec', 'code', '--skills', dir)
		expect(r.code).toBe(0)
		expect(JSON.parse(r.out)).toEqual({
			sets: [
				{
					set: 'spec',
					workflows: [
						{ workflow: 'other', role: 'owns' },
						{ workflow: 'implement', role: 'reads' },
					],
				},
				{ set: 'code', workflows: [{ workflow: 'implement', role: 'owns' }] },
			],
			run: ['other', 'implement'],
		})
		expect(readdirSync(dir).map((n) => statSync(join(dir, n, 'SKILL.md')).mtimeMs)).toEqual(before)
		expect(readFileSync(join(dir, 'other', 'SKILL.md'), 'utf8')).toContain('owns: "spec"')
	})
})

describe('the plugin declares its workflows (parent R222)', () => {
	it('sdd E135: implement reads spec and owns code and test, and the default skills folder is the plugin', () => {
		const r = run('spec', 'code', 'test')
		expect(r.code).toBe(0)
		const out = JSON.parse(r.out) as { run: string[] }
		expect(out.run).toEqual(['implement-workflow'])
		expect(readDeclarations(pluginSkills).map((d) => d.workflow)).toEqual(['implement-workflow'])
	})
})
