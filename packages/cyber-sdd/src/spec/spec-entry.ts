// The command that changes a spec file's keyed records (spec-integrity UC32, R320, R364, R387, R391, R446, R465, R466,
// R467, R468, R469, R497, R498, R503, R504, R507, R509, R513, R514, R515, R518): it adds an entry to `implements:`,
// `imports:`, or `sources:`, removes one, gives one a new key, or moves one from `implements:` to `imports:` or back. A new
// key replaces the old one in each item that cites through it, in every reference list of the spec file and in the test
// names of the test files it lists, each citing statement getting a record paragraph. The change goes through the write
// step, which checks the set whole and writes it with the registry, or writes nothing.
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { parse as parseYaml } from 'yaml'
import { esc, headingOf, itemThroughKey, keyCitersOf, keyTestCitesOf } from './citers.js'
import { type CommitReason, commitEdits } from './commit.js'
import { recordFileOf } from './create.js'
import { isKey, readEntries } from './entries.js'
import { namesParent } from './integrity.js'
import { isProjectSpecName, read, specFile } from './markdown.js'
import { withParagraph } from './paragraph.js'
import { readProject } from './reading.js'
import {
	addEntry,
	deriveKey,
	heldKeys,
	isUrl,
	KeyCollision,
	keyLists,
	type RecordName,
	removeEntry,
	renameEntry,
} from './refwrite.js'
import { specFiles } from './resolve.js'
import { rewriteCite } from './rewrite-cites.js'
import type { Edit, WriteOptions } from './write.js'

const RECORDS = ['implements', 'imports', 'sources'] as const
/** The records a file is declared once across (R504, UC24.13): `sources:` is not one of them. */
const FILE_RECORDS = ['implements', 'imports'] as const

export type EntryChange =
	/** Adds an entry to a record: its reference, a path read from the spec file's folder or a URL, and its key, or none for the command to derive (R498). */
	| { action: 'add'; into: RecordName; reference: string; key?: string }
	| { action: 'remove'; key: string }
	| { action: 'rekey'; key: string; newKey: string }
	/** Moves an entry from `implements:` to `imports:` or back, whichever holds it. */
	| { action: 'move'; key: string }
	/** Writes each record that is a list (the form before the keyed one) as a keyed record, with the keys R498 derives (R446, R498, R504). */
	| { action: 'key' }

export type EntryInput = EntryChange & {
	/** The spec file, or the folder of a project spec; a path read from `cwd`. */
	file: string
	/** The folder `file` is read from; the working directory by default. */
	cwd?: string
	/** The source and the evidence of the change, which opens each record paragraph the command writes. */
	record?: string
}

type Reason =
	| 'usage'
	| 'missing-file'
	| 'missing-entry'
	| 'key'
	| 'key-in-use'
	| 'key-collision'
	| 'unchanged'
	| 'absolute'
	| 'outside'
	| 'missing-reference'
	| 'not-spec'
	| 'duplicate-file'
	| 'parent'
	| 'realization'
	| 'cited'
	| 'form'
	| CommitReason

export type EntryChanged =
	| {
			done: true
			action: EntryChange['action']
			/** The spec file, relative to the project. */
			file: string
			/** The key the entry has afterwards. */
			key: string
			/** The record the entry is in afterwards. */
			record: RecordName
			/** The record it was in before, for a move or a re-key. */
			from?: RecordName
			reference: string
			/** Whether the command derived the key (R498). */
			derived?: boolean
			/** For `key`: each entry written, its key and whether the key was the one an `imports:` entry for the file held already (that entry is dropped, R504). */
			keyed?: { record: RecordName; key: string; reference: string; adopted: boolean }[]
			/** The items the command rewrote to the new key. */
			rewritten: { file: string; line: number; list: string; from: string; to: string }[]
			files: string[]
			registry: string
	  }
	| {
			done: false
			reason: Reason
			message: string
			/** The key, reference, or entry a refusal names. */
			item?: string
			/** The items that cite through the key of an entry to remove, each with its file and line (UC32.2). */
			citers?: { file: string; line: number; item: string }[]
			/** The files written before a failure in the writes themselves, which is not undone (R320). */
			written?: string[]
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const refuse = (
	reason: Reason,
	message: string,
	more: Partial<Extract<EntryChanged, { done: false }>> = {},
): EntryChanged => ({ done: false, reason, message, ...more })

const oneLine = (s: string | undefined): s is string => s !== undefined && s.trim() !== '' && !/[\r\n]/.test(s)

/** Changes a spec file's `implements:`, `imports:`, or `sources:` record, or refuses and writes nothing (UC32). */
export function changeEntry(root: string, input: EntryInput, options: WriteOptions = {}): EntryChanged {
	try {
		return change(root, input, options)
	} catch (e) {
		// R498: the keys derived for the entries equal one another entry holds or would derive; none is derived.
		if (e instanceof KeyCollision) return refuse('key-collision', `${e.message}, so nothing was written`)
		throw e
	}
}

function change(root: string, input: EntryInput, options: WriteOptions): EntryChanged {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const legacy = options.legacy ?? true
	if (!oneLine(input.file)) return refuse('usage', 'name the spec file, so nothing was written')

	const reading = readProject(base, { legacy })
	const shown = (p: string): string => reading.shown(p)
	const given = resolve(cwd, input.file)
	const abs = specFile(given)
	// UC32.3: the spec file does not exist.
	if (abs === undefined || !reading.files.includes(resolve(abs)))
		return refuse(
			'missing-file',
			`${input.file} is no spec file of the project${existsSync(given) ? '' : ', it does not exist'}, so nothing was written`,
			{ item: input.file },
		)
	const rel = shown(abs)
	const before = reading.fs.read(abs)
	const entries = readEntries(read(before).front)
	const recordOfKey = (key: string): RecordName | undefined => RECORDS.find((r) => entries[r].has(key))
	const taken = heldKeys(entries)
	const here = dirname(abs)
	const lead = input.record !== undefined ? `${input.record.trim()} ` : ''
	/** UC32.11: the entry of a realization's `implements:` that declares the project spec beside it. */
	const declaresProjectSpec = (ref: string): boolean =>
		basename(abs) === 'realization.md' &&
		!isUrl(ref) &&
		isProjectSpecName(basename(resolve(here, ref))) &&
		dirname(resolve(here, ref)) === here
	/** The file a path reference names, read from the spec file's folder (R435) or the home folder (R500). */
	const targetOf = (ref: string): string => (ref.startsWith('~/') ? join(homedir(), ref.slice(2)) : resolve(here, ref))
	const named = (key: string): string => `${key}: ${entries[recordOfKey(key) as RecordName].get(key)}`
	const missing = (key: string, where: string): EntryChanged =>
		refuse('missing-entry', `${rel} declares no entry ${key} in ${where}, so nothing was written`, { item: key })

	let after: string
	let key: string
	let record: RecordName
	let from: RecordName | undefined
	let reference: string
	let derived: boolean | undefined
	let keyed: Extract<EntryChanged, { done: true }>['keyed']
	const edits: Edit[] = []
	const rewritten: Extract<EntryChanged, { done: true }>['rewritten'] = []

	if (input.action === 'add') {
		const into = input.into
		if (!RECORDS.includes(into)) return refuse('usage', `${into} is no record, so nothing was written`)
		if (!oneLine(input.reference)) return refuse('usage', 'name the reference of the entry, so nothing was written')
		let ref = input.reference.trim()
		if (input.key !== undefined) {
			// UC32.1, UC32.4: a key that breaks the key rule, or one the file declares already.
			if (!isKey(input.key))
				return refuse('key', `the key ${input.key} breaks the key rule (R446), so nothing was written`, {
					item: input.key,
				})
			if (taken.has(input.key))
				return refuse(
					'key-in-use',
					`the key ${input.key} is declared in ${rel} already (${named(input.key)}), and a key is unique across the three records (R503), so nothing was written`,
					{ item: input.key },
				)
		}
		// UC32.5: a reference that is valid for its record; a URL is checked by its form (R514).
		if (!isUrl(ref)) {
			if (ref.startsWith('/'))
				return refuse(
					'absolute',
					`${ref} is an absolute path, which no reference takes (R500), so nothing was written`,
					{
						item: ref,
					},
				)
			if (!/^(?:\.{1,2}\/|~\/)/.test(ref)) ref = `./${ref}`
			const why = reading.ctx.resolver.entryWhy(ref, abs)
			if (why !== undefined)
				return refuse(
					/leaves the project/.test(why) ? 'outside' : /is no file/.test(why) ? 'missing-reference' : 'form',
					`${why}, so nothing was written`,
					{ item: ref },
				)
			const target = targetOf(ref)
			if (into === 'implements' && !specFiles(base, reading.fs).some((s) => resolve(s) === target))
				return refuse('not-spec', `${ref} is no spec file, which an implements: entry names, so nothing was written`, {
					item: ref,
				})
			// UC32.9: the file is declared already in `implements:` or `imports:`, under any key.
			for (const r of FILE_RECORDS)
				if (into !== 'sources')
					for (const [k, other] of entries[r]) {
						if (!isUrl(other) && targetOf(other) === target)
							return refuse(
								'duplicate-file',
								`${ref} is declared in ${rel} already (${r}: ${k}: ${other}), and a file is declared once (R504), so nothing was written`,
								{ item: `${k}: ${other}` },
							)
					}
			// R509: a project spec's entry for its parent is not added to its `implements:`.
			if (into === 'implements' && namesParent(abs, ref, reading.fs.isFile))
				return refuse(
					'parent',
					`${ref} is the parent of ${rel}, and a child project spec's entry for its parent is declared in imports: (R509), so nothing was written`,
					{ item: ref },
				)
		} else
			for (const r of FILE_RECORDS)
				if (into !== 'sources')
					for (const [k, other] of entries[r])
						if (other === ref)
							return refuse(
								'duplicate-file',
								`${ref} is declared in ${rel} already (${r}: ${k}: ${other}), and a file is declared once (R504), so nothing was written`,
								{ item: `${k}: ${other}` },
							)
		derived = input.key === undefined
		key = input.key ?? deriveKey(isUrl(ref) ? { url: ref } : { file: targetOf(ref), root: base }, taken)
		const next = addEntry(before, into, key, ref)
		if (!next.ok) return refuse('form', `${rel}: ${next.message}, so nothing was written`)
		after = next.text
		record = into
		reference = ref
	} else if (input.action === 'remove') {
		key = input.key
		const r = recordOfKey(key)
		if (r === undefined) return missing(key, 'implements:, imports:, or sources:')
		reference = entries[r].get(key) as string
		if (r === 'implements' && declaresProjectSpec(reference))
			return refuse(
				'realization',
				`${key} declares the project spec beside ${rel}, which its implements: keeps (R515), so nothing was written`,
				{ item: key },
			)
		// UC32.2: an item cites through the key, in a reference list of the file or in a test name.
		const citers = keyCitersOf(reading, abs, key).flatMap((c) =>
			c.items.map((i) => ({ file: rel, line: c.index + 1, item: i.item })),
		)
		for (const t of keyTestCitesOf(reading, abs, key))
			citers.push({ file: shown(t.file), line: t.index + 1, item: t.name })
		if (citers.length > 0)
			return refuse(
				'cited',
				`${key} is cited by ${citers.map((c) => `${c.file}:${c.line} (${c.item})`).join(', ')}; rewrite each first, so nothing was written`,
				{ item: key, citers },
			)
		const next = removeEntry(before, r, key)
		if (!next.ok) return refuse('form', `${rel}: ${next.message}, so nothing was written`)
		after = next.text
		record = r
	} else if (input.action === 'move') {
		key = input.key
		const r = recordOfKey(key)
		if (r === undefined || r === 'sources') return missing(key, 'implements: or imports:')
		reference = entries[r].get(key) as string
		const to: RecordName = r === 'implements' ? 'imports' : 'implements'
		if (r === 'implements' && declaresProjectSpec(reference))
			return refuse(
				'realization',
				`${key} declares the project spec beside ${rel}, which its implements: keeps (R515), so nothing was written`,
				{ item: key },
			)
		if (to === 'implements' && !isUrl(reference) && namesParent(abs, reference, reading.fs.isFile))
			return refuse(
				'parent',
				`${key} names the parent of ${rel}, and a child project spec's entry for its parent is not moved to implements: (R509), so nothing was written`,
				{ item: key },
			)
		const removed = removeEntry(before, r, key)
		if (!removed.ok) return refuse('form', `${rel}: ${removed.message}, so nothing was written`)
		const next = addEntry(removed.text, to, key, reference)
		if (!next.ok) return refuse('form', `${rel}: ${next.message}, so nothing was written`)
		after = next.text
		record = to
		from = r
	} else if (input.action === 'rekey') {
		const old = input.key
		const r = recordOfKey(old)
		if (r === undefined) return missing(old, 'implements:, imports:, or sources:')
		const to = input.newKey
		if (!oneLine(to) || !isKey(to))
			return refuse('key', `the key ${to ?? ''} breaks the key rule (R446), so nothing was written`, { item: to })
		if (to === old)
			return refuse('unchanged', `${old} is the key of the entry already, so nothing was changed`, { item: old })
		if (taken.has(to))
			return refuse(
				'key-in-use',
				`the key ${to} is declared in ${rel} already (${named(to)}), and a key is unique across the three records (R503), so nothing was written`,
				{ item: to },
			)
		reference = entries[r].get(old) as string
		const renamed = renameEntry(before, r, old, to)
		if (!renamed.ok) return refuse('form', `${rel}: ${renamed.message}, so nothing was written`)
		after = renamed.text
		key = to
		record = r
		from = r
		// The front matter is written again, so each line of the body moves by the lines the front gained or lost.
		const delta = after.split('\n').length - before.split('\n').length
		const lines = after.split('\n')
		const records = new Map<string, string | undefined>()
		for (const c of keyCitersOf(reading, abs, old)) {
			const r = rewriteCite(reading, abs, c.index, lines, delta, `${rel}:${c.index + 1}`, (_, a) => {
				if (!itemThroughKey(a, old)) return false
				if (a.kind === 'ids') a.q = to
				else if (a.kind === 'source') a.source = `${to}${a.source.slice(old.length)}`
				else a.raw = `${to}${a.raw.trim().slice(old.length)}`
				return true
			})
			if (!r.ok) return refuse('form', `${r.message}, so nothing was written`)
			for (const x of r.changes) rewritten.push({ file: rel, line: c.index + 1, ...x })
			// R282: the citing statement's record entry names the old item and the new one.
			const file = recordFileOf(abs)
			if (!records.has(file)) records.set(file, existsSync(file) ? readFileSync(file, 'utf8') : undefined)
			records.set(
				file,
				withParagraph(
					records.get(file),
					abs,
					headingOf(reading, abs, c),
					`${lead}The key ${old} was changed through the command to ${to} (${rel}): ${r.changes.map((x) => `${x.list} ${x.from} became ${x.to}`).join('; ')}.`,
				),
			)
		}
		after = lines.join('\n')
		// The test names of the test files a code spec lists (R387).
		const tests = new Map<string, string[]>()
		const pattern = new RegExp(`(?<![\\w.#/-])${esc(old)}#(?=[A-Z{])`, 'g')
		for (const t of keyTestCitesOf(reading, abs, old)) {
			const file = tests.get(t.file) ?? reading.fs.read(t.file).split('\n')
			tests.set(t.file, file)
			file[t.index] = (file[t.index] as string).replaceAll(t.name, t.name.replace(pattern, `${to}#`))
			rewritten.push({ file: shown(t.file), line: t.index + 1, list: 'test name', from: `${old}#`, to: `${to}#` })
		}
		for (const [file, lines2] of tests)
			edits.push({ path: file, before: reading.fs.read(file), after: lines2.join('\n') })
		for (const [file, text] of records)
			if (text !== undefined)
				edits.push({ path: file, before: existsSync(file) ? readFileSync(file, 'utf8') : undefined, after: text })
	} else if (input.action === 'key') {
		let data: unknown
		try {
			data = parseYaml(read(before).front ?? '')
		} catch {
			data = undefined
		}
		const listed = RECORDS.filter((r) => Array.isArray((data as Record<string, unknown> | null)?.[r]))
		if (listed.length === 0)
			return refuse('unchanged', `${rel} holds no record written as a list, so nothing was changed`, { item: rel })
		const keys: Partial<Record<RecordName, { reference: string; key: string }[]>> = {}
		const names = new Map(taken)
		const drop: string[] = []
		keyed = []
		for (const r of listed) {
			const items = (data as Record<string, unknown[]>)[r] as unknown[]
			const out: { reference: string; key: string }[] = []
			for (const item of items) {
				if (typeof item !== 'string' || !oneLine(item))
					return refuse('form', `${rel}: an entry of \`${r}:\` is no reference, so nothing was written`, {
						item: String(item),
					})
				const ref = item.trim()
				const same = (other: string): boolean =>
					isUrl(ref) || isUrl(other) ? ref === other : targetOf(ref) === targetOf(other)
				// R504: a file `imports:` declares already keeps its key in `implements:`, and its `imports:` entry goes.
				const held =
					r === 'implements' ? [...entries.imports].find(([k, other]) => !drop.includes(k) && same(other)) : undefined
				const k = held?.[0] ?? deriveKey(isUrl(ref) ? { url: ref } : { file: targetOf(ref), root: base }, names)
				names.set(k, ref)
				if (held) drop.push(k)
				out.push({ reference: ref, key: k })
				keyed.push({ record: r, key: k, reference: ref, adopted: held !== undefined })
			}
			keys[r] = out
		}
		const next = keyLists(before, keys, drop)
		if (!next.ok) return refuse('form', `${rel}: ${next.message}, so nothing was written`)
		after = next.text
		key = keyed.map((e) => e.key).join(', ')
		record = listed[0] as RecordName
		reference = (keyed[0] as { reference: string }).reference
	} else return refuse('usage', 'the change is add, remove, rekey, move, or key, so nothing was written')

	edits.unshift({ path: abs, before, after })
	const w = commitEdits(base, edits, options)
	if (!w.ok)
		return refuse(w.reason, w.message, {
			...(w.problems ? { problems: w.problems } : {}),
			...(w.written ? { written: w.written } : {}),
		})
	return {
		done: true,
		action: input.action,
		file: rel,
		key,
		record,
		...(from !== undefined ? { from } : {}),
		reference,
		...(derived !== undefined ? { derived } : {}),
		...(keyed !== undefined ? { keyed } : {}),
		rewritten,
		files: w.files,
		registry: w.registry,
	}
}
