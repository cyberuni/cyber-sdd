// The commits of a feature's code that its spec does not say yet (edits.spec.md): what a hand edit of the code may hold
// beside the change the Council names, and the spec files to compare it with. It reads git and files and edits nothing;
// what an edit means for the spec stays with the agent that carries it.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join, posix, relative, resolve } from 'node:path'
import { readEntries } from '../spec/entries.js'
import { git, read } from '../spec/markdown.js'
import { isRecordPath } from '../spec/record.js'
import { specFiles } from '../spec/resolve.js'

type Edit = { commit: string; subject: string; files: string[] }

export type Edits = {
	feature: string
	/** The commit that added the feature's spec; the edits are looked for after it. Absent when none is found. */
	since?: string
	/** The feature's code: what the front matter of its specs names, and what those files import. */
	code: string[]
	/** The code files whose changes are not committed. */
	uncommitted: string[]
	/** The commits that changed the code and that no spec says, the oldest first. */
	edits: Edit[]
	/** The spec files an edit is compared with. */
	compare: string[]
	/** The specs of other features whose code an edited file is, or is imported by. */
	otherFeatures: string[]
	next: string[]
}

/** The languages whose imports are read. */
const SCRIPT = /\.[cm]?[jt]sx?$/
/** Files that import nothing the feature is made of. */
const DATA = /\.(?:json5?|ya?ml|toml|mdx?|txt|csv|css|html?|svg|png)$/
const EXTENSIONS = ['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs']
const IMPORT = /(?:\bfrom|\bimport|\b(?:import|require)\s*\()\s*(['"])(\.{1,2}\/[^'"\n]+)\1/g

const isFile = (path: string): boolean => existsSync(path) && statSync(path).isFile()

/** The file of the project a relative import names: as written, with the extension of its source, with one added, or the folder's index. */
function imported(root: string, from: string, name: string): string | undefined {
	const path = posix.join(posix.dirname(from), name)
	const bare = path.replace(/\.[cm]?jsx?$/, '')
	return [
		path,
		...EXTENSIONS.map((e) => bare + e),
		...EXTENSIONS.map((e) => path + e),
		...EXTENSIONS.map((e) => `${path}/index${e}`),
	].find((p) => !p.startsWith('../') && isFile(join(root, p)))
}

const lines = (out: string | undefined): string[] => (out ?? '').split('\n').filter(Boolean)

/** Whether a path is of a spec: a file of `.agents/spec/`, or a code spec. */
const isSpecPath = (path: string): boolean => /(?:^|\/)\.agents\/spec\/|\.spec\.md$/.test(path)

export function edits(root: string, feature: string, extra: readonly string[] = []): Edits {
	const own = `.agents/spec/${feature}/README.md`
	if (!isFile(join(root, own))) throw new Error(`no spec at ${own}: name the feature by its folder under .agents/spec/`)
	const missing = extra.filter((f) => !isFile(resolve(root, f)))
	if (missing.length > 0) throw new Error(`no such file: ${missing.join(', ')}`)
	const shown = (abs: string): string => relative(root, abs).replaceAll('\\', '/')

	// E1: what the front matter of every spec names, by the spec's path.
	const specs = new Map(
		specFiles(root).map((abs) => {
			const { implements: up, imports } = readEntries(read(readFileSync(abs, 'utf8')).front)
			const paths = (refs: Iterable<string>) =>
				[...refs].filter((r) => !/^[a-z][a-z0-9+.-]*:/i.test(r)).map((r) => posix.join(posix.dirname(shown(abs)), r))
			return [shown(abs), { up: paths(up.values()), names: paths([...up.values(), ...imports.values()]) }] as const
		}),
	)
	const codeOf = (spec: string): string[] =>
		(specs.get(spec)?.names ?? []).filter(
			(p) => !p.startsWith('../') && !isSpecPath(p) && !isRecordPath(root, p) && isFile(join(root, p)),
		)

	// The feature's specs: its own, each code spec under it, and the code spec beside a file it names.
	const mine = new Set([own])
	for (let size = 0; size !== mine.size; ) {
		size = mine.size
		for (const [spec, { up }] of specs)
			if (spec.endsWith('.spec.md') && up.some((u) => mine.has(u) && u !== '.agents/spec/README.md')) mine.add(spec)
		for (const file of [...mine].flatMap(codeOf)) {
			const beside = file.replace(/\.[^./]+$/, '.spec.md')
			if (specs.has(beside)) mine.add(beside)
		}
	}

	// E1: the code those specs name, and what each file of it imports.
	const named = new Set([...[...mine].flatMap(codeOf), ...extra.map((f) => shown(resolve(root, f)))])
	const withImports = (paths: Iterable<string>): Set<string> => {
		const all = new Set(paths)
		for (const file of [...all])
			if (SCRIPT.test(file))
				for (const m of readFileSync(join(root, file), 'utf8').matchAll(IMPORT)) {
					const target = imported(root, file, m[2] as string)
					if (target !== undefined && !isSpecPath(target)) all.add(target)
				}
		return all
	}
	const code = withImports(named)
	const files = [...code].sort()
	if (files.length === 0)
		throw new Error(`the front matter of ${[...mine].join(', ')} names no code: give each code file with --file <path>`)
	const unread = [...named].filter((f) => !SCRIPT.test(f) && !DATA.test(f) && !extra.length).sort()

	// E3: the commits after the one that added the spec, with every file each one changed.
	const since = lines(git(root, 'log', '--diff-filter=A', '--format=%H', '--', own)).at(-1)
	const history = git(
		root,
		...['log', '--no-merges', '--reverse', '--full-diff', '--name-only', '--relative', '--format=%x00%H%x01%h%x01%s'],
		since === undefined ? 'HEAD' : `${since}..HEAD`,
		'--',
		...files,
	)
	// E4: a record names a commit by its hash, or the start of it.
	const recorded = lines(git(root, 'grep', '--untracked', '-ohwE', '[0-9a-f]{7,40}', '--', '*changes.md'))
	const found: Edit[] = []
	for (const entry of (history ?? '').split('\0').filter(Boolean)) {
		const [head = '', ...changed] = lines(entry)
		const [hash = '', commit = '', subject = ''] = head.split('\x01')
		if (changed.some(isSpecPath) || recorded.some((r) => hash.startsWith(r))) continue
		found.push({ commit, subject, files: changed.filter((f) => code.has(f)) })
	}

	// E5: what is not committed.
	const uncommitted = [
		...lines(git(root, 'diff', '--name-only', '--relative', 'HEAD', '--', ...files)),
		...lines(git(root, 'ls-files', '--others', '--exclude-standard', '--', ...files)),
	].sort()

	// E6: the specs to compare with.
	const edited = new Set([...uncommitted, ...found.flatMap((e) => e.files)])
	const project = ['.agents/spec/README.md', '.agents/spec/architecture.md'].filter((p) => isFile(join(root, p)))
	const touching = [...specs.keys()].filter((s) => [...withImports(codeOf(s))].some((f) => edited.has(f)))
	const compare = [own, ...project, ...touching.filter((s) => mine.has(s) && s !== own)]
	const otherFeatures = touching.filter((s) => !mine.has(s) && !compare.includes(s))

	const next: string[] = []
	if (uncommitted.length > 0) next.push(`commit ${uncommitted.join(', ')} as they are, then run this again`)
	if (unread.length > 0)
		next.push(`the imports of ${unread.join(', ')} are not read: run this again with --file for each file they import`)
	next.push(
		found.length > 0
			? 'compare each edit, the oldest first, with every statement of each file under compare, and name every edit in the report'
			: uncommitted.length > 0
				? 'no commit before that is missing from the specs'
				: 'every commit of this code since its spec was added changed a spec too, or a record names it: compare what the code does now with each file under compare',
	)
	return { feature, ...(since ? { since } : {}), code: files, uncommitted, edits: found, compare, otherFeatures, next }
}
