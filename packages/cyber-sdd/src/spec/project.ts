// The whole-project check of the spec reference graph (spec-integrity R327, R328, R355, R356, R410): every spec file of a
// package read through one shared resolver, each failure named with its file and line and told apart by its kind, and
// each statement marked to be removed reported as a warning with its citers, and the files compared with the project's
// registry (R388, R392, R398, R400). It writes nothing, the registry among it (R434).
import { resolve, sep } from 'node:path'
import type { Files } from './files.js'
import type { Cite, Failure, List } from './integrity.js'
import { namesOfCite } from './integrity.js'
import { type Reading, readProject } from './reading.js'
import { compareRegistry, corruptFailure, type Difference, type Registry } from './registry.js'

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
	/** The files to read, the disk by default (files.ts). */
	fs?: Files
}

/** The failures and warnings of the spec files of a package root, or of the parts of it the caller names. */
export function checkProject(root: string, options: ProjectOptions = {}): ProjectResult {
	return checkReading(
		readProject(root, {
			...(options.legacy !== undefined ? { legacy: options.legacy } : {}),
			...(options.fs ? { fs: options.fs } : {}),
			...(options.registry ? { registry: options.registry } : {}),
		}),
		options,
	)
}

/** The failures and warnings of a reading of a project (reading.ts), which the registry update shares (update.ts). */
export function checkReading(reading: Reading, options: ProjectOptions = {}): ProjectResult {
	const { base, shown, files: all, loaded, registry, ctx, fs, defined } = reading
	const failures: ProjectFailure[] = []
	let scope: Set<string> = new Set(all)
	if (options.parts !== undefined) {
		scope = new Set()
		for (const part of options.parts) {
			const abs = resolve(base, part)
			const hit = all.filter((f) => f === abs || f.startsWith(abs + sep))
			if (hit.length === 0 || !fs.exists(abs) || (!fs.isDir(abs) && !all.includes(abs)))
				failures.push({
					file: part,
					kind: 'unknown-part',
					message: `${part} names no spec file or folder of the project, so no part of it was checked`,
				})
			for (const f of hit) scope.add(f)
		}
	}
	if (loaded.state === 'corrupt') failures.push(corruptFailure(loaded))
	const cites: { file: string; cite: Cite }[] = []
	const marked: { file: string; id: string; line: number }[] = []
	for (const file of all) {
		const found = reading.findings(file)
		for (const cite of found.cites) cites.push({ file, cite })
		if (!scope.has(file)) continue
		for (const m of found.marked) marked.push({ file, id: m.id, line: m.line })
		for (const x of found.failures) failures.push({ ...x, file: shown(file) })
	}
	const snap = reading.snapshot()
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
