// Which paths are the run's work (carry.spec.md E58, E60): what the run changed since it began, and the edit with the
// spec set it belongs to, which may have been changed before. A file that was dirty before and is neither is not the run's.
import { execFileSync } from 'node:child_process'
import { posix, relative, resolve } from 'node:path'
import { type Run, topOf, worktree } from './run.js'

export const git1 = (root: string, ...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })

/** The paths that differ between two trees, from the top of the repository, each with git's status letter. */
export function differing(top: string, a: string, b: string, ...paths: string[]): [string, string][] {
	const spec = paths.map((p) => `:(literal)${p}`)
	const out = git1(top, 'diff-tree', '-r', '-z', '--no-renames', '--name-status', a, b, '--', ...spec)
		.split('\0')
		.filter(Boolean)
	return Array.from({ length: out.length / 2 }, (_, i) => [out[2 * i] as string, out[2 * i + 1] as string])
}

/** Whether a path, from the root, belongs to the edit or its spec sets: the changed files, what stands beside them, and the features' folders. */
function ofTheEdit(run: Run, path: string): boolean {
	if (path in run.files) return true
	if (run.features.some((f) => path.startsWith(`.agents/spec/${f}/`))) return true
	return Object.keys(run.files).some((f) => {
		const piece = f.replace(/\.[^./]+$/, '')
		return ['spec', 'verdicts', 'changes'].some((kind) => path === `${piece}.${kind}.md`)
	})
}

/** The run's work that no commit holds yet, from the root. */
export function uncommitted(root: string, run: Run): string[] {
	const top = topOf(root)
	const now = worktree(root)
	const mine = new Set(run.begun ? differing(top, run.begun, now).map(([, p]) => p) : [])
	return differing(top, 'HEAD', now)
		.filter(([, p]) => mine.has(p) || ofTheEdit(run, posix.normalize(relative(root, resolve(top, p)))))
		.map(([, p]) => relative(root, resolve(top, p)))
		.sort()
}

/** What commits made since a revision hold beside the files named, from the root. */
export function committedBeside(root: string, from: string, files: string[]): string[] {
	const top = topOf(root)
	return differing(top, from, 'HEAD')
		.map(([, p]) => relative(root, resolve(top, p)))
		.filter((p) => !files.includes(p))
}

/** The spec, code, and test files that changed since a tree, from the root: a review changes none. */
export function changedSince(root: string, run: Run, tree: string): string[] {
	const top = topOf(root)
	return differing(top, tree, worktree(root))
		.map(([, p]) => relative(root, resolve(top, p)))
		.filter((p) => ofTheEdit(run, p) || p.endsWith('.spec.md') || /\.[cm]?[jt]sx?$/.test(p))
}
