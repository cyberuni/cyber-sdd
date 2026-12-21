// The interim registry of the spec reference graph (spec-integrity R391, R394, R395, R396, R405, R441, R444) and the
// check's comparison with it (R388, R392, R398, R400): one JSON file for the project, in its `.agents/spec/` folder,
// holding each statement with the references it resolved to, the statements kept because something still cites them,
// and the retired IDs of each spec file. It is the stand-in until the AIL syntax tree makes references first-class.
// This piece reads, serializes, brings up to date, and compares; it writes no file (the write step is unit 6's).
import { join, resolve, sep } from 'node:path'
import { disk, type Files } from './files.js'
import type { Cite, Failure, List, RegistryView, Statement } from './integrity.js'

/** Where the registry sits, relative to the project's folder (R385). */
export const REGISTRY_FILE = '.agents/spec/registry.json'

/**
 * The registry with the entries of moved spec files under their new paths (R391): a file's statements and its retired IDs
 * move with it, so an ID the file retired stays retired at its new path, and each statement a reference resolved to there
 * is named by the new path. `moved` maps a path relative to the project to its new one.
 */
export function moveFiles(registry: Registry, moved: ReadonlyMap<string, string>): Registry {
	const newer = (rel: string): string => moved.get(rel) ?? rel
	const files: Record<string, RegFile> = {}
	for (const [rel, f] of Object.entries(registry.files)) {
		const statements: Record<string, RegStatement> = {}
		for (const [id, s] of Object.entries(f.statements))
			statements[id] = {
				...s,
				references: s.references.map((r) => ({
					...r,
					resolved: r.resolved.map((t) => {
						const at = t.lastIndexOf('#')
						return `${newer(t.slice(0, at))}${t.slice(at)}`
					}),
				})),
			}
		files[newer(rel)] = { statements, retired: f.retired }
	}
	return { version: 1, files }
}

/** An item of a statement's reference list, and the statements it resolved to, as `<file>#<ID>`, files relative to the project (R434). */
export interface RegReference {
	list: List
	item: string
	resolved: string[]
}

interface RegStatement {
	references: RegReference[]
	/**
	 * The mark of a statement to be removed (R405, R406): the reason its file gave, or `null` when a hand removal marked it
	 * and no command gave one.
	 */
	removing?: string | null
}

interface RegFile {
	statements: Record<string, RegStatement>
	/** The IDs the file used before and no longer holds, never offered or accepted again (R306, R444). */
	retired: string[]
}

export interface Registry {
	version: 1
	files: Record<string, RegFile>
}

export type Loaded =
	| { state: 'none'; path: string }
	| { state: 'ok'; path: string; registry: Registry }
	| { state: 'corrupt'; path: string; why: string }

const LISTS = ['sdd.from', 'sdd.serves', 'sdd.decided-by']
const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const isStrings = (x: unknown): x is string[] => Array.isArray(x) && x.every((y) => typeof y === 'string')

/** Reads the text of a registry, or says why it cannot be read (R397, R400). */
export function parseRegistry(text: string): Registry | string {
	let data: unknown
	try {
		data = JSON.parse(text)
	} catch (error) {
		return `it is not JSON: ${(error as Error).message}`
	}
	if (!isObject(data) || data.version !== 1 || !isObject(data.files)) return 'it is no registry of version 1'
	const files: Record<string, RegFile> = {}
	for (const [file, f] of Object.entries(data.files)) {
		if (!isObject(f) || !isObject(f.statements) || !isStrings(f.retired)) return `the entry of ${file} is malformed`
		const statements: Record<string, RegStatement> = {}
		for (const [id, s] of Object.entries(f.statements)) {
			if (!isObject(s) || !Array.isArray(s.references)) return `${file} ${id} is malformed`
			if (s.removing !== undefined && s.removing !== null && typeof s.removing !== 'string')
				return `${file} ${id} holds a mark that is no reason`
			const references: RegReference[] = []
			for (const r of s.references) {
				if (!isObject(r) || !LISTS.includes(r.list as string) || typeof r.item !== 'string' || !isStrings(r.resolved))
					return `${file} ${id} holds a malformed reference`
				references.push({ list: r.list as List, item: r.item, resolved: r.resolved })
			}
			statements[id] = { references, ...(s.removing !== undefined ? { removing: s.removing as string | null } : {}) }
		}
		files[file] = { statements, retired: f.retired }
	}
	return { version: 1, files }
}

/** The registry of a project as the file holds it, `none` when the project has none, or `corrupt` with why (R392, R400). */
export function loadRegistry(root: string, fs: Files = disk): Loaded {
	const path = join(resolve(root), REGISTRY_FILE)
	if (!fs.exists(path)) return { state: 'none', path }
	let text: string
	try {
		text = fs.read(path)
	} catch (error) {
		return { state: 'corrupt', path, why: `it cannot be read: ${(error as Error).message}` }
	}
	const r = parseRegistry(text)
	return typeof r === 'string' ? { state: 'corrupt', path, why: r } : { state: 'ok', path, registry: r }
}

const natural = (a: string, b: string): number => a.localeCompare(b, 'en', { numeric: true })

/** The text of a registry, in one stable order, so a registry that holds the same holds the same bytes. */
export function serializeRegistry(registry: Registry): string {
	const files: Record<string, RegFile> = {}
	for (const file of Object.keys(registry.files).sort(natural)) {
		const f = registry.files[file] as RegFile
		const statements: Record<string, RegStatement> = {}
		for (const id of Object.keys(f.statements).sort(natural)) statements[id] = f.statements[id] as RegStatement
		files[file] = { statements, retired: [...new Set(f.retired)].sort(natural) }
	}
	return `${JSON.stringify({ version: 1, files }, null, '\t')}\n`
}

/** The IDs a spec file has used: those it holds and those retired, so a command never offers one again (R444, R303, R306). */
export function idsHeld(registry: Registry, file: string): { inUse: string[]; retired: string[] } {
	const f = registry.files[file]
	return {
		inUse: Object.keys(f?.statements ?? {}).sort(natural),
		retired: [...new Set(f?.retired ?? [])].sort(natural),
	}
}

/** One statement of the files as the check read it. */
export interface SnapStatement extends Statement {
	/** Whether every reference it holds is valid (R391): each resolves, and none cites the statement itself. */
	valid: boolean
	/** What its valid references resolved to (R434); empty for a statement that is not valid. */
	references: RegReference[]
	/** The statements its text and its kept registry value cite, by name, whether or not they exist (R405). */
	cites: string[]
}

export interface SnapFile {
	statements: SnapStatement[]
	/** Every ID the file defines now, a statement or not. */
	defined: ReadonlySet<string>
}

/** The files of a project, read once: file (relative to the project) to what it holds. */
export type Snapshot = ReadonlyMap<string, SnapFile>

const at = (rel: string, id: string): string => `${rel}#${id}`

/** What a file's citations resolved to, as the registry records it, and the validity of each statement (R391, R395). */
export function snapshotFile(
	file: string,
	cites: readonly Cite[],
	statements: readonly Statement[],
	defined: ReadonlySet<string>,
	shown: (absolute: string) => string,
	namesOf: (cite: Cite) => { file: string; id: string }[],
): SnapFile {
	const out: SnapStatement[] = []
	const seen = new Set<string>()
	for (const s of statements) {
		if (seen.has(s.id)) continue
		seen.add(s.id)
		const mine = cites.filter((c) => c.line === s.line)
		const references: RegReference[] = []
		const names: string[] = []
		let valid = true
		for (const c of mine) {
			const r = c.resolution
			if (!r.ok) {
				valid = false
				for (const n of namesOf(c)) names.push(at(shown(n.file), n.id))
				continue
			}
			const covers = Array.isArray(r.covers) ? r.covers : []
			const resolved = covers.map((x) => at(shown(x.file), x.id))
			// A statement that cites itself holds an invalid reference (R330, R384).
			if (c.id !== undefined && covers.some((x) => x.id === c.id && resolve(x.file) === resolve(file))) valid = false
			references.push({ list: c.list, item: c.item, resolved })
			names.push(...resolved)
		}
		out.push({ ...s, valid, references: valid ? references : [], cites: names })
	}
	return { statements: out, defined }
}

/** The history of a spec file: every ID it defined at any time, given its path relative to the project. */
export type History = (file: string) => string[]

const noHistory: History = () => []

/**
 * The registry after a command brings it up to date (R394, R395, R396, R405, R441): each statement of the files whose
 * references are all valid, with them; a statement of the files that holds an invalid reference as the registry held
 * it, or absent when new; each statement the registry held that the files no longer hold kept marked when a statement
 * of the files still cites it, and its ID retired when none does. Only a statement the files hold counts as a citer, so
 * the result does not depend on the order the statements are taken (R441). With no registry yet, it is created from the
 * files, the IDs the history shows removed retired (R396).
 */
export function updateRegistry(previous: Registry | undefined, snap: Snapshot, history: History = noHistory): Registry {
	const files: Record<string, RegFile> = {}
	const entry = (rel: string): RegFile => {
		let f = files[rel]
		if (!f) {
			f = { statements: {}, retired: [...(previous?.files[rel]?.retired ?? [])] }
			files[rel] = f
		}
		return f
	}
	const citers = new Set<string>()
	for (const [rel, file] of snap) {
		const f = entry(rel)
		for (const s of file.statements) {
			const held = previous?.files[rel]?.statements[s.id]
			if (s.valid) {
				f.statements[s.id] = { references: s.references, ...(s.removing !== undefined ? { removing: s.removing } : {}) }
				for (const c of s.cites) citers.add(c)
			} else {
				// An invalid statement keeps its previous registry value, or stays absent when new (R395).
				if (held) f.statements[s.id] = held
				for (const c of s.cites) citers.add(c)
				for (const r of held?.references ?? []) for (const c of r.resolved) citers.add(c)
			}
		}
		if (!previous)
			for (const id of history(rel)) if (!file.defined.has(id) && !f.retired.includes(id)) f.retired.push(id)
	}
	if (previous)
		for (const [rel, held] of Object.entries(previous.files)) {
			const now = snap.get(rel)
			const f = entry(rel)
			for (const [id, s] of Object.entries(held.statements)) {
				if (now?.defined.has(id)) {
					// Still in the files but read as no statement: its value stays as it was (R395).
					if (!f.statements[id]) f.statements[id] = s
					continue
				}
				if (citers.has(at(rel, id))) f.statements[id] = { references: [], removing: s.removing ?? null }
				else if (!f.retired.includes(id)) f.retired.push(id)
			}
			if (Object.keys(f.statements).length === 0 && f.retired.length === 0 && !now) delete files[rel]
		}
	return { version: 1, files }
}

/** A statement the files and the registry disagree on (R388). */
export interface Difference {
	file: string
	line?: number
	id: string
	kind: 'new' | 'changed' | 'gone'
	/** The value the registry held, when it held the statement. */
	held?: RegStatement
	message: string
}

const same = (a: RegStatement, b: RegStatement): boolean =>
	JSON.stringify([a.references, a.removing ?? undefined]) === JSON.stringify([b.references, b.removing ?? undefined])

const show = (s: RegStatement): string =>
	`${s.references.map((r) => `${r.list}: ${r.item}${r.resolved.length > 0 ? ` -> ${r.resolved.join(', ')}` : ''}`).join('; ') || 'no references'}${s.removing !== undefined ? `, marked to be removed${s.removing ? ` (${s.removing})` : ''}` : ''}`

/**
 * Each difference between the files and the registry, with its file and the value the registry held (R388), and no fix
 * (N16). A statement that holds an invalid reference is a failure of its own, reported with what the registry held
 * (R363), and a statement gone from the files that the registry keeps marked is the state R405 leaves: neither is listed.
 */
export function compareRegistry(registry: Registry, snap: Snapshot): Difference[] {
	const out: Difference[] = []
	for (const [rel, file] of snap) {
		const held = registry.files[rel]?.statements ?? {}
		for (const s of file.statements) {
			if (!s.valid) continue
			const now: RegStatement = {
				references: s.references,
				...(s.removing !== undefined ? { removing: s.removing } : {}),
			}
			const was = held[s.id]
			if (!was)
				out.push({
					file: rel,
					line: s.line,
					id: s.id,
					kind: 'new',
					message: `${s.id} is not in the registry; it holds ${show(now)}`,
				})
			else if (!same(was, now))
				out.push({
					file: rel,
					line: s.line,
					id: s.id,
					kind: 'changed',
					held: was,
					message: `${s.id} differs from the registry: the files hold ${show(now)}, the registry held ${show(was)}`,
				})
		}
	}
	for (const [rel, f] of Object.entries(registry.files))
		for (const [id, s] of Object.entries(f.statements)) {
			if (snap.get(rel)?.defined.has(id)) continue
			if (s.removing !== undefined && s.references.length === 0) continue
			out.push({
				file: rel,
				id,
				kind: 'gone',
				held: s,
				message: `${id} is gone from the files; the registry held ${show(s)}`,
			})
		}
	return out.sort((a, b) => natural(a.file, b.file) || (a.line ?? 1e9) - (b.line ?? 1e9) || natural(a.id, b.id))
}

/** What the check asks of the registry while it reads the files (R331, R363). `root` is the project's folder. */
export function registryView(
	root: string,
	registry: Registry,
	defined: ReadonlyMap<string, ReadonlySet<string>>,
): RegistryView {
	const base = resolve(root)
	const rel = (file: string): string => {
		const r = resolve(file)
		return r.startsWith(base + sep)
			? r
					.slice(base.length + 1)
					.split(sep)
					.join('/')
			: r
	}
	return {
		removed: (file, id) => {
			const f = registry.files[rel(file)]
			if (!f) return false
			if (f.retired.includes(id)) return true
			// A statement the registry keeps, gone from the files, is removed (R405).
			return f.statements[id] !== undefined && defined.get(rel(file))?.has(id) !== true
		},
		held: (file, id, list, item) =>
			registry.files[rel(file)]?.statements[id]?.references.find((r) => r.list === list && r.item === item)?.resolved,
	}
}

/** The failure the check reports when the registry cannot be read (R400); it names the registry, and the command refuses (R397). */
export function corruptFailure(loaded: Extract<Loaded, { state: 'corrupt' }>): Failure & { file: string } {
	return {
		file: REGISTRY_FILE,
		kind: 'registry',
		message: `the registry ${REGISTRY_FILE} cannot be read: ${loaded.why}; remove it and the next command creates it again from the files`,
	}
}
