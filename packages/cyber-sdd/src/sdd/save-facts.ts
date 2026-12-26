// The facts `feature save` and `feature resume` need from the repository and the feature's spec (save-facts.spec.md):
// the branch, HEAD, what is uncommitted or unpushed, where a branch is checked out, the statements by state, and the
// known issues. It reads git and files and edits nothing; the next step and the questions stay with the session.
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { posix, resolve } from 'node:path'
import { readRealizations, specDir } from '../realization/read.js'
import { entries } from '../spec/conservative.js'
import { facts } from '../spec/facts.js'
import { git, projectSpecFileIn } from '../spec/markdown.js'
import { isSettled, isState } from '../spec/statement.js'
import { type KnownIssue, knownIssues } from '../verdicts/read.js'

export type Uncommitted = { path: string; status: 'staged' | 'unstaged' | 'staged and unstaged' | 'untracked' }
type Commit = { hash: string; subject: string }

export type SaveFacts = {
	feature: string
	/** The checked-out branch, or null when HEAD is detached. */
	branch: string | null
	head: Commit
	uncommitted: { count: number; files: Uncommitted[] }
	/** The commits of the branch its upstream does not have; `upstream` is null when the branch has none. */
	unpushed: { upstream: string | null; count: number; commits: Commit[] }
	/** The other checkouts that have the named branch checked out. */
	checkedOutElsewhere: { branch: string | null; paths: string[] }
	spec: string | null
	settled: { id: string; state: string }[]
	unsettled: { id: string; state: string }[]
	knownIssues: { paths: string[]; count: number; knownIssues: KnownIssue[] }
}

function mustGit(root: string, ...args: string[]): string {
	const out = git(root, ...args)
	if (out === undefined) throw new Error(`git ${args[0]} failed here: not a repository, or no commit yet`)
	return out
}

/** E2: each changed or untracked path of `git status --porcelain=v1 -z`, with whether it is staged, unstaged, or untracked. */
export function uncommittedOf(porcelain: string): Uncommitted[] {
	const parts = porcelain.split('\0')
	const out: Uncommitted[] = []
	for (let i = 0; i < parts.length; i++) {
		const entry = parts[i] as string
		if (entry.length < 4) continue
		const [x, y, path] = [entry[0] as string, entry[1] as string, entry.slice(3)]
		if (x === 'R' || x === 'C') i++ // the original path of a rename follows
		if (x === '?') out.push({ path, status: 'untracked' })
		else if (x !== ' ' && y !== ' ') out.push({ path, status: 'staged and unstaged' })
		else out.push({ path, status: x === ' ' ? 'unstaged' : 'staged' })
	}
	return out
}

/** E4: the paths of the checkouts that have `branch` checked out, from `git worktree list --porcelain`, but not `here`. */
export function checkedOutElsewhere(porcelain: string, branch: string, here: string): string[] {
	const paths: string[] = []
	for (const block of porcelain.split(/\n\n+/)) {
		const path = /^worktree (.+)$/m.exec(block)?.[1]
		const ref = /^branch (.+)$/m.exec(block)?.[1]
		if (path === undefined || ref !== `refs/heads/${branch}`) continue
		if (!samePath(path, here)) paths.push(path)
	}
	return paths
}

function samePath(a: string, b: string): boolean {
	try {
		return realpathSync(a) === realpathSync(b)
	} catch {
		return a === b
	}
}

const commitOf = (line: string): Commit => {
	const [hash, ...subject] = line.split('\x1f')
	return { hash: hash as string, subject: subject.join('\x1f') }
}

/** The code specs the feature's realization cites, as paths from the project root. */
export function citedSpecs(root: string, feature: string): string[] {
	const folder = specDir(feature)
	const specs: string[] = []
	for (const section of readRealizations(root, [feature]).get(feature) ?? []) {
		for (const edge of section.edges) {
			const target = edge.cite?.target.split('#')[0]
			if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target) || !target.endsWith('.spec.md')) continue
			specs.push(posix.join(folder, target))
		}
	}
	return [...new Set(specs)]
}

/** E6: the folders whose verdict records `known-issues` reads: the project spec's, and each code spec's the realization cites. */
function recordFolders(root: string, feature: string): string[] {
	const folders = [specDir(feature)]
	for (const spec of citedSpecs(root, feature)) {
		const dir = posix.dirname(spec)
		if (!dir.startsWith('..') && dir !== '.') folders.push(dir)
	}
	return [...new Set(folders)].filter((p) => existsSync(`${root}/${p}`))
}

/**
 * E9: the known issues of the feature whose project spec is at `spec`, an absolute path; none for a spec outside
 * `.agents/spec/`. It throws when the realization or a record there does not parse, as `known-issues` does.
 */
export function specKnownIssues(spec: string): KnownIssue[] {
	const [, project, feature] = /^(.*)\/\.agents\/spec\/(.+)\/[^/]+\.md$/.exec(resolve(spec)) ?? []
	if (project === undefined || feature === undefined) return []
	const folders = recordFolders(project, feature)
	return folders.length > 0 ? knownIssues(project, folders) : []
}

/**
 * E5: the statements of the project spec in the order of their lines: those `facts` reads, and each use case's heading
 * and field bullet that carries a state, which it does not.
 */
export function statementStates(folder: string, file: string): { id: string; state: string }[] {
	const listed = facts(folder).statements.map(({ id, state, line }) => ({ id, state: state as string, line }))
	for (const e of entries(readFileSync(file, 'utf8')).byId.values()) {
		const useCase = e.useCase !== undefined || /^UC\d+$/.test(e.id)
		if (useCase && e.state !== undefined && isState(e.state)) listed.push({ id: e.id, state: e.state, line: e.line })
	}
	return listed.sort((a, b) => a.line - b.line).map(({ id, state }) => ({ id, state }))
}

/** E1 to E8: the facts a save or a resume reads, for `feature` and, for the checkout check, `branch` (default: the checked-out one). */
export function saveFacts(root: string, feature: string, branch?: string): SaveFacts {
	const current = git(root, 'symbolic-ref', '--quiet', '--short', 'HEAD')?.trim() || null
	const head = commitOf(mustGit(root, 'log', '-1', '--format=%H%x1f%s').trim())
	const status = uncommittedOf(mustGit(root, 'status', '--porcelain=v1', '-z', '--untracked-files=all'))
	const upstream =
		current === null ? null : (git(root, 'rev-parse', '--abbrev-ref', `${current}@{upstream}`)?.trim() ?? null)
	const ahead =
		upstream === null
			? []
			: mustGit(root, 'log', '--format=%H%x1f%s', `${upstream}..HEAD`).split('\n').filter(Boolean).map(commitOf)
	const named = branch ?? current
	const here = mustGit(root, 'rev-parse', '--show-toplevel').trim()
	const elsewhere =
		named === null ? [] : checkedOutElsewhere(git(root, 'worktree', 'list', '--porcelain') ?? '', named, here)
	const projectSpec = `.agents/spec/${feature}`
	const specPath = projectSpecFileIn(`${root}/${projectSpec}`)
	const states = specPath ? statementStates(`${root}/${projectSpec}`, specPath) : []
	const paths = specPath ? recordFolders(root, feature) : []
	const issues = paths.length > 0 ? knownIssues(root, paths) : []
	return {
		feature,
		branch: current,
		head,
		uncommitted: { count: status.length, files: status },
		unpushed: { upstream, count: ahead.length, commits: ahead },
		checkedOutElsewhere: { branch: named, paths: elsewhere },
		spec: specPath ? `${projectSpec}/${posix.basename(specPath)}` : null,
		settled: states.filter((s) => isSettled(s.state)),
		unsettled: states.filter((s) => !isSettled(s.state)),
		knownIssues: { paths, count: issues.length, knownIssues: issues },
	}
}
