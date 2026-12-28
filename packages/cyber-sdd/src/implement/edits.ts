// The commits of a feature's code that its spec does not say yet (edits.spec.md): what a hand edit of the code may hold
// beside the change the Council names, and the spec files to compare it with. It reads git and files, and writes only the
// mark of how far the code was compared; what an edit means for the spec stays with the agent that carries it.
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, posix, relative, resolve } from 'node:path'
import { readEntries } from '../spec/entries.js'
import { git, read } from '../spec/markdown.js'
import { isRecordPath, recordFileOf } from '../spec/record.js'
import { specFiles } from '../spec/resolve.js'
import { lacks, questionsIn } from './questions.js'

type Edit = { commit: string; subject: string; files: string[] }

export type Edits = {
	feature: string
	/** The commit the edits are looked for after: the one the mark names, or the one that added the feature's spec. Absent when none is found. */
	since?: string
	/** The feature's code: what the front matter of its specs names, and what those files import. */
	code: string[]
	/** The code files whose changes are not committed. */
	uncommitted: string[]
	/** The commits that changed the code and that no spec says, the oldest first. */
	edits: Edit[]
	/** The spec files an edit is compared with. */
	compare: string[]
	/** The commits taken for the edit in hand: those given with `--edit`, or the last one listed. */
	edit: string[]
	/** Each other feature whose code a file of the edit in hand is, or is imported by: those files, and its specs to compare them with. */
	otherFeatures: { feature: string; files: string[]; compare: string[] }[]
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

/** The line of a feature's record file that says how far its code was compared with its specs (E9). */
const MARK = /^Code compared with the spec up to ([0-9a-f]{40})\.$/m

const recordOf = (feature: string): string => `.agents/spec/${feature}/changes.md`

/** Writes the mark (E9): the code of the feature was compared with its specs up to the commit checked out. */
export function markCompared(
	root: string,
	feature: string,
): { feature: string; marked: string; file: string; next: string[] } {
	if (!isFile(join(root, `.agents/spec/${feature}/README.md`))) throw noSpec(feature)
	const head = git(root, 'rev-parse', '--verify', 'HEAD')?.trim()
	if (!head) throw new Error('no commit is checked out: commit the code first')
	// E13: a question this edit leaves is one the commit checked out does not hold.
	const spec = `.agents/spec/${feature}/README.md`
	const asked = new Set(questionsIn(git(root, 'show', `HEAD:./${spec}`) ?? '').map((q) => q.id))
	const lacking = questionsIn(readFileSync(join(root, spec), 'utf8'))
		.filter((q) => !asked.has(q.id))
		.flatMap((q) => lacks(q) ?? [])
	if (lacking.length > 0) throw new Error(`${lacking.join('; ')}. Nothing was marked`)
	const file = recordOf(feature)
	const path = join(root, file)
	const text = isFile(path) ? readFileSync(path, 'utf8') : '# Changes\n\nThe record of the statements of `README.md`.\n'
	const line = `Code compared with the spec up to ${head}.`
	// The mark is above the entries, so no entry holds it.
	const at = text.search(/^## /m)
	const above = (at < 0 ? text : text.slice(0, at)).trimEnd()
	const marked = MARK.test(above) ? above.replace(MARK, line) : `${above}\n\n${line}`
	writeFileSync(path, `${marked}\n${at < 0 ? '' : `\n${text.slice(at)}`}`)
	return { feature, marked: head, file, next: [`commit ${file} with the spec`] }
}

/** The commit the mark stands for (E10): the one it names, or, when a rebase or a squash replaced that one, the one that wrote the mark. */
function comparedUpTo(root: string, feature: string): string | undefined {
	const path = join(root, recordOf(feature))
	const mark = isFile(path) ? MARK.exec(readFileSync(path, 'utf8')) : null
	if (!mark) return undefined
	const [line, commit] = mark as unknown as [string, string]
	if (git(root, 'merge-base', '--is-ancestor', commit, 'HEAD') !== undefined) return commit
	return lines(git(root, 'log', '--format=%H', `-S${line}`, '--', '*changes.md')).at(-1)
}

/** Whether a commit changed nothing of a JSON file but its version (E11). */
function onlyVersion(root: string, commit: string, file: string): boolean {
	if (!file.endsWith('.json')) return false
	const [before, after] = [`${commit}^`, commit].map((rev) => {
		try {
			return JSON.stringify({ ...JSON.parse(git(root, 'show', `${rev}:./${file}`) ?? ''), version: '' })
		} catch {
			return undefined
		}
	})
	return before !== undefined && before === after
}

const noSpec = (feature: string): Error =>
	new Error(`no spec at .agents/spec/${feature}/README.md: name the feature by its folder under .agents/spec/`)

export function edits(
	root: string,
	feature: string,
	extra: readonly string[] = [],
	inHand: readonly string[] = [],
): Edits {
	const own = `.agents/spec/${feature}/README.md`
	if (!isFile(join(root, own))) throw noSpec(feature)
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
	const specsOf = (featureSpec: string): Set<string> => {
		const its = new Set([featureSpec])
		for (let size = 0; size !== its.size; ) {
			size = its.size
			for (const [spec, { up }] of specs)
				if (spec.endsWith('.spec.md') && up.some((u) => its.has(u) && u !== '.agents/spec/README.md')) its.add(spec)
			for (const file of [...its].flatMap(codeOf)) {
				const beside = file.replace(/\.[^./]+$/, '.spec.md')
				if (specs.has(beside)) its.add(beside)
			}
		}
		return its
	}
	const mine = specsOf(own)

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

	// E3, E10: the commits after the mark, or after the one that added the spec, with every file each one changed.
	const since =
		comparedUpTo(root, feature) ?? lines(git(root, 'log', '--diff-filter=A', '--format=%H', '--', own)).at(-1)
	const history = git(
		root,
		...['log', '--no-merges', '--reverse', '--full-diff', '--name-only', '--relative', '--format=%x00%H%x01%h%x01%s'],
		since === undefined ? 'HEAD' : `${since}..HEAD`,
		'--',
		...files,
	)
	// E4: a record of the feature or of the project names a commit by its hash, or the start of it. The record of another
	// feature says only what the commit did to that one.
	const recorded = [...mine, '.agents/spec/README.md', '.agents/spec/architecture.md']
		.map((s) => recordFileOf(join(root, s)))
		.filter((f): f is string => f !== undefined && isFile(f))
		.flatMap(
			(f) =>
				readFileSync(f, 'utf8')
					.replace(MARK, '')
					.match(/\b[0-9a-f]{7,40}\b/g) ?? [],
		)
	const found: Edit[] = []
	for (const entry of (history ?? '').split('\0').filter(Boolean)) {
		const [head = '', ...changed] = lines(entry)
		const [hash = '', commit = '', subject = ''] = head.split('\x01')
		if (changed.some(isSpecPath) || recorded.some((r) => hash.startsWith(r))) continue
		const edited = changed.filter((f) => code.has(f) && !onlyVersion(root, hash, f))
		if (edited.length > 0) found.push({ commit, subject, files: edited })
	}

	// E5: what is not committed.
	const uncommitted = [
		...lines(git(root, 'diff', '--name-only', '--relative', 'HEAD', '--', ...files)),
		...lines(git(root, 'ls-files', '--others', '--exclude-standard', '--', ...files)),
	].sort()

	// E6: the specs to compare with.
	const edited = new Set([...uncommitted, ...found.flatMap((e) => e.files)])
	const project = ['.agents/spec/README.md', '.agents/spec/architecture.md'].filter((p) => isFile(join(root, p)))
	const codeWithImports = new Map([...specs.keys()].map((s) => [s, [...withImports(codeOf(s))]]))
	/** The files of a set that a spec's code is, or imports. */
	const touched = (spec: string, by: Set<string>): string[] =>
		(codeWithImports.get(spec) ?? []).filter((f) => by.has(f))
	const compare = [own, ...project, ...[...mine].filter((s) => s !== own && touched(s, edited).length > 0)]

	// E12: what the edit in hand touches. An older commit is that of another feature only when that feature is edited.
	const last = found.at(-1)
	const edit = inHand.length > 0 ? [...inHand] : uncommitted.length === 0 && last ? [last.commit] : []
	const byEdit = new Set([
		...uncommitted,
		...edit.flatMap((commit) => {
			const changed = git(root, 'show', '--format=', '--name-only', '--relative', commit, '--')
			if (changed === undefined) throw new Error(`no such commit: ${commit}`)
			return lines(changed).filter((f) => !onlyVersion(root, commit, f))
		}),
	])
	const otherFeatures = [...specs.keys()]
		.filter((s) => /^\.agents\/spec\/.+\/README\.md$/.test(s) && s !== own)
		.map((spec) => {
			const its = [...specsOf(spec)]
			return {
				feature: spec.slice('.agents/spec/'.length, -'/README.md'.length),
				files: [...new Set(its.flatMap((s) => touched(s, byEdit)))].sort(),
				compare: [spec, ...its.filter((s) => s !== spec && touched(s, byEdit).length > 0)],
			}
		})
		.filter(({ files }) => files.length > 0)

	const next: string[] = []
	if (inHand.length === 0 && uncommitted.length === 0 && found.length > 1)
		next.push(
			`${edit.join()} is taken for the edit in hand: when it is another, or more than one, run this again with --edit for each`,
		)
	if (uncommitted.length > 0) next.push(`commit ${uncommitted.join(', ')} as they are, then run this again`)
	if (unread.length > 0)
		next.push(`the imports of ${unread.join(', ')} are not read: run this again with --file for each file they import`)
	next.push(
		found.length > 0
			? 'compare each edit, the oldest first, with every statement of each file under compare, and name every edit in the report'
			: uncommitted.length > 0
				? 'no commit before that is missing from the specs'
				: 'every later commit of this code changed a spec too, or a record names it: compare what the code does now with each file under compare',
	)
	return {
		feature,
		...(since ? { since } : {}),
		code: files,
		uncommitted,
		edits: found,
		compare,
		edit,
		otherFeatures,
		next,
	}
}
