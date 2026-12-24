// Whether an item of `sdd.from`, `sdd.serves`, or `sdd.decided-by` resolves to what it names (parent R295; spec-integrity
// R341): the facade over `reference.ts` (which form an item is), `entries.ts` (the keys a file declares), and
// `labels.ts` (the items an AIL file declares, read over `parseInstructionFile`), with the forms before the keyed ones read through `legacy.ts`.
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { type Entries, readEntries } from './entries.js'
import { disk, type Files, SKIPPED } from './files.js'
import { type Declared, declaredItems, unpadded } from './labels.js'
import { makeLegacy } from './legacy.js'
import { declaredIds, projectSpecFileIn, read } from './markdown.js'
import { isRecordPath } from './record.js'
import {
	type Classified,
	type Ctx,
	classify,
	DECISION_ID,
	DECISION_ITEM,
	type DeclaredKeys,
	declares,
	expandRange,
	type Fragment,
	issueSource,
	member,
	STATEMENT_ID,
} from './reference.js'

/** The package root of a file: the nearest folder above it that holds a `package.json`, else the folder that holds its `.agents/spec/`, else the nearest folder above it that holds an `.agents/spec/` or is a repository, else the folder it is in. */
export function packageRootOf(
	file: string,
	holdsPackage: (dir: string) => boolean = (dir) => disk.exists(join(dir, 'package.json')),
): string {
	for (let dir = dirname(resolve(file)); ; dir = dirname(dir)) {
		if (holdsPackage(dir)) return dir
		if (dirname(dir) === dir) {
			const at = resolve(file).split(sep).join('/').indexOf('/.agents/spec/')
			return at > 0 ? resolve(file).slice(0, at) : (projectAbove(file) ?? dirname(resolve(file)))
		}
	}
}

/** The nearest folder above a file that holds an `.agents/spec/` or a `.git`: a code spec's project where no `package.json` is. */
function projectAbove(file: string): string | undefined {
	for (let dir = dirname(resolve(file)); dirname(dir) !== dir; dir = dirname(dir))
		if (disk.exists(join(dir, '.agents/spec')) || disk.exists(join(dir, '.git'))) return dir
	return undefined
}

/** Whether an item is a bare statement ID, one that is not a decision or a finding (cyber-sdd#289 Q109 O273). */
export const isBareId = (item: string): boolean => STATEMENT_ID.test(item) && !DECISION_ID.test(item)

/** Whether a folder is `.claude/worktrees/`, where agents keep their own checkouts of the repository. */
export const isWorktreesFolder = (parent: string, name: string): boolean =>
	name === 'worktrees' && basename(parent) === '.claude'

/**
 * The spec files under a root, in name order (migrate UC1 Inputs): every `*.spec.md`, and every Markdown file of a
 * `.agents/spec/` folder, record files (a record file by where it sits, record.spec.md E4) and eval stubs left out. A root that is no folder holds none.
 */
export function specFiles(root: string, fs: Files = disk): string[] {
	const out: string[] = []
	const walk = (dir: string, inSpec: boolean) => {
		for (const e of fs.list(dir).sort((a, b) => a.name.localeCompare(b.name))) {
			if (SKIPPED.has(e.name)) continue
			// A stub's reply file named `<x>.spec.md` is a reply, not a spec (migrate E18).
			if (e.dir && e.name === 'stubs' && /(^|[\\/])evals([\\/]|$)/.test(dir)) continue
			const p = join(dir, e.name)
			// Another checkout of the repository, a linked git worktree or an agent's under `.claude/worktrees/`, is no part of this project (root.spec.md E6).
			if (e.dir && (isWorktreesFolder(dir, e.name) || fs.isFile(join(p, '.git')))) continue
			const spec = inSpec || (e.name === 'spec' && basename(dir) === '.agents')
			if (e.dir) walk(p, spec)
			else if (isRecordPath(root, relative(root, p), (q) => fs.exists(join(root, q)))) continue
			else if (e.name.endsWith('.spec.md') || (inSpec && e.name.endsWith('.md'))) out.push(p)
		}
	}
	if (fs.isDir(root)) walk(root, false)
	return out
}

/** What an item covers: the IDs of one file each, or the whole file it names (R528). */
type Covers = { file: string; id: string }[] | 'wholeFile'
/** `unrecognized` marks a failure of R329: a path to no file, or an item of no recognized kind. */
/** `target` is the file a key or a path names, whatever became of its item. */
export type Resolution = ({ ok: true; covers: Covers } | { ok: false; why: string; unrecognized?: true }) & {
	target?: string
}

export interface Resolver {
	/** Why an item of a file does not resolve, or undefined when it does. */
	why(item: string, file: string): string | undefined
	/** Resolves an item of a list of the citing file (spec-integrity R531), reading each form the one way. */
	resolveItem(item: string, citingFile: string, ctx?: Ctx): Resolution
	/**
	 * The statements an item names by its form alone, whether or not they exist (R331, R405): a range names its two ends
	 * and never what lies between them (R490), and an item that names no statement names none.
	 */
	names(item: string, citingFile: string, ctx?: Ctx): { file: string; id: string }[]
	/** The file a path of a reference or of a record entry names, read from the citing file (R435, R499, R500), or none for a URL, a missing file, or a path that leaves the project. */
	fileOf(ref: string, citingFile: string): string | undefined
	/** Why the path or URL of a record entry names no file, or undefined when it names one or is a URL (R507). */
	entryWhy(ref: string, citingFile: string): string | undefined
	/** Whether a path names a file, read through the files the resolver reads (files.ts). */
	isFile(path: string): boolean
}

export interface ResolverOptions {
	/**
	 * Whether the forms before the keyed ones are read (spec-integrity unit 8 removes them): a decision or finding in a
	 * `sdd.from` or `sdd.serves` list, `parent R295`, `R1 to R3`, bare IDs read through the family, and package-root
	 * paths. When false, each is refused (R502); true by default.
	 */
	legacy?: boolean
	/** The files the resolver reads (files.ts); the disk by default. */
	fs?: Files
}

/** A resolver over the spec files under a package root; `removed` are IDs that no longer exist (cyber-sdd#289 Q125 O315). */
export function makeResolver(
	root: string,
	removed: ReadonlyMap<string, ReadonlySet<string>> = new Map(),
	options: ResolverOptions = {},
): Resolver {
	const legacy = options.legacy ?? true
	const fs = options.fs ?? disk
	const isFile = (p: string): boolean => fs.isFile(p)
	const idsOf = new Map<string, Set<string>>()
	const ids = (file: string): Set<string> => {
		const key = resolve(file)
		let set = idsOf.get(key)
		if (!set) {
			set = new Set()
			if (isFile(key)) {
				const doc = read(fs.read(key))
				for (const id of declaredIds(key, doc)) set.add(id)
			}
			for (const id of removed.get(key) ?? []) set.delete(id)
			idsOf.set(key, set)
		}
		return set
	}
	let all: string[] | undefined
	const specs = () => (all ??= specFiles(root, fs))
	const old = makeLegacy({ root, fs, ids, specs })
	const entriesOfFile = new Map<string, Entries>()
	const entriesOf = (file: string): Entries => {
		const key = resolve(file)
		let e = entriesOfFile.get(key)
		if (!e) {
			e = readEntries(isFile(key) ? read(fs.read(key)).front : undefined)
			entriesOfFile.set(key, e)
		}
		return e
	}
	// The items an AIL file declares: one reader for every file, spec or not, over `parseInstructionFile` (R532, R534).
	const declaredOf = new Map<string, Map<string, Declared> | undefined>()
	const declared = (file: string): Map<string, Declared> | undefined => {
		const key = resolve(file)
		if (!declaredOf.has(key)) declaredOf.set(key, declaredItems(fs.read(key), key))
		return declaredOf.get(key)
	}
	const shown = (file: string): string => relative(root, file).split(sep).join('/') || basename(file)
	const inside = (p: string): boolean => {
		const r = relative(root, p)
		return r === '' || (!r.startsWith('..') && !isAbsolute(r))
	}
	/** The skill root of a file (R499): the nearest folder holding `SKILL.md` from its folder up to the project folder. */
	const skillRoot = (file: string): string | undefined => {
		for (let d = dirname(resolve(file)); inside(d); d = dirname(d)) {
			if (fs.exists(join(d, 'SKILL.md'))) return d
			if (dirname(d) === d) break
		}
		return undefined
	}
	/** The file a reference path names, read from the citing file (R435, R499, R500, R517), or a URL, or why it names none. */
	const locate = (ref: string, citing: string): { url: true } | { file: string } | { why: string; missing?: true } => {
		if (/^[A-Za-z][A-Za-z0-9+.-]*:\/\/\S+$/.test(ref)) return { url: true }
		if (ref.startsWith('/')) return { why: `${ref} is an absolute path, which no reference takes` }
		const home = ref.startsWith('~/')
		const abs = home
			? join(homedir(), ref.slice(2))
			: /^\.\.?\//.test(ref)
				? resolve(dirname(citing), ref)
				: resolve(skillRoot(citing) ?? dirname(resolve(citing)), ref)
		if (!home && !inside(abs)) return { why: `${ref} leaves the project` }
		return isFile(abs) ? { file: abs } : { why: `${ref} is no file`, missing: true }
	}
	const holds = (file: string, id: string): string | undefined => {
		const items = declared(file)
		if (!items) return `${shown(file)} is not opted in (the comment line or metadata.ail "1.0"), so it declares no item`
		if (!items.get(id)?.count) return `${id} is no item ${shown(file)} declares`
		// A label that differs only in padding is the same label to the duplicate rule (R533).
		const n = [...items].reduce((sum, [k, d]) => sum + (unpadded(k) === unpadded(id) ? d.count : 0), 0)
		return n === 1 ? undefined : `${id} is declared ${n} times in ${shown(file)}`
	}
	const inFile = (file: string, fragment: Fragment | undefined): Resolution => {
		if (fragment === undefined) return { ok: true, covers: 'wholeFile' }
		if ('bad' in fragment) return { ok: false, why: fragment.bad }
		const covers: { file: string; id: string }[] = []
		for (const m of fragment.members) {
			if ('bad' in m) return { ok: false, why: m.bad }
			let wanted: string[]
			if ('id' in m) wanted = [m.id]
			else {
				const r = expandRange(m.first, m.last)
				if (typeof r === 'string') return { ok: false, why: r }
				wanted = r
			}
			const isRange = 'first' in m
			for (const [i, id] of wanted.entries()) {
				const end = !isRange || i === 0 || i === wanted.length - 1
				// A range covers what the file declares between its ends, an end it does not declare is no resolution (R490).
				if (!end && !(declared(file)?.get(id)?.count ?? 0)) continue
				const why = holds(file, id)
				if (why !== undefined) return { ok: false, why }
				covers.push({ file, id })
			}
		}
		return { ok: true, covers }
	}
	const toTarget = (ref: string, citing: string, fragment: Fragment | undefined): Resolution => {
		const t = locate(ref, citing)
		if ('why' in t) return { ok: false, why: t.why, ...(t.missing ? { unrecognized: true as const } : {}) }
		if ('url' in t) return { ok: true, covers: [] }
		return { ...inFile(t.file, fragment), target: t.file }
	}
	const declaredKeys = (e: Entries): DeclaredKeys => ({
		implements: new Set(e.implements.keys()),
		imports: new Set(e.imports.keys()),
	})
	const undeclared = (key: string): string =>
		`${key} is no key of the implements: or imports: record of the citing file`
	const viaKey = (key: string, citing: string, fragment: Fragment | undefined): Resolution => {
		const e = entriesOf(citing)
		const ref = e.implements.get(key) ?? e.imports.get(key)
		if (ref === undefined) return { ok: false, why: undeclared(key) }
		return toTarget(ref, citing, fragment)
	}
	/** The project spec a realization covers, the one beside it (R484): what a bare ID in the realization names. */
	const designOf = (file: string): string | undefined =>
		basename(file) === 'realization.md' ? projectSpecFileIn(dirname(resolve(file)), isFile) : undefined
	/** A bare ID or range of the citing file (R437); the family beyond it is read by `legacy.ts`. */
	const bare = (it: string, citing: string): Resolution | undefined => {
		// A wildcard is a placeholder for the child a criterion applies to (R530): valid by form where V5 allows it (`UC*`), in a
		// spec whose family holds a use case, with no edge and no members counted.
		if (/^[A-Z]{1,3}\*$/.test(it)) {
			const prefix = it.slice(0, -1)
			const holdsOne =
				prefix === 'UC' && old.idFiles(it, citing).some((f) => [...ids(f)].some((x) => x.startsWith(prefix)))
			return holdsOne
				? { ok: true, covers: [] }
				: { ok: false, why: `${it} is no item of the spec, its parent, or its children` }
		}
		const m = member(it)
		if ('bad' in m) return { ok: false, why: m.bad }
		const design = designOf(citing)
		const own = design ?? citing
		const missing = (id: string): Resolution => ({ ok: false, why: `${id} is no statement of ${shown(own)}` })
		if ('id' in m)
			return ids(own).has(m.id) ? { ok: true, covers: [{ file: own, id: m.id }] } : design ? missing(m.id) : undefined
		const r = expandRange(m.first, m.last)
		if (typeof r === 'string') return { ok: false, why: r }
		if (design) {
			const end = [m.first, m.last].find((id) => !ids(design).has(id))
			return end === undefined
				? { ok: true, covers: r.filter((id) => ids(design).has(id)).map((id) => ({ file: design, id })) }
				: missing(end)
		}
		return old.range(it, r, citing)
	}
	const viaForm = (c: Classified, it: string, citing: string, ctx: Ctx): Resolution | undefined => {
		switch (c.kind) {
			case 'url':
			case 'commit':
				return { ok: true, covers: [] }
			case 'source': {
				if (c.key === undefined) return { ok: true, covers: [] }
				const e = entriesOf(citing)
				const ref = (e.implements.get(c.key) ?? e.imports.get(c.key)) as string
				return /^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(ref)
					? { ok: true, covers: [] }
					: {
							ok: false,
							why: `${c.key} names a file, and an issue, pull request, or merge request is written through a key whose entry is a URL`,
						}
			}
			case 'id':
				return ctx === 'decided-by' ? { ok: false, why: `${it} is no source of a decision` } : bare(it, citing)
			case 'key':
				return viaKey(c.key, citing, undefined)
			case 'keyed':
				return viaKey(c.key, citing, c.fragment)
			case 'path': {
				const r = toTarget(c.path, citing, c.fragment)
				return r
			}
			case 'none':
				return undefined
		}
	}
	const resolveItem = (item: string, citing: string, ctx: Ctx = 'from'): Resolution => {
		const it = item.trim()
		if (it === '') return { ok: false, why: 'it is empty' }
		if (it.startsWith('/')) return { ok: false, why: `${it} is an absolute path, which no reference takes` }
		const keys = declaredKeys(entriesOf(citing))
		const c = classify(it, ctx, keys)
		const r = viaForm(c, it, citing, ctx)
		if (r?.ok) return r
		const issue = issueSource(it)
		const noKey = issue && !declares(keys, issue.key) ? undeclared(issue.key) : undefined
		if (ctx === 'decided-by') {
			if (r) return r
			return { ok: false, why: noKey ?? `${it} is no form a sdd.decided-by item takes` }
		}
		// R484: a bare ID of a realization is read against the project spec beside it, and nowhere else.
		if (r && c.kind === 'id' && designOf(citing) !== undefined) return r
		if (!legacy) {
			if (r) return r
			// R502: a decision source or label is held by `sdd.decided-by`, and no `sdd.from` or `sdd.serves` item takes one.
			if (DECISION_ITEM.test(it))
				return { ok: false, why: `${it} is a decision, which sdd.decided-by holds and sdd.${ctx} does not take (R502)` }
			if (noKey !== undefined) return { ok: false, why: noKey }
			return {
				ok: false,
				why: c.kind === 'id' ? `${it} is no item of the citing file` : `${it} is no form a sdd.${ctx} item takes`,
				...(c.kind === 'id' ? {} : { unrecognized: true as const }),
			}
		}
		const why = old.why(it, citing)
		if (why === undefined) return { ok: true, covers: [] }
		const oldForm = c.kind === 'id' || c.kind === 'none' || (c.kind === 'path' && c.fragment === undefined)
		return r && !oldForm ? r : { ok: false, ...why }
	}
	const fragmentIds = (fragment: Fragment | undefined): string[] =>
		fragment === undefined || 'bad' in fragment
			? []
			: fragment.members.flatMap((m) => ('bad' in m ? [] : 'id' in m ? [m.id] : [m.first, m.last]))
	const names = (item: string, citing: string, ctx: Ctx = 'from'): { file: string; id: string }[] => {
		const it = item.trim()
		if (it === '' || it.startsWith('/')) return []
		const at = (files: string[], idList: string[]) =>
			files.flatMap((f) => idList.map((id) => ({ file: resolve(f), id })))
		const c = classify(it, ctx, declaredKeys(entriesOf(citing)))
		const through = (ref: string | undefined, fragment: Fragment | undefined) => {
			if (ref === undefined) return []
			const t = locate(ref, citing)
			return 'file' in t ? at([t.file], fragmentIds(fragment)) : []
		}
		switch (c.kind) {
			case 'id': {
				const m = member(it)
				const idList = 'id' in m ? [m.id] : 'first' in m ? [m.first, m.last] : []
				const design = designOf(citing)
				if (design) return at([design], idList)
				// E28: the citing file's own statement wins over one of the same ID in its family, as in `bare`.
				return idList.flatMap((id) => at(legacy && !ids(citing).has(id) ? old.idFiles(it, citing) : [citing], [id]))
			}
			case 'keyed': {
				const e = entriesOf(citing)
				return through(e.implements.get(c.key) ?? e.imports.get(c.key), c.fragment)
			}
			case 'path':
				return through(c.path, c.fragment)
			case 'none': {
				const n = legacy ? old.names(it, citing, ctx) : undefined
				return n ? at(n.files, n.ids) : []
			}
			default:
				return []
		}
	}
	return {
		names,
		isFile,
		fileOf: (ref, citing) => {
			const t = locate(ref.trim(), citing)
			return 'file' in t ? t.file : undefined
		},
		entryWhy: (ref, citing) => {
			const t = locate(ref.trim(), citing)
			return 'why' in t ? t.why : undefined
		},
		why: (item, file) => {
			const r = resolveItem(item, file, 'from')
			return r.ok ? undefined : r.why
		},
		resolveItem,
	}
}
