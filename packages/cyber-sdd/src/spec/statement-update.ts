// The command that updates a statement (spec-integrity UC20, R310, R311, R312, R313, R314, R343, R348, R402, R471, R486, R492,
// R493, R512, R518, R519): its text, its state, an item of one of its reference lists, or an item of its `sdd.decided-by`
// list, through the write step, which checks the set whole and writes it with the registry or writes nothing. It judges
// nothing the agent decides (R343): it carries the change out as told when the graph stays valid. It is not the registry's
// update (`update.ts`), which brings the registry up to date.
import { existsSync, readFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { recordFileOf } from './create.js'
import { type Entries, isKey, readEntries } from './entries.js'
import { overlay } from './files.js'
import { type Doc, isAnnotationComment, read, specFile } from './markdown.js'
import { type Reading, readProject } from './reading.js'
import { type Ctx, classify, type DeclaredKeys, expandRange, type Member, member } from './reference.js'
import { addEntry, isUrl, labelsOf, type Prepared, prepareReferences, SOURCE } from './refwrite.js'
import {
	indentOf,
	isFieldLine,
	isHeadingStatement,
	isStateLine,
	isStatementLine,
	parseAt,
	parseStatement,
	statementSpan,
	writeAnnotation,
} from './statement.js'
import { type Edit, WriteFailure, type WriteOptions, type Written, writeEdits } from './write.js'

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
	/** The source and the evidence of the change, which opens the paragraph of its record entry (record-entries step 3). */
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
	| 'reference'
	| 'marked-reference'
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
			/** The record file the paragraph went to, relative to the project. */
			record: string
			/** What changed, as the record paragraph says it. */
			changes: string[]
			/** The entries added to the file's records (R473, R519). */
			entries: { record: string; key: string; reference: string }[]
			/** What the command wrote as given, and why (R529). */
			kept: string[]
			files: string[]
			registry: string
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

type Atom =
	/** An item of a list that names IDs: bare, or through a qualifier, as `ctl#{E60, E61}`. */
	| { kind: 'ids'; raw: string; q: string; members: string[]; touched: boolean }
	/** A `sdd.decided-by` source with its labels. */
	| { kind: 'source'; raw: string; source: string; labels: string[]; touched: boolean }
	/** Any other item: a key alone, a URL, a commit, a wildcard, an item that names no statement. */
	| { kind: 'opaque'; raw: string }

const written = (m: Member): string => ('id' in m ? m.id : 'first' in m ? `${m.first}..${m.last}` : m.bad)
const isRange = (m: string): boolean => m.includes('..')
const itemOf = (q: string, m: string): string => (q === '' ? m : isRange(m) ? `${q}#{${m}}` : `${q}#${m}`)

/** The item as it is written back: the members of a qualifier as one braced group, one alone without braces unless it is a range (R481, R482). */
const render = (a: Atom): string => {
	if (a.kind === 'opaque') return a.raw
	if (!a.touched) return a.raw
	if (a.kind === 'source')
		return a.labels.length === 0
			? a.source
			: `${a.source} ${a.labels.length === 1 ? a.labels[0] : `{${a.labels.join(', ')}}`}`
	return a.members.length === 1 && !isRange(a.members[0] as string)
		? itemOf(a.q, a.members[0] as string)
		: a.q === ''
			? (a.members[0] as string)
			: `${a.q}#{${a.members.join(', ')}}`
}

/** The record file's text with a paragraph added to the entry of an ID, the entry made when there is none (record-entries steps 2, 3). */
function withParagraph(before: string | undefined, file: string, heading: string, paragraph: string): string {
	const base = before ?? `# Changes\n\nThe record of the statements of \`${basename(file)}\`.\n`
	const lines = base.split('\n')
	const at = lines.findIndex((l) => l.trim() === `## ${heading}`)
	if (at < 0) return `${base.trimEnd()}\n\n## ${heading}\n\n${paragraph}\n`
	let end = lines.length
	for (let k = at + 1; k < lines.length; k++)
		if (/^#{1,2}\s/.test(lines[k] as string)) {
			end = k
			break
		}
	let last = end
	while (last > at + 1 && (lines[last - 1] as string).trim() === '') last--
	const tail = lines.slice(end)
	return [...lines.slice(0, last), '', paragraph, ...(tail.length > 0 ? ['', ...tail] : [''])].join('\n')
}

interface Located {
	abs: string
	/** The index of the statement's first line in the file as it was read. */
	index: number
	id?: string
	/** The field label of a use case's field bullet. */
	field?: string
	address: string
	/** The heading of the record entry its paragraph goes under. */
	heading: string
}

type Locate = { ok: true; at: Located } | { ok: false; refusal: Updated }

/** The statement the agent names (R493, R402), or the refusal that says why none is named. */
function locate(reading: Reading, base: string, name: string, cwd: string): Locate {
	const none = (reason: Reason, message: string, more: Partial<Extract<Updated, { updated: false }>> = {}): Locate => ({
		ok: false,
		refusal: refuse(reason, message, more),
	})
	const hash = name.lastIndexOf('#')
	let path = hash < 0 ? undefined : name.slice(0, hash)
	let rest = hash < 0 ? name.trim() : name.slice(hash + 1).trim()
	// The outcome sentence of a spec file: the path alone, with no `#` (R402).
	let outcome = false
	if (hash < 0 && /[/.~]/.test(name) && existsSync(resolve(cwd, name))) {
		path = name
		rest = ''
		outcome = true
	}
	if (rest === '' && !outcome) return none('usage', `${name} names no ID`)
	let only: string | undefined
	if (path !== undefined && path !== '') {
		// A bare key means nothing on the command line (R493).
		if (!/[/.~]/.test(path) && !existsSync(resolve(cwd, path)))
			return none(
				'key-name',
				`${name}: a key means nothing on the command line, where no file declares it; name the file by its path, as <path>#${rest}, or the ID alone, so nothing was written`,
			)
		const abs = resolve(cwd, path)
		const file = specFile(abs)
		if (!file) return none('missing', `${path} is no spec file, so ${name} names no statement, and nothing was written`)
		only = resolve(file)
	}
	const field = /^(\S+) (Trigger|Entry node|Entry points|Inputs|Success|Extensions)$/.exec(rest)
	const id = field ? (field[1] as string) : rest
	const shown = (f: string): string => reading.shown(f)
	if (outcome) {
		if (only === undefined || !reading.files.includes(only))
			return none('missing', `${name} is no spec file of the project, so nothing was written`)
		const doc = reading.doc(only)
		const hits: number[] = []
		doc.lines.forEach((l, i) => {
			if (doc.skip[i] || !isStateLine(l) || /^\s*[-*+]\s/.test(l)) return
			const p = parseAt(doc, i)
			if (p.ok && p.bare) hits.push(i)
		})
		if (hits.length === 0) return none('missing', `${shown(only)} holds no outcome sentence, so nothing was written`)
		if (hits.length > 1)
			return none(
				'ambiguous',
				`${shown(only)} holds ${hits.length} lines that open with a state and no ID, so nothing was written`,
				{ candidates: hits.map((i) => ({ file: shown(only), line: i + 1 })) },
			)
		const i = hits[0] as number
		let heading = basename(only)
		for (let k = i - 1; k >= 0; k--) {
			const h = /^#{1,6}\s+(.*)$/.exec(doc.lines[k] as string)
			if (h && !doc.skip[k]) {
				heading = (h[1] as string).trim()
				break
			}
		}
		return { ok: true, at: { abs: only, index: i, address: shown(only), heading } }
	}
	const held: { file: string; line: number }[] = []
	for (const [file, f] of reading.snapshot()) {
		const abs = resolve(base, file)
		if (only !== undefined && abs !== only) continue
		for (const s of f.statements) if (s.id === id) held.push({ file, line: s.line })
	}
	if (held.length === 0)
		return none(
			'missing',
			`${id} names no statement${only !== undefined ? ` of ${shown(only)}` : ' of the project'}, so nothing was written`,
		)
	if (held.length > 1)
		return none(
			'ambiguous',
			`${id} names ${held.length} statements of the project, so name one as <path>#${id}: ${held.map((h) => `${h.file}:${h.line}`).join(', ')}; nothing was written`,
			{ candidates: held },
		)
	const hit = held[0] as { file: string; line: number }
	const abs = resolve(base, hit.file)
	if (!field) return { ok: true, at: { abs, index: hit.line - 1, id, address: `${hit.file}#${id}`, heading: id } }
	// A use case's field bullet: the first bullet of that label under the use case, before the next heading or use case (R402).
	const doc = reading.doc(abs)
	const start = hit.line - 1
	const ucIndent = indentOf(doc.lines[start] as string)
	const label = field[2] as string
	for (let k = start + 1; k < doc.lines.length; k++) {
		const l = doc.lines[k] as string
		if (doc.skip[k]) continue
		if (/^#{1,6}\s/.test(l) && !isHeadingStatement(l)) break
		if (
			isHeadingStatement(l) ||
			(isStatementLine(l) && indentOf(l) <= ucIndent && !isHeadingStatement(doc.lines[start] as string))
		)
			break
		if (isFieldLine(l) && new RegExp(`^\\s*[-*+]\\s+${label}(?= \\()`).test(l))
			return {
				ok: true,
				at: { abs, index: k, id: undefined, field: label, address: `${hit.file}#${id} ${label}`, heading: id },
			}
	}
	return none('missing', `${id} holds no ${label} line, so nothing was written`)
}

/** The keys a file declares, by record. */
const declaredOf = (e: Entries): DeclaredKeys => ({
	implements: new Set(e.implements.keys()),
	imports: new Set(e.imports.keys()),
	sources: new Set(e.sources.keys()),
})

/** The index of the first line after the statement's own wrapped text (the same breaks `statementSpan` reads). */
function textEndOf(doc: Doc, i: number, limit: number): number {
	const indent = indentOf(doc.lines[i] as string)
	let k = i + 1
	for (; k < limit; k++) {
		const next = doc.lines[k] as string
		if (doc.skip[k] || next.trim() === '' || isAnnotationComment(next)) break
		if (isStatementLine(next) || isFieldLine(next) || /^\s*([-*+]|\d+\.)\s/.test(next)) break
		if (indentOf(next) <= indent) break
	}
	return k
}

/** Updates a statement, or refuses and writes nothing (UC20). */
export function updateStatement(root: string, input: UpdateInput, options: WriteOptions = {}): Updated {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const legacy = options.legacy ?? true
	const adds = { from: input.addFrom ?? [], serves: input.addServes ?? [], 'decided-by': input.addDecidedBy ?? [] }
	const removes = {
		from: input.removeFrom ?? [],
		serves: input.removeServes ?? [],
		'decided-by': input.removeDecidedBy ?? [],
	}
	const listChange = LISTS.some((l) => adds[l].length + removes[l].length > 0)
	if (input.text === undefined && input.state === undefined && !listChange && (input.entries ?? []).length === 0)
		return refuse(
			'usage',
			'nothing to change: give the new text, the new state, or a reference or a decision to add or remove, so nothing was written',
		)
	if (input.text !== undefined && /[\r\n]/.test(input.text))
		return refuse('form', 'the statement text is one line, so nothing was written')

	const reading = readProject(base, { legacy })
	const found = locate(reading, base, input.statement, cwd)
	if (!found.ok) return found.refusal
	const at = found.at
	const abs = at.abs
	const before = readFileSync(abs, 'utf8')
	const shown = (p: string): string => reading.shown(p)

	// The entries the agent gives (R519, UC20.16), then each reference through its key (R472, R473).
	let text = before
	const addedEntries: { record: 'implements' | 'imports' | 'sources'; key: string; reference: string }[] = []
	const kept: string[] = []
	const usesKey = (items: string[], key: string): boolean =>
		items.some((i) => i.trim() === key || i.trim().startsWith(`${key}#`))
	for (const e of input.entries ?? []) {
		const forDecision = usesKey(adds['decided-by'], e.key)
		const forOther = usesKey(adds.from, e.key) || usesKey(adds.serves, e.key)
		if (!forDecision && !forOther)
			return refuse('usage', `the entry ${e.key} is used by no reference the change adds, so nothing was written`)
		if (forDecision && forOther)
			return refuse(
				'usage',
				`the key ${e.key} is used by a sdd.decided-by item and by another reference, which take their entries from different records, so nothing was written`,
			)
		if (!isKey(e.key))
			return refuse('entry', `${e.key} breaks the key rule (R446), so nothing was written`, { item: e.key })
		if (!isUrl(e.url))
			return refuse('entry', `${e.url} is no URL, and the command never derives one (R514), so nothing was written`, {
				item: e.url,
			})
		const have = readEntries(read(text).front)
		const held = [have.implements, have.imports, have.sources].map((m) => m.get(e.key)).find((r) => r !== undefined)
		if (held !== undefined) {
			if (held === e.url) continue
			return refuse(
				'entry',
				`the key ${e.key} is declared for ${held} already, and a key is unique across the three records (R503), so nothing was written`,
				{ item: e.key },
			)
		}
		const record = forDecision ? 'sources' : 'imports'
		const next = addEntry(text, record, e.key, e.url)
		if (!next.ok) return refuse('entry', `cannot add \`${e.key}: ${e.url}\` to \`${record}:\`: ${next.message}`)
		text = next.text
		addedEntries.push({ record, key: e.key, reference: e.url })
	}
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
			if (!p.ok) return refuse('reference', `${p.message}, so nothing was written`, { item })
			text = p.text
			addedEntries.push(...p.added)
			kept.push(...p.kept)
			normalizedAdds[list].push(pick(p, list))
		}
	// A removal names an item on its own, read as an add reads it; it adds no entry (UC20.2).
	const normalizedRemoves = { from: [] as string[], serves: [] as string[], 'decided-by': [] as string[] }
	for (const list of LISTS)
		for (const item of removes[list]) {
			const p = prepare(list, item, text)
			if (!p.ok) return refuse('reference', `${p.message}, so nothing was written`, { item })
			normalizedRemoves[list].push(pick(p, list))
		}

	// The statement in the text with its entries: they only add lines to the front matter, above everything else.
	const offset = text.split('\n').length - before.split('\n').length
	const doc = read(text)
	const i = at.index + offset
	const parsed = parseAt(doc, i)
	if (!parsed.ok)
		return refuse('form', `${at.address} is not a readable statement (${parsed.message}), so nothing was written`)
	const span = statementSpan(doc, i)
	let annotationAt = -1
	for (let k = i + 1; k < doc.lines.length; k++)
		if (isAnnotationComment(doc.lines[k] as string) && (doc.lines[k] as string).trim() === span.annotation) {
			annotationAt = k
			break
		}
	if (annotationAt < 0)
		return refuse('form', `${at.address} has no ail annotation line under it, so nothing was written`)

	// What the references name, read through the resolver over the text as it will be (R311, R437).
	const next = readProject(base, { legacy, fs: overlay(new Map([[abs, text]])) })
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
	const atomOf = (list: (typeof LISTS)[number], raw: string): Atom => {
		if (list === 'decided-by') {
			const s = SOURCE.exec(raw.trim())
			if (
				s &&
				((s[1] as string).startsWith('Council ') || declared.sources.has((s[1] as string).split('#')[0] as string))
			)
				return { kind: 'source', raw, source: s[1] as string, labels: s[2] ? labelsOf(s[2]) : [], touched: false }
		}
		const c = classify(raw, list as Ctx, declared)
		if (c.kind === 'id' && !/\*$/.test(raw.trim())) {
			const m = member(raw)
			if (!('bad' in m)) return { kind: 'ids', raw, q: '', members: [written(m)], touched: false }
		}
		if ((c.kind === 'keyed' || (c.kind === 'path' && c.fragment !== undefined)) && !('bad' in (c.fragment as object))) {
			const f = c.fragment as { members: Member[] }
			const members = f.members.map(written)
			if (f.members.every((m) => !('bad' in m)))
				return { kind: 'ids', raw, q: c.kind === 'keyed' ? c.key : c.path, members, touched: false }
		}
		return { kind: 'opaque', raw }
	}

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

	// The line: the new text and state, or the statement as it is (UC20.3, R313).
	const lines = [...doc.lines]
	const indent = (doc.lines[i] as string).match(/^\s*/)?.[0] ?? ''
	const textEnd = textEndOf(doc, i, annotationAt)
	const newState = input.state ?? parsed.state
	const newText = input.text === undefined ? parsed.text : input.text.trim()
	let replacement: string[] = lines.slice(i, textEnd)
	if (newState !== parsed.state || newText !== parsed.text) {
		const first = doc.lines[i] as string
		const lead =
			parsed.id !== undefined
				? (/^(\s*(?:[-*+]|#{1,6})\s+\S+)/.exec(first)?.[1] as string)
				: parsed.field !== undefined
					? (/^(\s*[-*+]\s+.+?)(?= \()/.exec(first)?.[1] as string)
					: (/^(\s*(?:[-*+]\s+)?)(?=\()/.exec(first)?.[1] as string)
		const sep = parsed.id !== undefined || parsed.field !== undefined ? ' ' : ''
		replacement = [`${lead}${sep}(${newState}) ${newText}`]
		if (newState !== parsed.state) changes.push(`state ${parsed.state} to ${newState}`)
		if (newText !== parsed.text) changes.push('text')
	}
	const annotationNow = (doc.lines[annotationAt] as string).trim()
	const listsChanged = LISTS.some((l) => out[l].join('\0') !== lists[l].join('\0'))
	let annotation = annotationNow
	if (listsChanged) {
		try {
			annotation = writeAnnotation({
				...(parsed.id !== undefined ? { id: parsed.id } : {}),
				from: out.from,
				decidedBy: out['decided-by'],
				serves: out.serves,
				...(parsed.why !== undefined ? { why: parsed.why } : {}),
				...(parsed.removing !== undefined ? { removing: parsed.removing } : {}),
			})
		} catch (e) {
			return refuse('form', `${e instanceof Error ? e.message : String(e)}, so nothing was written`)
		}
	}
	// R313: the statement as it will be must read back as a statement.
	const check = parseStatement(
		replacement.join(' ').replace(/\s+/g, ' ').trimEnd() === '' ? '' : (replacement[0] as string),
		annotation,
	)
	if (!check.ok) return refuse('form', `${check.message}, so nothing was written`)
	if (changes.length === 0 && addedEntries.length === 0)
		return refuse('unchanged', `${at.address} already says that, so nothing was written`)
	lines.splice(
		i,
		annotationAt - i + 1,
		...replacement,
		...lines.slice(textEnd, annotationAt),
		`${(doc.lines[annotationAt] as string).match(/^\s*/)?.[0] ?? indent}${annotation}`,
	)
	const after = lines.join('\n')

	// The record entry: a paragraph that names the source and what changed (record-entries step 3).
	const recordFile = recordFileOf(abs)
	const recordBefore = existsSync(recordFile) ? readFileSync(recordFile, 'utf8') : undefined
	changes.sort((a, b) => Number(/^(?:state|text)/.test(b)) - Number(/^(?:state|text)/.test(a)))
	const summary = [...changes, ...addedEntries.map((e) => `${e.record} entry ${e.key}`)].join('; ')
	const paragraph = `${input.record !== undefined ? `${input.record.trim()} ` : ''}Updated through the command: ${summary}.`
	const edits: Edit[] = [
		{ path: abs, before, after },
		{ path: recordFile, before: recordBefore, after: withParagraph(recordBefore, abs, at.heading, paragraph) },
	]
	let result: Written
	try {
		result = writeEdits(base, edits, options)
	} catch (e) {
		if (e instanceof WriteFailure) return refuse('partial-write', e.message, { written: e.written })
		throw e
	}
	if (!result.written) {
		const reason: Reason =
			result.reason === 'registry'
				? 'registry'
				: result.reason === 'changed'
					? 'changed'
					: result.reason === 'invalid'
						? 'reference'
						: result.reason === 'marked'
							? 'marked-reference'
							: 'write'
		return refuse(reason, result.message, { problems: result.problems })
	}
	return {
		updated: true,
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
	}
}
