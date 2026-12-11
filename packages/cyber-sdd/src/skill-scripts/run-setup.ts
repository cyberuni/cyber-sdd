// Test support: runs a compiled eval setup script the way `skill test` does, in a copy of the case's files committed in
// a fresh git repository, with an empty home.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const packageRoot = resolve(import.meta.dirname, '../..')

/** Copies a case's files folder into a repository with one commit, runs the setup script in it when there is one, and returns the folder. Both paths are from the package root. */
export function runSetup(files: string, script?: string): string {
	const dir = mkdtempSync(join(tmpdir(), 'setup-test-'))
	const home = mkdtempSync(join(tmpdir(), 'setup-home-'))
	cpSync(join(packageRoot, files), dir, { recursive: true })
	const git = (...args: string[]) => execFileSync('git', args, { cwd: dir, stdio: 'pipe', encoding: 'utf8' }).trim()
	git('init', '-q')
	git('config', 'user.name', 'skill-test')
	git('config', 'user.email', 'skill-test@example.invalid')
	git('config', 'commit.gpgsign', 'false')
	git('add', '-A')
	git('commit', '-q', '-m', 'case files')
	mkdirSync(join(home, 'tmp'), { recursive: true })
	if (script)
		execFileSync(process.execPath, [join(packageRoot, script)], {
			cwd: dir,
			env: { ...process.env, HOME: home },
			stdio: 'pipe',
		})
	return dir
}

/** Runs git in a folder and returns its trimmed output. */
export function gitIn(dir: string, ...args: string[]): string {
	return execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim()
}
