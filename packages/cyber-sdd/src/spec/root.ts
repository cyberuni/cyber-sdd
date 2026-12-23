// The project a command line works on when the caller names none (root.spec.md, spec-integrity R385): the package that
// holds the `.agents/spec/` folder, never another checkout of the repository.
import { dirname, join, relative, resolve, sep } from 'node:path'
import { disk, type Files, SKIPPED } from './files.js'
import { isWorktreesFolder } from './resolve.js'

export type DefaultRoot = { ok: true; root: string } | { ok: false; why: string; candidates: string[] }

const holdsSpec = (fs: Files, dir: string): boolean => fs.isDir(join(dir, '.agents', 'spec'))

/** The nearest folder at or above `cwd` that holds `.agents/spec/`, or undefined (E1). */
export function projectAbove(cwd: string, fs: Files = disk): string | undefined {
	for (let dir = resolve(cwd); ; dir = dirname(dir)) {
		if (holdsSpec(fs, dir)) return dir
		if (dirname(dir) === dir) return undefined
	}
}

/**
 * The project folder for a working directory: the nearest folder above it, or it, that holds `.agents/spec/`; else the
 * one folder below it that does, or a refusal that names the candidates when there are several or none. The folders of
 * other checkouts, `.claude/worktrees/` and any linked git worktree, are never entered (E6).
 */
export function defaultRoot(cwd: string, fs: Files = disk): DefaultRoot {
	const start = resolve(cwd)
	const above = projectAbove(start, fs)
	if (above !== undefined) return { ok: true, root: above }
	const found: string[] = []
	const walk = (dir: string) => {
		for (const e of fs.list(dir).sort((a, b) => a.name.localeCompare(b.name))) {
			if (!e.dir || SKIPPED.has(e.name) || isWorktreesFolder(dir, e.name)) continue
			const p = join(dir, e.name)
			if (fs.isFile(join(p, '.git'))) continue
			if (holdsSpec(fs, p)) found.push(p)
			else walk(p)
		}
	}
	if (fs.isDir(start)) walk(start)
	const shown = found.map((p) => relative(start, p).split(sep).join('/'))
	if (found.length === 1) return { ok: true, root: found[0] as string }
	return {
		ok: false,
		candidates: shown,
		why:
			found.length === 0
				? `no project is here: ${start} and the folders above it hold no .agents/spec/ folder, and none below it does; name the project's folder`
				: `${found.length} projects lie below ${start}, so name one: ${shown.join(', ')}`,
	}
}
