// The command that updates a statement (spec-integrity UC20, R310, R311, R312, R313, R314, R343, R348, R402, R471, R486, R492,
// R493, R512, R518, R519): its text, its state, an item of one of its reference lists, or an item of its `sdd.decided-by`
// list, through the write step, which checks the set whole and writes it with the registry or writes nothing. It judges
// nothing the agent decides (R343): it carries the change out as told when the graph stays valid. It is not the registry's
// update (`update.ts`), which brings the registry up to date.
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { commitEdits } from './commit.js'
import { recordFileOf } from './create.js'
import { type RecordName, readEntries } from './entries.js'
import { overlay } from './files.js'
import { type Atom, declaredOf, itemOf, render, atomOf as sharedAtomOf } from './list-items.js'
import { locate } from './locate.js'
import { type Doc, isAnnotationComment, read, specFile } from './markdown.js'
import { withParagraph } from './paragraph.js'
import { readProject } from './reading.js'
import { entryBody } from './record-entries.js'
import { type Ctx, expandRange, member } from './reference.js'
import { addGivenEntries, type Prepared, prepareReferences } from './refwrite.js'
import { reminder } from './reminder.js'
import {
	indentOf,
	isFieldLine,
	isHeadingStatement,
	isSettled,
	isStateLine,
	isStatementLine,
	migratedBy,
	parseAt,
	parseStatement,
	statementSpan,
	withLabel,
	writeAnnotation,
} from './statement.js'
import { plainHeadings } from './use-case-form.js'
import type { Edit, WriteOptions } from './write.js'

export interface UpdateInput {
	/**
	 * The statement, named as R493 says: `<path>#<ID>` with a shell path, or a bare ID; a use case's field bullet as
	 * `<path>#<UC ID> <Field>` or `<UC ID> <Field>`; a spec's outcome sentence by the path of its spec file (R402).
	 */
	statement: string
	/** The folder a path of `statement` is read from; the working directory by default. */
	cwd?: string
	/** The new text, with no state: one line. */
	text?: string
	/** The new state. */
	state?: string
	addFrom?: string[]
	removeFrom?: string[]
	addServes?: string[]
	removeServes?: string[]
	addDecidedBy?: string[]
	removeDecidedBy?: string[]
	/** The key and the URL of a file of another project an added reference goes through, when the citing file declares no key for it (R519). */
	entries?: { key: string; url: string }[]
	/** The new `sdd.why` of the statement, one line (E30). */
	why?: string
	/** The source and the evidence of the change: the paragraph of its record entry (record-entries step 3, R310). */
	record?: string
}

type Reason =
	| 'usage'
	| 'missing'
	| 'ambiguous'
	| 'key-name'
	| 'form'
	| 'unchanged'
	| 'not-carried'
	| 'already-carried'
	| 'overlap'
	| 'partial-range'
	| 'key-collision'
	| 'reference'
	| 'marked-reference'
	| 'marked-file'
	| 'entry'
	| 'registry'
	| 'changed'
	| 'write'
	| 'partial-write'

export type Updated =
	| {
			updated: true
			/** The statement's ID; none for a use case's field bullet or an outcome sentence (R402). */
			id?: string
			/** What the agent named, as the command read it: `<file>#<ID>`, `<file>#<UC ID> <Field>`, or the file. */
			address: string
			file: string
			line: number
			/** The record file of the statement, relative to the project, where its paragraph goes when one is added. */
			record: string
			/** What changed. */
			changes: string[]
			/** The entries added to the file's records (R473, R519). */
			entries: { record: string; key: string; reference: string }[]
			/** What the command wrote as given, and why (R529). */
			kept: string[]
			files: string[]
			registry: string
			/** Set when the statement's settled record entry now holds more than one paragraph: what to compact (E37). */
			compact?: string
			/** Set when the text of a project spec's statement changed: what is still to do before the writer returns. */
			next?: string
	  }
	| {
			updated: false
			reason: Reason
			message: string
			/** The statements a bare ID names, when it names several (UC20.14). */
			candidates?: { file: string; line: number }[]
			/** The item of the list a refusal names: the range, the ID, or the reference (R486, R492). */
			item?: string
			/** The files written before a failure in the writes themselves, which is not undone (R320). */
			written?: string[]
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const refuse = (
	reason: Reason,
	message: string,
	more: Partial<Extract<Updated, { updated: false }>> = {},
): Updated => ({ updated: false, reason, message, ...more })

const LISTS = ['from', 'serves', 'decided-by'] as const
const NAME = { from: 'sdd.from', serves: 'sdd.serves', 'decided-by': 'sdd.decided-by' } as const

/** What an item names: its file and the IDs it covers (a range's by its ends' level, held to the IDs the file declares, R490). */
interface Span {
	file?: string
	/** `R3` for an ID, `R1..R5` for a range. */
	key: string
	range: boolean
	ids: ReadonlySet<string>
	/** The item as written, for a message. */
	text: string
}

/**
 * Why a use case named `<path>#UC<n>` is no statement when its heading is plain (E33, spec-integrity R548): the message
 * that names the heading form of project-spec R199, or undefined when the name is no use case or its heading is not plain.
 */
function plainUseCase(name: string, cwd: string): string | undefined {
	const m = /^(.*)#(UC\d+)$/.exec(name.trim())
	if (!m || m[1] === '') return undefined
	const file = specFile(resolve(cwd, m[1] as string))
	if (!file?.endsWith('.spec.md') || !existsSync(file)) return undefined
	const heading = plainHeadings(read(readFileSync(file, 'utf8'))).find((h) => h.id === m[2])
	if (!heading) return undefined
	return `${m[2]} of ${name.slice(0, name.lastIndexOf('#'))} is written as a plain heading (line ${heading.line}), which is no statement: write it as "### **${m[2]}** — <title> (<actor IDs>)" with its annotation under it and its (<state>) on its own line after that (project-spec#R199); ${migratedBy('migrate --bold --use-cases')}, so nothing was written`
}

/** The index of the first line after the statement's own wrapped text (the same breaks `statementSpan` reads). */
function textEndOf(doc: Doc, i: number, limit: number): number {
	const first = doc.lines[i] as string
	const indent = indentOf(first)
	// A paragraph that opens with its state wraps at its own indent (E23), so only a heading, a list item or a table ends it.
	const paragraph = isStateLine(doc, i) && !/^\s*[-*+]\s/.test(first)
	let k = i + 1
	for (; k < limit; k++) {
		const next = doc.lines[k] as string
		if (doc.skip[k] || next.trim() === '' || isAnnotationComment(next)) break
		if (paragraph) {
			if (/^(#{1,6}\s|\s*([-*+]|\d+\.)\s|\|)/.test(next)) break
			continue
		}
		if (isStatementLine(next) || isFieldLine(next) || /^\s*([-*+]|\d+\.)\s/.test(next)) break
		if (indentOf(next) <= indent) break
	}
	return k
}

/** Updates a statement, or refuses and writes nothing (UC20). */
export function updateStatement(root: string, input: UpdateInput, options: WriteOptions = {}): Updated {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const adds = { from: input.addFrom ?? [], serves: input.addServes ?? [], 'decided-by': input.addDecidedBy ?? [] }
	const removes = {
		from: input.removeFrom ?? [],
		serves: input.removeServes ?? [],
		'decided-by': input.removeDecidedBy ?? [],
	}
	const listChange = LISTS.some((l) => adds[l].length + removes[l].length > 0)
	const recordOnly =
		input.text === undefined &&
		input.state === undefined &&
		input.why === undefined &&
		!listChange &&
		(input.entries ?? []).length === 0
	if (recordOnly && input.record === undefined)
		return refuse(
			'usage',
			'nothing to change: give the new text, the new state, the new why, or a reference or a decision to add or remove, or a record paragraph alone, so nothing was written',
		)
	if (recordOnly && input.record?.trim() === '')
		return refuse('usage', 'the record paragraph is empty, so nothing was written')
	if (input.why !== undefined && (input.why.trim() === '' || /[\r\n]/.test(input.why)))
		return refuse('usage', 'the new why is one line of text, so nothing was written')
	if (input.text !== undefined && /[\r\n]/.test(input.text))
		return refuse('form', 'the statement text is one line, so nothing was written')

	const reading = readProject(base)
	const found = locate(reading, base, input.statement, cwd)
	if (!found.ok) {
		const plain = plainUseCase(input.statement, cwd)
		if (found.reason === 'missing' && plain !== undefined) return refuse('form', plain)
		return refuse(found.reason, found.message, found.candidates ? { candidates: found.candidates } : {})
	}
	const at = found.at
	const abs = at.abs
	// A use case of a code spec takes its state from its field bullets, so none is set on it (E32, project-spec R305).
	const isUseCase = at.id !== undefined && /^UC\d+$/.test(at.id) && abs.endsWith('.spec.md')
	/** A use case of any spec, whose text is the title and actors after its state and dash (E31). */
	const isTitle = at.id !== undefined && /^UC\d+$/.test(at.id)
	if (isUseCase && input.state !== undefined)
		return refuse(
			'form',
			`${at.address}: the state of a use case of a code spec is derived from its field bullets, the lowest weight among those that carry one, and derived when none does (project-spec#R305), so it is not set; change a field bullet, so nothing was written`,
		)
	const before = readFileSync(abs, 'utf8')
	const shown = (p: string): string => reading.shown(p)
	const recordFile = recordFileOf(abs)
	const recordBefore = existsSync(recordFile) ? readFileSync(recordFile, 'utf8') : undefined
	// A record paragraph alone goes to the entry as given: the spec is left as it is, so the paragraph claims no change (E34).
	if (recordOnly) {
		const paragraph = (input.record as string).trim()
		const result = commitEdits(
			base,
			[
				{ path: abs, before, after: before },
				{ path: recordFile, before: recordBefore, after: withParagraph(recordBefore, abs, at.heading, paragraph) },
			],
			options,
		)
		if (!result.ok)
			return refuse(result.reason, result.message, {
				...(result.problems ? { problems: result.problems } : {}),
				...(result.written ? { written: result.written } : {}),
			})
		return {
			updated: true,
			...(at.id !== undefined ? { id: at.id } : {}),
			address: at.address,
			file: shown(abs),
			line: at.index + 1,
			record: shown(recordFile),
			changes: [],
			entries: [],
			kept: [],
			files: result.files,
			registry: result.registry,
			...compactHint(base, abs, recordFile, at.heading),
		}
	}

	// The entries the agent gives (R519, UC20.16), then each reference through its key (R472, R473).
	let text = before
	const addedEntries: { record: RecordName; key: string; reference: string }[] = []
	const kept: string[] = []
	const given = addGivenEntries(text, input.entries ?? [], {
		from: adds.from,
		serves: adds.serves,
		decidedBy: adds['decided-by'],
	})
	if (!given.ok)
		return refuse(
			given.reason,
			`${given.message}, so nothing was written`,
			given.item !== undefined ? { item: given.item } : {},
		)
	text = given.text
	addedEntries.push(...given.added)
	const prepare = (list: (typeof LISTS)[number], item: string, from: string): Prepared =>
		prepareReferences({
			file: abs,
			text: from,
			root: base,
			lists: {
				from: list === 'from' ? [item] : [],
				serves: list === 'serves' ? [item] : [],
				decidedBy: list === 'decided-by' ? [item] : [],
			},
		})
	const pick = (p: Extract<Prepared, { ok: true }>, list: (typeof LISTS)[number]): string =>
		(list === 'from' ? p.lists.from : list === 'serves' ? p.lists.serves : p.lists.decidedBy)[0] as string
	const normalizedAdds = { from: [] as string[], serves: [] as string[], 'decided-by': [] as string[] }
	for (const list of LISTS)
		for (const item of adds[list]) {
			const p = prepare(list, item, text)
			if (!p.ok)
				return refuse(p.collision ? 'key-collision' : 'reference', `${p.message}, so nothing was written`, { item })
			text = p.text
			addedEntries.push(...p.added)
			kept.push(...p.kept)
			normalizedAdds[list].push(pick(p, list))
		}
	// A removal names an item on its own, read as an add reads it; it adds no entry (UC20.2).
	const normalizedRemoves = { from: [] as string[], serves: [] as string[], 'decided-by': [] as string[] }
	// An item the list carries as written that no other form reads (a `../` path read from the package root, an old `parent R1`)
	// is removed as written, when the given text equals it exactly (UC20.2): read on its own from the citing file, it would name another file or none.
	const own = parseAt(read(before), at.index)
	const writtenItems = (list: (typeof LISTS)[number]): string[] =>
		!own.ok ? [] : list === 'from' ? own.from : list === 'serves' ? own.serves : own.decidedBy
	const entriesNow = declaredOf(readEntries(read(text).front))
	for (const list of LISTS)
		for (const item of removes[list]) {
			if (
				writtenItems(list).some((w) => w.trim() === item.trim()) &&
				sharedAtomOf(list, item.trim(), entriesNow).kind === 'opaque'
			) {
				normalizedRemoves[list].push(item.trim())
				continue
			}
			const p = prepare(list, item, text)
			if (!p.ok)
				return refuse(p.collision ? 'key-collision' : 'reference', `${p.message}, so nothing was written`, { item })
			normalizedRemoves[list].push(pick(p, list))
		}

	// The statement in the text with its entries: they only add lines to the front matter, above everything else.
	const offset = text.split('\n').length - before.split('\n').length
	const doc = read(text)
	const i = at.index + offset
	let parsed = parseAt(doc, i)
	// A heading with no annotation line is read with an empty one, which the update then writes (E33).
	if (!parsed.ok && isHeadingStatement(doc, i) && statementSpan(doc, i).annotation === undefined)
		parsed = parseStatement(statementSpan(doc, i).text, '<!-- ail -->', statementSpan(doc, i).state?.line)
	if (!parsed.ok)
		return refuse('form', `${at.address} is not a readable statement (${parsed.message}), so nothing was written`)
	const span = statementSpan(doc, i)
	let annotationAt = -1
	for (let k = i + 1; k < doc.lines.length; k++)
		if (isAnnotationComment(doc.lines[k] as string) && (doc.lines[k] as string).trim() === span.annotation) {
			annotationAt = k
			break
		}
	// A use case's heading with no annotation line is given one under it (E33): the line it is written on stands in for the annotation's.
	const bareHeading = annotationAt < 0 && isHeadingStatement(doc, i)
	if (bareHeading) annotationAt = i
	if (annotationAt < 0)
		return refuse('form', `${at.address} has no ail annotation line under it, so nothing was written`)

	// What the references name, read through the resolver over the text as it will be (R311, R437).
	const next = readProject(base, { fs: overlay(new Map([[abs, text]])) })
	const resolver = next.ctx.resolver
	const declared = declaredOf(readEntries(read(text).front))
	const declaredIds = (file: string): ReadonlySet<string> | undefined => next.defined.get(next.shown(file))
	const spanOf = (list: (typeof LISTS)[number], q: string, m: string): Span => {
		const item = itemOf(q, m)
		const names = resolver.names(item, abs, list as Ctx)
		const file = names[0] ? resolve(names[0].file) : undefined
		if (!file) return { key: item, range: false, ids: new Set(), text: item }
		const mm = member(m)
		if ('first' in mm) {
			const all = expandRange(mm.first, mm.last)
			const known = declaredIds(file)
			const ids = Array.isArray(all) ? all.filter((x) => known === undefined || known.has(x)) : [mm.first, mm.last]
			return { file, key: `${mm.first}..${mm.last}`, range: true, ids: new Set(ids), text: item }
		}
		return { file, key: 'id' in mm ? mm.id : m, range: false, ids: new Set('id' in mm ? [mm.id] : []), text: item }
	}
	const relation = (a: Span, b: Span): 'same' | 'overlap' | 'apart' => {
		if (a.file === undefined || b.file === undefined) return a.text === b.text ? 'same' : 'apart'
		if (a.file !== b.file) return 'apart'
		if (a.range === b.range && a.key === b.key) return 'same'
		for (const x of a.ids) if (b.ids.has(x)) return 'overlap'
		return 'apart'
	}
	const atomOf = (list: (typeof LISTS)[number], raw: string): Atom => sharedAtomOf(list, raw, declared)

	const itself = at.id === undefined ? undefined : { file: abs, id: at.id }
	const changes: string[] = []
	const lists = { from: parsed.from, serves: parsed.serves, 'decided-by': parsed.decidedBy }
	const out = { from: [] as string[], serves: [] as string[], 'decided-by': [] as string[] }
	for (const list of LISTS) {
		const atoms: Atom[] = lists[list].map((raw) => atomOf(list, raw))
		// Adds (R311, R348, R492, R482).
		for (const item of normalizedAdds[list]) {
			const cand = atomOf(list, item)
			if (cand.kind === 'opaque') {
				if (atoms.some((a) => a.kind === 'opaque' && a.raw.trim() === cand.raw.trim()))
					return refuse('already-carried', `${NAME[list]} already carries ${item}, so nothing was written`, { item })
				atoms.push(cand)
				changes.push(`added ${NAME[list]} ${item}`)
				continue
			}
			if (cand.kind === 'source') {
				const labels = cand.labels.length === 0 ? [undefined] : cand.labels
				for (const label of labels) {
					const same = atoms.filter(
						(a): a is Extract<Atom, { kind: 'source' }> => a.kind === 'source' && a.source === cand.source,
					)
					const carried = same.some((a) => (label === undefined ? a.labels.length === 0 : a.labels.includes(label)))
					const shownItem = label === undefined ? cand.source : `${cand.source} ${label}`
					if (carried)
						return refuse('already-carried', `${NAME[list]} already carries ${shownItem}, so nothing was written`, {
							item: shownItem,
						})
					const group = label === undefined ? undefined : same.find((a) => a.labels.length > 0)
					if (group && label !== undefined) {
						group.labels.push(label)
						group.touched = true
					} else
						atoms.push({
							kind: 'source',
							raw: '',
							source: cand.source,
							labels: label === undefined ? [] : [label],
							touched: true,
						})
					changes.push(`added ${NAME[list]} ${shownItem}`)
				}
				continue
			}
			for (const m of cand.members) {
				const s = spanOf(list, cand.q, m)
				if (itself && s.file === itself.file && (s.ids.has(itself.id) || s.key === itself.id))
					return refuse('reference', `${itemOf(cand.q, m)} names the statement itself, so nothing was written`, {
						item: itemOf(cand.q, m),
					})
				for (const a of atoms) {
					if (a.kind !== 'ids') continue
					for (const em of a.members) {
						const r = relation(spanOf(list, a.q, em), s)
						if (r === 'same')
							return refuse(
								'already-carried',
								`${NAME[list]} already carries ${itemOf(cand.q, m)} as ${itemOf(a.q, em)}, so nothing was written`,
								{ item: itemOf(a.q, em) },
							)
						if (r === 'overlap')
							return refuse(
								'overlap',
								`${itemOf(cand.q, m)} covers a statement the list already covers with ${itemOf(a.q, em)}, so nothing was written`,
								{ item: itemOf(a.q, em) },
							)
					}
				}
				const group =
					cand.q === ''
						? undefined
						: atoms.find((a): a is Extract<Atom, { kind: 'ids' }> => a.kind === 'ids' && a.q === cand.q)
				if (group) {
					group.members.push(m)
					group.touched = true
				} else atoms.push({ kind: 'ids', raw: '', q: cand.q, members: [m], touched: true })
				changes.push(`added ${NAME[list]} ${itemOf(cand.q, m)}`)
			}
		}
		// Removes (R312, R471, R486).
		for (const item of normalizedRemoves[list]) {
			const cand = atomOf(list, item)
			if (cand.kind === 'opaque') {
				const k = atoms.findIndex((a) => a.kind === 'opaque' && a.raw.trim() === cand.raw.trim())
				if (k < 0)
					return refuse('not-carried', `${NAME[list]} does not carry ${item}, so nothing was written`, { item })
				atoms.splice(k, 1)
				changes.push(`removed ${NAME[list]} ${item}`)
				continue
			}
			if (cand.kind === 'source') {
				const labels = cand.labels.length === 0 ? [undefined] : cand.labels
				for (const label of labels) {
					const shownItem = label === undefined ? cand.source : `${cand.source} ${label}`
					const k = atoms.findIndex(
						(a) =>
							a.kind === 'source' &&
							a.source === cand.source &&
							(label === undefined ? a.labels.length === 0 : a.labels.includes(label)),
					)
					const hit = atoms[k]
					if (k < 0 || hit?.kind !== 'source')
						return refuse('not-carried', `${NAME[list]} does not carry ${shownItem}, so nothing was written`, {
							item: shownItem,
						})
					if (label === undefined || hit.labels.length === 1) atoms.splice(k, 1)
					else {
						hit.labels = hit.labels.filter((l) => l !== label)
						hit.touched = true
					}
					changes.push(`removed ${NAME[list]} ${shownItem}`)
				}
				continue
			}
			for (const m of cand.members) {
				const s = spanOf(list, cand.q, m)
				let hit: { atom: Extract<Atom, { kind: 'ids' }>; at: number } | undefined
				for (const a of atoms) {
					if (a.kind !== 'ids') continue
					for (const [at2, em] of a.members.entries()) {
						const es = spanOf(list, a.q, em)
						const r = relation(es, s)
						// A range of the list that covers the reference in whole or in part, and is not that range as written (R486).
						if (r === 'overlap' && es.range)
							return refuse(
								'partial-range',
								`${itemOf(cand.q, m)} is covered in whole or in part by ${itemOf(a.q, em)}, which is not that range as written; the command does not guess a new range, so rewrite ${itemOf(a.q, em)} through update; nothing was written`,
								{ item: itemOf(a.q, em) },
							)
						if (r === 'same' && !hit) hit = { atom: a, at: at2 }
					}
				}
				if (!hit)
					return refuse('not-carried', `${NAME[list]} does not carry ${itemOf(cand.q, m)}, so nothing was written`, {
						item: itemOf(cand.q, m),
					})
				hit.atom.members.splice(hit.at, 1)
				hit.atom.touched = true
				if (hit.atom.members.length === 0) atoms.splice(atoms.indexOf(hit.atom), 1)
				changes.push(`removed ${NAME[list]} ${itemOf(cand.q, m)}`)
			}
		}
		out[list] = atoms.map(render)
	}

	// R535: a change asked for that the statement already holds refuses the whole call, naming it (UC20.17).
	const held = [
		input.text !== undefined &&
			(isTitle ? `— ${input.text.trim().replace(/^—\s*/, '')}` : input.text.trim()) === parsed.text &&
			'that text',
		input.state === parsed.state && `the state ${parsed.state}`,
		input.why !== undefined && input.why.trim() === parsed.why && 'that why',
	].filter((x): x is string => x !== false)
	if (held.length > 0)
		return refuse('unchanged', `${at.address} already holds ${held.join(' and ')}, so nothing was written`)

	// The line: the new text and state, or the statement as it is (UC20.3, R313).
	const lines = [...doc.lines]
	const indent = (doc.lines[i] as string).match(/^\s*/)?.[0] ?? ''
	const textEnd = textEndOf(doc, i, annotationAt)
	const newState = input.state ?? parsed.state
	const wanted = input.text?.trim()
	// A use case's text follows its state and its dash: the title and the actors, which the given text may begin with it (E31).
	const newText = wanted === undefined ? parsed.text : isTitle ? `— ${wanted.replace(/^—\s*/, '')}` : wanted
	let replacement: string[] = lines.slice(i, textEnd)
	const lineChanged = newState !== parsed.state || newText !== parsed.text
	// A use case's state stands on its own line under its heading (statement.spec.md E24), so a change of it leaves the heading.
	const stateAt = span.state?.index
	if (stateAt !== undefined) {
		if (newState !== parsed.state) {
			lines[stateAt] = (lines[stateAt] as string).replace(`(${parsed.state})`, `(${newState})`)
			changes.push(`state ${parsed.state} to ${newState}`)
		}
		if (newText !== parsed.text) {
			// The heading as far as its ID, then the text, which opens with its dash.
			replacement = [`${/^#{1,6}\s+\S+/.exec(doc.lines[i] as string)?.[0]} ${newText}`]
			changes.push('text')
		}
	} else if (lineChanged) {
		// The line is written with its ID in bold (E1).
		const first =
			parsed.id !== undefined ? withLabel(doc.lines[i] as string, parsed.id, parsed.id) : (doc.lines[i] as string)
		const lead =
			parsed.id !== undefined
				? (/^(\s*[-*+]\s+\S+)/.exec(first)?.[1] as string)
				: parsed.field !== undefined
					? (/^(\s*[-*+]\s+.+?)(?= \()/.exec(first)?.[1] as string)
					: (/^(\s*(?:[-*+]\s+)?)(?=\()/.exec(first)?.[1] as string)
		const sep = parsed.id !== undefined || parsed.field !== undefined ? ' ' : ''
		// The text as it is keeps its wrapped lines, and the state on the first line is the one thing that changes (E29).
		const head = `${lead}${sep}(${parsed.state})`
		replacement =
			newText === parsed.text && first.startsWith(head)
				? [`${lead}${sep}(${newState})${first.slice(head.length)}`, ...replacement.slice(1)]
				: [`${lead}${sep}(${newState}) ${newText}`]
		if (newState !== parsed.state) changes.push(`state ${parsed.state} to ${newState}`)
		if (newText !== parsed.text) changes.push('text')
	}
	const annotationNow = bareHeading ? '<!-- ail -->' : (doc.lines[annotationAt] as string).trim()
	const listsChanged = LISTS.some((l) => out[l].join('\0') !== lists[l].join('\0'))
	const newWhy = input.why === undefined ? parsed.why : input.why.trim()
	const whyChanged = newWhy !== parsed.why
	if (whyChanged) changes.push('why')
	let annotation = annotationNow
	if (listsChanged || whyChanged) {
		try {
			annotation = writeAnnotation({
				from: out.from,
				decidedBy: out['decided-by'],
				serves: out.serves,
				...(newWhy !== undefined ? { why: newWhy } : {}),
				...(parsed.removing !== undefined ? { removing: parsed.removing } : {}),
			})
		} catch (e) {
			return refuse('form', `${e instanceof Error ? e.message : String(e)}, so nothing was written`)
		}
	}
	// R313: the statement as it will be must read back as a statement.
	const check = parseStatement(
		replacement.map((l, k) => (k === 0 ? l.trimEnd() : l.trim())).join(' '),
		annotation,
		stateAt === undefined ? undefined : lines[stateAt],
	)
	if (!check.ok) return refuse('form', `${check.message}, so nothing was written`)
	if (changes.length === 0 && addedEntries.length === 0)
		return refuse('unchanged', `${at.address} already says that, so nothing was written`)
	lines.splice(
		i,
		annotationAt - i + 1,
		...replacement,
		...lines.slice(textEnd, annotationAt),
		...(bareHeading ? [''] : []),
		`${(doc.lines[annotationAt] as string).match(/^\s*/)?.[0] ?? indent}${annotation}`,
	)
	const after = lines.join('\n')

	// The record entry: the caller's record text, or with none the change of state or text (R310); a change of references
	// or of the why alone, with no record text, adds nothing.
	changes.sort((a, b) => Number(/^(?:state|text)/.test(b)) - Number(/^(?:state|text)/.test(a)))
	const named = changes.filter((c) => /^(?:state |text$)/.test(c))
	const paragraph =
		input.record?.trim() || (named.length > 0 ? `Updated through the command: ${named.join('; ')}.` : undefined)
	const edits: Edit[] = [{ path: abs, before, after }]
	if (paragraph !== undefined)
		edits.push({
			path: recordFile,
			before: recordBefore,
			after: withParagraph(recordBefore, abs, at.heading, paragraph),
		})
	const result = commitEdits(base, edits, options)
	if (!result.ok)
		return refuse(result.reason, result.message, {
			...(result.problems ? { problems: result.problems } : {}),
			...(result.written ? { written: result.written } : {}),
		})
	return {
		updated: true,
		...(changes.includes('text') ? reminder(abs) : {}),
		...(parsed.id !== undefined ? { id: parsed.id } : {}),
		address: at.address,
		file: shown(abs),
		line: after.split('\n').findIndex((l, k) => k >= i && l === (replacement[0] as string)) + 1,
		record: shown(recordFile),
		changes,
		entries: addedEntries,
		kept,
		files: result.files,
		registry: result.registry,
		...compactHint(base, abs, recordFile, at.heading),
	}
}

/**
 * The `compact` note of a result (E37, project-spec R292): the record entry the change went to holds more than one
 * paragraph, and the statement it is headed by is settled. A field bullet's entry is its use case's.
 */
function compactHint(base: string, abs: string, recordFile: string, heading: string): { compact?: string } {
	if (!existsSync(recordFile)) return {}
	const count = entryBody(readFileSync(recordFile, 'utf8'), heading)?.split(/\n\s*\n/).length ?? 0
	if (count < 2) return {}
	const reading = readProject(base)
	const found = locate(reading, base, `${abs}#${heading}`, base)
	if (!found.ok) return {}
	const parsed = parseAt(read(readFileSync(abs, 'utf8')), found.at.index)
	if (!parsed.ok || !isSettled(parsed.state)) return {}
	const name = `${reading.shown(abs)}#${heading}`
	return {
		compact: `the record entry of ${name} holds ${count} paragraphs; before you hand back, replace them with one: compact ${name} --record '<the paragraph>'`,
	}
}
