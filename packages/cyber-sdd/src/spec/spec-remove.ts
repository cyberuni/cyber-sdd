// The command that removes a spec file (spec-integrity UC27, R320, R322, R364, R381, R383, R391, R406, R418, R438, R494,
// R495, R496, R547): the file is gone with the records beside it (its changes, realization, and verdict files) and, for a child
// project spec, its row in the parent's table of children, once no reference cites a statement of it. A file that another
// file’s `implements:` or `imports:` names is not removed at first: the command marks it to be removed in its
// front matter and names each entry and citer, and a second removal completes it, dropping each entry that names it. The
// change goes through the write step, which checks the set whole and writes it with the registry, or writes nothing. It is
// not the registry's update (`update.ts`), and not the removal of a statement (`statement-remove.ts`).
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path'
import { HELD } from '../verdicts/held.js'
import { findChildRow, withoutChildRow } from './children-table.js'
import { citersOf, keyCitersOf, keyTestCitesOf, testCitesOf, verdictsOf } from './citers.js'
import { type CommitReason, commitEdits } from './commit.js'
import { reasonProblem, recordFileOf } from './create.js'
import { entryLine, RECORDS, type RecordName, readEntries, removalMark } from './entries.js'
import { isProjectSpecName, projectSpecFileIn, specFile } from './markdown.js'
import { withParagraph } from './paragraph.js'
import { readProject } from './reading.js'
import { isUrl, removeEntry, withRemovalMark } from './refwrite.js'
import type { Edit, WriteOptions } from './write.js'

export interface SpecRemoveInput {
	/** The spec file, or the folder of a project spec; a path read from `cwd`. */
	file: string
	/** The folder `file` is read from; the working directory by default. */
	cwd?: string
	/** The reason the file is marked to be removed, when an entry names it (R494): free text, one line. */
	reason?: string
	/** Keeps a spec file marked to be removed: takes the mark off (R496). */
	keep?: boolean
	/** The source and the evidence of the change, which opens each record paragraph the command writes. */
	record?: string
}

type Reason = 'usage' | 'missing' | 'root' | 'nested' | 'cited' | 'not-marked' | 'form' | CommitReason

/** What holds a removal back, or what a mark names: an entry that names the file, an item that cites through its key, a citer of a statement of it. */
interface Citer {
	kind: 'entry' | 'key-item' | 'statement' | 'test-name'
	file: string
	line: number
	/** The entry as `<record>: <key>: <reference>`, the item or test name as written, or the statement cited with the citing statement. */
	item: string
}

export type SpecRemoved =
	| {
			done: true
			/** `removed` when the file is gone, `marked` when it is marked to be removed (R494), `kept` when its mark is gone (R496). */
			action: 'removed' | 'marked' | 'kept'
			/** The spec file, relative to the project. */
			file: string
			/** The reason of the mark, when the file is marked. */
			reason?: string
			/** Every entry and citer that holds a removal back, when the file is marked (R494). */
			citers?: Citer[]
			/** What finishes the removal, when the file is only marked. */
			next?: string
			/** Each file taken away, the spec file and the records beside it, relative to the project. */
			removed: string[]
			/** The entries dropped from the records of the files that named it (R495). */
			entries: { file: string; record: RecordName; key: string; reference: string }[]
			/** The parent project spec's table of children, when the file was a row of it (R438). */
			table?: { file: string; lost: boolean }
			/** The record file the mark's paragraph went to, relative to the project. */
			record?: string
			/** Every file the write step wrote or removed. */
			files: string[]
			registry: string
	  }
	| {
			done: false
			reason: Reason
			message: string
			/** The path, name, or nested project spec a refusal names. */
			item?: string
			/** The entries and citers a refusal names (UC27.2, UC27.10). */
			citers?: Citer[]
			/** The files written before a failure in the writes themselves, which is not undone (R320). */
			written?: string[]
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const refuse = (
	reason: Reason,
	message: string,
	more: Partial<Extract<SpecRemoved, { done: false }>> = {},
): SpecRemoved => ({ done: false, reason, message, ...more })

const oneLine = (s: string | undefined): s is string => s !== undefined && s.trim() !== '' && !/[\r\n]/.test(s)
const inside = (base: string, p: string): boolean => {
	const r = relative(base, p)
	return r !== '' && !r.startsWith('..') && !isAbsolute(r)
}
const named = (list: Citer[]): string => list.map((c) => `${c.file}:${c.line} (${c.kind}: ${c.item})`).join('; ')

/** Removes a spec file, or marks it to be removed, or keeps it, or refuses and writes nothing (UC27). */
export function removeSpec(root: string, input: SpecRemoveInput, options: WriteOptions = {}): SpecRemoved {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	if (!oneLine(input.file)) return refuse('usage', 'name the spec file, so nothing was written')
	if (input.keep && input.reason !== undefined)
		return refuse('usage', 'keeping a spec file takes no reason, so nothing was written')
	if (input.reason !== undefined) {
		const problem = reasonProblem(input.reason)
		if (problem) return refuse('usage', `${problem}, so nothing was written`)
	}

	const reading = readProject(base)
	const fs = reading.fs
	const shown = (p: string): string => reading.shown(p)
	// UC27.1: the file does not exist, or is no spec file of the project.
	const given = resolve(cwd, input.file)
	const found = specFile(given)
	const abs = found === undefined ? undefined : resolve(found)
	if (abs === undefined || !reading.files.includes(abs))
		return refuse(
			'missing',
			`${input.file} is no spec file of the project${fs.exists(given) ? '' : ', it does not exist'}, so nothing was written`,
			{ item: input.file },
		)
	const rel = shown(abs)
	// UC27.12, R547: the project's root project spec is never removed; this comes before R418 and R494 look at it.
	if (isProjectSpecName(basename(abs)) && dirname(abs) === join(base, '.agents', 'spec'))
		return refuse('root', `${rel} is the project's root project spec, which no removal takes, so nothing was written`, {
			item: rel,
		})
	const before = reading.text(abs)
	const mark = removalMark(reading.doc(abs).front)
	const record = recordFileOf(abs)
	const recordBefore = fs.isFile(record) ? fs.read(record) : undefined
	const lead = input.record !== undefined ? `${input.record.trim()} ` : ''
	const commit = (edits: Edit[]) => commitEdits(base, edits, options)
	const fail = (c: Extract<ReturnType<typeof commitEdits>, { ok: false }>): SpecRemoved =>
		refuse(c.reason, c.message, {
			...(c.problems ? { problems: c.problems } : {}),
			...(c.written ? { written: c.written } : {}),
		})

	// R496: the agent keeps a spec file marked to be removed.
	if (input.keep) {
		if (mark === undefined) return refuse('not-marked', `${rel} is not marked to be removed, so nothing was written`)
		const next = withRemovalMark(before, undefined)
		if (!next.ok) return refuse('form', `${rel}: ${next.message}, so nothing was written`)
		const c = commit([
			{ path: abs, before, after: next.text },
			{
				path: record,
				before: recordBefore,
				after: withParagraph(
					recordBefore,
					abs,
					basename(abs),
					`${lead}Kept through the command: the mark metadata.sdd.removing: ${mark} is removed.`,
				),
			},
		])
		if (!c.ok) return fail(c)
		return {
			done: true,
			action: 'kept',
			file: rel,
			removed: [],
			entries: [],
			record: shown(record),
			files: c.files,
			registry: c.registry,
		}
	}

	// UC27.5, R418: a project spec's `spec.md` whose folder holds project specs nested below it.
	const design = isProjectSpecName(basename(abs))
	const folder = dirname(abs)
	if (design) {
		const nested = reading.files.filter((f) => f !== abs && isProjectSpecName(basename(f)) && inside(folder, f))
		if (nested.length > 0)
			return refuse(
				'nested',
				`${rel} holds ${nested.map(shown).join(', ')} nested below it, so remove or move each one first, and nothing was written`,
				{ item: nested.map(shown).join(', ') },
			)
	}

	// The records removed with the file: its changes, realization, and verdict files (R381).
	// held.spec.md E12: what the spec held for a code spec goes with it, or nothing could ever release it.
	const records = [
		record,
		verdictsOf(abs),
		design ? join(folder, 'realization.md') : undefined,
		design ? join(folder, HELD) : undefined,
	]
		.filter((f): f is string => f !== undefined)
		.filter((f) => fs.isFile(f))
	const withFile = new Set([abs, ...records.map((f) => resolve(f))])

	// What names the file or cites it from outside the records removed with it (UC27.2, UC27.9).
	const entries: { file: string; record: RecordName; key: string; reference: string; line: number }[] = []
	for (const f of reading.files) {
		if (withFile.has(f)) continue
		const held = readEntries(reading.doc(f).front)
		const lines = reading.text(f).split('\n')
		for (const r of RECORDS)
			for (const [key, reference] of held[r]) {
				if (isUrl(reference) || reading.ctx.resolver.fileOf(reference, f) !== abs) continue
				entries.push({ file: shown(f), record: r, key, reference, line: entryLine(lines, key, r) })
			}
	}
	const keyCiters: Citer[] = []
	const seen = new Set<string>()
	for (const e of entries) {
		const f = resolve(base, e.file)
		for (const c of keyCitersOf(reading, f, e.key))
			for (const it of c.items) {
				keyCiters.push({ kind: 'key-item', file: e.file, line: c.index + 1, item: it.item })
				seen.add(`${e.file}:${c.index + 1}:${it.item}`)
			}
		for (const t of keyTestCitesOf(reading, f, e.key)) {
			keyCiters.push({ kind: 'test-name', file: shown(t.file), line: t.index + 1, item: t.name })
			seen.add(`${shown(t.file)}:${t.index + 1}:${t.name}`)
		}
	}
	const statementCiters: Citer[] = []
	for (const id of [...(reading.defined.get(rel) ?? [])].sort()) {
		for (const c of citersOf(reading, abs, id, -1))
			if (!withFile.has(c.abs))
				for (const it of c.items) {
					if (seen.has(`${shown(c.abs)}:${c.index + 1}:${it.item}`)) continue
					statementCiters.push({
						kind: 'statement',
						file: shown(c.abs),
						line: c.index + 1,
						item: `${id} (sdd.${it.list} ${it.item} of ${c.label})`,
					})
				}
		for (const t of testCitesOf(reading, abs, id))
			if (!seen.has(`${shown(t.file)}:${t.index + 1}:${t.name}`))
				statementCiters.push({
					kind: 'test-name',
					file: shown(t.file),
					line: t.index + 1,
					item: `${id} (test name ${t.name})`,
				})
	}
	const entryCiters: Citer[] = entries.map((e) => ({
		kind: 'entry',
		file: e.file,
		line: e.line,
		item: `${e.record}: ${e.key}: ${e.reference}`,
	}))
	const citers = [...entryCiters, ...keyCiters, ...statementCiters]

	// UC27.9: an entry names the file and it is not marked: mark it, naming each entry and citer.
	if (mark === undefined && entries.length > 0) {
		if (input.reason === undefined)
			return refuse(
				'usage',
				`${rel} is named by ${named(citers)}; give the reason it is to be removed, which marks it, so nothing was written`,
				{ citers },
			)
		const reason = input.reason.trim()
		const next = withRemovalMark(before, reason)
		if (!next.ok) return refuse('form', `${rel}: ${next.message}, so nothing was written`)
		const c = commit([
			{ path: abs, before, after: next.text },
			{
				path: record,
				before: recordBefore,
				after: withParagraph(
					recordBefore,
					abs,
					basename(abs),
					`${lead}Marked to be removed through the command (metadata.sdd.removing: ${reason}); named by ${named(citers)}.`,
				),
			},
		])
		if (!c.ok) return fail(c)
		return {
			done: true,
			action: 'marked',
			file: rel,
			reason,
			citers,
			next: `${citers.length > entries.length ? 'the file is not removed yet: once no item cites it' : 'the file is not removed yet'}, run remove-spec on it again, which removes it and drops each entry that names it`,
			removed: [],
			entries: [],
			record: shown(record),
			files: c.files,
			registry: c.registry,
		}
	}

	// UC27.2, UC27.10: a citer of a statement, or an item that cites through an entry's key, blocks the removal; a marked file stays marked.
	const blocking = mark === undefined ? statementCiters : [...keyCiters, ...statementCiters]
	if (blocking.length > 0)
		return refuse(
			'cited',
			`${rel} is still cited by ${named(blocking)}; repair each citer, so nothing was written${mark === undefined ? '' : ' and the file stays marked'}`,
			{ citers: blocking },
		)

	// The removal: the file and its records, the parent's row, and each entry that names it (R381, R495).
	const cur = new Map<string, string | null>()
	const text = (p: string): string => (cur.has(p) ? (cur.get(p) as string) : fs.read(p))
	for (const f of withFile) cur.set(f, null)
	const originals = new Map<string, string | undefined>()
	for (const f of withFile) originals.set(f, fs.read(f))
	let table: { file: string; lost: boolean } | undefined
	const specRoot = join(base, '.agents', 'spec')
	if (design && inside(specRoot, folder)) {
		const parent = projectSpecFileIn(dirname(folder), fs.isFile)
		if (parent !== undefined && reading.files.includes(resolve(parent))) {
			const found = findChildRow(text(parent), dirname(parent), abs)
			if (found) {
				const taken = withoutChildRow(text(parent), found)
				cur.set(parent, taken.text)
				table = { file: shown(parent), lost: taken.lost }
			}
		}
	}
	for (const e of entries) {
		const f = resolve(base, e.file)
		const next = removeEntry(text(f), e.record, e.key)
		if (!next.ok) return refuse('form', `${e.file}: ${next.message}, so nothing was written`)
		cur.set(f, next.text)
	}
	const edits: Edit[] = []
	for (const [path, after] of cur)
		edits.push({ path, before: originals.has(path) ? originals.get(path) : fs.read(path), after })
	const c = commit(edits)
	if (!c.ok) return fail(c)
	return {
		done: true,
		action: 'removed',
		file: rel,
		removed: [...withFile].map(shown),
		entries: entries.map(({ line: _line, ...e }) => e),
		...(table ? { table } : {}),
		files: c.files,
		registry: c.registry,
	}
}
