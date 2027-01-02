// The project a command line works on when the caller names none (root.spec.md, spec-integrity R385): the package that
// holds the `.agents/spec/` folder, never another checkout of the repository.
import { execFileSync } from 'node:child_process'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { disk, type Files, SKIPPED } from './files.js'
import { isWorktreesFolder } from './resolve.js'
import { workspacePackages } from './workspace.js'

export type DefaultRoot = { ok: true; root: string } | { ok: false; why: string; candidates: string[] }

const holdsSpec = (fs: Files, dir: string): boolean => fs.isDir(join(dir, '.agents', 'spec'))

/** The nearest folder at or above `cwd` that holds `.git`, a repository's folder or a linked worktree's file. */
function repositoryOf(cwd: string, fs: Files = disk): string | undefined {
	for (let dir = resolve(cwd); ; dir = dirname(dir)) {
		if (fs.exists(join(dir, '.git'))) return dir
		if (dirname(dir) === dir) return undefined
	}
}

/** The nearest folder at or above `cwd`, up to the repository `cwd` is in, that holds `.agents/spec/` (E1). */
function projectAbove(cwd: string, repo: string | undefined, fs: Files): string | undefined {
	for (let dir = cwd; ; dir = dirname(dir)) {
		if (holdsSpec(fs, dir)) return dir
		if (dir === repo || dirname(dir) === dir) return undefined
	}
}

/** The folders git ignores among `folders`; none where git cannot answer, as outside a repository. */
function ignored(repo: string, folders: string[]): Set<string> {
	if (folders.length === 0) return new Set()
	const asked = new Map(folders.map((f) => [`${relative(repo, f).split(sep).join('/')}/.agents/spec`, f]))
	let out = ''
	try {
		out = execFileSync('git', ['-C', repo, 'check-ignore', '-z', '--stdin'], {
			input: [...asked.keys()].join('\0'),
			encoding: 'utf8',
			stdio: ['pipe', 'pipe', 'ignore'],
		})
	} catch {
		// git exits 1 when it ignores none of them, and fails where it cannot answer; either way none is dropped.
	}
	return new Set(out.split('\0').flatMap((name) => asked.get(name) ?? []))
}

/**
 * The folders below `dir` that hold `.agents/spec/`, in name order. The walk enters no `node_modules`, no
 * `.claude/worktrees/`, and no linked worktree; inside a repository it enters no other checkout either, and drops what
 * git ignores (E6, E9).
 */
function projectsBelow(dir: string, repo: string | undefined, fs: Files): string[] {
	const found: string[] = []
	const walk = (at: string) => {
		for (const e of fs.list(at).sort((a, b) => a.name.localeCompare(b.name))) {
			if (!e.dir || SKIPPED.has(e.name) || isWorktreesFolder(at, e.name)) continue
			const p = join(at, e.name)
			const checkout = join(p, '.git')
			if (repo === undefined ? fs.isFile(checkout) : fs.exists(checkout)) continue
			if (holdsSpec(fs, p)) found.push(p)
			else walk(p)
		}
	}
	if (fs.isDir(dir)) walk(dir)
	if (repo === undefined) return found
	const dropped = ignored(repo, found)
	return found.filter((p) => !dropped.has(p))
}

/**
 * The project folder for a working directory: the nearest folder above it, or it, that holds `.agents/spec/`; else the
 * one folder below it that does; else, in a git repository, the one folder of the rest of it that does. A refusal names
 * the candidates when there are several, or says there is none. Nothing outside the repository is read.
 */
export function defaultRoot(cwd: string, fs: Files = disk): DefaultRoot {
	const start = resolve(cwd)
	const repo = repositoryOf(start, fs)
	const above = projectAbove(start, repo, fs)
	if (above !== undefined) return { ok: true, root: above }
	let found = projectsBelow(start, repo, fs)
	const below = found.length > 0
	if (!below && repo !== undefined && repo !== start) found = projectsBelow(repo, repo, fs)
	if (found.length === 1) return { ok: true, root: found[0] as string }
	const shown = found.map((p) => relative(start, p).split(sep).join('/'))
	return {
		ok: false,
		candidates: shown,
		why:
			found.length === 0
				? `no project is here: ${repo ?? start} holds no .agents/spec/ folder that can be used; name the project's folder`
				: `${found.length} projects lie ${below ? `below ${start}` : 'in the repository'}, so name one: ${shown.join(', ')}`,
	}
}

/** The folder's path from `top`, as a command prints it. */
const shownFrom = (top: string, folder: string): string => relative(top, folder).split(sep).join('/') || '.'

/** The name the folder's `package.json` gives; none where it has no readable one. */
function packageName(folder: string, fs: Files): string | undefined {
	try {
		const { name } = JSON.parse(fs.read(join(folder, 'package.json'))) as { name?: unknown }
		return typeof name === 'string' ? name : undefined
	} catch {
		return undefined
	}
}

/**
 * The folders a request's name of a project stands for, among the repository root, the workspace packages, and the
 * projects that hold specs (E15): those at that path, else those whose folder or package name it is.
 */
function matching(named: string, cwd: string, top: string, folders: string[], fs: Files): string[] {
	const want = named.replace(/^\.\//, '').replace(/\/+$/, '')
	const atPath = folders.filter((f) => f === resolve(cwd, want) || shownFrom(top, f) === want)
	if (atPath.length > 0) return atPath
	return folders.filter((f) => {
		const name = packageName(f, fs)
		return basename(f) === want || name === want || name?.replace(/^@[^/]+\//, '') === want
	})
}

/** The nearest folder at or above `cwd`, inside the checkout, that holds specs or is a workspace package (E12). */
function standingIn(cwd: string, repo: string | undefined, packages: string[], fs: Files): string | undefined {
	for (let dir = cwd; ; dir = dirname(dir)) {
		if (holdsSpec(fs, dir) || packages.includes(dir)) return dir
		if (dir === repo || dirname(dir) === dir) return undefined
	}
}

/**
 * What the entry point reads to name one location for the Council to confirm (E12 to E15): `root`, the project a
 * command works on, or `projects`, the ones to pick from, and `place`, the folder a new spec is proposed in, absent
 * when it cannot be told. With a project named, both are the one folder the name stands for.
 */
export function projectPlaces(cwd: string, named?: string, fs: Files = disk) {
	const start = resolve(cwd)
	const repo = repositoryOf(start, fs)
	const workspace = repo === undefined ? undefined : workspacePackages(repo, fs)
	const packages = repo !== undefined && workspace?.ok ? workspace.packages.map((p) => join(repo, p)) : []
	const known = {
		...(repo === undefined ? {} : { repository: repo }),
		...(workspace?.ok === false ? { unreadable: workspace.file } : {}),
	}
	if (named !== undefined) {
		const top = repo ?? start
		const folders = [...new Set([top, ...packages, ...projectsBelow(top, repo, fs)])]
		const found = matching(named, start, top, folders, fs)
		const [only] = found
		return found.length === 1 && only !== undefined
			? { root: only, place: only, ...known }
			: { projects: found.map((f) => shownFrom(top, f)), ...known }
	}
	const found = defaultRoot(start, fs)
	const none = !found.ok && found.candidates.length === 0
	const place = standingIn(start, repo, packages, fs) ?? (found.ok ? found.root : none ? (repo ?? start) : undefined)
	return {
		...(found.ok ? { root: found.root } : { projects: found.candidates }),
		...(place === undefined ? {} : { place }),
		...known,
	}
}

/** Why a folder named for a new spec cannot be used, or undefined when it can (init R22). */
export function unusableFolder(folder: string, cwd: string, fs: Files = disk): string | undefined {
	const at = resolve(cwd, folder)
	if (!fs.isDir(at)) return `${folder} is no folder that exists, so nothing was written`
	const repo = repositoryOf(cwd, fs)
	if (repo === undefined) return undefined
	const from = relative(repo, at)
	if (from === '..' || from.startsWith(`..${sep}`) || isAbsolute(from))
		return `${folder} is outside the repository ${repo}, so nothing was written`
	if (repositoryOf(at, fs) !== repo) return `${folder} is in another checkout than ${repo}, so nothing was written`
	return undefined
}
