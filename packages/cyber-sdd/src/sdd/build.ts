// A build-along's files (build.spec.md): where it builds, what comes back to the Council's tree, and the clean-up.
// It commits nothing and touches no branch or index: what comes back are uncommitted edits. It never asks and never decides: it refuses, says what it would remove or
// overwrite, and takes a flag naming what was approved. Files are compared and written as bytes, so the user's
// diff, color, line-ending, and whitespace settings cannot change what comes back.
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
	chmodSync,
	existsSync,
	lstatSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	readlinkSync,
	realpathSync,
	renameSync,
	rmdirSync,
	rmSync,
	type Stats,
	symlinkSync,
	writeFileSync,
} from 'node:fs'
import { devNull, tmpdir } from 'node:os'
import { basename, dirname, isAbsolute, join, parse, relative, resolve, sep } from 'node:path'

/** A result that changed nothing: the caller prints it and fails. */
export class Refused extends Error {
	constructor(readonly result: Record<string, unknown>) {
		super(String(result['refused']))
	}
}

const refuse = (why: string, more: Record<string, unknown> = {}): never => {
	throw new Refused({ refused: why, ...more })
}

const PREFIX = 'sdd-build-'
const STATE = 'build.json'

type Meta = { kind: 'file' | 'link'; exec: boolean; sha: string }
type Entry = { kind: 'file' | 'link'; exec: boolean; data: Buffer; perm?: number }
/** `dir` is something no file can replace: a submodule, a nested repository, a folder, or a special file. */
type Read = Entry | 'dir' | null
type Change = { path: string; before: Meta | null; after: Meta | null }
type State = {
	tool: 'cyber-sdd build'
	root: string
	mode: 'worktree' | 'copy'
	local: string[]
	/** Per file brought over: the build's file it came from. */
	brought: Record<string, { built: Meta | null }>
	pending: (Change & { built: Meta | null })[] | null
	/** The files the last `check` or `bring` could not bring over without an answer. */
	refused?: string[]
}

/** Keeps which files still wait for an answer, so a later session sees it in `list`. */
function note(build: string, state: State, plan: Plan): void {
	state.refused = [...plan.needsApproval.map((n) => n.path), ...plan.overlaps]
	save(build, state)
}

// ---- git ----

const cleanEnv = (): NodeJS.ProcessEnv => {
	const env = { ...process.env }
	for (const name of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR', 'GIT_EXTERNAL_DIFF'])
		delete env[name]
	return env
}
const noConfig = (): NodeJS.ProcessEnv => ({
	...cleanEnv(),
	GIT_CONFIG_GLOBAL: devNull,
	GIT_CONFIG_SYSTEM: devNull,
	GIT_CONFIG_NOSYSTEM: '1',
})

const gitRaw = (cwd: string, args: string[], input?: Buffer): Buffer =>
	execFileSync('git', args, {
		cwd,
		env: cleanEnv(),
		input,
		maxBuffer: 1 << 30,
		stdio: ['pipe', 'pipe', 'pipe'],
	})
const git = (cwd: string, ...args: string[]): string => gitRaw(cwd, args).toString('utf8')
const gitTry = (cwd: string, ...args: string[]): string | undefined => {
	try {
		return git(cwd, ...args)
	} catch {
		return undefined
	}
}
const zList = (text: string): string[] => text.split('\0').filter((s) => s !== '')

// ---- files ----

const sha = (data: Buffer): string => createHash('sha256').update(data).digest('hex')
const metaOf = (e: Entry): Meta => ({ kind: e.kind, exec: e.exec, sha: sha(e.data) })
const same = (a: Entry | Meta | null, b: Entry | Meta | null): boolean => {
	if (a === null || b === null) return a === b
	const hash = (x: Entry | Meta) => ('data' in x ? sha(x.data) : x.sha)
	return a.kind === b.kind && a.exec === b.exec && hash(a) === hash(b)
}

/**
 * Where `path` of `root` is, or null when a part above it is a symbolic link or a file. Every file is read, written,
 * and removed through here, so nothing is reached through a link or outside `root`.
 */
function inside(root: string, path: string): string | null {
	const parts = path.split('/')
	if (parts.some((p) => p === '' || p === '.' || p === '..' || p.toLowerCase() === '.git'))
		throw new Error(`${path} is not a path this command reaches`)
	for (let i = 1; i < parts.length; i++) {
		const above = stats(join(root, ...parts.slice(0, i)))
		if (above === null) break
		if (!above.isDirectory()) return null
	}
	return join(root, ...parts)
}

/** The file itself, a link never followed; null when nothing is there. */
function stats(full: string): Stats | null {
	try {
		return lstatSync(full) as Stats
	} catch (e) {
		const code = (e as NodeJS.ErrnoException).code
		if (code === 'ENOENT' || code === 'ENOTDIR') return null
		throw e
	}
}

function read(root: string, path: string): Read {
	const full = inside(root, path)
	const stat = full === null ? null : stats(full)
	if (full === null || stat === null) return null
	if (stat.isSymbolicLink()) return { kind: 'link', exec: false, data: Buffer.from(readlinkSync(full)) }
	if (!stat.isFile()) return 'dir'
	const mode = Number(stat.mode)
	return { kind: 'file', exec: (mode & 0o111) !== 0, data: readFileSync(full), perm: mode & 0o777 }
}
const readFile = (root: string, path: string): Entry | null => {
	const e = read(root, path)
	return e === 'dir' ? null : e
}

/** Removes the file or link, or with `all` the folder, and the folders that leaves empty. */
function drop(root: string, path: string, all = false): void {
	const full = inside(root, path)
	const stat = full === null ? null : stats(full)
	if (full === null || stat === null || (stat.isDirectory() && !all)) return
	rmSync(full, { force: true, recursive: all })
	for (let dir = dirname(full); dir !== root && dir.startsWith(root + sep); dir = dirname(dir)) {
		try {
			rmdirSync(dir)
		} catch {
			break
		}
	}
}

const temporary = (path: string, tag: string): string =>
	[...path.split('/').slice(0, -1), `.sdd-tmp-${tag}-${basename(path)}`.slice(0, 200)].join('/')

/** Writes by a temporary file and a rename, so the file is never half written; null removes it. */
function write(root: string, path: string, entry: Entry | null, tag: string): void {
	if (entry === null) {
		drop(root, path)
		return
	}
	const full = inside(root, path)
	if (full === null) throw new Error(`${path}: a part above it is a symbolic link or a file, so it was not written`)
	mkdirSync(dirname(full), { recursive: true })
	const temp = join(root, temporary(path, tag))
	rmSync(temp, { force: true })
	if (entry.kind === 'link') symlinkSync(entry.data.toString('utf8'), temp)
	else {
		const old = stats(full)
		writeFileSync(temp, entry.data, { flag: 'wx' })
		let mode = old?.isFile() ? Number(old.mode) : (entry.perm ?? Number(lstatSync(temp).mode))
		mode = entry.exec ? mode | ((mode & 0o444) >> 2) : mode & ~0o111
		chmodSync(temp, mode & 0o7777)
	}
	renameSync(temp, full)
}

/** Every file and link under `root`, as paths from it, leaving out each `.git`. */
function walk(root: string, under = ''): string[] {
	const out: string[] = []
	for (const item of readdirSync(join(root, under), { withFileTypes: true })) {
		if (item.name === '.git') continue
		const path = under === '' ? item.name : `${under}/${item.name}`
		if (item.isDirectory()) out.push(...walk(root, path))
		else out.push(path)
	}
	return out
}

function copy(from: string, to: string, path: string): void {
	const entry = readFile(from, path)
	if (entry === null) return
	drop(to, path, true)
	write(to, path, entry, 'copy')
}

/** Where `path` leads with each link followed, `..` taken after the link before it; null for a loop of links. */
function destination(path: string): string | null {
	const rest = path.split(sep).filter((p) => p !== '')
	let at = parse(path).root
	for (let links = 0; rest.length > 0; ) {
		const part = rest.shift() as string
		if (part === '.') continue
		if (part === '..') {
			at = dirname(at)
			continue
		}
		const next = join(at, part)
		if (!stats(next)?.isSymbolicLink()) {
			at = next
			continue
		}
		if (++links > 40) return null
		const to = readlinkSync(next)
		if (isAbsolute(to)) at = parse(to).root
		rest.unshift(...to.slice(isAbsolute(to) ? parse(to).root.length : 0).split(sep))
	}
	return at
}

/**
 * E40: no link of the build may lead a write out of it. One that leads into the project, as the project has it, is
 * pointed at the build's own copy; one that leads elsewhere is removed, unless named to keep.
 */
function confine(root: string, tree: string, keep: readonly string[]): string[] {
	const links = walk(tree).filter((path) => lstatSync(join(tree, path)).isSymbolicLink())
	// every destination is read from the project before any link of the build changes
	const found = links.map((path) => {
		const own = stats(join(root, path))?.isSymbolicLink()
		return { path, to: destination(own ? join(root, path) : join(tree, path)) }
	})
	const dropped: string[] = []
	for (const { path, to } of found) {
		const inProject = to !== null && (to === root || to.startsWith(root + sep))
		const inTree = to !== null && (to === tree || to.startsWith(tree + sep))
		const inner = inProject ? relative(root, to) : inTree ? relative(tree, to) : null
		if (inner === null || inner.split(sep).some((p) => p.toLowerCase() === '.git')) {
			if (under(path, keep)) continue
			drop(tree, path)
			dropped.push(path)
			continue
		}
		const full = join(tree, path)
		const want = relative(dirname(full), join(tree, inner)) || '.'
		if (readlinkSync(full) !== want) write(tree, path, { kind: 'link', exec: false, data: Buffer.from(want) }, 'link')
	}
	return dropped.sort()
}

const under = (path: string, names: readonly string[]): boolean =>
	names.some((n) => {
		const name = n.replace(/\/+$/, '')
		return path === name || path.startsWith(`${name}/`)
	})

// ---- the build's record ----

const save = (build: string, state: State): void =>
	write(build, STATE, { kind: 'file', exec: false, data: Buffer.from(JSON.stringify(state, null, 1)) }, 'state')

function load(build: string): { dir: string; state: State } {
	const dir = resolve(build)
	let state: State | undefined
	try {
		state = JSON.parse(readFileSync(join(dir, STATE), 'utf8')) as State
	} catch {}
	if (state?.tool !== 'cyber-sdd build')
		return refuse(`${dir} is not a build this command made, so nothing was touched`)
	for (const name of ['tree', 'base', 'blobs'])
		if (stats(join(dir, name))?.isDirectory() === false)
			return refuse(`${join(dir, name)} is no longer a folder of the build, so nothing was touched`)
	return { dir, state }
}

const keep = (build: string, e: Entry | null): Meta | null => {
	if (e === null) return null
	const meta = metaOf(e)
	write(build, `blobs/${meta.sha}`, { kind: 'file', exec: false, data: e.data }, 'blob')
	return meta
}
const kept = (build: string, m: Meta | null): Entry | null =>
	m === null ? null : { kind: m.kind, exec: m.exec, data: readFileSync(join(build, 'blobs', m.sha)) }

/** The root of the project `cwd` is in: the checkout's top, or `cwd` without git. */
const projectOf = (cwd: string): { root: string; git: boolean; head: boolean } => {
	const top = gitTry(cwd, 'rev-parse', '--show-toplevel')?.replace(/\n$/, '')
	if (top === undefined) return { root: realpathSync(cwd), git: false, head: false }
	return { root: realpathSync(top), git: true, head: gitTry(top, 'rev-parse', '--verify', '-q', 'HEAD') !== undefined }
}

// ---- start ----

export type Started = {
	build: string
	tree: string
	mode: 'worktree' | 'copy'
	copied: string[]
	notCopied: string[]
	/** Links left out of the build because they lead out of the project. */
	linksDropped: string[]
}

/** E1..E6: a place to build, apart from the Council's tree, holding the project as it stands. */
export function start(cwd: string, copies: string[] = [], keepLinks: string[] = []): Started {
	const project = projectOf(cwd)
	const { root } = project
	const temp = realpathSync(tmpdir())
	if (temp === root || temp.startsWith(root + sep))
		return refuse(`the temporary folder ${temp} is inside the project; set TMPDIR to one outside it`)
	const fromRoot = (path: string) => relative(root, resolve(root, path)).split(sep).join('/')
	for (const given of copies) {
		const full = resolve(root, given)
		if (!full.startsWith(root + sep) || fromRoot(given).split('/').includes('.git') || !read(root, fromRoot(given)))
			return refuse(
				`--copy ${given}: no such file in the project, or its path goes through a symbolic link; nothing was made`,
			)
	}
	const all = project.git && project.head ? zList(git(root, 'ls-files', '-z', '-co', '--exclude-standard')) : walk(root)
	if (all.some((p) => p.includes('\uFFFD')))
		return refuse('a file name in the project is not UTF-8, which this command cannot build on; nothing was made')
	const build = mkdtempSync(join(temp, PREFIX))
	const tree = join(build, 'tree')
	const mode = project.git && project.head ? 'worktree' : 'copy'
	const notCopied: string[] = []
	const local: string[] = []
	let linksDropped: string[] = []
	try {
		if (mode === 'worktree') {
			git(root, 'worktree', 'add', '-q', '--detach', tree, 'HEAD')
			const listed = new Set(all.map((p) => p.replace(/\/$/, '')))
			for (const path of walk(tree)) if (!listed.has(path)) drop(tree, path)
			// what the Council no longer has goes first, so a folder can give its place to a file
			const present: string[] = []
			for (const path of listed) {
				const now = read(root, path)
				const there = read(tree, path)
				if (now !== null && now !== 'dir') present.push(path)
				// a submodule or nested repository; a plain folder where a file was is listed by its files
				else if (now === 'dir' && (there === null || there === 'dir')) notCopied.push(path)
				else if (there !== null) drop(tree, path, true)
			}
			for (const path of present) copy(root, tree, path)
			for (const given of copies) {
				const path = fromRoot(given)
				const files = read(root, path) === 'dir' ? walk(root, path) : [path]
				for (const file of files) {
					if (listed.has(file)) continue
					copy(root, tree, file)
					local.push(file)
				}
			}
		} else {
			mkdirSync(tree)
			for (const path of all) copy(root, tree, path)
		}
		linksDropped = confine(root, tree, keepLinks)
		mkdirSync(join(build, 'base'))
		for (const path of walk(tree)) copy(tree, join(build, 'base'), path)
		const state: State = { tool: 'cyber-sdd build', root, mode, local, brought: {}, pending: null }
		save(build, state)
	} catch (e) {
		if (mode === 'worktree') gitTry(root, 'worktree', 'remove', '--force', tree)
		rmSync(build, { recursive: true, force: true })
		throw e
	}
	return { build, tree, mode, copied: local, notCopied, linksDropped }
}

// ---- diffs and merges, apart from the user's settings ----

const isText = (e: Entry): boolean => e.kind === 'file' && !e.data.includes(0)

const linesOf = (e: Entry): string[] => {
	// a carriage return stays on its line, so a change of line endings is a change of every line
	const lines = e.data.toString('latin1').split('\n')
	if (lines.at(-1) === '') lines.pop()
	return lines
}

type Hunk = { a: number; b: number; c: number; d: number }

function hunks(scratch: string, from: string[], to: string[]): Hunk[] {
	const [x, y] = [join(scratch, 'x'), join(scratch, 'y')]
	writeFileSync(x, from.map((l) => `${l}\n`).join(''), 'latin1')
	writeFileSync(y, to.map((l) => `${l}\n`).join(''), 'latin1')
	const r = spawnSync(
		'git',
		['diff', '--no-index', '--no-ext-diff', '--no-textconv', '--no-color', '--text', '-U0', '--', x, y],
		{ cwd: scratch, env: noConfig(), encoding: 'latin1', maxBuffer: 1 << 30 },
	)
	if (r.status !== 0 && r.status !== 1) throw new Error(`git diff failed: ${r.stderr}`)
	return [...r.stdout.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)].map((m) => ({
		a: Number(m[1]),
		b: Number(m[2] ?? 1),
		c: Number(m[3]),
		d: Number(m[4] ?? 1),
	}))
}

/** `ours` and `theirs` each as a change of `base`, or undefined when they conflict or are not text. */
function merge(scratch: string, ours: Entry | null, base: Entry | null, theirs: Entry | null): Entry | undefined {
	if (!ours || !base || !theirs || !isText(ours) || !isText(base) || !isText(theirs)) return undefined
	const files = [ours, base, theirs].map((e, i) => {
		const file = join(scratch, `m${i}`)
		writeFileSync(file, e.data)
		return file
	})
	const r = spawnSync('git', ['merge-file', '-p', '-q', ...files], {
		cwd: scratch,
		env: noConfig(),
		maxBuffer: 1 << 30,
	})
	if (r.status !== 0) return undefined
	return { kind: 'file', exec: theirs.exec !== base.exec ? theirs.exec : ours.exec, data: r.stdout }
}

// ---- uncommitted work ----

type Head = (path: string) => { entry: Entry; object: string } | null

const headOf =
	(root: string): Head =>
	(path) => {
		const line = zList(git(root, 'ls-tree', '-z', 'HEAD', '--', `:(literal)${path}`))[0]
		const found = line && /^(\d+) blob ([0-9a-f]+)\t/.exec(line)
		if (!found) return null
		const [, mode, object] = found as unknown as [string, string, string]
		const link = mode === '120000'
		const data = link
			? gitRaw(root, ['cat-file', 'blob', object])
			: gitRaw(root, ['cat-file', '--filters', `HEAD:${path}`])
		return { entry: { kind: link ? 'link' : 'file', exec: mode === '100755', data }, object }
	}

const fileModes = (root: string): boolean => gitTry(root, 'config', '--bool', 'core.filemode')?.trim() !== 'false'

/** Whether the Council's file is as committed, through the line-ending and filter settings git applies. */
function committed(root: string, path: string, now: Entry | null, head: ReturnType<Head>): boolean {
	if (now === null || head === null) return now === null && head === null
	if (now.kind !== head.entry.kind || (fileModes(root) && now.exec !== head.entry.exec)) return false
	if (now.data.equals(head.entry.data)) return true
	const hash = (...args: string[]) =>
		gitRaw(root, ['hash-object', ...args, '--stdin'], now.data)
			.toString()
			.trim()
	return hash('--no-filters') === head.object || (now.kind === 'file' && hash(`--path=${path}`) === head.object)
}

/**
 * E12..E17: what turning the Council's `now` into `result` would delete or rewrite of work not committed; empty when
 * nothing. `head` is undefined without git, where all of a file is uncommitted.
 */
function removes(
	scratch: string,
	now: Entry | null,
	result: Entry | null,
	head: { entry: Entry | null; clean: boolean } | undefined,
): string[] {
	if (head?.clean || same(now, result)) return []
	if (now === null) return head?.entry && result ? ['restores the file you deleted'] : []
	if (result === null) return ['deletes the file']
	const then = head?.entry ?? null
	const modeLost = now.exec !== result.exec && (then === null || then.exec !== now.exec)
	if (!isText(now) || !isText(result) || (then !== null && !isText(then)))
		return now.kind === result.kind && now.data.equals(result.data) && !modeLost
			? []
			: ['rewrites the file, which is not text that can be merged']
	const mine = linesOf(now)
	const theirs = linesOf(result)
	const old = then === null ? [] : linesOf(then)
	const uncommitted: Hunk[] =
		then === null ? (mine.length ? [{ a: 0, b: 0, c: 1, d: mine.length }] : []) : hunks(scratch, old, mine)
	const coming = hunks(scratch, mine, theirs)
	const out: string[] = modeLost ? ['changes the file mode'] : []
	const ends = (e: Entry) => e.data.at(-1) === 10
	if (then !== null && ends(then) !== ends(now) && ends(result) !== ends(now))
		out.push('rewrites your change of the end of the file')
	for (const h of coming) {
		for (let i = h.a; i < h.a + h.b; i++)
			if (uncommitted.some((u) => u.d > 0 && i >= u.c && i < u.c + u.d)) out.push(`removes: ${mine[i - 1]?.trimEnd()}`)
	}
	const present = new Set(mine)
	for (const u of uncommitted) {
		if (u.b === 0) continue
		const gone = new Set(old.slice(u.a - 1, u.a - 1 + u.b))
		const from = u.d > 0 ? u.c - 1 : u.c
		const to = from + u.d
		for (const h of coming) {
			const start = h.b > 0 ? h.a - 1 : h.a
			const near = start <= to && start + h.b >= from
			for (const line of theirs.slice(h.c - 1, h.c - 1 + h.d))
				if (gone.has(line) && (near || (line.trim().length >= 8 && !present.has(line))))
					out.push(`restores what you deleted: ${line.trimEnd()}`)
		}
	}
	return [...new Set(out)]
}

// ---- check and bring ----

export type Flags = {
	leave?: string[] | undefined
	take?: string[] | undefined
	approve?: string[] | undefined
	overwrite?: string[] | undefined
	asOf?: string | undefined
}

export type Plan = {
	brings: { path: string; action: 'add' | 'change' | 'delete' | 'none' }[]
	needsApproval: { path: string; why: string[] }[]
	overlaps: string[]
	left: { path: string; why: string }[]
	/** Files a folder or file of the Council stands in the way of: `--overwrite` cannot write them. */
	inTheWay: string[]
	/** Directories in the build a file cannot come from: a submodule or nested repository. */
	notBrought: string[]
	changedCopies: string[]
	token: string
}

/** In a project without git, the files an ignore list names, read by git without the project being a repository. */
function ignored(build: string, root: string, paths: string[]): Set<string> {
	const repo = join(build, 'ignore.git')
	const env = noConfig()
	if (!existsSync(repo)) execFileSync('git', ['init', '-q', '--bare', repo], { env, stdio: 'pipe' })
	const r = spawnSync(
		'git',
		[
			`--git-dir=${repo}`,
			`--work-tree=${root}`,
			'-c',
			'core.bare=false',
			'check-ignore',
			'--no-index',
			'-z',
			'--stdin',
		],
		{ cwd: root, env, input: paths.map((p) => `${p}\0`).join(''), encoding: 'utf8', maxBuffer: 1 << 30 },
	)
	if (r.status !== 0 && r.status !== 1) throw new Error(`git check-ignore failed: ${r.stderr}`)
	return new Set(zList(r.stdout))
}

/** The paths the build's tree may differ from its base in. */
function candidates(build: string, state: State): string[] {
	const tree = join(build, 'tree')
	const paths = new Set(walk(join(build, 'base')))
	const listed =
		state.mode === 'worktree' ? zList(git(tree, 'ls-files', '-z', '-co', '--exclude-standard')) : walk(tree)
	for (const path of listed) paths.add(path.replace(/\/$/, ''))
	return [...paths].sort()
}

/** Whether a file, or a link, that the build does not delete stands where a folder above `path` would be. */
function blocked(root: string, path: string, deleting: Set<string>): boolean {
	const parts = path.split('/')
	for (let i = 1; i < parts.length; i++) {
		const prefix = parts.slice(0, i).join('/')
		const above = read(root, prefix)
		if (above !== null && above !== 'dir' && !deleting.has(prefix)) return true
	}
	return false
}

/** Whether the folder at `path` holds only files the build deletes, so a file can take its place. */
function emptied(root: string, path: string, deleting: Set<string>): boolean {
	const full = inside(root, path)
	if (full === null || !stats(full)?.isDirectory()) return false
	const items = readdirSync(full, { withFileTypes: true })
	return (
		items.length > 0 &&
		items.every((i) =>
			i.name === '.git'
				? false
				: i.isDirectory()
					? emptied(root, `${path}/${i.name}`, deleting)
					: deleting.has(`${path}/${i.name}`),
		)
	)
}

/** All that bringing a file over depends on: an approval holds only while none of it changes. */
const seenAs = (e: Read): string => (e === null || e === 'dir' ? String(e) : `${e.kind}${e.exec}${sha(e.data)}`)

type Planned = Plan & { writes: { path: string; now: Entry | null; result: Entry | null; built: Entry | null }[] }

function plan(build: string, state: State, flags: Flags): Planned {
	const { root } = state
	const scratch = mkdtempSync(join(build, 'scratch-'))
	const git_ = state.mode === 'worktree'
	const head = git_ ? headOf(root) : undefined
	const out: Planned = {
		brings: [],
		needsApproval: [],
		overlaps: [],
		left: [],
		inTheWay: [],
		notBrought: [],
		changedCopies: [],
		token: '',
		writes: [],
	}
	try {
		const paths = candidates(build, state)
		const skip = git_ ? new Set<string>() : ignored(build, root, paths)
		const seen: string[] = []
		const changed: { path: string; base: Entry | null; built: Entry | null }[] = []
		for (const path of paths) {
			const base = readFile(join(build, 'base'), path)
			const inTree = read(join(build, 'tree'), path)
			if (inTree === 'dir') {
				// a folder that took a file's place deletes that file, and its files are listed apart
				const full = join(build, 'tree', path)
				if (base === null && (existsSync(join(full, '.git')) || walk(full).length === 0)) out.notBrought.push(path)
				if (base === null) continue
			}
			const built = inTree === 'dir' ? null : inTree
			if (same(base, built)) continue
			changed.push({ path, base, built })
			seen.push(JSON.stringify([path, ...[base, built, read(root, path)].map(seenAs), head?.(path)?.object]))
		}
		const leftWhy = (path: string): string | undefined => {
			if (under(path, flags.leave ?? [])) return '--leave'
			if (!git_ && !under(path, flags.take ?? []) && (skip.has(path) || basename(path).startsWith('.env')))
				return 'an ignored or settings file; --take it only if it is project source'
			return undefined
		}
		const deleting = new Set(
			changed.filter((c) => c.built === null && !state.local.includes(c.path) && !leftWhy(c.path)).map((c) => c.path),
		)
		for (const { path, base, built } of changed) {
			if (state.local.includes(path)) {
				out.changedCopies.push(path)
				continue
			}
			const reason = leftWhy(path)
			if (reason) {
				out.left.push({ path, why: reason })
				continue
			}
			let read_ = read(root, path)
			if (read_ === 'dir' && built !== null && emptied(root, path, deleting)) read_ = null
			const now = read_ === 'dir' ? null : read_
			const overwrite = under(path, flags.overwrite ?? [])
			if (read_ === 'dir' || blocked(root, path, deleting)) {
				out.overlaps.push(path)
				out.inTheWay.push(path)
				continue
			}
			let result: Entry | null | undefined
			if (same(now, built)) result = now
			else if (same(now, base)) result = built
			else result = merge(scratch, now, base, built)
			if (result === undefined) {
				if (!overwrite) {
					out.overlaps.push(path)
					continue
				}
				result = built
			}
			const h = head?.(path)
			const why = removes(
				scratch,
				now,
				result,
				head && { entry: h?.entry ?? null, clean: committed(root, path, now, h ?? null) },
			)
			if (why.length > 0 && !overwrite && !under(path, flags.approve ?? [])) {
				out.needsApproval.push({ path, why })
				continue
			}
			out.brings.push({
				path,
				action: same(now, result) ? 'none' : result === null ? 'delete' : now === null ? 'add' : 'change',
			})
			out.writes.push({ path, now, result, built })
		}
		out.token = sha(Buffer.from(seen.join('\n'))).slice(0, 12)
		return out
	} finally {
		rmSync(scratch, { recursive: true, force: true })
	}
}

const interrupted = (state: State) => ({
	interrupted: state.pending?.map((p) => p.path),
	next: 'run `bring` to finish it, or `bring --undo` to put these files back as they were',
})

/** E7..E11: what `bring` would do; the Council's tree is not written. */
export function check(build: string, flags: Flags = {}): Plan | Record<string, unknown> {
	const { dir, state } = load(build)
	if (state.pending) return interrupted(state)
	const { writes: _, ...shown } = plan(dir, state, flags)
	note(dir, state, shown)
	return shown
}

export type Hooks = { written?: (path: string) => void }

/** Keeps a signal from ending the run until the returned call. */
function holdSignals(): () => void {
	const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM', 'SIGHUP']
	const hold = () => {}
	for (const s of signals) process.on(s, hold)
	return () => {
		for (const s of signals) process.off(s, hold)
	}
}

/** Writes every change, or none: an error puts back what was written, and a killed run leaves `pending` to say so. */
function apply(build: string, state: State, changes: NonNullable<State['pending']>, hooks: Hooks): void {
	const release = holdSignals()
	const done: Change[] = []
	try {
		state.pending = changes
		save(build, state)
		// deletions first, so a file can take the place of a folder's files
		for (const c of [...changes].sort((x, y) => Number(x.after !== null) - Number(y.after !== null))) {
			if (!same(readFile(state.root, c.path), kept(build, c.before)))
				throw new Error(`${c.path} changed while the build was brought over, so nothing was brought over`)
			done.push(c)
			write(state.root, c.path, kept(build, c.after), basename(build))
			hooks.written?.(c.path)
		}
		// every change is in the Council's files, or none is
		const lost = changes.find((c) => !same(readFile(state.root, c.path), kept(build, c.after)))
		if (lost) throw new Error(`${lost.path} changed while the build was brought over, so nothing was brought over`)
	} catch (e) {
		for (const c of done.reverse()) write(state.root, c.path, kept(build, c.before), basename(build))
		state.pending = null
		save(build, state)
		throw e
	} finally {
		release()
	}
	settle(build, state, changes)
}

function settle(build: string, state: State, changes: NonNullable<State['pending']>): void {
	for (const c of changes) state.brought[c.path] = { built: c.built }
	state.pending = null
	save(build, state)
}

/** E18, E19: finishes or undoes an interrupted bring, or refuses when a file is neither as before nor as after. */
function recover(build: string, state: State, undo: boolean): Record<string, unknown> {
	const changes = state.pending ?? []
	const at = (c: Change) => readFile(state.root, c.path)
	const odd = changes.filter((c) => !same(at(c), kept(build, c.before)) && !same(at(c), kept(build, c.after)))
	if (odd.length > 0)
		return refuse('a bring was interrupted, and these files changed since, so nothing was written', {
			changedSince: odd.map((c) => c.path),
			interrupted: changes.map((c) => c.path),
			before: odd.map((c) => c.before && join(build, 'blobs', c.before.sha)),
			after: odd.map((c) => c.after && join(build, 'blobs', c.after.sha)),
		})
	const wanted = changes.map((c) => ({ c, want: kept(build, undo ? c.before : c.after) }))
	for (const { c, want } of wanted.sort((x, y) => Number(x.want !== null) - Number(y.want !== null))) {
		drop(state.root, temporary(c.path, basename(build)))
		if (!same(at(c), want)) write(state.root, c.path, want, basename(build))
	}
	if (undo) {
		state.pending = null
		save(build, state)
		return { undone: changes.map((c) => c.path) }
	}
	settle(build, state, changes)
	return { finished: changes.map((c) => c.path) }
}

/** E9..E19: brings the build's own changes into the Council's tree, all of them or none. */
export function bring(
	build: string,
	flags: Flags & { undo?: boolean | undefined } = {},
	hooks: Hooks = {},
): Record<string, unknown> {
	const { dir, state } = load(build)
	if (state.pending) return recover(dir, state, flags.undo === true)
	if (flags.undo) return refuse('nothing was interrupted, so there is nothing to undo')
	const { writes, ...shown } = plan(dir, state, flags)
	note(dir, state, shown)
	const named = [...(flags.approve ?? []), ...(flags.overwrite ?? [])]
	if (named.length > 0 && flags.asOf !== shown.token)
		return refuse(
			'--approve and --overwrite take --as-of <token> of the check the Council was asked from; these files changed since, or none was given, so ask again. Nothing was brought over',
			shown,
		)
	if (shown.needsApproval.length > 0 || shown.overlaps.length > 0)
		return refuse(
			`bringing this over would delete or rewrite uncommitted work, or overlaps a later edit; nothing was brought over${
				shown.inTheWay.length > 0
					? '. A file in inTheWay has a folder or file of yours in its place, which --overwrite never removes: move yours away, or --leave it'
					: ''
			}`,
			shown,
		)
	const changes = writes.map((w) => ({
		path: w.path,
		before: keep(dir, w.now),
		after: keep(dir, w.result),
		built: keep(dir, w.built),
	}))
	apply(dir, state, changes, hooks)
	return {
		verified: true,
		brought: shown.brings,
		left: shown.left,
		notBrought: shown.notBrought,
		changedCopies: shown.changedCopies,
	}
}

// ---- clean and list ----

/** What the build's tree holds that did not come over: a new folder is named once, with a closing slash. */
function notBroughtOver(build: string, state: State): string[] {
	const tree = join(build, 'tree')
	const base = join(build, 'base')
	const baseFiles = walk(base)
	const out = new Set<string>()
	for (const path of new Set([...baseFiles, ...walk(tree)])) {
		const was = readFile(base, path)
		const is = readFile(tree, path)
		if (same(was, is) && !path.includes('\uFFFD')) continue
		const brought = state.brought[path]
		if (brought && !state.local.includes(path) && same(brought.built, is)) continue
		const parts = path.split('/')
		const fresh = parts.findIndex(
			(_, i) => i < parts.length - 1 && read(base, parts.slice(0, i + 1).join('/')) === null,
		)
		out.add(was === null && fresh >= 0 ? `${parts.slice(0, fresh + 1).join('/')}/` : path)
	}
	return [...out].sort()
}

export type CleanFlags = {
	drop?: string[]
	spike?: boolean
	approved?: string | undefined
	asOf?: string | undefined
}

/** The local files the build changed: the Council's settings, secrets, or data, whose changed copy is nowhere else. */
function changedLocals(build: string, state: State, named: string[]): string[] {
	const base = join(build, 'base')
	const paths = walk(base)
	const skip = state.mode === 'copy' ? ignored(build, state.root, paths) : new Set<string>()
	return paths.filter(
		(path) =>
			(state.local.includes(path) ||
				(state.mode === 'copy' && (skip.has(path) || basename(path).startsWith('.env')))) &&
			!under(path, named) &&
			!same(readFile(base, path), readFile(join(build, 'tree'), path)),
	)
}

/** What a build holds, as the Council is asked about it; `token` changes when any of it does. */
function holds(build: string, state: State) {
	const tree = join(build, 'tree')
	const there = existsSync(tree)
	const files = there ? walk(tree).sort() : []
	const seen = [state.brought, ...files.map((path) => [path, seenAs(read(tree, path))])]
	return {
		notBroughtOver: there ? notBroughtOver(build, state) : [],
		brought: Object.keys(state.brought),
		changedCopies: there ? changedLocals(build, state, []) : [],
		token: sha(Buffer.from(JSON.stringify(seen))).slice(0, 12),
	}
}

/** E42: removes the worktree git still lists, its folder there or not. Never prunes, which would remove others. */
function removeWorktree(root: string, tree: string): void {
	const listed = () =>
		git(root, 'worktree', 'list', '--porcelain')
			.split('\n')
			.some((line) => line.startsWith('worktree ') && resolve(line.slice('worktree '.length)) === tree)
	if (!listed()) return
	try {
		git(root, 'worktree', 'remove', '--force', tree)
	} catch (e) {
		// git may fail after it has deleted the tree's files, or its own record of the worktree
		refuse(
			`git could not remove the build's worktree, so the build was kept: the tree's files may already be gone, and git ${listed() ? 'still lists' : 'no longer lists'} the worktree; rerun clean where .git is writable`,
			{ tree, error: (e as Error).message },
		)
	}
}

/** E26, E29, E38: removes a spike nothing came over from, or a kept build named as approved; nothing it holds lets it remove one itself. */
export function clean(build: string, flags: CleanFlags = {}): Record<string, unknown> {
	const { dir, state } = load(build)
	const tree = join(dir, 'tree')
	if (state.pending) return refuse('a bring was interrupted; finish or undo it first', interrupted(state))
	// once anything was brought over from it, a spike's build is a kept one
	if (flags.spike && Object.keys(state.brought).length === 0) {
		// a spike's code is the build's own to drop; a changed local file is told of first
		const wouldLose = existsSync(tree) ? changedLocals(dir, state, flags.drop ?? []) : []
		if (wouldLose.length > 0)
			return refuse('the build changed local files, so it was kept: tell the Council, then --drop them', { wouldLose })
	} else {
		const held = holds(dir, state)
		if (flags.approved === undefined || resolve(flags.approved) !== dir || flags.asOf !== held.token)
			return refuse(
				"a kept build is removed only on the Council's yes: ask, naming what it holds, then pass --approved <this build> with --as-of <token>; a token no longer stands once the build changed",
				{ build: dir, ...held },
			)
	}
	if (state.mode === 'worktree') removeWorktree(state.root, tree)
	rmSync(dir, { recursive: true, force: true })
	return { removed: dir }
}

/** E31: the builds of this project that still stand. */
export function list(cwd: string): Record<string, unknown> {
	const project = projectOf(cwd)
	const temp = tmpdir()
	const dirs = new Set(
		readdirSync(temp)
			.filter((n) => n.startsWith(PREFIX))
			.map((n) => join(realpathSync(temp), n)),
	)
	if (project.git)
		for (const m of (gitTry(project.root, 'worktree', 'list', '--porcelain') ?? '').matchAll(/^worktree (.+)$/gm))
			if (basename(m[1] as string) === 'tree') dirs.add(dirname(m[1] as string))
	const builds = []
	for (const dir of [...dirs].sort()) {
		let found: { dir: string; state: State }
		try {
			found = load(dir)
		} catch {
			continue
		}
		const { state } = found
		if (state.root !== project.root) continue
		builds.push({
			build: dir,
			tree: join(dir, 'tree'),
			mode: state.mode,
			...holds(dir, state),
			waiting: state.refused ?? [],
			...(state.pending ? interrupted(state) : {}),
		})
	}
	return { builds }
}
