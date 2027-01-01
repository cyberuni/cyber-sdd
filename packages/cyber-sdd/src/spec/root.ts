// The project a command line works on when the caller names none (root.spec.md, spec-integrity R385): the folder that
// holds `.agents/spec/`, or the one the repository declares (config R1 to R5), never another checkout of the repository.
import { realpathSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { disk, type Files, SKIPPED } from './files.js'
import { isWorktreesFolder } from './resolve.js'

export type DefaultRoot =
	| { ok: true; root: string }
	| { ok: false; why: string; candidates: string[]; declaration?: string }

/** Where a repository declares the folder its project spec is kept in, from the repository root. */
export const DECLARATION = '.agents/cyber-sdd/project.json'

const holdsSpec = (fs: Files, dir: string): boolean => fs.isDir(join(dir, '.agents', 'spec'))

/** The nearest folder at or above `cwd` that holds `.agents/spec/`, or undefined (E1). */
function projectAbove(cwd: string, fs: Files = disk): string | undefined {
	for (let dir = resolve(cwd); ; dir = dirname(dir)) {
		if (holdsSpec(fs, dir)) return dir
		if (dirname(dir) === dir) return undefined
	}
}

/** The nearest folder at or above `cwd` that holds `.git`, a folder or a linked worktree's file. */
function repositoryOf(cwd: string, fs: Files): string | undefined {
	for (let dir = resolve(cwd); ; dir = dirname(dir)) {
		if (fs.exists(join(dir, '.git'))) return dir
		if (dirname(dir) === dir) return undefined
	}
}

/** A path with its links followed, or as it is when the disk does not hold it. */
const real = (path: string): string => {
	try {
		return realpathSync(path)
	} catch {
		return path
	}
}

const inside = (folder: string, path: string): boolean => {
	const at = relative(folder, path)
	return at !== '..' && !at.startsWith(`..${sep}`) && !isAbsolute(at)
}

/** The folder the repository that holds `cwd` declares, why it cannot be used, or undefined when it declares none. */
export function declaredIn(cwd: string, fs: Files = disk) {
	const repo = repositoryOf(cwd, fs)
	if (repo === undefined) return undefined
	const file = join(repo, DECLARATION)
	if (!fs.exists(file)) return undefined
	const bad = (why: string) => ({ repo, file, ok: false as const, why: `${file} ${why}; nothing was done` })
	let named: unknown
	try {
		named = (JSON.parse(fs.read(file)) as { root?: unknown } | null)?.root
	} catch {
		return bad('cannot be read as JSON')
	}
	if (typeof named !== 'string' || named === '') return bad('names no folder in "root"')
	const root = resolve(repo, named)
	if (isAbsolute(named) || !inside(repo, root)) return bad(`names ${named}, which is not a path inside the repository`)
	if (!fs.isDir(root)) return bad(`names ${named}, which is no folder`)
	if (!inside(real(repo), real(root))) return bad(`names ${named}, which links outside the repository`)
	return { repo, file, ok: true as const, root }
}

/**
 * The project that holds `cwd`: the folder the repository declares, or the nearest one above `cwd` that holds
 * `.agents/spec/`, or undefined when there is neither. A folder below the repository root that holds its own spec stays
 * its own project (config R2), and nothing else is used when the declaration cannot be (config R4, R5).
 */
export function projectHolding(cwd: string, fs: Files = disk): DefaultRoot | undefined {
	const above = projectAbove(cwd, fs)
	const declared = declaredIn(cwd, fs)
	const own = above === undefined ? undefined : { ok: true as const, root: above }
	if (declared === undefined) return own
	if (above !== undefined && above !== declared.repo && inside(declared.repo, above)) return own
	const refused = (why: string) => ({ ok: false as const, why, candidates: [], declaration: declared.file })
	if (!declared.ok) return refused(declared.why)
	if (declared.root !== declared.repo && holdsSpec(fs, declared.repo))
		return refused(
			`${declared.repo} holds .agents/spec/ and ${declared.file} declares ${declared.root}; move or remove one of the two; nothing was done`,
		)
	return { ok: true, root: declared.root }
}

/**
 * The project folder for a working directory: the one `projectHolding` gives; else the one folder below it that holds
 * `.agents/spec/`, or a refusal that names the candidates when there are several or none. The folders of other
 * checkouts, `.claude/worktrees/` and any linked git worktree, are never entered (E6).
 */
export function defaultRoot(cwd: string, fs: Files = disk): DefaultRoot {
	const start = resolve(cwd)
	const holding = projectHolding(start, fs)
	if (holding !== undefined) return holding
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
