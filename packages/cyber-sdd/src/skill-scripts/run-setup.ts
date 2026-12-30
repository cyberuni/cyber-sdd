// Test support: runs a compiled eval setup script the way `skill test` does, in a copy of the case's files committed in
// a fresh git repository, with an empty home.
import { execFileSync } from 'node:child_process'
import { chmodSync, copyFileSync, cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'

export const packageRoot = resolve(import.meta.dirname, '../..')

/** Folders made by runSetup, removed by removeSetupDirs. */
const setupDirs: string[] = []

/** Copies a case's files folder into a repository with one commit, runs the setup script in it when there is one, and returns the folder. Both paths are from the package root. */
export function runSetup(files: string, script?: string): string {
	const dir = mkdtempSync(join(tmpdir(), 'setup-test-'))
	const home = mkdtempSync(join(tmpdir(), 'setup-home-'))
	setupDirs.push(dir, home)
	cpSync(join(packageRoot, files), dir, { recursive: true })
	const git = (...args: string[]) => execFileSync('git', args, { cwd: dir, stdio: 'pipe', encoding: 'utf8' }).trim()
	git('init', '-q')
	// The script runs with an empty home, so the identity its commits need is the repository's own.
	git('config', 'user.name', 'skill-test')
	git('config', 'user.email', 'skill-test@example.invalid')
	git('add', '-A')
	git('commit', '-q', '-m', 'case files')
	mkdirSync(join(home, 'tmp'), { recursive: true })
	if (script) {
		// `skill test` runs a copy in the home, by its path in a shell, which takes a script with no `#!` line for a shell script.
		const copy = join(home, '.skill-test-setup', basename(script))
		mkdirSync(join(home, '.skill-test-setup'))
		copyFileSync(join(packageRoot, script), copy)
		chmodSync(copy, 0o755)
		const env: NodeJS.ProcessEnv = { ...process.env, HOME: home }
		// The setup file's global config would stand in for the home's own, and every run would share what a script writes.
		delete env.GIT_CONFIG_GLOBAL
		execFileSync('/bin/bash', ['-c', `'${copy}'`], { cwd: dir, env, stdio: 'pipe' })
	}
	return dir
}

/** Removes the folders runSetup made. Call it in afterAll of each test file that runs setup. */
export function removeSetupDirs(): void {
	for (const dir of setupDirs.splice(0)) rmSync(dir, { recursive: true, force: true })
}

/** Runs git in a folder and returns its trimmed output. */
export function gitIn(dir: string, ...args: string[]): string {
	return execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim()
}
