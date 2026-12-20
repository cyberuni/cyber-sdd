import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { validate } from './validate.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const stmt = (id: string, ann = '') =>
	`- ${id} (directed) text.\n  <!-- ail id: ${id}${ann === '' ? '' : `; ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\n${records}metadata:\n  ail: "1.0"\n---\n\n# T\n\n${items.join('\n')}`
const IMP = 'imports:\n  spec: ../.agents/spec/README.md\n'

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'project-'))
	put('package.json', '{}\n')
	put('.agents/spec/README.md', spec('', stmt('R1'), stmt('R2')))
	put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R1')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('the whole-project check of the spec reference graph (spec-integrity R327, R328, R355, R356, R410)', () => {
	it('E1: a project with no invalid reference is valid, and a warning does not change that', () => {
		const r = checkProject(root)
		expect(r).toMatchObject({ valid: true, failures: [], warnings: [] })
		expect(r.outcome).toContain('valid')
		expect(r.outcome).not.toContain('not valid')
		put('.agents/spec/README.md', spec('', stmt('R1'), stmt('R2', 'sdd.removing: no longer wanted')))
		expect(checkProject(root).valid).toBe(true)
	})
	it('E2: each failure is named with its file, line, and kind, and the project is not valid', () => {
		put(
			'src/a.spec.md',
			spec(IMP, stmt('E1', 'sdd.from: spec#R9'), stmt('E2', 'sdd.from: ./nope.md'), stmt('E3', 'sdd.from: E3')),
		)
		put('src/b.spec.md', '<!-- ail 1.0 -->\n\n# B\n\n- E1 no state\n')
		const r = checkProject(root)
		expect(r.valid).toBe(false)
		expect(r.outcome).toContain('not valid')
		expect(r.failures.map((f) => [f.file, f.kind])).toEqual([
			['src/a.spec.md', 'invalid-reference'],
			['src/a.spec.md', 'unrecognized-reference'],
			['src/a.spec.md', 'self-citation'],
			['src/b.spec.md', 'unreadable'],
		])
		for (const f of r.failures) expect(f.line).toBeGreaterThan(0)
	})
	it('E3: a part that names no spec file or folder is a failure and the set is not valid', () => {
		const r = checkProject(root, { parts: ['src/nope.spec.md', 'src/a.spec.md'] })
		expect(r.valid).toBe(false)
		expect(r.failures).toEqual([expect.objectContaining({ kind: 'unknown-part', file: 'src/nope.spec.md' })])
		expect(r.failures[0]?.message).toContain('names no spec file or folder')
		put('docs/readme.md', 'x\n')
		expect(checkProject(root, { parts: ['docs'] }).valid).toBe(false)
		expect(checkProject(root, { parts: ['src'] }).valid).toBe(true)
	})
	it('E4: only the parts are reported, and a citation outside a part resolves against the whole project', () => {
		put('src/b.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R9')))
		const r = checkProject(root, { parts: ['src/a.spec.md'] })
		expect(r.valid).toBe(true)
		expect(checkProject(root, { parts: ['src/b.spec.md'] }).failures).toHaveLength(1)
		expect(checkProject(root, { parts: ['src/a.spec.md'] }).failures).toEqual([])
	})
	it('E5: a statement marked to be removed is a warning with its citers, or ready for the second removal', () => {
		put('.agents/spec/README.md', spec('', stmt('R1'), stmt('R2', 'sdd.removing: gone')))
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R1'), stmt('E2', 'sdd.serves: spec#{R2}')))
		const r = checkProject(root)
		expect(r.valid).toBe(true)
		expect(r.warnings).toEqual([
			expect.objectContaining({
				file: '.agents/spec/README.md',
				id: 'R2',
				citers: [{ kind: 'sdd.serves', file: 'src/a.spec.md', line: expect.any(Number) }],
			}),
		])
		put('src/a.spec.md', spec(IMP, stmt('E1', 'sdd.from: spec#R1')))
		const none = checkProject(root).warnings
		expect(none[0]?.citers).toEqual([])
		expect(none[0]?.message).toContain('second removal')
	})
	it('E6: a fixture tree under evals/files, a record file, and a file outside the spec set are not read', () => {
		put('evals/x/files/p/src/f.spec.md', spec('', stmt('E1', 'sdd.from: ./nope.md')))
		put('src/a.changes.md', '# Changes\n\n- E1 no state\n')
		put('docs/notes.md', '<!-- ail 1.0 -->\n\n- E1 no state\n')
		expect(checkProject(root).valid).toBe(true)
	})
	it('E7: a design spec nested at any depth is read like any other', () => {
		put(
			'.agents/spec/a/b/c/README.md',
			spec('imports:\n  spec: ../../../README.md\n', stmt('R1', 'sdd.from: spec#R77')),
		)
		const r = checkProject(root)
		expect(r.failures.map((f) => [f.file, f.kind])).toEqual([['.agents/spec/a/b/c/README.md', 'invalid-reference']])
	})
	it('E8: the same ID in two spec files is no failure', () => {
		put('.agents/spec/kid/README.md', spec('', stmt('R1'), stmt('R2')))
		expect(checkProject(root)).toMatchObject({ valid: true, failures: [] })
	})
	it('E9: the findings for a design spec are those of the structural check V2', () => {
		put('.agents/spec/README.md', spec('', stmt('R1', 'sdd.from: R9'), stmt('R1')))
		const messages = checkProject(root)
			.failures.filter((f) => f.file === '.agents/spec/README.md')
			.map((f) => f.message)
		const v2 = validate(join(root, '.agents/spec')).checks.find((c) => c.id === 'V2')
		expect(messages.length).toBeGreaterThan(0)
		for (const m of messages) expect(v2?.findings.map((f) => f.message)).toContain(m)
	})
})
