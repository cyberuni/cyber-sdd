// The command that removes a statement and repairs its citers (spec-integrity UC21, R315, R316, R317, R318, R319, R320,
// R321, R322, R349, R351, R364, R367, R369, R402, R406, R407, R408, R409, R412, R482, R483, R493): the statement, its
// annotation, its record entry, and for an `E` ID of a functional spec its decision-graph edge label are gone and its ID is
// retired; each `sdd.from` and `sdd.serves` item that cited it cites its successor, in every spec, realization edge
// line, and test name; its own `verdicts.md` row and realization key go with it. All of it goes through the write step,
// which checks the set whole and writes it with the registry, or writes nothing. With no successor the command removes the
// statement only once nothing cites it, and otherwise marks it to be removed and names the citers (R406); it never drops a
// citing item itself. It is not the registry's update (`update.ts`).
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, relative, resolve, sep } from 'node:path'
import { parse } from 'yaml'
import { recordFileOf } from './create.js'
import { readEntries } from './entries.js'
import { type Atom, atomOf, declaredOf, isRange, itemOf, render } from './list-items.js'
import { locate } from './locate.js'
import { isAnnotationComment, read, section } from './markdown.js'
import { withParagraph } from './paragraph.js'
import { type Reading, readProject } from './reading.js'
import { expandRange, member } from './reference.js'
import { prepareReferences } from './refwrite.js'
import {
	indentOf,
	isHeadingStatement,
	isStatementStart,
	parseAt,
	parseStatement,
	statementSpan,
	writeAnnotation,
} from './statement.js'
import { type Edit, WriteFailure, type WriteOptions, type Written, writeEdits } from './write.js'

export interface RemoveInput {
	/** The statement to remove, named as R493 says: `<path>#<ID>` with a shell path, or a bare ID. */
	statement: string
	/** The folder a path of `statement` or `successor` is read from; the working directory by default. */
	cwd?: string
	/** The statement that succeeds it, named as R493 says, or the word `none`. */
	successor?: string
	/** The reason the statement is marked to be removed, when it is cited and no successor is named (R406): free text. */
	reason?: string
	/** Keeps a statement marked to be removed: removes the mark (R408). */
	keep?: boolean
	/** The source and the evidence of the change, which opens each record paragraph the command writes. */
	record?: string
}

type Reason =
	| 'usage'
	| 'missing'
	| 'ambiguous'
	| 'key-name'
	| 'holds'
	| 'successor'
	| 'marked-successor'
	| 'range'
	| 'cited'
	| 'not-marked'
	| 'form'
	| 'reference'
	| 'marked-reference'
	| 'registry'
	| 'changed'
	| 'write'
	| 'partial-write'

/** What cites the statement: a statement, a use case's field bullet or an outcome sentence (R402), or a test name (R387). */
interface Citing {
	kind: 'statement' | 'field' | 'test-name'
	/** The citer's ID, its field's label, or the name of the test. */
	citer: string
	file: string
	line: number
	list: string
}

export type Removed =
	| {
			done: true
			/** `removed` when the statement is gone, `marked` when it is marked to be removed (R406), `kept` when its mark is gone (R408). */
			action: 'removed' | 'marked' | 'kept'
			id: string
			address: string
			file: string
			line: number
			/** The successor as the command read it, when one is named. */
			successor?: string
			/** The reason of the mark, when the statement is marked. */
			reason?: string
			/** Every citer that holds a removal back, when the statement is marked (R406). */
			citers?: Citing[]
			/** The items the command rewrote to the successor. */
			rewritten: { file: string; line: number; list: string; from: string; to: string }[]
			/** What the command dropped because the successor was already named, or because the statement's own row, key, or label went with it (R367, R369). */
			dropped: string[]
			/** The entries added to the records of the files that cite the successor (R473). */
			entries: { file: string; record: string; key: string; reference: string }[]
			/** The record file of the statement, relative to the project. */
			record: string
			files: string[]
			registry: string
	  }
	| {
			done: false
			reason: Reason
			message: string
			/** The statements a bare ID names, when it names several (UC21.16). */
			candidates?: { file: string; line: number }[]
			/** The item a refusal names: the range, the successor's mark. */
			item?: string
			/** The citers a refusal names (R407). */
			citers?: Citing[]
			/** The files written before a failure in the writes themselves, which is not undone (R320). */
			written?: string[]
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

type Done = Extract<Written, { written: true }>

const refuse = (reason: Reason, message: string, more: Partial<Extract<Removed, { done: false }>> = {}): Removed => ({
	done: false,
	reason,
	message,
	...more,
})

const LISTS = ['from', 'serves'] as const
const CITE_LIST = { 'sdd.from': 'from', 'sdd.serves': 'serves', 'sdd.decided-by': 'decided-by' } as const
const esc = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** One statement or line with references that cites the statement. */
interface Cite {
	abs: string
	/** 0-based index of the line in the file as it was read. */
	index: number
	/** The statement's ID, or the label of its field bullet; the outcome sentence has `the line`. */
	label: string
	id?: string
	items: { list: (typeof CITE_LIST)[keyof typeof CITE_LIST]; item: string }[]
}

/** The realization beside a design spec (R484), and the index range of its section that is the statement's own (R483): its heading to the next of its level or above. */
function realizationOf(
	reading: Reading,
	abs: string,
	id: string,
): { file: string; own?: { from: number; to: number } } | undefined {
	if (!/^(?:README|spec)\.md$/.test(basename(abs))) return undefined
	const file = resolve(dirname(abs), 'realization.md')
	if (!reading.fs.isFile(file)) return undefined
	const doc = read(reading.fs.read(file))
	const at = doc.headings.findIndex((h) => new RegExp(`^${esc(id)}(?=$|[\\s:(—-])`).test(h.text))
	if (at < 0) return { file }
	const h = doc.headings[at] as { level: number; line: number }
	const next = doc.headings.slice(at + 1).find((x) => x.level <= h.level)
	return { file, own: { from: h.line - 1, to: next ? next.line - 1 : doc.lines.length } }
}

/** The verdict record beside a spec file (R450): `verdicts.md` beside a design spec, `<name>.verdicts.md` beside `<name>.spec.md`. */
function verdictsOf(abs: string): string | undefined {
	if (/^(?:README|spec)\.md$/.test(basename(abs))) return resolve(dirname(abs), 'verdicts.md')
	return abs.endsWith('.spec.md') ? abs.replace(/\.spec\.md$/, '.verdicts.md') : undefined
}

/** The heading of the record entry a citing line's paragraph goes under: its ID, its use case for a field bullet, the section for an outcome sentence (R402). */
function headingOf(reading: Reading, abs: string, c: { index: number; id?: string }): string {
	if (c.id !== undefined) return c.id
	const doc = reading.doc(abs)
	const own = parseAt(doc, c.index)
	for (let k = c.index - 1; k >= 0; k--) {
		if (doc.skip[k]) continue
		const l = doc.lines[k] as string
		if (own.ok && own.field !== undefined) {
			const p = isStatementStart(l) ? parseAt(doc, k) : undefined
			if (p?.ok && p.id !== undefined && /^UC\d+$/.test(p.id)) return p.id
		} else {
			const h = /^#{1,6}\s+(.*)$/.exec(l)
			if (h) return (h[1] as string).trim()
		}
	}
	return basename(abs)
}

/** A reason the command writes into an annotation: free text, never empty, never holding `;` or `-->` (R406). */
const reasonProblem = (reason: string): string | undefined =>
	reason.trim() === ''
		? 'the reason is empty'
		: reason.includes(';') || reason.includes('-->')
			? 'the reason holds `;` or `-->`'
			: /[\r\n]/.test(reason)
				? 'the reason is one line'
				: undefined

/** The record file's text with the entry of an ID gone: its heading and what is under it, up to the next entry. */
function withoutEntry(text: string, id: string): string {
	const lines = text.split('\n')
	const at = lines.findIndex((l) => l.trim() === `## ${id}`)
	if (at < 0) return text
	let end = lines.length
	for (let k = at + 1; k < lines.length; k++)
		if (/^#{1,2}\s/.test(lines[k] as string)) {
			end = k
			break
		}
	const kept = [...lines.slice(0, at), ...lines.slice(end)]
	return kept.join('\n').replace(/\n{3,}/g, '\n\n')
}

/** The test files a functional spec lists, absolute. */
function testsOf(spec: string, front: string | undefined): string[] {
	if (front === undefined) return []
	try {
		const tests = (parse(front) as { tests?: unknown } | null)?.tests
		return (Array.isArray(tests) ? tests : [])
			.filter((t): t is string => typeof t === 'string')
			.map((t) => resolve(dirname(spec), t))
	} catch {
		return []
	}
}

/** The name of a test in a line of a test file: `it('...')`, `test(...)`, or `describe(...)`, with where the text lies in the line. */
const NAME =
	/\b(?:it|test|describe)(?:\.(?:each|only|skip|todo|concurrent)\b[^(]*)?\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1/g

interface TestCite {
	spec: string
	file: string
	/** 0-based. */
	index: number
	name: string
	/** The form the name writes the statement in, as `E9` or `spec#E9`. */
	token: string
	/** The key of a keyed token; empty for a bare one. */
	key: string
}

/** The test names that cite a statement: each functional spec that lists its test files reads an ID in a name against itself, and `<key>#<ID>` against the file its record declares for the key (R387). */
function testCitesOf(reading: Reading, abs: string, id: string): TestCite[] {
	const out: TestCite[] = []
	const bare = new RegExp(`(?<![\\w.#/-])${esc(id)}(?![\\w-]|\\.\\d)`, 'g')
	const keyed = new RegExp(`(?<![\\w.#/-])([a-z0-9][a-z0-9-]*)#${esc(id)}(?![\\w-]|\\.\\d)`, 'g')
	for (const spec of reading.files) {
		if (!spec.endsWith('.spec.md')) continue
		const doc = reading.doc(spec)
		const entries = readEntries(doc.front)
		const keys = new Map<string, string>()
		for (const r of [entries.implements, entries.imports])
			for (const [k, ref] of r) if (!/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(ref)) keys.set(k, resolve(dirname(spec), ref))
		for (const file of testsOf(spec, doc.front)) {
			if (!reading.fs.isFile(file)) continue
			reading.fs
				.read(file)
				.split('\n')
				.forEach((line, index) => {
					for (const m of line.matchAll(NAME)) {
						const name = m[2] as string
						if (spec === abs)
							for (const t of name.matchAll(bare)) out.push({ spec, file, index, name, token: t[0], key: '' })
						for (const t of name.matchAll(keyed))
							if (keys.get(t[1] as string) === abs)
								out.push({ spec, file, index, name, token: t[0], key: t[1] as string })
					}
				})
		}
	}
	return out
}

/** The design spec a realization covers, the one beside it (R484), or none for any other file. */
const designOf = (file: string): string | undefined =>
	basename(file) === 'realization.md' ? resolve(dirname(file), 'README.md') : undefined

/**
 * What an item names, as the statements it names by its form (a range names its two ends, R490). A bare ID in a
 * realization names the design spec beside it (R484), whatever the resolver reads it as.
 */
function namesOf(reading: Reading, file: string, item: string, list: 'from' | 'serves' | 'decided-by') {
	const design = designOf(file)
	if (design) {
		const a = atomOf(list, item, declaredOf(readEntries(reading.doc(file).front)))
		if (a.kind === 'ids' && a.q === '')
			return a.members.flatMap((m) => {
				const mm = member(m)
				return 'id' in mm
					? [{ file: design, id: mm.id }]
					: 'first' in mm
						? [
								{ file: design, id: mm.first },
								{ file: design, id: mm.last },
							]
						: []
			})
	}
	return reading.ctx.resolver.names(item, file, list)
}

/** The statements an item covers, a range by the IDs its file declares between its ends (R490), and a bare ID of a realization as the design spec beside it (R484). */
function coversOf(
	reading: Reading,
	file: string,
	item: string,
	list: 'from' | 'serves',
): { file: string; id: string }[] {
	const design = designOf(file)
	if (design) {
		const a = atomOf(list, item, declaredOf(readEntries(reading.doc(file).front)))
		if (a.kind === 'ids' && a.q === '') {
			const known = reading.defined.get(reading.shown(design))
			return a.members.flatMap((m) => {
				const mm = member(m)
				if ('id' in mm) return [{ file: design, id: mm.id }]
				if (!('first' in mm)) return []
				const all = expandRange(mm.first, mm.last)
				return (Array.isArray(all) ? all : [mm.first, mm.last])
					.filter((x) => known === undefined || known.has(x))
					.map((id) => ({ file: design, id }))
			})
		}
	}
	const r = reading.ctx.resolver.resolveItem(item, file, list)
	return r.ok && Array.isArray(r.covers) ? r.covers.map((x) => ({ file: resolve(x.file), id: x.id })) : []
}

/** Removes a statement and repairs its citers, or marks it, or keeps it, or refuses and writes nothing (UC21). */
export function removeStatement(root: string, input: RemoveInput, options: WriteOptions = {}): Removed {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const legacy = options.legacy ?? true
	const successorName = input.successor?.trim()
	const none = successorName === 'none'
	if (input.keep) {
		if (successorName !== undefined || input.reason !== undefined)
			return refuse('usage', 'keeping a statement takes no successor and no reason, so nothing was written')
	} else if (successorName === undefined || successorName === '')
		return refuse(
			'usage',
			'name the statement that succeeds it, or none, so nothing was written; to keep a statement marked to be removed, say keep',
		)
	if (input.reason !== undefined) {
		const problem = reasonProblem(input.reason)
		if (problem) return refuse('usage', `${problem}, so nothing was written`)
	}

	const reading = readProject(base, { legacy })
	const found = locate(reading, base, input.statement, cwd)
	if (!found.ok) return refuse(found.reason, found.message, found.candidates ? { candidates: found.candidates } : {})
	const at = found.at
	if (at.id === undefined)
		return refuse(
			'usage',
			`${at.address} is no statement with an ID, which is all a removal names, so nothing was written`,
		)
	const abs = at.abs
	const id = at.id
	const shown = (p: string): string => reading.shown(p)
	const doc = reading.doc(abs)
	const i = at.index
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

	// R349: a statement that holds others is not removed.
	const held: string[] = []
	{
		const first = doc.lines[i] as string
		const heading = isHeadingStatement(first)
		const level = heading ? (/^#+/.exec(first.trim())?.[0].length as number) : 0
		const indent = indentOf(first)
		for (let k = i + 1; k < doc.lines.length; k++) {
			const l = doc.lines[k] as string
			if (doc.skip[k]) continue
			if (heading) {
				const h = /^(#{1,6})\s/.exec(l)
				if (h && (h[1] as string).length <= level) break
			} else if (l.trim() !== '' && indentOf(l) <= indent) break
			if (isStatementStart(l)) {
				const p = parseAt(doc, k)
				if (p.ok && p.id !== undefined) held.push(p.id)
			}
		}
	}
	if (held.length > 0)
		return refuse(
			'holds',
			`${at.address} holds ${held.join(', ')}, so remove those first; a use case or a heading over criteria is not removed whole, and nothing was written`,
			{ item: held.join(', ') },
		)

	const record = recordFileOf(abs)
	const recordBefore = existsSync(record) ? readFileSync(record, 'utf8') : undefined
	const before = reading.text(abs)

	/** The annotation of the statement written again with its mark changed, and the files that carry it. */
	const markEdit = (removing: string | undefined, paragraph: string): Done | Removed => {
		let annotation: string
		try {
			annotation = writeAnnotation({
				id,
				from: parsed.from,
				decidedBy: parsed.decidedBy,
				serves: parsed.serves,
				...(parsed.why !== undefined ? { why: parsed.why } : {}),
				...(removing !== undefined ? { removing } : {}),
			})
		} catch (e) {
			return refuse('form', `${e instanceof Error ? e.message : String(e)}, so nothing was written`)
		}
		const check = parseStatement(doc.lines[i] as string, annotation)
		if (!check.ok) return refuse('form', `${check.message}, so nothing was written`)
		const lines = [...doc.lines]
		lines[annotationAt] = `${(doc.lines[annotationAt] as string).match(/^\s*/)?.[0] ?? ''}${annotation}`
		const edits: Edit[] = [
			{ path: abs, before, after: lines.join('\n') },
			{
				path: record,
				before: recordBefore,
				after: withParagraph(recordBefore, abs, id, paragraph),
			},
		]
		return commit(edits)
	}
	const commit = (edits: Edit[]): Done | Removed => {
		try {
			const result = writeEdits(base, edits, options)
			if (result.written) return result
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
		} catch (e) {
			if (e instanceof WriteFailure) return refuse('partial-write', e.message, { written: e.written })
			throw e
		}
	}
	const lead = input.record !== undefined ? `${input.record.trim()} ` : ''

	// UC21.14, R408: the agent keeps a statement marked to be removed.
	if (input.keep) {
		if (parsed.removing === undefined)
			return refuse('not-marked', `${at.address} is not marked to be removed, so nothing was written`)
		const w = markEdit(
			undefined,
			`${lead}Kept through the command: the mark sdd.removing: ${parsed.removing} is removed.`,
		)
		if ('done' in w) return w
		return {
			done: true,
			action: 'kept',
			id,
			address: at.address,
			file: shown(abs),
			line: i + 1,
			rewritten: [],
			dropped: [],
			entries: [],
			record: shown(record),
			files: w.files,
			registry: w.registry,
		}
	}

	// The successor (UC21.1, UC21.15, UC21.16).
	let succ: { abs: string; id: string; address: string; index: number } | undefined
	if (!none) {
		const named = locate(reading, base, successorName as string, cwd)
		if (!named.ok) {
			const message = `the successor ${successorName}: ${named.message}`
			return refuse(
				named.reason === 'missing' ? 'successor' : named.reason,
				message,
				named.candidates ? { candidates: named.candidates } : {},
			)
		}
		if (named.at.id === undefined)
			return refuse('successor', `the successor ${successorName} names no statement with an ID, so nothing was written`)
		if (named.at.abs === abs && named.at.id === id)
			return refuse('successor', `${at.address} is its own successor, so nothing was written`)
		const sp = parseAt(reading.doc(named.at.abs), named.at.index)
		if (sp.ok && sp.removing !== undefined)
			return refuse(
				'marked-successor',
				`the successor ${named.at.address} is marked to be removed (sdd.removing: ${sp.removing}), so nothing was written`,
				{ item: `${named.at.address} sdd.removing: ${sp.removing}` },
			)
		succ = { abs: named.at.abs, id: named.at.id, address: named.at.address, index: named.at.index }
	}

	// The citers: every item of any statement or line that names it, a range that ends on it refused (R321), and the realization key's own section left out (R409).
	const real = realizationOf(reading, abs, id)
	const cites: Cite[] = []
	for (const file of reading.files) {
		const f = reading.findings(file)
		const byLine = new Map<number, Cite>()
		for (const c of f.cites) {
			const named = namesOf(reading, file, c.item, CITE_LIST[c.list]).some(
				(n) => resolve(n.file) === abs && n.id === id,
			)
			if (!named) continue
			if (file === abs && c.line - 1 === i) continue
			if (real?.own && file === real.file && c.line - 1 >= real.own.from && c.line - 1 < real.own.to) continue
			let cite = byLine.get(c.line)
			if (!cite) {
				cite = {
					abs: file,
					index: c.line - 1,
					label: c.statement,
					...(c.id !== undefined ? { id: c.id } : {}),
					items: [],
				}
				byLine.set(c.line, cite)
				cites.push(cite)
			}
			cite.items.push({ list: CITE_LIST[c.list], item: c.item })
		}
	}
	const tests = testCitesOf(reading, abs, id)
	for (const c of cites) {
		const declared = declaredOf(readEntries(reading.doc(c.abs).front))
		for (const it of c.items) {
			const a = atomOf(it.list, it.item, declared)
			if (a.kind !== 'ids') continue
			for (const m of a.members)
				if (
					isRange(m) &&
					namesOf(reading, c.abs, itemOf(a.q, m), it.list).some((n) => resolve(n.file) === abs && n.id === id)
				)
					return refuse(
						'range',
						`${shown(c.abs)}:${c.index + 1} cites ${id} as an end of the range ${itemOf(a.q, m)}; the command does not guess a new range, so rewrite it through update; nothing was written`,
						{ item: itemOf(a.q, m) },
					)
		}
	}
	const citing = (): Citing[] => [
		...cites.flatMap((c) =>
			c.items.map(
				(it): Citing => ({
					kind: c.id !== undefined ? 'statement' : 'field',
					citer: c.label,
					file: shown(c.abs),
					line: c.index + 1,
					list: `sdd.${it.list}`,
				}),
			),
		),
		...tests.map(
			(t): Citing => ({ kind: 'test-name', citer: t.name, file: shown(t.file), line: t.index + 1, list: 'test name' }),
		),
	]
	const named = (list: Citing[]): string => list.map((c) => `${c.file}:${c.line} (${c.list} of ${c.citer})`).join('; ')

	if (none) {
		const all = citing()
		if (all.length > 0) {
			// UC21.13, R407: a statement already marked stays marked, and nothing is changed.
			if (parsed.removing !== undefined)
				return refuse(
					'cited',
					`${at.address} is still cited by ${named(all)}; repair each citer, so nothing was written and the statement stays marked`,
					{ citers: all },
				)
			// UC21.12, R406: the statement is marked, and each citer is named and left as it is.
			if (input.reason === undefined)
				return refuse(
					'usage',
					`${at.address} is cited by ${named(all)}; give the reason it is to be removed, which marks it, so nothing was written`,
					{ citers: all },
				)
			const w = markEdit(
				input.reason.trim(),
				`${lead}Marked to be removed through the command (sdd.removing: ${input.reason.trim()}); cited by ${named(all)}.`,
			)
			if ('done' in w) return w
			return {
				done: true,
				action: 'marked',
				id,
				address: at.address,
				file: shown(abs),
				line: i + 1,
				reason: input.reason.trim(),
				citers: all,
				rewritten: [],
				dropped: [],
				entries: [],
				record: shown(record),
				files: w.files,
				registry: w.registry,
			}
		}
	}

	// The edit set: each file's text as it will be, built from the files as they were read.
	const texts = new Map<string, string>()
	const originals = new Map<string, string | undefined>()
	const original = (file: string): string | undefined => {
		if (!originals.has(file)) originals.set(file, reading.fs.isFile(file) ? reading.fs.read(file) : undefined)
		return originals.get(file)
	}
	const current = (file: string): string => texts.get(file) ?? (original(file) as string)
	const replaces = new Map<string, Map<number, string>>()
	const deletes = new Map<string, [number, number][]>()
	const replaceLine = (file: string, index: number, text: string): void => {
		if (!replaces.has(file)) replaces.set(file, new Map())
		replaces.get(file)?.set(index, text)
	}
	const deleteLines = (file: string, from: number, to: number): void => {
		if (!deletes.has(file)) deletes.set(file, [])
		deletes.get(file)?.push([from, to])
	}
	const records = new Map<string, string | undefined>()
	const recordText = (file: string): string | undefined =>
		records.has(file)
			? records.get(file)
			: (records.set(file, existsSync(file) ? readFileSync(file, 'utf8') : undefined), records.get(file))
	const addParagraph = (spec: string, heading: string, paragraph: string): void => {
		const file = recordFileOf(spec)
		records.set(file, withParagraph(recordText(file), spec, heading, paragraph))
	}
	const dropped: string[] = []
	const rewritten: Extract<Removed, { done: true }>['rewritten'] = []
	const entries: Extract<Removed, { done: true }>['entries'] = []
	const sh = (p: string): string => shown(p)
	// The record entry of the statement, and its line and annotation (R317).
	deleteLines(abs, i, annotationAt + 1)
	records.set(record, recordBefore === undefined ? undefined : withoutEntry(recordBefore, id))
	// A decision-graph edge label that defines an `E` ID of a functional spec (R317).
	if (abs.endsWith('.spec.md'))
		doc.lines.forEach((l, k) => {
			if (doc.skip[k] && new RegExp(`-->\\s*\\|\\s*${esc(id)}\\s*[:|]`).test(l)) deleteLines(abs, k, k + 1)
		})
	// Its own `verdicts.md` row, and its realization key with its Untraced line (R369, R409).
	const verdicts = verdictsOf(abs)
	if (verdicts && reading.fs.isFile(verdicts)) {
		const lines = reading.fs.read(verdicts).split('\n')
		lines.forEach((l, k) => {
			if (l.startsWith('|') && (l.split('|')[1] ?? '').trim() === id) {
				deleteLines(verdicts, k, k + 1)
				dropped.push(`the verdicts row of ${id} in ${sh(verdicts)}`)
			}
		})
	}
	if (real) {
		if (real.own) {
			deleteLines(real.file, real.own.from, real.own.to)
			dropped.push(`the realization key ${id} in ${sh(real.file)}`)
		}
		const rd = read(reading.fs.read(real.file))
		const untraced = section(rd, 'Untraced')
		if (untraced)
			for (let k = untraced.from; k < untraced.to; k++)
				if (new RegExp(`^\\s*[-*+]\\s+${esc(id)}\\s*$`).test(rd.lines[k] as string)) {
					deleteLines(real.file, k, k + 1)
					dropped.push(`the Untraced line ${id} in ${sh(real.file)}`)
				}
	}

	/** The lines the entries added to a file's front matter: indexes of the file as it was read move down by them. */
	const shift = (file: string): number =>
		current(file).split('\n').length - (original(file) as string).split('\n').length
	if (succ) {
		const s = succ
		// The successor as each citing file writes it (R472): a bare ID where its file resolves it, else through the key its record declares, an entry added when it declares none (R473).
		const succItem = new Map<string, { q: string; id: string }>()
		const prepare = (file: string): { q: string; id: string } | string => {
			const have = succItem.get(file)
			if (have) return have
			let result: { q: string; id: string }
			if (namesOf(reading, file, s.id, 'from').some((n) => resolve(n.file) === s.abs && n.id === s.id))
				result = { q: '', id: s.id }
			else {
				const rel = relative(dirname(file), s.abs).split(sep).join('/')
				const p = prepareReferences({
					file,
					text: current(file),
					root: base,
					lists: { from: [`${rel.startsWith('..') ? rel : `./${rel}`}#${s.id}`], serves: [], decidedBy: [] },
				})
				if (!p.ok) return `${sh(file)}: ${p.message}`
				texts.set(file, p.text)
				for (const a of p.added) entries.push({ file: sh(file), record: a.record, key: a.key, reference: a.reference })
				const a = atomOf('from', p.lists.from[0] as string, declaredOf(readEntries(read(p.text).front)))
				result = a.kind === 'ids' ? { q: a.q, id: s.id } : { q: '', id: s.id }
			}
			succItem.set(file, result)
			return result
		}
		const coversSucc = (file: string, list: 'from' | 'serves', item: string): boolean => {
			return coversOf(reading, file, item, list).some((x) => resolve(x.file) === s.abs && x.id === s.id)
		}
		const edgeFile = (file: string): boolean => basename(file) === 'realization.md'
		const droppedHere: string[] = []
		for (const c of cites) {
			if (c.abs === s.abs && c.index === s.index)
				return refuse(
					'reference',
					`the successor ${s.address} cites ${id} itself, and would cite itself once ${id} is replaced by it; remove that item through update first, so nothing was written`,
					{ item: s.address },
				)
			const item = prepare(c.abs)
			if (typeof item === 'string') return refuse('reference', `${item}, so nothing was written`)
		}
		for (const t of tests) {
			const item = prepare(t.spec)
			if (typeof item === 'string') return refuse('reference', `${item}, so nothing was written`)
		}
		// Phase two: the lines, read from each file's text with its entries, whose indexes shift by the lines the entries added.
		for (const c of cites) {
			const text = current(c.abs)
			const d = read(text)
			const at2 = c.index + shift(c.abs)
			const p = parseAt(d, at2)
			if (!p.ok)
				return refuse('form', `${sh(c.abs)}:${c.index + 1} is not a readable statement, so nothing was written`)
			const sp = statementSpan(d, at2)
			let aAt = -1
			for (let k = at2 + 1; k < d.lines.length; k++)
				if (isAnnotationComment(d.lines[k] as string) && (d.lines[k] as string).trim() === sp.annotation) {
					aAt = k
					break
				}
			if (aAt < 0)
				return refuse('form', `${sh(c.abs)}:${c.index + 1} has no ail annotation line, so nothing was written`)
			const declared = declaredOf(readEntries(d.front))
			const where = succItem.get(c.abs) as { q: string; id: string }
			const lists = { from: p.from, serves: p.serves }
			const out = { from: p.from, serves: p.serves }
			const changes: string[] = []
			for (const list of LISTS) {
				const atoms: Atom[] = lists[list].map((raw) => atomOf(list, raw, declared))
				let touched = false
				for (const a of atoms) {
					if (a.kind === 'opaque') {
						if (namesOf(reading, c.abs, a.raw, list).some((n) => resolve(n.file) === abs && n.id === id))
							return refuse(
								'form',
								`${sh(c.abs)}:${c.index + 1} cites ${id} through ${a.raw}, which the command does not rewrite, so nothing was written`,
								{ item: a.raw },
							)
						continue
					}
					if (a.kind !== 'ids') continue
					for (let m = 0; m < a.members.length; m++) {
						const member = a.members[m] as string
						if (!namesOf(reading, c.abs, itemOf(a.q, member), list).some((n) => resolve(n.file) === abs && n.id === id))
							continue
						touched = true
						const old = itemOf(a.q, member)
						const heldElsewhere = atoms.some((b) => {
							if (b.kind !== 'ids') return false
							return b.members.some((x, k) => !(b === a && k === m) && coversSucc(c.abs, list, itemOf(b.q, x)))
						})
						if (heldElsewhere) {
							// UC21.9, R367: the list already holds the successor, which stays as it was written.
							a.members.splice(m, 1)
							m--
							a.touched = true
							if (edgeFile(c.abs)) droppedHere.push(`the annotation item ${old} of ${sh(c.abs)}:${c.index + 1}`)
							changes.push(
								`${list === 'from' ? 'sdd.from' : 'sdd.serves'} ${old} dropped, the list already held ${s.id}`,
							)
							continue
						}
						if (
							namesOf(reading, c.abs, itemOf(a.q, s.id), list).some((n) => resolve(n.file) === s.abs && n.id === s.id)
						) {
							// R482: the item keeps its place while it still names an item of the file its group's qualifier names.
							a.members[m] = s.id
							a.touched = true
							const now = itemOf(a.q, s.id)
							changes.push(`${list === 'from' ? 'sdd.from' : 'sdd.serves'} ${old} became ${now}`)
							rewritten.push({ file: sh(c.abs), line: c.index + 1, list: `sdd.${list}`, from: old, to: now })
							continue
						}
						a.members.splice(m, 1)
						m--
						a.touched = true
						const now = itemOf(where.q, s.id)
						const group =
							where.q === ''
								? undefined
								: atoms.find((b): b is Extract<Atom, { kind: 'ids' }> => b.kind === 'ids' && b.q === where.q)
						if (group) {
							group.members.push(s.id)
							group.touched = true
						} else atoms.push({ kind: 'ids', raw: '', q: where.q, members: [s.id], touched: true })
						changes.push(`${list === 'from' ? 'sdd.from' : 'sdd.serves'} ${old} became ${now}`)
						rewritten.push({ file: sh(c.abs), line: c.index + 1, list: `sdd.${list}`, from: old, to: now })
					}
				}
				if (touched) {
					const kept = atoms.filter((a) => a.kind !== 'ids' || a.members.length > 0)
					out[list] = kept.map(render)
				}
			}
			let annotation: string
			try {
				annotation = writeAnnotation({
					...(p.id !== undefined ? { id: p.id } : {}),
					from: out.from,
					decidedBy: p.decidedBy,
					serves: out.serves,
					...(p.why !== undefined ? { why: p.why } : {}),
					...(p.removing !== undefined ? { removing: p.removing } : {}),
				})
			} catch (e) {
				return refuse(
					'form',
					`${sh(c.abs)}:${c.index + 1}: ${e instanceof Error ? e.message : String(e)}, so nothing was written`,
				)
			}
			const check = parseStatement(d.lines[at2] as string, annotation)
			if (!check.ok) return refuse('form', `${sh(c.abs)}:${c.index + 1}: ${check.message}, so nothing was written`)
			replaceLine(c.abs, aAt, `${(d.lines[aAt] as string).match(/^\s*/)?.[0] ?? ''}${annotation}`)
			// R282: the citing statement's record entry names the removed ID and what replaced it.
			addParagraph(
				c.abs,
				headingOf(reading, c.abs, c),
				`${lead}${id} was removed through the command and replaced by ${s.address}: ${changes.join('; ')}.`,
			)
		}
		dropped.push(...droppedHere)
		// The test names (R369, R387): the ID in a name is the successor, named once.
		const byFile = new Map<string, TestCite[]>()
		for (const t of tests) byFile.set(t.file, [...(byFile.get(t.file) ?? []), t])
		for (const [file, list] of byFile) {
			const lines = (original(file) as string).split('\n')
			for (const t of list) {
				const where = succItem.get(t.spec) as { q: string; id: string }
				const rep = itemOf(where.q, s.id)
				const line = lines[t.index] as string
				const had = new RegExp(`(?<![\\w.#/-])${esc(rep)}(?![\\w-]|\\.\\d)`).test(t.name)
				let name = t.name
				if (had) {
					const tok = esc(t.token)
					const stripped = name.replace(new RegExp(`${tok}\\s*,\\s*`), '').replace(new RegExp(`\\s*,\\s*${tok}`), '')
					name = stripped === name ? name.replace(t.token, '') : stripped
					dropped.push(`the test-name item ${t.token} of ${sh(file)}:${t.index + 1}`)
				} else name = name.replace(t.token, rep)
				lines[t.index] = line.replace(t.name, name)
				rewritten.push({ file: sh(file), line: t.index + 1, list: 'test name', from: t.token, to: had ? '' : rep })
			}
			texts.set(file, lines.join('\n'))
		}
		// R369: the successor's record entry names what the removal dropped.
		if (dropped.length > 0)
			addParagraph(
				s.abs,
				s.id,
				`${lead}Removing ${id} (${at.address}), replaced by this statement, dropped ${dropped.join('; ')}.`,
			)
	}

	// Apply the line edits, from the bottom of each file, and assemble the edit set.
	const files = new Set<string>([...replaces.keys(), ...deletes.keys(), ...texts.keys()])
	const edits: Edit[] = []
	for (const file of files) {
		const text = current(file)
		const offset = shift(file)
		const lines = text.split('\n')
		for (const [k, t] of replaces.get(file) ?? []) lines[k] = t
		const ranges = (deletes.get(file) ?? []).map(([x, y]): [number, number] => [x + offset, y + offset])
		for (const [a, b] of ranges.sort((x, y) => y[0] - x[0])) {
			lines.splice(a, b - a)
			if (a > 0 && a < lines.length && (lines[a - 1] as string).trim() === '' && (lines[a] as string).trim() === '')
				lines.splice(a, 1)
		}
		edits.push({ path: file, before: original(file), after: lines.join('\n') })
	}
	for (const [file, text] of records)
		if (text !== undefined)
			edits.push({ path: file, before: existsSync(file) ? readFileSync(file, 'utf8') : undefined, after: text })
	const w = commit(edits)
	if ('done' in w) return w
	return {
		done: true,
		action: 'removed',
		id,
		address: at.address,
		file: shown(abs),
		line: i + 1,
		...(succ ? { successor: succ.address } : {}),
		rewritten,
		dropped,
		entries,
		record: shown(record),
		files: w.files,
		registry: w.registry,
	}
}
