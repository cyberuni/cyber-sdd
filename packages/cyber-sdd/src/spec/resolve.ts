// Whether an item of `sdd.from`, `sdd.serves`, or `sdd.decided-by` resolves to what it names (parent R295; spec-integrity
// R341): the facade over `reference.ts` (which form an item is), `entries.ts` (the keys a file declares), and
// `labels.ts` (the items an AIL file declares, read over `parseInstructionFile`), with the forms before the keyed ones kept as legacy.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { type Entries, readEntries } from './entries.js'
import { type Declared, declaredItems } from './labels.js'
import { definedIds, ID, read } from './markdown.js'
import { isRecordPath } from './record.js'
import {
	type Classified,
	type Ctx,
	classify,
	type DeclaredKeys,
	expandRange,
	type Fragment,
	member,
} from './reference.js'

export const SKIPPED = new Set(['node_modules', 'dist', '.git', '.turbo'])
/** The form of a decision or a finding ID (R295, cyber-sdd#289 O3): a prefix, a number, and one optional lowercase letter, checked by form only. */
export const DECISION = '[QOPDFJ]\\d+[a-z]?'
const STATEMENT_ID = new RegExp(`^${ID}$`)
/** A decision source or label as R502 words them: `Council 2026-12-19`, `cyber-sdd#289`, `cyber-sdd#289 Q280`, or `Q280`. */
const DECISION_ITEM = new RegExp(`^(?:[\\w.-]+#\\d+|Council \\d{4}-\\d{2}-\\d{2})(?: .+)?$|^${DECISION}$`)
const isFile = (p: string): boolean => existsSync(p) && statSync(p).isFile()
const FILE_NAME = /\.(?:md|ts|mts|mjs|js|json|ya?ml|feature|diff|sh|txt)$/

/** The package root of a file: the nearest folder above it that holds a `package.json`, else the folder it is in. */
export function packageRootOf(
	file: string,
	holdsPackage: (dir: string) => boolean = (dir) => existsSync(join(dir, 'package.json')),
): string {
	for (let dir = dirname(resolve(file)); ; dir = dirname(dir)) {
		if (holdsPackage(dir)) return dir
		if (dirname(dir) === dir) return dirname(resolve(file))
	}
}

/** Whether an item is a bare statement ID, one that is not a decision or a finding (cyber-sdd#289 Q109 O273). */
export const isBareId = (item: string): boolean => STATEMENT_ID.test(item) && !new RegExp(`^${DECISION}$`).test(item)

/**
 * The spec files under a root, in name order (migrate UC1 Inputs): every `*.spec.md`, and every Markdown file of a
 * `.agents/spec/` folder, record files (a record file by where it sits, record.spec.md E4) and eval stubs left out. A root that is no folder holds none.
 */
export function specFiles(root: string): string[] {
	const out: string[] = []
	const walk = (dir: string, inSpec: boolean) => {
		for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
			if (SKIPPED.has(e.name)) continue
			// A stub's reply file named `<x>.spec.md` is a reply, not a spec (migrate E18).
			if (e.isDirectory() && e.name === 'stubs' && /(^|[\\/])evals([\\/]|$)/.test(dir)) continue
			const p = join(dir, e.name)
			const spec = inSpec || (e.name === 'spec' && basename(dir) === '.agents')
			if (e.isDirectory()) walk(p, spec)
			else if (isRecordPath(root, relative(root, p))) continue
			else if (e.name.endsWith('.spec.md') || (inSpec && e.name.endsWith('.md'))) out.push(p)
		}
	}
	if (existsSync(root) && statSync(root).isDirectory()) walk(root, false)
	return out
}

/** What an item covers: the IDs of one file each, or the whole file it names (R528). */
type Covers = { file: string; id: string }[] | 'wholeFile'
/** `unrecognized` marks a failure of R329: a path to no file, or an item of no recognized kind. */
export type Resolution = { ok: true; covers: Covers } | { ok: false; why: string; unrecognized?: true }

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
	/** Why the path or URL of a record entry names no file, or undefined when it names one or is a URL (R507). */
	entryWhy(ref: string, citingFile: string): string | undefined
}

export interface ResolverOptions {
	/**
	 * Whether the forms before the keyed ones are read (spec-integrity unit 8 removes them): a decision or finding in a
	 * `sdd.from` or `sdd.serves` list, `parent R295`, `R1 to R3`, bare IDs read through the family, and package-root
	 * paths. When false, each is refused (R502); true by default.
	 */
	legacy?: boolean
}

/** A resolver over the spec files under a package root; `removed` are IDs that no longer exist (cyber-sdd#289 Q125 O315). */
export function makeResolver(
	root: string,
	removed: ReadonlyMap<string, ReadonlySet<string>> = new Map(),
	options: ResolverOptions = {},
): Resolver {
	const legacy = options.legacy ?? true
	const idsOf = new Map<string, Set<string>>()
	const ids = (file: string): Set<string> => {
		const key = resolve(file)
		let set = idsOf.get(key)
		if (!set) {
			set = new Set()
			if (existsSync(key) && statSync(key).isFile()) {
				const doc = read(readFileSync(key, 'utf8'))
				for (const id of definedIds(doc.lines, doc.skip)) set.add(id)
			}
			for (const id of removed.get(key) ?? []) set.delete(id)
			idsOf.set(key, set)
		}
		return set
	}
	let all: string[] | undefined
	const specs = () => (all ??= specFiles(root))
	// legacy: removed by spec-integrity unit 8
	/** The parent of a spec file, and its children (R295). */
	const family = (file: string): string[] => {
		const f = resolve(file)
		const out = [f]
		const dir = dirname(f)
		const isDesign = /(^|\/)\.agents\/spec\//.test(f.split('\\').join('/'))
		if (isDesign) {
			// The spec root of the folder, and each folder directly under it: the spec, its parent, and its children (R295).
			for (let d = dir; dirname(d) !== d; d = dirname(d)) {
				if (basename(d) === 'spec' && basename(dirname(d)) === '.agents') {
					out.push(join(d, 'README.md'), join(d, 'realization.md'))
					for (const e of readdirSync(d, { withFileTypes: true }))
						if (e.isDirectory() && !SKIPPED.has(e.name))
							out.push(join(d, e.name, 'README.md'), join(d, e.name, 'realization.md'))
					break
				}
			}
		} else {
			// A functional spec: its own IDs, and the design spec it implements.
			const front = read(readFileSync(f, 'utf8')).front ?? ''
			for (const m of front.matchAll(/^\s+-\s+(\S+\.md)\s*$/gm)) out.push(resolve(dir, m[1] as string))
		}
		return [...new Set(out)].filter((p) => existsSync(p))
	}
	// legacy: removed by spec-integrity unit 8
	/** The file a qualifier names: `parent`, a path, a file name, or a spec by name (R295). */
	const qualified = (qual: string, file: string): string[] => {
		const q = qual.replace(/^`|`$/g, '')
		const fam = family(file)
		if (q === 'parent') {
			const spec = fam.filter((p) => /(^|\/)\.agents\/spec\/(README|realization)\.md$/.test(p.split('\\').join('/')))
			return spec.length > 0 ? spec : fam.slice(1)
		}
		const direct = [resolve(dirname(file), q), resolve(root, q)].filter((p) => existsSync(p) && statSync(p).isFile())
		if (direct.length > 0) return direct
		// A name or a path matches whole path parts: `b.spec.md` is `src/b.spec.md`, and is not `src/ab.spec.md` (E3).
		return specs().filter((p) => {
			const rel = relative(root, p).split('\\').join('/')
			if (q.includes('/'))
				return rel === q || rel.endsWith(`/${q}`) || rel === `${q}.spec.md` || rel.endsWith(`/${q}.spec.md`)
			return basename(p) === q || basename(p) === `${q}.spec.md`
		})
	}
	// legacy: removed by spec-integrity unit 8
	const idResolves = (id: string, files: string[]): boolean => {
		if (/^[A-Z]{1,3}\*$/.test(id)) return files.some((f) => [...ids(f)].some((x) => x.startsWith(id.slice(0, -1))))
		return files.some((f) => ids(f).has(id))
	}
	// legacy: removed by spec-integrity unit 8 (the forms before the keyed ones: `parent R295`, `R1 to R3`, bare IDs read through the family, package-root paths, and the old space-qualified items)
	const legacyWhy = (item: string, file: string): { why: string; unrecognized?: true } | undefined => {
		const no = (why: string, unrecognized?: true) => ({ why, ...(unrecognized ? { unrecognized } : {}) })
		const it = item.trim()
		if (it === '') return no('it is empty')
		// legacy: removed by spec-integrity unit 8 (decisions, commits, and issue references by their form)
		if (/^Council \d{4}-\d{2}-\d{2}$/.test(it)) return undefined
		if (new RegExp(`^(?:[\\w.-]+#\\d+ )?${DECISION}(?: ${DECISION})*$`).test(it)) return undefined
		if (/^[0-9a-f]{7,40}$/.test(it) && !/^\d+$/.test(it)) return undefined
		if (/^[\w.-]+#\d+$/.test(it) || /^https?:\/\/\S+$/.test(it)) return undefined
		// legacy: removed by spec-integrity unit 8 (an ID read through the family)
		const own = family(file)
		if (STATEMENT_ID.test(it) || /^[A-Z]{1,3}\*$/.test(it))
			return idResolves(it, own) ? undefined : no(`${it} is no item of the spec, its parent, or its children`)
		// legacy: removed by spec-integrity unit 8 (`R1 to R3`)
		const range = /^(\S+) to (\S+)$/.exec(it)
		if (range && STATEMENT_ID.test(range[1] as string) && STATEMENT_ID.test(range[2] as string))
			return idResolves(range[1] as string, own) && idResolves(range[2] as string, own)
				? undefined
				: no(`an end of the range ${it} is no item of the spec, its parent, or its children`)
		// legacy: removed by spec-integrity unit 8 (the space-qualified items, `parent R295` among them)
		const q = /^(`[^`]+`|\S+) ((?:[A-Z]{1,3}\d[\w.-]*|[A-Z]{1,3}\*)(?: to [A-Z]{1,3}\d[\w.-]*)?)$/.exec(it)
		if (q && !/\s/.test((q[1] as string).replace(/`/g, ''))) {
			const files = qualified(q[1] as string, file)
			if (files.length === 0) return no(`${q[1]} names no spec or file`)
			const parts = (q[2] as string).split(' to ')
			return parts.every((p) => idResolves(p, files)) ? undefined : no(`${q[2]} is no item of ${q[1]}`)
		}
		// legacy: removed by spec-integrity unit 8 (a path read from the package root)
		if (!/\s/.test(it) && (it.includes('/') || FILE_NAME.test(it)))
			return isFile(resolve(root, it)) ? undefined : no(`${it} is no file under the package root`, true)
		return no(`${it} is neither an ID, a path, a decision, a commit, a reference, a URL, nor a Council date`, true)
	}
	const entriesOfFile = new Map<string, Entries>()
	const entriesOf = (file: string): Entries => {
		const key = resolve(file)
		let e = entriesOfFile.get(key)
		if (!e) {
			e = readEntries(existsSync(key) && statSync(key).isFile() ? read(readFileSync(key, 'utf8')).front : undefined)
			entriesOfFile.set(key, e)
		}
		return e
	}
	// The items an AIL file declares: one reader for every file, spec or not, over `parseInstructionFile` (R532, R534).
	const declaredOf = new Map<string, Map<string, Declared> | undefined>()
	const declared = (file: string): Map<string, Declared> | undefined => {
		const key = resolve(file)
		if (!declaredOf.has(key)) declaredOf.set(key, declaredItems(readFileSync(key, 'utf8'), key))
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
			if (existsSync(join(d, 'SKILL.md'))) return d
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
		const n = items.get(id)?.count ?? 0
		if (n === 0) return `${id} is no item ${shown(file)} declares`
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
		return inFile(t.file, fragment)
	}
	const declaredKeys = (e: Entries): DeclaredKeys => ({
		implements: new Set(e.implements.keys()),
		imports: new Set(e.imports.keys()),
		sources: new Set(e.sources.keys()),
	})
	const viaKey = (key: string, citing: string, ctx: Ctx, fragment: Fragment | undefined): Resolution => {
		const e = entriesOf(citing)
		const ref = ctx === 'decided-by' ? e.sources.get(key) : (e.implements.get(key) ?? e.imports.get(key))
		if (ref === undefined)
			return {
				ok: false,
				why:
					ctx === 'decided-by'
						? `${key} is no key of the sources: record of the citing file`
						: `${key} is no key of the implements: or imports: record of the citing file`,
			}
		return toTarget(ref, citing, fragment)
	}
	/** A bare ID or range of the citing file (R437); the family beyond it is legacy. */
	const bare = (it: string, citing: string): Resolution | undefined => {
		const m = member(it)
		if ('bad' in m) return { ok: false, why: m.bad }
		if ('id' in m) return ids(citing).has(m.id) ? { ok: true, covers: [{ file: citing, id: m.id }] } : undefined
		const r = expandRange(m.first, m.last)
		if (typeof r === 'string') return { ok: false, why: r }
		// legacy: removed by spec-integrity unit 8 (a range end read through the family)
		const own = family(citing)
		// A range covers the IDs declared between its ends; an end that is declared nowhere does not resolve (R490).
		const missing = r.find((id, i) => (i === 0 || i === r.length - 1) && !idResolves(id, own))
		return missing === undefined
			? { ok: true, covers: r.filter((id) => idResolves(id, own)).map((id) => ({ file: citing, id })) }
			: { ok: false, why: `${missing}, in the range ${it}, is no item of the spec, its parent, or its children` }
	}
	const viaForm = (c: Classified, it: string, citing: string, ctx: Ctx): Resolution | undefined => {
		switch (c.kind) {
			case 'url':
			case 'commit':
				return { ok: true, covers: [] }
			case 'source': {
				if (c.key === undefined) return { ok: true, covers: [] }
				const ref = entriesOf(citing).sources.get(c.key) as string
				return /^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(ref)
					? { ok: true, covers: [] }
					: {
							ok: false,
							why: `${c.key} names a file, and an issue or pull request source is written through a key whose entry is a URL`,
						}
			}
			case 'id':
				return ctx === 'decided-by' ? { ok: false, why: `${it} is no source of a decision` } : bare(it, citing)
			case 'key':
				return viaKey(c.key, citing, ctx, undefined)
			case 'keyed':
				return viaKey(c.key, citing, ctx, c.fragment)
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
		const c = classify(it, ctx, declaredKeys(entriesOf(citing)))
		const r = viaForm(c, it, citing, ctx)
		if (r?.ok) return r
		if (ctx === 'decided-by') {
			if (r) return r
			const k = /^([^/.~#\s]+)#\d+(?: .+)?$/.exec(it)
			return {
				ok: false,
				why: k
					? `${k[1]} is no key of the sources: record of the citing file`
					: `${it} is no form a sdd.decided-by item takes`,
			}
		}
		if (!legacy) {
			if (r) return r
			// R502: a decision source or label is held by `sdd.decided-by`, and no `sdd.from` or `sdd.serves` item takes one.
			if (DECISION_ITEM.test(it))
				return { ok: false, why: `${it} is a decision, which sdd.decided-by holds and sdd.${ctx} does not take (R502)` }
			return {
				ok: false,
				why: c.kind === 'id' ? `${it} is no item of the citing file` : `${it} is no form a sdd.${ctx} item takes`,
				unrecognized: true,
			}
		}
		// legacy: removed by spec-integrity unit 8
		const old = legacyWhy(it, citing)
		if (old === undefined) return { ok: true, covers: [] }
		const oldForm = c.kind === 'id' || c.kind === 'none' || (c.kind === 'path' && c.fragment === undefined)
		return r && !oldForm ? r : { ok: false, ...old }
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
				// legacy: removed by spec-integrity unit 8 (a decision or finding such as `Q280` is read by its form)
				if (legacy && new RegExp(`^${DECISION}$`).test(it)) return []
				const m = member(it)
				const idList = 'id' in m ? [m.id] : 'first' in m ? [m.first, m.last] : []
				// legacy: removed by spec-integrity unit 8 (a bare ID read through the family)
				return at(legacy ? family(citing) : [citing], idList)
			}
			case 'keyed': {
				const e = entriesOf(citing)
				return through(
					ctx === 'decided-by' ? e.sources.get(c.key) : (e.implements.get(c.key) ?? e.imports.get(c.key)),
					c.fragment,
				)
			}
			case 'path':
				return through(c.path, c.fragment)
			case 'none': {
				if (!legacy || ctx === 'decided-by') return []
				// legacy: removed by spec-integrity unit 8 (`R1 to R3`, and `parent R295`)
				const range = /^(\S+) to (\S+)$/.exec(it)
				if (range && STATEMENT_ID.test(range[1] as string) && STATEMENT_ID.test(range[2] as string))
					return at(family(citing), [range[1] as string, range[2] as string])
				const q = /^(`[^`]+`|\S+) ([A-Z]{1,3}\d[\w.-]*)(?: to ([A-Z]{1,3}\d[\w.-]*))?$/.exec(it)
				if (q && !/\s/.test((q[1] as string).replace(/`/g, '')))
					return at(qualified(q[1] as string, citing), [q[2] as string, ...(q[3] ? [q[3]] : [])])
				return []
			}
			default:
				return []
		}
	}
	return {
		names,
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
