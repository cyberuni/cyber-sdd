// The whole-project check of the spec reference graph (spec-integrity R327, R328, R355, R356, R410): every spec file of a
// package read through one shared resolver, each failure named with its file and line and told apart by its kind, and
// each statement marked to be removed reported as a warning with its citers, and the files compared with the project's
// registry (R388, R392, R398, R400). It writes nothing, the registry among it (R434).
import { basename, dirname, resolve, sep } from 'node:path'
import {
	citersOf,
	keyCitersOf,
	keyTestCitesOf,
	realizationOf,
	recordCiteNames,
	recordCitesOf,
	testCitesOf,
	unknownTestCitesOf,
	verdictsOf,
} from './citers.js'
import { entryLine, RECORDS, readEntries, removalMark } from './entries.js'
import type { Files } from './files.js'
import type { Cite, Failure, List } from './integrity.js'
import { namesOfCite, referencedDuplicates } from './integrity.js'
import { isProjectSpecName } from './markdown.js'
import { type Reading, readProject } from './reading.js'
import { recordFileOf } from './record.js'
import { compareRegistry, corruptFailure, type Difference, type Registry } from './registry.js'

interface ProjectFailure extends Failure {
	/** The file, relative to the project root. */
	file: string
}

/** The reference kinds the check judges (R333). */
const COVERED = [
	'sdd.from items',
	'sdd.serves items',
	'sdd.decided-by items',
	'implements entries',
	'imports entries',
	'tests entries',
	'realization keys',
	'realization edge annotations',
	'verdicts.md rows',
	'test names, in the test files code specs list (a test file no code spec lists is not scanned)',
] as const

interface Citer {
	/** A reference list that cites, or, for a spec file marked to be removed, an entry that names it, an item that cites through its key, or a test name (R496). */
	kind: List | 'entry' | 'key-item' | 'test-name'
	file: string
	line: number
}

/** A statement (R410) or a spec file (R496) marked to be removed: its citers, or none when it is ready for the second removal. */
interface Warning {
	/** `file` for a spec file marked to be removed, whose `id` is its path; absent for a statement. */
	kind?: 'file'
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
	/** The reference kinds the check covered (R333). */
	covered: readonly string[]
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
	const unknownNames = new Set<string>()
	for (const file of all) {
		const found = reading.findings(file)
		for (const cite of found.cites) cites.push({ file, cite })
		if (!scope.has(file)) continue
		for (const m of found.marked) marked.push({ file, id: m.id, line: m.line })
		for (const x of found.failures) failures.push({ ...x, file: shown(file) })
		// R375: a realization key or a verdict row that cites an ID naming no statement.
		for (const c of recordCitesOf(reading, file)) {
			// R450: a verdict row cites a bare ID, so a keyed first cell is not judged.
			if (c.kind === 'verdict-row' && c.item.includes('#')) continue
			if (recordCiteNames(reading, file, c).length > 0) continue
			const gone = !c.item.includes('#') && ctx.registry?.removed(file, c.item)
			const what = c.kind === 'verdict-row' ? 'the verdict row' : 'the realization key'
			failures.push({
				file: shown(c.file),
				line: c.line,
				kind: gone ? 'removed-reference' : 'invalid-reference',
				message: `${what} "${c.item}" names no statement of ${shown(file)}${gone ? ': it was removed' : ''}`,
			})
		}
		// R375, R387: an ID in a test name of a file the code spec lists, once however many specs list the file.
		if (file.endsWith('.spec.md'))
			for (const t of unknownTestCitesOf(reading, file)) {
				const held = `${t.file}\0${t.index}\0${t.token}`
				if (unknownNames.has(held)) continue
				unknownNames.add(held)
				failures.push({
					file: shown(t.file),
					line: t.index + 1,
					kind:
						!t.token.includes('#') && t.specs.some((s) => ctx.registry?.removed(s, t.token))
							? 'removed-reference'
							: 'invalid-reference',
					// The spec's path stays out of the message, so a move of the spec keeps the failure it held (R384, write.ts).
					message: `the test name's "${t.token}" names no statement a code spec that lists the file resolves`,
				})
			}
	}
	// R533: a duplicate anywhere in a file a reference names, cited or not, with each of its places. A spec file's are its own findings.
	const referenced = new Set(
		cites.flatMap(({ file, cite }) => (scope.has(file) && cite.resolution.target ? [cite.resolution.target] : [])),
	)
	for (const target of referenced) {
		if (all.includes(resolve(target))) continue
		for (const x of referencedDuplicates(target, fs.read(target))) failures.push({ ...x, file: shown(target) })
	}
	const snap = reading.snapshot()
	// R410: the citers a removal counts (statement-remove.ts): test names in, the lines of the statement's own realization section out.
	const testCiters = (abs: string, id: string): Citer[] => {
		const found = new Map<string, Citer>()
		for (const t of testCitesOf(reading, abs, id))
			found.set(`${t.file}\0${t.index}`, { kind: 'test-name', file: shown(t.file), line: t.index + 1 })
		return [...found.values()]
	}
	const warnings: Warning[] = marked.map((m) => {
		const own = realizationOf(reading, m.file, m.id)
		const skip = own?.own ? { file: own.file, ...own.own } : undefined
		const citers: Citer[] = [
			...citersOf(reading, m.file, m.id, m.line - 1, skip).flatMap((c) =>
				[...new Set(c.items.map((it) => it.list))].map(
					(list): Citer => ({ kind: `sdd.${list}`, file: shown(c.abs), line: c.index + 1 }),
				),
			),
			...testCiters(m.file, m.id),
		]
		return { file: shown(m.file), line: m.line, id: m.id, citers, message: markedMessage(m.id, citers.length) }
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
				const citers = [...found.values(), ...testCiters(resolve(base, rel), id)]
				warnings.push({ file: rel, id, citers, message: markedMessage(id, citers.length) })
			}
	// R496: a spec file marked to be removed is reported as a marked statement is, with each entry and citer that remains.
	for (const file of all) {
		if (!scope.has(file)) continue
		const mark = removalMark(reading.doc(file).front)
		if (mark === undefined) continue
		const records = new Set(
			[
				recordFileOf(file),
				verdictsOf(file),
				isProjectSpecName(basename(file)) ? resolve(dirname(file), 'realization.md') : undefined,
			]
				.filter((x): x is string => x !== undefined)
				.map((x) => resolve(x)),
		)
		const found = new Map<string, Citer>()
		const add = (kind: Citer['kind'], at: string, line: number, item: string) =>
			found.set(`${at}\0${line}\0${item}`, { kind, file: shown(at), line })
		for (const f of all) {
			if (f === file || records.has(f)) continue
			const held = readEntries(reading.doc(f).front)
			const lines = reading.text(f).split('\n')
			for (const rec of RECORDS)
				for (const [key, reference] of held[rec]) {
					if (/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(reference) || ctx.resolver.fileOf(reference, f) !== file) continue
					add('entry', f, entryLine(lines, key, rec), `${rec}:${key}`)
					for (const c of keyCitersOf(reading, f, key))
						for (const it of c.items) add('key-item', f, c.index + 1, it.item)
					for (const t of keyTestCitesOf(reading, f, key)) add('test-name', t.file, t.index + 1, t.name)
				}
		}
		for (const { file: from, cite } of cites)
			if (
				from !== file &&
				!records.has(from) &&
				cite.list !== 'sdd.decided-by' &&
				cite.resolution.ok &&
				Array.isArray(cite.resolution.covers) &&
				cite.resolution.covers.some((c) => resolve(c.file) === file)
			)
				add(cite.list, from, cite.line, `${cite.list}:${cite.item}`)
		for (const id of reading.defined.get(shown(file)) ?? [])
			for (const t of testCitesOf(reading, file, id)) add('test-name', t.file, t.index + 1, t.name)
		const citers = [...found.values()]
		warnings.push({
			kind: 'file',
			file: shown(file),
			id: shown(file),
			citers,
			message: markedFileMessage(shown(file), mark, citers.length),
		})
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
		covered: COVERED,
		registry: { state: loaded.state, path: loaded.path, ...(loaded.state === 'corrupt' ? { why: loaded.why } : {}) },
		differences,
	}
}

function markedMessage(id: string, citers: number): string {
	return citers === 0
		? `${id} is marked to be removed and nothing cites it: ready for the second removal`
		: `${id} is marked to be removed and ${citers} ${citers === 1 ? 'citer still cites' : 'citers still cite'} it`
}

function markedFileMessage(file: string, mark: string, citers: number): string {
	return citers === 0
		? `${file} is marked to be removed (metadata.sdd.removing: ${mark}) and nothing names or cites it: ready for the second removal`
		: `${file} is marked to be removed (metadata.sdd.removing: ${mark}) and ${citers} ${citers === 1 ? 'entry or citer still holds' : 'entries and citers still hold'} it`
}
