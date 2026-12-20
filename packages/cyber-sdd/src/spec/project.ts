// The whole-project check of the spec reference graph (spec-integrity R327, R328, R355, R356, R410): every spec file of a
// package read through one shared resolver, each failure named with its file and line and told apart by its kind, and
// each statement marked to be removed reported as a warning with its citers, and the files compared with the project's
// registry (R388, R392, R398, R400). It writes nothing, the registry among it (R434).
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { historyIds } from './ids.js'
import { type Cite, type Failure, fileFindings, type List, makeContext, namesOfCite } from './integrity.js'
import { definedIds, read } from './markdown.js'
import {
	compareRegistry,
	corruptFailure,
	type Difference,
	type History,
	loadRegistry,
	REGISTRY_FILE,
	type Registry,
	registryView,
	type SnapFile,
	type Snapshot,
	snapshotFile,
	updateRegistry,
} from './registry.js'
import { specFiles } from './resolve.js'

interface ProjectFailure extends Failure {
	/** The file, relative to the project root. */
	file: string
}

interface Citer {
	kind: List
	file: string
	line: number
}

/** A statement marked to be removed (R410): its citers, or none when it is ready for the second removal. */
interface Warning {
	file: string
	/** The line of the statement in its file; none for a statement the registry keeps, gone from the files (R405). */
	line?: number
	id: string
	citers: Citer[]
	message: string
}

export interface ProjectResult {
	/** True when no failure was found; a warning never makes it false (R410). */
	valid: boolean
	/** What the caller is told (R327, R328). */
	outcome: string
	failures: ProjectFailure[]
	warnings: Warning[]
	/** The registry as the check found it (R392, R400). */
	registry: { state: 'none' | 'ok' | 'corrupt'; path: string; why?: string }
	/** Each difference between the files and the registry; it never makes the project not valid (R388, R398). */
	differences: Difference[]
}

export interface ProjectOptions {
	/** Spec files or folders to report on; the whole project is still read to resolve what they cite (R356). */
	parts?: string[]
	/** Whether the forms before the keyed ones are read (resolve.ts `legacy`); true by default. */
	legacy?: boolean
	/** A registry to compare against, in place of the project's file. */
	registry?: Registry
}

/** The failures and warnings of the spec files of a package root, or of the parts of it the caller names. */
export function checkProject(root: string, options: ProjectOptions = {}): ProjectResult {
	const base = resolve(root)
	const shown = (f: string): string => relative(base, f).split(sep).join('/')
	// A tree under `evals/files/` is a fixture project of its own, not a spec file of this one.
	const all = specFiles(base)
		.map((f) => resolve(f))
		.filter((f) => !/(^|\/)evals\/(?:[^/]+\/)*files\//.test(shown(f)))
	const failures: ProjectFailure[] = []
	let scope: Set<string> = new Set(all)
	if (options.parts !== undefined) {
		scope = new Set()
		for (const part of options.parts) {
			const abs = resolve(base, part)
			const hit = all.filter((f) => f === abs || f.startsWith(abs + sep))
			if (hit.length === 0 || !existsSync(abs) || (!statSync(abs).isDirectory() && !all.includes(abs)))
				failures.push({
					file: part,
					kind: 'unknown-part',
					message: `${part} names no spec file or folder of the project, so no part of it was checked`,
				})
			for (const f of hit) scope.add(f)
		}
	}
	// Each file is read once; the IDs each defines come first, since the registry's view of what was removed needs them (R331).
	const texts = new Map(all.map((f) => [f, readFileSync(f, 'utf8')]))
	const defined = new Map<string, ReadonlySet<string>>()
	for (const [f, text] of texts) {
		const doc = read(text)
		defined.set(shown(f), new Set(definedIds(doc.lines, doc.skip)))
	}
	const loaded = options.registry
		? ({ state: 'ok', path: join(base, REGISTRY_FILE), registry: options.registry } as const)
		: loadRegistry(base)
	if (loaded.state === 'corrupt') failures.push(corruptFailure(loaded))
	const registry = loaded.state === 'ok' ? loaded.registry : undefined
	const ctx = makeContext(base, options.legacy ?? true, registry ? registryView(base, registry, defined) : undefined)
	const cites: { file: string; cite: Cite }[] = []
	const marked: { file: string; id: string; line: number }[] = []
	const snap = new Map<string, SnapFile>()
	for (const file of all) {
		const text = texts.get(file) as string
		const found = fileFindings(file, text, read(text), ctx)
		for (const cite of found.cites) cites.push({ file, cite })
		snap.set(
			shown(file),
			snapshotFile(file, found.cites, found.statements, defined.get(shown(file)) ?? new Set(), shown, (c) =>
				namesOfCite(ctx, file, c),
			),
		)
		if (!scope.has(file)) continue
		for (const m of found.marked) marked.push({ file, id: m.id, line: m.line })
		for (const x of found.failures) failures.push({ ...x, file: shown(file) })
	}
	const warnings: Warning[] = marked.map((m) => {
		const citers: Citer[] = cites
			.filter(
				({ file, cite }) =>
					cite.list !== 'sdd.decided-by' &&
					cite.resolution.ok &&
					Array.isArray(cite.resolution.covers) &&
					cite.resolution.covers.some((c) => resolve(c.file) === m.file && c.id === m.id) &&
					!(file === m.file && cite.id === m.id),
			)
			.map(({ file, cite }) => ({ kind: cite.list, file: shown(file), line: cite.line }))
		return {
			file: shown(m.file),
			line: m.line,
			id: m.id,
			citers,
			message: markedMessage(m.id, citers.length),
		}
	})
	// A statement the registry keeps marked, gone from the files, is reported as a marked statement is (R410, R405).
	if (registry)
		for (const [rel, held] of Object.entries(registry.files))
			for (const [id, s] of Object.entries(held.statements)) {
				if (s.removing === undefined || defined.get(rel)?.has(id)) continue
				if (options.parts !== undefined && !scope.has(resolve(base, rel))) continue
				const target = `${rel}#${id}`
				const found = new Map<string, Citer>()
				const add = (kind: List, file: string, line: number) =>
					found.set(`${kind}\0${file}\0${line}`, { kind, file, line })
				for (const { file, cite } of cites) {
					if (cite.resolution.ok) continue
					if (namesOfCite(ctx, file, cite).some((n) => `${shown(n.file)}#${n.id}` === target))
						add(cite.list, shown(file), cite.line)
				}
				for (const [frel, file] of snap)
					for (const st of file.statements)
						if (!st.valid)
							for (const r of registry.files[frel]?.statements[st.id]?.references ?? [])
								if (r.resolved.includes(target)) add(r.list, frel, st.line)
				const citers = [...found.values()]
				warnings.push({ file: rel, id, citers, message: markedMessage(id, citers.length) })
			}
	const differences = registry
		? compareRegistry(registry, snap).filter((d) => options.parts === undefined || scope.has(resolve(base, d.file)))
		: []
	const valid = failures.length === 0
	const note =
		loaded.state === 'none'
			? '; no registry exists'
			: differences.length > 0
				? `; ${differences.length} ${differences.length === 1 ? 'difference' : 'differences'} from the registry`
				: ''
	return {
		valid,
		outcome: valid
			? `valid: the graph holds no invalid reference${note}`
			: `not valid: ${failures.length} ${failures.length === 1 ? 'failure' : 'failures'}${note}`,
		failures,
		warnings,
		registry: { state: loaded.state, path: loaded.path, ...(loaded.state === 'corrupt' ? { why: loaded.why } : {}) },
		differences,
	}
}

function markedMessage(id: string, citers: number): string {
	return citers === 0
		? `${id} is marked to be removed and nothing cites it: ready for the second removal`
		: `${id} is marked to be removed and ${citers} ${citers === 1 ? 'statement still cites' : 'statements still cite'} it`
}

/** The spec files of a package as the registry records them (R434): every file read through one resolver, fixture trees left out. */
function projectSnapshot(root: string, legacy = true): Snapshot {
	const base = resolve(root)
	const shown = (f: string): string => relative(base, f).split(sep).join('/')
	const ctx = makeContext(base, legacy)
	const snap = new Map<string, SnapFile>()
	for (const file of specFiles(base).map((f) => resolve(f))) {
		if (/(^|\/)evals\/(?:[^/]+\/)*files\//.test(shown(file))) continue
		const text = readFileSync(file, 'utf8')
		const doc = read(text)
		const found = fileFindings(file, text, doc, ctx)
		snap.set(
			shown(file),
			snapshotFile(file, found.cites, found.statements, new Set(definedIds(doc.lines, doc.skip)), shown, (c) =>
				namesOfCite(ctx, file, c),
			),
		)
	}
	return snap
}

/**
 * The registry a command that changes the spec set writes first (R394, R396, R405): the project's registry brought up
 * to date with its files, or created from them, the IDs the git history shows removed retired. It writes nothing; the
 * write is the command's, in the same all-or-nothing change as its files (R320).
 */
export function updatedRegistry(
	root: string,
	options: { legacy?: boolean; history?: History } = {},
): Registry | string {
	const loaded = loadRegistry(root)
	if (loaded.state === 'corrupt') return `the registry ${REGISTRY_FILE} cannot be read: ${loaded.why}`
	const base = resolve(root)
	const gitHistory: History = (rel) => historyIds(join(base, rel))
	return updateRegistry(
		loaded.state === 'ok' ? loaded.registry : undefined,
		projectSnapshot(base, options.legacy ?? true),
		options.history ?? gitHistory,
	)
}
