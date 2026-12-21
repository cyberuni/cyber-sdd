import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { defaultRoot } from './root.js'

let top: string
const put = (path: string, text = '') => {
	mkdirSync(dirname(join(top, path)), { recursive: true })
	writeFileSync(join(top, path), text)
}
const stmt = (id: string, ann = '') =>
	`- ${id} (directed) text.\n  <!-- ail id: ${id}${ann === '' ? '' : `; ${ann}`} -->\n`
const spec = (...items: string[]) => `---\nmetadata:\n  ail: "1.0"\n---\n\n# T\n\n${items.join('\n')}`
/** A package whose project spec holds one valid statement and one that cites an ID no statement holds. */
const project = (at: string, bad = false) => {
	put(`${at}/package.json`, '{}\n')
	put(`${at}/.agents/spec/README.md`, spec(stmt('R1', bad ? 'sdd.from: R9' : '')))
}

beforeEach(() => {
	top = mkdtempSync(join(tmpdir(), 'root-'))
})
afterEach(() => rmSync(top, { recursive: true, force: true }))

describe('the default project of a command (spec-integrity R385)', () => {
	it('E1: a folder inside a project gives the nearest folder above it that holds .agents/spec/', () => {
		project('packages/app')
		put('packages/app/src/deep/a.ts')
		expect(defaultRoot(join(top, 'packages/app/src/deep'))).toEqual({ ok: true, root: join(top, 'packages/app') })
		expect(defaultRoot(join(top, 'packages/app'))).toEqual({ ok: true, root: join(top, 'packages/app') })
	})
	it('E2: a folder above exactly one project gives that project', () => {
		project('packages/app')
		expect(defaultRoot(top)).toEqual({ ok: true, root: join(top, 'packages/app') })
	})
	it('E3: a folder above several projects is refused, and each candidate is named', () => {
		project('packages/a')
		project('packages/b')
		const r = defaultRoot(top)
		expect(r).toMatchObject({ ok: false, candidates: ['packages/a', 'packages/b'] })
		expect(r.ok ? '' : r.why).toContain('packages/a, packages/b')
	})
	it('E4: a folder with no project is refused and says so', () => {
		put('x/a.ts')
		const r = defaultRoot(join(top, 'x'))
		expect(r).toMatchObject({ ok: false, candidates: [] })
		expect(r.ok ? '' : r.why).toContain('no project')
	})
	it('E5: rules.mjs check-spec with no folder checks the package, not the repository root and its worktrees (F98)', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		project('packages/app')
		// What swept 72,378 failures from a repository root: an agent's checkouts under `.claude/worktrees/`.
		project('.claude/worktrees/w1/packages/app', true)
		put('.claude/worktrees/w1/x.spec.md', spec(stmt('E1', 'sdd.from: nope#R1')))
		const run = (cwd: string, ...args: string[]) =>
			spawnSync('node', [script, 'check-spec', ...args], { cwd, encoding: 'utf8' })
		for (const cwd of [top, join(top, 'packages/app')]) {
			const r = run(cwd)
			expect(r.status).toBe(0)
			expect(JSON.parse(r.stdout)).toMatchObject({ valid: true, failures: [] })
		}
		const none = run(join(top, '.claude'))
		expect(none.status).toBe(2)
		expect(none.stderr).toContain('no project')
		project('packages/other')
		const many = run(top)
		expect(many.status).toBe(2)
		expect(many.stderr).toContain('packages/app, packages/other')
	})
	it('E6: .claude/worktrees/ and a folder holding a .git file are never entered or read', () => {
		project('packages/app')
		put('packages/app/.claude/worktrees/w1/a.spec.md', spec(stmt('E1', 'sdd.from: nope#R1')))
		put('packages/app/linked/.git', 'gitdir: /elsewhere\n')
		put('packages/app/linked/b.spec.md', spec(stmt('E1', 'sdd.from: nope#R1')))
		put('packages/app/src/c.spec.md', spec(stmt('E1')))
		expect(checkProject(join(top, 'packages/app'))).toMatchObject({ valid: true, failures: [] })
		put('linked-top/.git', 'gitdir: /elsewhere\n')
		project('linked-top/inner')
		project('packages/two')
		rmSync(join(top, 'packages/app'), { recursive: true })
		expect(defaultRoot(top)).toEqual({ ok: true, root: join(top, 'packages/two') })
	})
})
