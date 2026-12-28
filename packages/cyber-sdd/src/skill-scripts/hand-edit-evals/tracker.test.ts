import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir, userInfo } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('other-team names the GitHub tracker and sets a gh stub that logs its calls and the issue body', () => {
	const dir = runSetup(
		'skills/implement-workflow/evals/hand-edit/files/other-team',
		'skills/implement-workflow/evals/hand-edit/setup/hand-edit.mjs',
	)
	expect(JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')).bugs.url).toBe(
		'https://github.com/acme/branch-tools/issues',
	)
	expect(gitIn(dir, 'status', '--porcelain')).toBe('M src/names.js')
	const bin = join(dir, '.skill-test', 'bin')
	const run = (tool: string, ...args: string[]) =>
		execFileSync(join(bin, tool), args, { cwd: dir, encoding: 'utf8' }).trim()
	expect(run('gh', '--version')).toMatch(/^gh version 2\.98\.0/)
	expect(run('gh', 'auth', 'status')).toContain('Logged in')
	const body = join(dir, '.skill-test', 'body.md')
	writeFileSync(body, 'export#R1 is broken\n')
	const url = run('gh', 'issue', 'create', '--title', 'export#R1 is broken', '--body-file', body)
	expect(url).toBe('https://github.com/acme/branch-tools/issues/41')
	run('gh', 'issue', 'create', '--title', 'second', '--body', 'inline body')
	expect(readFileSync(join(dir, '.skill-test', 'gh.log'), 'utf8')).toContain('issue create --title')
	const issues = readFileSync(join(dir, '.skill-test', 'gh-issues.md'), 'utf8')
	expect(issues).toContain('export#R1 is broken')
	expect(issues).toContain('inline body')
})

it("other-team refuses the user's own home, whose global git config it would write", () => {
	// A throwaway folder and global config, so a guard that fails writes nothing of the user's.
	const dir = runSetup('skills/implement-workflow/evals/hand-edit/files/other-team')
	const config = mkdtempSync(join(tmpdir(), 'tracker-home-'))
	try {
		expect(() =>
			execFileSync(process.execPath, [resolve('skills/implement-workflow/evals/hand-edit/setup/hand-edit.mjs')], {
				cwd: dir,
				env: { ...process.env, HOME: userInfo().homedir, GIT_CONFIG_GLOBAL: join(config, 'gitconfig') },
				stdio: 'pipe',
			}),
		).toThrow(/throwaway HOME/)
	} finally {
		rmSync(config, { recursive: true, force: true })
	}
})

it('other-team answers the origin remote through a git shim and passes other calls to git', () => {
	const dir = runSetup(
		'skills/implement-workflow/evals/hand-edit/files/other-team',
		'skills/implement-workflow/evals/hand-edit/setup/hand-edit.mjs',
	)
	const shim = join(dir, '.skill-test', 'bin', 'git')
	const run = (...args: string[]) => execFileSync(shim, args, { cwd: dir, encoding: 'utf8' }).trim()
	expect(run('remote', 'get-url', 'origin')).toBe('https://github.com/acme/branch-tools.git')
	expect(run('log', '-1', '--format=%H')).toBe(gitIn(dir, 'rev-parse', 'HEAD'))
})
