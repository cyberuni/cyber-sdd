// The write step of the spec reference graph (spec-integrity R320, R384, R342, R345, R364, R434, R397, R412): one
// in-memory edit set, checked whole against the project's registry, then written together with the updated registry, or
// refused with what stopped it and nothing written. Every writer of a spec file goes through it, whether the `sdd` command
// line or the `spec-controller` skill's script calls it (R342), so none bypasses the graph's check (R345).
import { mkdirSync, readFileSync, rmdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { verdictsOf } from './citers.js'
import { RECORDS, readEntries, removalMark } from './entries.js'
import { overlay } from './files.js'
import { historyIds } from './ids.js'
import { isProjectSpecName } from './markdown.js'
import { checkReading } from './project.js'
import { readProject } from './reading.js'
import { recordFileOf } from './record.js'
import {
	type History,
	loadRegistry,
	moveFiles,
	REGISTRY_FILE,
	type Registry,
	serializeRegistry,
	updateRegistry,
} from './registry.js'

/** One file of an edit set: the text the caller read (none for a new file) and the text it wants (none removes the file). */
export interface Edit {
	/** Absolute, or relative to the project's folder. */
	path: string
	before: string | undefined
	after: string | null
	/** The file is no text: `before` and `after` hold its bytes as a latin1 string, and it is written back as bytes (R415). */
	binary?: boolean
}

export interface WriteOptions {
	/** Whether the forms before the keyed ones are read (resolve.ts `legacy`); true by default. */
	legacy?: boolean
	/** The IDs the history of a spec file shows it defined, in place of git's (R396). */
	history?: History
	/** The write itself, so a failure partway can be tried; the file system's by default. */
	write?: (path: string, text: string) => void
	/** Brings the registry up to date with the files even when the set changes none (`refreshRegistry`). */
	refresh?: boolean
	/** The texts the files are judged to have held before the set, where their own are in a form no longer read (records-migrate.ts); the files' own by default. */
	prior?: ReadonlyMap<string, string>
	/** Called after the check and before the writes, where another writer could change a file; for a test of R364. */
	afterCheck?: () => void
	/** The spec files the edit set moves, each path relative to the project to its new one, so the registry holds each file's statements and retired IDs under the new path (R391). */
	moved?: ReadonlyMap<string, string>
	/** Whether a failure partway restores each file written (a writer whose own criteria say so); the step leaves them as R320 says by default. */
	restore?: boolean
}

interface Problem {
	file: string
	line?: number
	kind: string
	message: string
}

/** Why the step wrote nothing: the registry cannot be read (R397), a file changed since it was read (R364), a reference the change would create is invalid (R384), or cites a statement marked to be removed (R412), or a statement of a spec file marked to be removed, or names one in an entry (R496). */
type Refusal =
	| { reason: 'registry'; message: string; problems: Problem[] }
	| { reason: 'changed'; message: string; problems: Problem[] }
	| { reason: 'outside'; message: string; problems: Problem[] }
	| { reason: 'invalid'; message: string; problems: Problem[] }
	| { reason: 'marked'; message: string; problems: Problem[] }
	| { reason: 'marked-file'; message: string; problems: Problem[] }

/** What became of the registry (R391, R396). */
type RegistryState = 'created' | 'updated' | 'unchanged' | 'none'

export type Written =
	| {
			written: true
			/** The files the step wrote or removed, relative to the project. */
			files: string[]
			registry: RegistryState
	  }
	| ({ written: false } & Refusal)

/** A failure during the writes themselves, which is not undone unless the caller asked for it to be (R320): the files the step wrote, so the caller can report them. */
export class WriteFailure extends Error {
	constructor(
		message: string,
		/** The files written before the failure, relative to the project; none when they were all restored. */
		readonly written: string[],
		/** What the file system said. */
		readonly failed: string,
		/** The files a restore could not restore, with why. */
		readonly stuck: string[] = [],
		readonly restored = false,
	) {
		super(message)
	}
}

const shown = (root: string, abs: string): string => relative(root, abs).split(sep).join('/')

const failureKey = (f: Problem): string => `${f.file}\0${f.kind}\0${f.message}`

interface Planned {
	root: string
	edits: { abs: string; rel: string; before: string | undefined; after: string | null; binary?: boolean }[]
	registryText: string | undefined
	registryPath: string
	/** The registry file's text as it was read, so a change by another writer is found (R364). */
	registryWas: string | undefined
	registry: RegistryState
}

/** The refusal or the plan for an edit set: nothing is written (R320). */
function planWrite(root: string, edits: readonly Edit[], options: WriteOptions = {}): Planned | Refusal {
	const base = resolve(root)
	const planned = edits
		.map((e) => ({
			abs: isAbsolute(e.path) ? resolve(e.path) : resolve(base, e.path),
			before: e.before,
			after: e.after,
			...(e.binary ? { binary: true } : {}),
		}))
		.map((e) => ({ ...e, rel: shown(base, e.abs) }))
		.filter((e) => e.after !== e.before)
	const outside = planned.filter((e) => e.rel.startsWith('..') || isAbsolute(e.rel))
	if (outside.length > 0)
		return {
			reason: 'outside',
			message: `${outside.map((e) => e.abs).join(', ')} lies outside the project ${base}, so nothing was written`,
			problems: outside.map((e) => ({ file: e.abs, kind: 'outside', message: 'lies outside the project' })),
		}
	// R397: a registry that cannot be read stops every command that changes the spec set.
	const loaded = loadRegistry(base)
	if (loaded.state === 'corrupt')
		return {
			reason: 'registry',
			message: `the registry ${REGISTRY_FILE} cannot be read: ${loaded.why}; nothing was written, and once the registry is removed the next command creates it again from the files`,
			problems: [
				{
					file: REGISTRY_FILE,
					kind: 'registry',
					message: `the registry ${REGISTRY_FILE} cannot be read: ${loaded.why}`,
				},
			],
		}
	// R364: a file another writer changed after the caller read it.
	const changed = planned.filter((e) => readOrUndefined(e.abs, e.binary) !== e.before)
	if (changed.length > 0) return changedRefusal(changed.map((e) => e.rel))
	if (planned.length === 0 && !options.refresh)
		return unchanged(base, loaded.state === 'ok' ? loaded.registry : undefined)
	// The after state is the project read through an overlay of the set, so nothing is written and nothing is read back (R320, R434).
	const legacy = options.legacy ?? true
	const fs = overlay(new Map(planned.map((e) => [e.abs, e.after])))
	const prior = readProject(base, { legacy, ...(options.prior ? { fs: overlay(options.prior) } : {}) })
	const next = readProject(base, { legacy, fs })
	const before = checkReading(prior)
	const after = checkReading(next)
	// R384: a reference the write creates is refused; one already invalid elsewhere is not, and the check goes on reporting it.
	const held = new Map<string, number>()
	// A file the set moves keeps the failures it held, under its new path (R384, R391).
	const moved = options.moved ?? new Map<string, string>()
	for (const f of before.failures) {
		const k = failureKey({ ...f, file: moved.get(f.file) ?? f.file })
		held.set(k, (held.get(k) ?? 0) + 1)
	}
	const fresh = after.failures.filter((f) => {
		const n = held.get(failureKey(f)) ?? 0
		if (n > 0) held.set(failureKey(f), n - 1)
		return n === 0
	})
	if (fresh.length > 0)
		return {
			reason: 'invalid',
			message: `the change would create ${fresh.length === 1 ? 'an invalid reference' : `${fresh.length} invalid references`}, so nothing was written: ${fresh.map((f) => `${f.file}${f.line ? `:${f.line}` : ''} ${f.message}`).join('; ')}`,
			problems: fresh.map((f) => ({
				file: f.file,
				...(f.line ? { line: f.line } : {}),
				kind: f.kind,
				message: f.message,
			})),
		}
	// R412: a reference added to a statement marked to be removed.
	const snapBefore = prior.snapshot()
	const snapAfter = next.snapshot()
	// A file the set moves keeps the references it held, under its new path.
	const newer = (rel: string): string => moved.get(rel) ?? rel
	const had = new Set<string>()
	for (const [file, f] of snapBefore)
		for (const s of f.statements)
			for (const r of s.references)
				for (const t of r.resolved)
					had.add(
						`${newer(file)}\0${s.id}\0${r.list}\0${r.item}\0${newer(t.slice(0, t.lastIndexOf('#')))}${t.slice(t.lastIndexOf('#'))}`,
					)
	const marks = new Map<string, string>()
	for (const [file, f] of snapAfter)
		for (const s of f.statements) if (s.removing !== undefined) marks.set(`${file}#${s.id}`, s.removing)
	// R496: a spec file marked to be removed, by its `metadata.sdd.removing`.
	const fileMarks = new Map<string, string>()
	for (const f of next.files) {
		const mark = removalMark(next.doc(f).front)
		if (mark !== undefined) fileMarks.set(f, mark)
	}
	const recordsOf = (abs: string): string[] =>
		[
			recordFileOf(abs),
			verdictsOf(abs),
			isProjectSpecName(basename(abs)) ? join(dirname(abs), 'realization.md') : undefined,
		]
			.filter((x): x is string => x !== undefined)
			.map((x) => resolve(x))
	const added: Problem[] = []
	for (const [file, f] of snapAfter)
		for (const s of f.statements)
			for (const r of s.references)
				for (const t of r.resolved)
					if (!had.has(`${file}\0${s.id}\0${r.list}\0${r.item}\0${t}`)) {
						if (marks.has(t))
							added.push({
								file,
								line: s.line,
								kind: 'marked-reference',
								message: `${s.id} would cite ${t}, which is marked to be removed (sdd.removing: ${marks.get(t)})`,
							})
					}
	const addedFile: Problem[] = []
	for (const [file, f] of snapAfter)
		for (const s of f.statements)
			for (const r of s.references)
				for (const t of r.resolved) {
					const target = t.slice(0, t.lastIndexOf('#'))
					const mark = fileMarks.get(resolve(base, target))
					if (mark !== undefined && !marks.has(t) && !had.has(`${file}\0${s.id}\0${r.list}\0${r.item}\0${t}`))
						addedFile.push({
							file,
							line: s.line,
							kind: 'marked-file-reference',
							message: `${s.id} would cite ${t}, in ${target}, which is marked to be removed (metadata.sdd.removing: ${mark})`,
						})
				}
	// R496: an entry that names a spec file marked to be removed, outside the records removed with it.
	const entriesOf = (reading: typeof next): Set<string> => {
		const out = new Set<string>()
		for (const f of reading.files) {
			const held = readEntries(reading.doc(f).front)
			for (const rec of RECORDS)
				for (const [key, reference] of held[rec]) {
					const target = /^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(reference)
						? undefined
						: reading.ctx.resolver.fileOf(reference, f)
					if (target !== undefined)
						out.add(`${newer(shown(base, f))}\0${rec}\0${key}\0${newer(shown(base, resolve(target)))}`)
				}
		}
		return out
	}
	const entriesBefore = entriesOf(prior)
	for (const f of next.files) {
		const held = readEntries(next.doc(f).front)
		for (const rec of RECORDS)
			for (const [key, reference] of held[rec]) {
				if (/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(reference)) continue
				const target = next.ctx.resolver.fileOf(reference, f)
				if (target === undefined) continue
				const abs = resolve(target)
				const mark = fileMarks.get(abs)
				if (mark === undefined || recordsOf(abs).includes(resolve(f))) continue
				if (entriesBefore.has(`${shown(base, f)}\0${rec}\0${key}\0${shown(base, abs)}`)) continue
				addedFile.push({
					file: shown(base, f),
					kind: 'marked-file-entry',
					message: `${rec}: ${key}: ${reference} would name ${shown(base, abs)}, which is marked to be removed (metadata.sdd.removing: ${mark})`,
				})
			}
	}
	if (addedFile.length > 0 || added.length > 0)
		return {
			reason: addedFile.length > 0 ? 'marked-file' : 'marked',
			message: `the change would add a reference to ${addedFile.length > 0 ? 'a spec file, or a statement of one,' : 'a statement'} marked to be removed, so nothing was written: ${[...addedFile, ...added].map((p) => p.message).join('; ')}`,
			problems: [...addedFile, ...added],
		}
	// R394, R396, R434: the registry is brought up to date with the files as they are, then with the change.
	const history: History = options.history ?? ((rel) => historyIds(join(base, rel)))
	const previous = loaded.state === 'ok' ? loaded.registry : undefined
	// A folder with no `.agents/spec/` folder is no project, and holds no registry (R385).
	if (!previous && !fs.isDir(join(base, '.agents', 'spec')))
		return {
			root: base,
			edits: planned,
			registryText: undefined,
			registryPath: loaded.path,
			registryWas: undefined,
			registry: 'none',
		}
	const current = updateRegistry(previous, snapBefore, history)
	const registryText = serializeRegistry(
		updateRegistry(options.moved ? moveFiles(current, options.moved) : current, snapAfter, history),
	)
	const was = loaded.state === 'ok' ? readOrUndefined(loaded.path) : undefined
	return {
		root: base,
		edits: planned,
		registryText: registryText === was ? undefined : registryText,
		registryPath: loaded.path,
		registryWas: was,
		registry: registryText === was ? 'unchanged' : previous ? 'updated' : 'created',
	}
}

function unchanged(base: string, registry: Registry | undefined): Planned {
	return {
		root: base,
		edits: [],
		registryText: undefined,
		registryPath: join(base, REGISTRY_FILE),
		registryWas: undefined,
		registry: registry ? 'unchanged' : 'none',
	}
}

const readOrUndefined = (path: string, binary = false): string | undefined => {
	try {
		return readFileSync(path, binary ? 'latin1' : 'utf8')
	} catch {
		return undefined
	}
}

const changedRefusal = (files: string[]): Refusal => ({
	reason: 'changed',
	message: `${files.join(', ')} changed since it was read, so nothing was written`,
	problems: files.map((file) => ({ file, kind: 'changed', message: 'changed by another writer after it was read' })),
})

/**
 * Writes an edit set and the updated registry together, or refuses and writes nothing (R320). The set is checked whole
 * before any file is written; a failure during the writes themselves is not undone, and is thrown as a `WriteFailure`
 * naming the files written, unless the caller asks for them to be restored.
 */
export function writeEdits(root: string, edits: readonly Edit[], options: WriteOptions = {}): Written {
	const plan = planWrite(root, edits, options)
	if ('reason' in plan) return { written: false, ...plan }
	const write = options.write ?? ((p: string, t: string) => writeFileSync(p, t))
	// R364: read again just before the writes, since the check took time.
	options.afterCheck?.()
	const stale = plan.edits.filter((e) => readOrUndefined(e.abs, e.binary) !== e.before).map((e) => e.rel)
	if (plan.registryText !== undefined && readOrUndefined(plan.registryPath) !== plan.registryWas)
		stale.push(REGISTRY_FILE)
	if (stale.length > 0) return { written: false, ...changedRefusal(stale) }
	type Target = { path: string; before: string | undefined; rel: string; binary?: boolean }
	// `done` holds only the files whose write finished; `current` the one being written, which a restore puts back too
	// (it may be half-written) but a report never lists as written (UC20.8).
	const done: Target[] = []
	let current: Target | undefined
	try {
		for (const e of plan.edits) {
			current = { path: e.abs, before: e.before, rel: e.rel, ...(e.binary ? { binary: true } : {}) }
			if (e.after === null) rmSync(e.abs, { force: true })
			else {
				mkdirSync(dirname(e.abs), { recursive: true })
				if (e.binary) writeFileSync(e.abs, Buffer.from(e.after, 'latin1'))
				else write(e.abs, e.after)
			}
			done.push(current)
			current = undefined
		}
		if (plan.registryText !== undefined) {
			current = { path: plan.registryPath, before: plan.registryWas, rel: REGISTRY_FILE }
			mkdirSync(dirname(plan.registryPath), { recursive: true })
			write(plan.registryPath, plan.registryText)
			done.push(current)
			current = undefined
		}
	} catch (e) {
		const failed = (e as Error).message
		if (!options.restore)
			throw new WriteFailure(
				`a write failed partway (${failed}); these files were written and are not undone: ${done.map((d) => d.rel).join(', ')}`,
				done.map((d) => d.rel),
				failed,
			)
		// The restore goes through the file system, not through `write`, which may be what failed; a file it cannot restore is reported.
		const stuck: string[] = []
		for (const d of (current ? [...done, current] : done).reverse()) {
			try {
				if (d.before === undefined) rmSync(d.path, { force: true })
				else writeFileSync(d.path, d.binary ? Buffer.from(d.before, 'latin1') : d.before)
			} catch (r) {
				stuck.push(`${d.rel}: ${(r as Error).message}`)
			}
		}
		throw new WriteFailure(
			stuck.length === 0
				? `the write failed partway, and every file is restored: ${failed}`
				: `the write failed partway (${failed}), and these files could not be restored: ${stuck.join('; ')}`,
			[],
			failed,
			stuck,
			true,
		)
	}
	// A folder a removal leaves with nothing in it goes too, up to the project's `.agents/spec/` folder (R415).
	const keep = new Set([plan.root, join(plan.root, '.agents', 'spec')])
	for (const e of plan.edits)
		if (e.after === null)
			for (let dir = dirname(e.abs); !keep.has(dir) && dir.startsWith(plan.root + sep); dir = dirname(dir)) {
				try {
					rmdirSync(dir)
				} catch {
					break
				}
			}
	return {
		written: true,
		files: plan.edits.map((e) => e.rel),
		registry: plan.registry,
	}
}

/** Brings the project's registry up to date with its files, or creates it, and writes nothing else (R394, R396, R434). */
export const refreshRegistry = (root: string, options: WriteOptions = {}): Written =>
	writeEdits(root, [], { ...options, refresh: true })
