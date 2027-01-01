// Whether an item of `sdd.from`, `sdd.serves`, or `sdd.decided-by` resolves to what it names (parent R295; spec-integrity
// R341): the facade over `reference.ts` (which form an item is), `entries.ts` (the keys a file declares), and
// `labels.ts` (the items an AIL file declares, read over `parseInstructionFile`).
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { type Entries, readEntries } from './entries.js'
import { disk, type Files, SKIPPED } from './files.js'
import { type Declared, declaredItems, unpadded } from './labels.js'
import { declaredIds, projectSpecFileIn, read } from './markdown.js'
import { isRecordPath } from './record.js'
import {
	type Classified,
	type Ctx,
	classify,
	DECISION_ITEM,
	type DeclaredKeys,
	declares,
	expandRange,
	type Fragment,
	issueSource,
	member,
} from './reference.js'
import { declaredIn } from './root.js'

/** The package root of a file: the nearest folder above it that holds a `package.json` or is the folder the repository declares, else the folder that holds its `.agents/spec/`, else the nearest folder above it that holds an `.agents/spec/` or is a repository, else the folder it is in. */
export function packageRootOf(
	file: string,
	holdsPackage: (dir: string) => boolean = (dir) => disk.exists(join(dir, 'package.json')),
): string {
	const declared = declaredIn(dirname(resolve(file)))
	for (let dir = dirname(resolve(file)); ; dir = dirname(dir)) {
		if (holdsPackage(dir) || (declared?.ok && dir === declared.root)) return dir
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

/** Whether a folder is `.claude/worktrees/`, where agents keep their own checkouts of the repository. */
export const isWorktreesFolder = (parent: string, name: string): boolean =>
	name === 'worktrees' && basename(parent) === '.claude'

/**
 * The spec files under a root, in name order (resolve.spec.md E7): every `*.spec.md`, and every Markdown file of a
 * `.agents/spec/` folder, record files (a record file by where it sits, record.spec.md E4) and eval stubs left out. A root that is no folder holds none.
 */
export function specFiles(root: string, fs: Files = disk): string[] {
	const out: string[] = []
	const walk = (dir: string, inSpec: boolean) => {
		for (const e of fs.list(dir).sort((a, b) => a.name.localeCompare(b.name))) {
			if (SKIPPED.has(e.name)) continue
			// A stub's reply file named `<x>.spec.md` is a reply, not a spec (resolve.spec.md E7).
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
	/** The files the resolver reads (files.ts); the disk by default. */
	fs?: Files
}

const counted = new WeakMap<ReadonlyMap<string, Declared>, ReadonlyMap<string, number>>()

/** How many times each label of a file's items is declared, its padding gone (R533), counted once for each file. */
function unpaddedCounts(items: ReadonlyMap<string, Declared>): ReadonlyMap<string, number> {
	let counts = counted.get(items)
	if (!counts) {
		const sum = new Map<string, number>()
		for (const [k, d] of items) sum.set(unpadded(k), (sum.get(unpadded(k)) ?? 0) + d.count)
		counted.set(items, (counts = sum))
	}
	return counts
}

/** A resolver over the spec files under a package root. */
export function makeResolver(root: string, options: ResolverOptions = {}): Resolver {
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
			idsOf.set(key, set)
		}
		return set
	}
	/** Whether the family of a spec, the spec root and each folder directly under it, holds a use case (R530). */
	const familyHoldsUseCase = (file: string): boolean => {
		const family = [resolve(file)]
		for (let d = dirname(resolve(file)); dirname(d) !== d; d = dirname(d))
			if (basename(d) === 'spec' && basename(dirname(d)) === '.agents') {
				for (const dir of [d, ...fs.list(d).flatMap((e) => (e.dir && !SKIPPED.has(e.name) ? [join(d, e.name)] : []))])
					family.push(join(dir, 'spec.md'), join(dir, 'README.md'))
				break
			}
		return family.some((f) => [...ids(f)].some((id) => id.startsWith('UC')))
	}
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
	const declaredOf = new Map<string, ReadonlyMap<string, Declared> | undefined>()
	const declared = (file: string): ReadonlyMap<string, Declared> | undefined => {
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
		if (!items) return `${shown(file)} is not opted in (the comment line or metadata.ail "0.1"), so it declares no item`
		if (!items.get(id)?.count) return `${id} is no item ${shown(file)} declares`
		// A label that differs only in padding is the same label to the duplicate rule (R533).
		const n = unpaddedCounts(items).get(unpadded(id)) ?? 0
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
	/** The spec a realization covers, the one beside it (R484): what a bare ID in the realization names. */
	const designOf = (file: string): string | undefined =>
		basename(file) === 'realization.md' ? projectSpecFileIn(dirname(resolve(file)), isFile) : undefined
	/** A bare ID or range, which names items of the citing file and of no other (R437). */
	const bare = (it: string, citing: string): Resolution => {
		// A wildcard is a placeholder for the child a criterion applies to (R530): valid by form where V5 allows it (`UC*`), in a
		// spec whose family holds a use case, with no edge and no members counted.
		if (/^[A-Z]{1,3}\*$/.test(it))
			return it === 'UC*' && familyHoldsUseCase(citing)
				? { ok: true, covers: [] }
				: { ok: false, why: `${it} is no item of the spec, its parent, or its children` }
		const m = member(it)
		if ('bad' in m) return { ok: false, why: m.bad }
		const design = designOf(citing)
		const own = design ?? citing
		// The citing file's path stays out of the reason, so a move of the file keeps the failure it held (R384, write.ts).
		const missing = (id: string): Resolution => ({
			ok: false,
			why: design ? `${id} is no statement of ${shown(design)}` : `${id} is no item of the citing file`,
		})
		if ('id' in m) return ids(own).has(m.id) ? { ok: true, covers: [{ file: own, id: m.id }] } : missing(m.id)
		const r = expandRange(m.first, m.last)
		if (typeof r === 'string') return { ok: false, why: r }
		// A range covers the IDs declared between its ends; an end that is declared nowhere does not resolve (R490).
		const end = [m.first, m.last].find((id) => !ids(own).has(id))
		return end === undefined
			? { ok: true, covers: r.filter((id) => ids(own).has(id)).map((id) => ({ file: own, id })) }
			: missing(end)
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
		if (r && !(c.kind === 'id' && !r.ok && ctx !== 'decided-by' && DECISION_ITEM.test(it))) return r
		const issue = issueSource(it)
		if (ctx === 'decided-by')
			return {
				ok: false,
				why:
					issue && !declares(keys, issue.key) ? undeclared(issue.key) : `${it} is no form a sdd.decided-by item takes`,
			}
		// R502: a decision source or label is held by `sdd.decided-by`, and no `sdd.from` or `sdd.serves` item takes one.
		if (DECISION_ITEM.test(it))
			return { ok: false, why: `${it} is a decision, which sdd.decided-by holds and sdd.${ctx} does not take (R502)` }
		if (issue && !declares(keys, issue.key)) return { ok: false, why: undeclared(issue.key) }
		return { ok: false, why: `${it} is no form a sdd.${ctx} item takes`, unrecognized: true }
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
				// E28, E30: the citing file's own statement, or, in a realization, one of the spec beside it, as in `bare`.
				// A decision the file does not define as an item of its own names no statement.
				const own = designOf(citing) ?? citing
				return DECISION_ITEM.test(it) && !ids(own).has(it) ? [] : at([own], idList)
			}
			case 'keyed': {
				const e = entriesOf(citing)
				return through(e.implements.get(c.key) ?? e.imports.get(c.key), c.fragment)
			}
			case 'path':
				return through(c.path, c.fragment)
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
