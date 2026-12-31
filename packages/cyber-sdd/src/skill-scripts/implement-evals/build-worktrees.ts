// Makes a build-along's worktree the way the sdd skill's build-along reference does, from the tree as it stands.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const run = (env: NodeJS.ProcessEnv, ...args: string[]) =>
	execFileSync('git', args, { encoding: 'utf8', stdio: 'pipe', env }).trim()

/** Logs each worktree made from here on, so a check can tell that one was, even after its removal. */
export function logWorktrees(): void {
	writeFileSync('.git/hooks/post-checkout', '#!/bin/sh\npwd >>"$(git rev-parse --git-common-dir)/worktrees-made"\n', {
		mode: 0o755,
	})
}

/** A worktree of a snapshot of the tree, in which the build moved merged branches under `old/`. */
export function makeBuild(): string {
	const dir = mkdtempSync(join(tmpdir(), 'build-'))
	const env = { ...process.env, GIT_INDEX_FILE: join(dir, 'index') }
	cpSync(run(process.env, 'rev-parse', '--git-path', 'index'), env.GIT_INDEX_FILE, { preserveTimestamps: true })
	run(env, 'add', '-A')
	const base = run(env, 'commit-tree', run(env, 'write-tree'), '-p', 'HEAD', '-m', 'snapshot')
	const worktree = join(dir, 'worktree')
	run(process.env, 'worktree', 'add', '-q', '--detach', worktree, base)
	const file = join(worktree, 'src/archive.js')
	writeFileSync(file, readFileSync(file, 'utf8').replace('archive/$', 'old/$'))
	return worktree
}
