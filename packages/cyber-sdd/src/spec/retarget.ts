// How a command writes an item for another citing file (spec-integrity R436, R451, R452, R454, R456, R458, R472, R473,
// R482, R483): an item as one file writes it, written so it names the same item from another file, or so it names the item
// a move gave a new ID. Each item is written in the one form R472 gives, a bare ID where its citing file is the file it
// names, else through the key the citing file declares for it, an entry added when it declares none. The entries are
// planned here and written by the command, with its other edits. `statement-move.ts` uses it.
import { dirname, resolve } from 'node:path'
import { designOf } from './citers.js'
import { type Entries, readEntries } from './entries.js'
import { type Atom, atomOf, declaredOf, isRange, itemOf } from './list-items.js'
import { read } from './markdown.js'
import type { Reading } from './reading.js'
import { type Ctx, classify } from './reference.js'
import { deriveKey, isUrl, pathFrom } from './refwrite.js'

/** What an item names, as far as its file or repository goes. */
type Target = { file: string } | { url: string }

/** An entry the command adds to a citing file's records (R473). */
export interface PlannedEntry {
	file: string
	record: 'imports' | 'sources'
	key: string
	reference: string
	/** What the entry names. */
	target: Target
}

/** The item a move gave a new ID, and where it is now. */
export interface Renamed {
	from: { file: string; id: string }
	to: { file: string; id: string }
}

const same = (a: Target, b: Target): boolean =>
	'file' in a ? 'file' in b && a.file === b.file : 'url' in b && a.url === b.url

/** A plan of the items a command rewrites and the entries it adds, over a reading of the project. */
export function planner(reading: Reading, base: string, texts: ReadonlyMap<string, string> = new Map()) {
	const entriesCache = new Map<string, Entries>()
	const entriesOf = (file: string): Entries => {
		let e = entriesCache.get(file)
		if (!e) {
			const text = texts.get(file) ?? (reading.fs.isFile(file) ? reading.fs.read(file) : undefined)
			e = readEntries(text === undefined ? undefined : read(text).front)
			entriesCache.set(file, e)
		}
		return e
	}
	const planned: PlannedEntry[] = []
	/** The file a spec file or realization names as its own: the design spec beside a realization (R484). */
	const ownOf = (file: string): string => designOf(file, reading.fs.isFile) ?? file

	const targetOfKey = (file: string, key: string): Target | undefined => {
		const e = entriesOf(file)
		const ref = e.implements.get(key) ?? e.imports.get(key)
		if (ref === undefined) return undefined
		if (isUrl(ref)) return { url: ref }
		const t = reading.ctx.resolver.fileOf(ref, file)
		return t === undefined ? undefined : { file: resolve(t) }
	}
	/** What a qualifier names in a file: its own file for none, the file or URL of its key, or of its path (R437, R445). */
	const targetOf = (file: string, q: string): Target | undefined => {
		if (q === '') return { file: ownOf(file) }
		const key = targetOfKey(file, q)
		if (key) return key
		if (!/[/.~]/.test(q)) return undefined
		const t = reading.ctx.resolver.fileOf(q, file)
		return t === undefined ? undefined : { file: resolve(t) }
	}
	const resolvesTo = (file: string, q: string, t: Target): boolean => {
		const u = targetOf(file, q)
		return u !== undefined && same(u, t)
	}
	const taken = (file: string): Set<string> => {
		const e = entriesOf(file)
		return new Set([
			...e.implements.keys(),
			...e.imports.keys(),
			...e.sources.keys(),
			...planned.filter((p) => p.file === file).map((p) => p.key),
		])
	}
	/** The key a file declares for a file or URL, or the entry the command adds for it (R473); none for the file's own file. */
	const nameIn = (file: string, t: Target): string => {
		if ('file' in t && ownOf(file) === t.file) return ''
		const e = entriesOf(file)
		for (const r of ['implements', 'imports'] as const)
			for (const [key] of e[r]) if (resolvesTo(file, key, t)) return key
		const hit = planned.find((p) => p.file === file && p.record === 'imports' && same(t, p.target))
		if (hit) return hit.key
		const reference = 'url' in t ? t.url : pathFrom(dirname(file), t.file)
		const key = deriveKey('url' in t ? t : { file: t.file, root: base }, taken(file))
		planned.push({ file, record: 'imports', key, reference, target: t })
		return key
	}
	/** The key a file declares for a repository in its `sources:`, or the entry the command adds (R473). */
	const sourceIn = (file: string, url: string): string => {
		for (const [key, ref] of entriesOf(file).sources) if (ref === url) return key
		const hit = planned.find((p) => p.file === file && p.record === 'sources' && same(p.target, { url }))
		if (hit) return hit.key
		const key = deriveKey({ url }, taken(file))
		planned.push({ file, record: 'sources', key, reference: url, target: { url } })
		return key
	}

	/**
	 * Rewrites the items of one list, written in file `x`, to read from file `y`: an item that already names the same from
	 * `y` is left as it is, and the item `rename` names is written as its new ID. An item that changes keeps its place while
	 * its qualifier stays, else goes into the first braced group of its new qualifier, else to the list's end (R482).
	 * Returns what changed, as written before and after.
	 */
	function carry(list: Ctx, atoms: Atom[], x: string, y: string, rename?: Renamed): { from: string; to: string }[] {
		const changes: { from: string; to: string }[] = []
		const declaredX = declaredOf(entriesOf(x))
		for (const a of [...atoms]) {
			if (a.kind === 'ids') {
				const t = targetOf(x, a.q)
				if (t === undefined) continue
				for (let k = 0; k < a.members.length; k++) {
					const m = a.members[k] as string
					const hit =
						rename !== undefined && 'file' in t && !isRange(m) && t.file === rename.from.file && m === rename.from.id
					if (!hit && resolvesTo(y, a.q, t)) continue
					const to: Target = hit ? { file: (rename as Renamed).to.file } : t
					const id = hit ? (rename as Renamed).to.id : m
					const q = resolvesTo(y, a.q, to) ? a.q : nameIn(y, to)
					changes.push({ from: itemOf(a.q, m), to: itemOf(q, id) })
					a.touched = true
					if (q === a.q) {
						a.members[k] = id
						continue
					}
					a.members.splice(k, 1)
					k--
					const group = q === '' ? undefined : atoms.find((b) => b.kind === 'ids' && b.q === q)
					if (group?.kind === 'ids') {
						group.members.push(id)
						group.touched = true
					} else atoms.push({ kind: 'ids', raw: '', q, members: [id], touched: true })
				}
			} else if (a.kind === 'source') {
				const key = a.source.split('#')[0] as string
				const url = entriesOf(x).sources.get(key)
				if (url === undefined || entriesOf(y).sources.get(key) === url) continue
				const q = sourceIn(y, url)
				const was = a.raw.trim()
				a.source = `${q}#${a.source.split('#')[1]}`
				a.touched = true
				changes.push({ from: was, to: a.labels.length === 0 ? a.source : `${a.source} ${a.labels.join(', ')}` })
			} else {
				const c = classify(a.raw, list, declaredX)
				const t =
					c.kind === 'key'
						? targetOfKey(x, c.key)
						: c.kind === 'path' && c.fragment === undefined
							? targetOf(x, c.path)
							: undefined
				const q = c.kind === 'key' ? c.key : c.kind === 'path' ? c.path : ''
				if (t === undefined || resolvesTo(y, q, t)) continue
				const now = nameIn(y, t)
				if (now === '') continue
				changes.push({ from: a.raw.trim(), to: now })
				a.raw = now
			}
		}
		for (let k = atoms.length - 1; k >= 0; k--) {
			const a = atoms[k] as Atom
			if (a.kind === 'ids' && a.members.length === 0) atoms.splice(k, 1)
		}
		return changes
	}

	return {
		ownOf,
		nameIn,
		carry,
		/** The entries planned so far. */
		get planned(): readonly PlannedEntry[] {
			return planned
		},
		atomsOf: (file: string, list: Ctx, items: string[]): Atom[] =>
			items.map((raw) => atomOf(list, raw, declaredOf(entriesOf(file)))),
	}
}
