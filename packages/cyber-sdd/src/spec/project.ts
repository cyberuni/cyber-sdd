// The whole-project check of the spec reference graph (spec-integrity R327, R328, R355, R356, R410): every spec file of a
// package read through one shared resolver, each failure named with its file and line and told apart by its kind, and
// each statement marked to be removed reported as a warning with its citers. It writes nothing; the registry's
// comparison (R388, R398) is unit 5's.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import { type Cite, type Failure, fileFindings, type List, makeContext } from './integrity.js'
import { read } from './markdown.js'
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
	line: number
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
}

export interface ProjectOptions {
	/** Spec files or folders to report on; the whole project is still read to resolve what they cite (R356). */
	parts?: string[]
	/** Whether the forms before the keyed ones are read (resolve.ts `legacy`); true by default. */
	legacy?: boolean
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
	const ctx = makeContext(base, options.legacy ?? true)
	const cites: { file: string; cite: Cite }[] = []
	const marked: { file: string; id: string; line: number }[] = []
	for (const file of all) {
		const text = readFileSync(file, 'utf8')
		const found = fileFindings(file, text, read(text), ctx)
		for (const cite of found.cites) cites.push({ file, cite })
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
			message:
				citers.length === 0
					? `${m.id} is marked to be removed and nothing cites it: ready for the second removal`
					: `${m.id} is marked to be removed and ${citers.length} ${citers.length === 1 ? 'statement still cites' : 'statements still cite'} it`,
		}
	})
	const valid = failures.length === 0
	return {
		valid,
		outcome: valid
			? 'valid: the graph holds no invalid reference'
			: `not valid: ${failures.length} ${failures.length === 1 ? 'failure' : 'failures'}`,
		failures,
		warnings,
	}
}
