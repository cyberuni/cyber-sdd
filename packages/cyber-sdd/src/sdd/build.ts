// A build-along's files (build.spec.md): where it builds, what comes back to the Council's tree, the commit of
// what it changed, and the clean-up. It never asks and never decides: it refuses, says what it would remove or
// overwrite, and takes a flag naming what was approved. Files are compared and written as bytes, so the user's
// diff, color, line-ending, and whitespace settings cannot change what comes back.
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
	chmodSync,
	copyFileSync,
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
	symlinkSync,
	writeFileSync,
} from 'node:fs'
import { devNull, tmpdir } from 'node:os'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'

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
type Entry = { kind: 'file' | 'link'; exec: boolean; data: Buffer }
/** `dir` is a directory where a file would be: a submodule, a nested repository, or a folder. */
type Read = Entry | 'dir' | null
type Change = { path: string; before: Meta | null; after: Meta | null }
type State = {
	tool: 'cyber-sdd build'
	root: string
	mode: 'worktree' | 'copy'
	local: string[]
	/** Per file: the change from `before` to `after` is the build's; `mixed` when a later edit cannot be told from it. */
	brought: Record<string, { before: Meta | null; after: Meta | null; built: Meta | null; mixed?: boolean }>
	pending: (Change & { built: Meta | null })[] | null
	committed: boolean
	committing?: string[] | undefined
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

function read(path: string): Read {
	let stat: ReturnType<typeof lstatSync>
	try {
		stat = lstatSync(path)
	} catch (e) {
		const code = (e as NodeJS.ErrnoException).code
		if (code === 'ENOENT' || code === 'ENOTDIR') return null
		throw e
	}
	if (stat.isSymbolicLink()) return { kind: 'link', exec: false, data: Buffer.from(readlinkSync(path)) }
	if (stat.isDirectory()) return 'dir'
	if (!stat.isFile()) return null
	return { kind: 'file', exec: (stat.mode & 0o111) !== 0, data: readFileSync(path) }
}
const readFile = (path: string): Entry | null => {
	const e = read(path)
	return e === 'dir' ? null : e
}

/** Writes by a temporary file and a rename, so the file is never half written. */
function write(path: string, entry: Entry | null, stopAt: string): void {
	if (entry === null) {
		rmSync(path, { force: true })
		for (let dir = dirname(path); dir !== stopAt && dir.startsWith(stopAt); dir = dirname(dir)) {
			try {
				rmdirSync(dir)
			} catch {
				break
			}
		}
		return
	}
	mkdirSync(dirname(path), { recursive: true })
	const temp = join(dirname(path), `.sdd-tmp-${basename(path)}`.slice(0, 200))
	rmSync(temp, { force: true })
	if (entry.kind === 'link') symlinkSync(entry.data.toString('utf8'), temp)
	else {
		const old = read(path) !== null ? lstatSync(path).mode : undefined
		writeFileSync(temp, entry.data)
		let mode = old === undefined ? lstatSync(temp).mode : old
		mode = entry.exec ? mode | ((mode & 0o444) >> 2) : mode & ~0o111
		chmodSync(temp, mode & 0o7777)
	}
	renameSync(temp, path)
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
	const source = join(from, path)
	const target = join(to, path)
	mkdirSync(dirname(target), { recursive: true })
	rmSync(target, { force: true, recursive: true })
	const stat = lstatSync(source)
	if (stat.isSymbolicLink()) symlinkSync(readlinkSync(source), target)
	else copyFileSync(source, target)
}

const under = (path: string, names: readonly string[]): boolean =>
	names.some((n) => {
		const name = n.replace(/\/+$/, '')
		return path === name || path.startsWith(`${name}/`)
	})

// ---- the build's record ----

const save = (build: string, state: State): void => {
	const temp = join(build, `${STATE}.tmp`)
	writeFileSync(temp, JSON.stringify(state, null, 1))
	renameSync(temp, join(build, STATE))
}

function load(build: string): { dir: string; state: State } {
	const dir = resolve(build)
	let state: State | undefined
	try {
		state = JSON.parse(readFileSync(join(dir, STATE), 'utf8')) as State
	} catch {}
	if (state?.tool !== 'cyber-sdd build')
		return refuse(`${dir} is not a build this command made, so nothing was touched`)
	return { dir, state }
}

const keep = (build: string, e: Entry | null): Meta | null => {
	if (e === null) return null
	const meta = metaOf(e)
	mkdirSync(join(build, 'blobs'), { recursive: true })
	writeFileSync(join(build, 'blobs', meta.sha), e.data)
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
}

/** E1..E6: a place to build, apart from the Council's tree, holding the project as it stands. */
export function start(cwd: string, copies: string[] = []): Started {
	const project = projectOf(cwd)
	const { root } = project
	const temp = realpathSync(tmpdir())
	if (temp === root || temp.startsWith(root + sep))
		return refuse(`the temporary folder ${temp} is inside the project; set TMPDIR to one outside it`)
	for (const path of copies) {
		const full = resolve(root, path)
		if (!full.startsWith(root + sep) || !existsSync(full))
			return refuse(`--copy ${path}: no such file in the project; nothing was made`)
	}
	const build = mkdtempSync(join(temp, PREFIX))
	const tree = join(build, 'tree')
	const mode = project.git && project.head ? 'worktree' : 'copy'
	const notCopied: string[] = []
	const local: string[] = []
	try {
		if (mode === 'worktree') {
			git(root, 'worktree', 'add', '-q', '--detach', tree, 'HEAD')
			const listed = new Set(zList(git(root, 'ls-files', '-z', '-co', '--exclude-standard')))
			for (const path of walk(tree)) if (!listed.has(path)) rmSync(join(tree, path), { force: true })
			// what the Council no longer has goes first, so a folder can give its place to a file
			const present: string[] = []
			for (const path of listed) {
				const now = read(join(root, path))
				const there = read(join(tree, path))
				if (now !== null && now !== 'dir') present.push(path)
				// a submodule or nested repository; a plain folder where a file was is listed by its files
				else if (now === 'dir' && (there === null || there === 'dir')) notCopied.push(path.replace(/\/$/, ''))
				else if (there !== null) rmSync(join(tree, path), { force: true, recursive: true })
			}
			for (const path of present) copy(root, tree, path)
			for (const given of copies) {
				const path = relative(root, resolve(root, given)).split(sep).join('/')
				const files = read(join(root, path)) === 'dir' ? walk(root, path) : [path]
				for (const file of files) {
					if (listed.has(file)) continue
					copy(root, tree, file)
					local.push(file)
				}
			}
		} else {
			mkdirSync(tree)
			for (const path of walk(root)) copy(root, tree, path)
		}
		mkdirSync(join(build, 'base'))
		for (const path of walk(tree)) copy(tree, join(build, 'base'), path)
		save(build, { tool: 'cyber-sdd build', root, mode, local, brought: {}, pending: null, committed: false })
	} catch (e) {
		if (mode === 'worktree') gitTry(root, 'worktree', 'remove', '--force', tree)
		rmSync(build, { recursive: true, force: true })
		throw e
	}
	return { build, tree, mode, copied: local, notCopied }
}

// ---- diffs and merges, apart from the user's settings ----

const isText = (e: Entry): boolean => e.kind === 'file' && !e.data.includes(0)

const linesOf = (e: Entry): string[] => {
	const text = e.data.toString('latin1').replace(/\r\n/g, '\n')
	const lines = text.split('\n')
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
		return now.data.equals(result.data) && !modeLost ? [] : ['rewrites the file, which is not text that can be merged']
	const mine = linesOf(now)
	const theirs = linesOf(result)
	const old = then === null ? [] : linesOf(then)
	const uncommitted: Hunk[] =
		then === null ? (mine.length ? [{ a: 0, b: 0, c: 1, d: mine.length }] : []) : hunks(scratch, old, mine)
	const coming = hunks(scratch, mine, theirs)
	const out: string[] = modeLost ? ['changes the file mode'] : []
	for (const h of coming) {
		for (let i = h.a; i < h.a + h.b; i++)
			if (uncommitted.some((u) => u.d > 0 && i >= u.c && i < u.c + u.d)) out.push(`removes: ${mine[i - 1]}`)
	}
	const present = new Set(mine)
	for (const u of uncommitted) {
		if (u.b === 0) continue
		const gone = new Set(old.slice(u.a - 1, u.a - 1 + u.b).filter((l) => l.trim() !== ''))
		const from = u.d > 0 ? u.c - 1 : u.c
		const to = from + u.d
		for (const h of coming) {
			const start = h.b > 0 ? h.a - 1 : h.a
			const near = start <= to && start + h.b >= from
			for (const line of theirs.slice(h.c - 1, h.c - 1 + h.d))
				if (gone.has(line) && (near || (line.trim().length >= 8 && !present.has(line))))
					out.push(`restores what you deleted: ${line}`)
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

function blocked(root: string, path: string): boolean {
	const parts = path.split('/')
	for (let i = 1; i < parts.length; i++) {
		const above = read(join(root, ...parts.slice(0, i)))
		if (above !== null && above !== 'dir') return true
	}
	return false
}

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
		notBrought: [],
		changedCopies: [],
		token: '',
		writes: [],
	}
	try {
		const paths = candidates(build, state)
		const skip = git_ ? new Set<string>() : ignored(build, root, paths)
		const seen: string[] = []
		for (const path of paths) {
			const base = readFile(join(build, 'base', path))
			const inTree = read(join(build, 'tree', path))
			if (inTree === 'dir') {
				// a folder that took a file's place deletes that file, and its files are listed apart
				if (
					base === null &&
					(existsSync(join(build, 'tree', path, '.git')) || walk(join(build, 'tree', path)).length === 0)
				)
					out.notBrought.push(path)
				if (base === null) continue
			}
			const built = inTree === 'dir' ? null : inTree
			if (same(base, built)) continue
			if (state.local.includes(path)) {
				out.changedCopies.push(path)
				continue
			}
			if (under(path, flags.leave ?? [])) {
				out.left.push({ path, why: '--leave' })
				continue
			}
			if (!git_ && !under(path, flags.take ?? []) && (skip.has(path) || basename(path).startsWith('.env'))) {
				out.left.push({ path, why: 'an ignored or settings file; --take it only if it is project source' })
				continue
			}
			const read_ = read(join(root, path))
			const now = read_ === 'dir' ? null : read_
			seen.push(`${path}:${now ? `${now.exec}${sha(now.data)}` : read_}`)
			const overwrite = under(path, flags.overwrite ?? [])
			if (read_ === 'dir' || blocked(root, path)) {
				out.overlaps.push(path)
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

/** Writes every change, or none: an error puts back what was written, and a killed run leaves `pending` to say so. */
function apply(build: string, state: State, changes: NonNullable<State['pending']>, hooks: Hooks): void {
	const signals: NodeJS.Signals[] = ['SIGINT', 'SIGTERM', 'SIGHUP']
	const hold = () => {}
	for (const s of signals) process.on(s, hold)
	const done: Change[] = []
	try {
		state.pending = changes
		save(build, state)
		// deletions first, so a file can take the place of a folder's files
		for (const c of [...changes].sort((x, y) => Number(x.after !== null) - Number(y.after !== null))) {
			done.push(c)
			write(join(state.root, c.path), kept(build, c.after), state.root)
			hooks.written?.(c.path)
		}
	} catch (e) {
		for (const c of done.reverse()) write(join(state.root, c.path), kept(build, c.before), state.root)
		state.pending = null
		save(build, state)
		throw e
	} finally {
		for (const s of signals) process.off(s, hold)
	}
	settle(build, state, changes)
}

function settle(build: string, state: State, changes: NonNullable<State['pending']>): void {
	const scratch = mkdtempSync(join(build, 'scratch-'))
	try {
		for (const c of changes) {
			const first = state.brought[c.path]
			let before = first ? first.before : c.before
			let mixed = first?.mixed
			// an edit made between two brings is the Council's, so it goes under the build's change
			if (first && !same(first.after, c.before)) {
				const under = same(first.before, first.after)
					? kept(build, c.before)
					: merge(scratch, kept(build, first.before), kept(build, first.after), kept(build, c.before))
				if (under === undefined) mixed = true
				else before = keep(build, under)
			}
			state.brought[c.path] = { before, after: c.after, built: c.built, ...(mixed ? { mixed } : {}) }
			if (!same(c.before, c.after)) state.committed = false
		}
	} finally {
		rmSync(scratch, { recursive: true, force: true })
	}
	state.pending = null
	save(build, state)
}

/** E18, E19: finishes or undoes an interrupted bring, or refuses when a file is neither as before nor as after. */
function recover(build: string, state: State, undo: boolean): Record<string, unknown> {
	const changes = state.pending ?? []
	const at = (c: Change) => readFile(join(state.root, c.path))
	const odd = changes.filter((c) => !same(at(c), kept(build, c.before)) && !same(at(c), kept(build, c.after)))
	if (odd.length > 0)
		return refuse('a bring was interrupted, and these files changed since, so nothing was written', {
			changedSince: odd.map((c) => c.path),
			interrupted: changes.map((c) => c.path),
			before: odd.map((c) => c.before && join(build, 'blobs', c.before.sha)),
			after: odd.map((c) => c.after && join(build, 'blobs', c.after.sha)),
		})
	for (const c of changes) {
		rmSync(join(state.root, dirname(c.path), `.sdd-tmp-${basename(c.path)}`.slice(0, 200)), { force: true })
		const want = kept(build, undo ? c.before : c.after)
		if (!same(at(c), want)) write(join(state.root, c.path), want, state.root)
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
			'bringing this over would delete or rewrite uncommitted work, or overlaps a later edit; nothing was brought over',
			shown,
		)
	const changes = writes.map((w) => ({
		path: w.path,
		before: keep(dir, w.now),
		after: keep(dir, w.result),
		built: keep(dir, w.built),
	}))
	apply(dir, state, changes, hooks)
	return { brought: shown.brings, left: shown.left, notBrought: shown.notBrought, changedCopies: shown.changedCopies }
}

// ---- commit ----

/** E20..E25: commits what the build changed and nothing else; uncommitted work stays uncommitted. */
export function commit(build: string, message: string, whole: string[] = []): Record<string, unknown> {
	const { dir, state } = load(build)
	const { root } = state
	if (state.mode === 'copy') return refuse('this project has no commit to build on, so nothing is committed')
	if (state.pending) return refuse('a bring was interrupted; finish or undo it first', interrupted(state))
	const paths = Object.keys(state.brought)
	if (paths.length === 0) return refuse('nothing was brought over, so there is nothing to commit')
	if (gitTry(root, 'rev-parse', '-q', '--verify', 'MERGE_HEAD') !== undefined)
		return refuse('a merge is in progress; nothing was committed')
	const staged = zList(git(root, 'diff-index', '--cached', '--no-renames', '--name-only', '-z', 'HEAD'))
	const ours = state.committing
	if (ours && staged.every((p) => ours.includes(p))) {
		if (staged.length > 0) git(root, 'reset', '-q', 'HEAD', '--', ...staged.map((p) => `:(literal)${p}`))
	} else if (staged.length > 0) return refuse('something is already staged; nothing was committed', { staged })
	const head = headOf(root)
	const scratch = mkdtempSync(join(dir, 'scratch-'))
	const index: { path: string; mode: string | null; object: string }[] = []
	const cannot: { path: string; why: string }[] = []
	try {
		for (const path of paths) {
			const brought = state.brought[path] as State['brought'][string]
			const before = kept(dir, brought.before)
			const after = kept(dir, brought.after)
			const now = readFile(join(root, path))
			const then = head(path)
			let entry: Entry | null
			if (under(path, whole)) entry = now
			else if (brought.mixed) {
				cannot.push({ path, why: 'edited between two brings, so your change cannot be told from the build' })
				continue
			} else if (same(before, after)) continue
			else if (!same(now, after)) {
				cannot.push({ path, why: 'changed since it was brought over' })
				continue
			} else if (before === null || committed(root, path, before, then)) entry = after
			else if (then === null) {
				cannot.push({ path, why: 'the whole file is uncommitted work of yours' })
				continue
			} else if (after === null) entry = null
			else {
				const merged = merge(scratch, then.entry, before, after)
				if (!merged) {
					cannot.push({ path, why: "the build's change does not apply apart from your uncommitted work" })
					continue
				}
				entry = merged
			}
			if (entry === null) {
				if (then) index.push({ path, mode: null, object: '' })
				continue
			}
			const object = gitRaw(
				root,
				['hash-object', '-w', ...(entry.kind === 'link' ? ['--no-filters'] : [`--path=${path}`]), '--stdin'],
				entry.data,
			)
				.toString()
				.trim()
			const exec = fileModes(root) ? entry.exec : then?.entry.exec
			const mode = entry.kind === 'link' ? '120000' : exec ? '100755' : '100644'
			const headMode = then && (then.entry.kind === 'link' ? '120000' : then.entry.exec ? '100755' : '100644')
			if (object !== then?.object || mode !== headMode) index.push({ path, mode, object })
		}
	} finally {
		rmSync(scratch, { recursive: true, force: true })
	}
	if (cannot.length > 0)
		return refuse('not every change can be committed apart from your work, so nothing was committed', { cannot })
	if (index.length === 0) {
		state.committed = true
		save(dir, state)
		return { committed: null, why: 'HEAD already holds what was brought over' }
	}
	const skipped = zList(git(root, 'ls-files', '-v', '-z'))
		.filter((l) => l.startsWith('S '))
		.map((l) => l.slice(2))
		.filter((p) => index.some((i) => i.path === p))
	const indexFile = resolve(root, git(root, 'rev-parse', '--git-path', 'index').replace(/\n$/, ''))
	const backup = join(dir, 'index.backup')
	copyFileSync(indexFile, backup)
	state.committing = index.map((i) => i.path)
	save(dir, state)
	try {
		for (const i of index) {
			if (i.mode === null) git(root, 'update-index', '--force-remove', '--', i.path)
			else git(root, 'update-index', '--add', '--cacheinfo', `${i.mode},${i.object},${i.path}`)
		}
		git(root, 'commit', '-q', '-m', message)
		for (const path of skipped) git(root, 'update-index', '--skip-worktree', '--', path)
	} catch (e) {
		copyFileSync(backup, indexFile)
		state.committing = undefined
		save(dir, state)
		const stderr = (e as { stderr?: Buffer }).stderr?.toString() ?? String(e)
		return refuse(`git could not commit, and the index is as it was: ${stderr.trim()}`)
	}
	state.committing = undefined
	state.committed = true
	// what is committed is not committed again
	for (const b of Object.values(state.brought)) b.before = b.after
	save(dir, state)
	return { committed: git(root, 'rev-parse', 'HEAD').trim(), paths: index.map((i) => i.path) }
}

// ---- clean and list ----

/** What the build's tree holds that did not come over: a new folder is named once, with a closing slash. */
function notBroughtOver(build: string, state: State, drop: string[]): string[] {
	const tree = join(build, 'tree')
	const base = join(build, 'base')
	const baseFiles = walk(base)
	const out = new Set<string>()
	for (const path of new Set([...baseFiles, ...walk(tree)])) {
		const was = readFile(join(base, path))
		const is = readFile(join(tree, path))
		if (same(was, is) || under(path, drop)) continue
		const brought = state.brought[path]
		if (brought && !state.local.includes(path) && same(brought.built, is)) continue
		const parts = path.split('/')
		const fresh = parts.findIndex((_, i) => i < parts.length - 1 && !existsSync(join(base, ...parts.slice(0, i + 1))))
		out.add(was === null && fresh >= 0 ? `${parts.slice(0, fresh + 1).join('/')}/` : path)
	}
	return [...out].sort()
}

export type CleanFlags = { drop?: string[]; spike?: boolean; withoutCommit?: boolean }

/** E26..E30: removes a build's worktree or copy, unless it holds what would be lost. */
export function clean(build: string, flags: CleanFlags = {}): Record<string, unknown> {
	const { dir, state } = load(build)
	const tree = join(dir, 'tree')
	if (state.pending) return refuse('a bring was interrupted; finish or undo it first', interrupted(state))
	if (!flags.spike) {
		const wouldLose = existsSync(tree) ? notBroughtOver(dir, state, flags.drop ?? []) : []
		if (wouldLose.length > 0)
			return refuse('removing this build would destroy what was not brought over, so it was kept', { wouldLose })
		if (state.mode === 'worktree' && !state.committed && !flags.withoutCommit) {
			const head = headOf(state.root)
			const uncommitted = Object.entries(state.brought)
				.filter(([path, b]) => !same(b.before, b.after) && !committed(state.root, path, kept(dir, b.after), head(path)))
				.map(([path]) => path)
			if (uncommitted.length > 0)
				return refuse('what was brought over is not committed yet, so the build was kept', { uncommitted })
		}
	}
	let ref: string | undefined
	if (state.mode === 'worktree' && existsSync(tree)) {
		ref = gitTry(tree, 'symbolic-ref', '-q', 'HEAD')?.trim()
		git(state.root, 'worktree', 'remove', '--force', tree)
		// a branch checked out in the build's worktree was made for it: git lets no other checkout hold it
		if (ref) git(state.root, 'update-ref', '-d', ref)
	}
	rmSync(dir, { recursive: true, force: true })
	return { removed: dir, ...(ref ? { removedRef: ref } : {}) }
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
			notBroughtOver: existsSync(join(dir, 'tree')) ? notBroughtOver(dir, state, []) : [],
			brought: Object.keys(state.brought),
			waiting: state.refused ?? [],
			...(state.pending ? interrupted(state) : {}),
		})
	}
	return { builds }
}
