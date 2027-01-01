import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { packageRootOf } from './resolve.js'
import { DECLARATION, defaultRoot } from './root.js'

let top: string
const at = (path: string) => join(top, path)
const put = (path: string, text = '') => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const declare = (root: unknown) => put(DECLARATION, JSON.stringify({ root }))

beforeEach(() => {
	top = realpathSync(mkdtempSync(join(tmpdir(), 'declared-')))
	// root.spec.md E7 to E10, and config R1 to R5.
	// A repository whose product is a vault in apex/, with no package.json there, beside code/.
	mkdirSync(at('.git'))
	put('package.json', '{}\n')
	put('apex/docs/note.md')
	put('code/ts/package.json', '{}\n')
})
afterEach(() => rmSync(top, { recursive: true, force: true }))

const FOLDERS = ['.', 'apex', 'apex/docs', 'code', 'code/ts']
const rules = resolve('skills/spec-controller/scripts/rules.mjs')
const run = (cwd: string, ...args: string[]) =>
	spawnSync(process.execPath, [rules, ...args], { cwd: at(cwd), encoding: 'utf8' })
const create = (cwd: string) => run(cwd, 'create-spec', 'project', '--title', 'Apex', '--outcome', 'Apex trades.')

describe('a repository that declares its project folder (config#R1)', () => {
	it.each(FOLDERS)('E7: creates the root project spec in that folder, run from %s', (cwd) => {
		declare('apex')
		const r = create(cwd)
		expect(r.status, r.stdout + r.stderr).toBe(0)
		expect(existsSync(at('apex/.agents/spec/spec.md'))).toBe(true)
		expect(existsSync(at('.agents/spec'))).toBe(false)
		for (const from of FOLDERS) {
			const check = run(from, 'check-spec')
			expect(check.status, check.stdout + check.stderr).toBe(0)
		}
	})

	it.each(FOLDERS)('E7: the script commands find apex/.agents/spec/README.md, run from %s', (cwd) => {
		declare('apex')
		put(
			'apex/.agents/spec/README.md',
			'---\nmetadata:\n  ail: "0.1"\n---\n\n# Apex\n\n- **R1** (decided) trades.\n  <!-- ail -->\n',
		)
		expect(defaultRoot(at(cwd))).toEqual({ ok: true, root: at('apex') })
		const read = run(cwd, 'read', 'R1')
		expect(read.status, read.stdout + read.stderr).toBe(0)
		expect(read.stdout).toContain('trades')
		const check = run(cwd, 'check-spec')
		expect(check.status, check.stdout + check.stderr).toBe(0)
		// A verdict command reads the path of a row from the project's folder.
		const hash = run(cwd, 'hash', '--input', '.agents/spec/README.md')
		expect(hash.stdout).toMatch(/^\{"inputs":"\.agents\/spec\/README\.md@/)
	})

	it('E8: keeps a folder that holds its own spec as its own project (config#R2)', () => {
		declare('apex')
		put('code/ts/.agents/spec/README.md')
		expect(defaultRoot(at('code/ts'))).toEqual({ ok: true, root: at('code/ts') })
		expect(defaultRoot(at('code'))).toEqual({ ok: true, root: at('apex') })
	})

	it('E7: reads the declared folder as the package root of its files, past a package.json above it', () => {
		declare('apex')
		expect(packageRootOf(at('apex/.agents/spec/README.md'))).toBe(at('apex'))
		expect(packageRootOf(at('code/ts/a.spec.md'))).toBe(at('code/ts'))
	})
})

describe('a repository that declares nothing (config#R3)', () => {
	it('E1: gets .agents/spec/ at the root, where it does today', () => {
		put('.agents/spec/architecture.md', '# Architecture\n')
		expect(defaultRoot(at('code'))).toEqual({ ok: true, root: top })
		expect(defaultRoot(at('apex'))).toEqual({ ok: true, root: top })
		const r = create('code')
		expect(r.status, r.stdout + r.stderr).toBe(0)
		expect(existsSync(at('.agents/spec/spec.md'))).toBe(true)
		expect(existsSync(at('apex/.agents'))).toBe(false)
	})

	it('E2: finds the one project below, and none where there is none', () => {
		expect(defaultRoot(top)).toMatchObject({ ok: false, candidates: [] })
		put('apex/.agents/spec/README.md')
		expect(defaultRoot(top)).toEqual({ ok: true, root: at('apex') })
		expect(defaultRoot(at('code'))).toMatchObject({ ok: false })
	})
})

describe('a declaration that cannot be used (config#R4)', () => {
	it.each([
		['not JSON', () => put(DECLARATION, '{')],
		['no root', () => put(DECLARATION, '{}')],
		['a missing folder', () => declare('gone')],
		['a file', () => declare('package.json')],
		['outside the repository', () => declare('..')],
		['absolute', () => declare(at('apex'))],
		[
			'a link out',
			() => {
				symlinkSync(tmpdir(), at('out'))
				declare('out')
			},
		],
	])('E9: is refused, the file named, and nothing written: %s', (_, write) => {
		write()
		const r = defaultRoot(at('code'))
		expect(r).toMatchObject({ ok: false, declaration: at(DECLARATION) })
		const made = create('code')
		expect(made.status).toBe(2)
		expect(made.stderr + made.stdout).toContain('project.json')
		expect(existsSync(at('.agents/spec'))).toBe(false)
		expect(run('code', 'hash', '--input', 'ts/package.json').status).toBe(2)
	})

	it('E10: is refused while the root holds a spec of its own, both folders named (config#R5)', () => {
		declare('apex')
		put('.agents/spec/README.md')
		for (const cwd of ['.', 'apex', 'code']) {
			const r = defaultRoot(at(cwd))
			expect(r.ok ? '' : r.why).toContain(`${top} holds .agents/spec/`)
			expect(r.ok ? '' : r.why).toContain(at('apex'))
		}
		expect(create('code').status).toBe(2)
		expect(existsSync(at('apex/.agents'))).toBe(false)
	})
})
