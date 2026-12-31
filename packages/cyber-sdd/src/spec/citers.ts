// What cites a statement, found the one way for the commands that rewrite or drop its citers (spec-integrity R316, R318,
// R369, R370, R387, R402, R409, R483, R484): the statements and lines whose reference lists name it, the test names that
// cite it, its realization section, its verdict rows, and what it holds. `statement-remove.ts` and `statement-renumber.ts`
// share it.
import { existsSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { parse } from 'yaml'
import { SECTION_KEY, UNTRACED_KEY } from '../realization/parse.js'
import { testTitles } from '../realization/test-titles.js'
import { firstCell, graphKind, graphLines } from './edge-graph.js'
import { FRONT_YAML, readEntries } from './entries.js'
import { type Atom, atomOf, declaredOf, isRange, itemOf } from './list-items.js'
import { type Doc, isAnnotationComment, isProjectSpecName, projectSpecFileIn, read, section } from './markdown.js'
import type { Reading } from './reading.js'
import { expandRange, LABEL, member } from './reference.js'
import { throughKey } from './refwrite.js'
import { indentOf, isHeadingStatement, isStatementStart, type Parsed, parseAt, statementSpan } from './statement.js'

const CITE_LIST = { 'sdd.from': 'from', 'sdd.serves': 'serves', 'sdd.decided-by': 'decided-by' } as const
export const esc = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** One statement or line with references that cites the statement. */
export interface Cite {
	abs: string
	/** 0-based index of the line in the file as it was read. */
	index: number
	/** The statement's ID, or the label of its field bullet; the outcome sentence has `the line`. */
	label: string
	id?: string
	items: { list: (typeof CITE_LIST)[keyof typeof CITE_LIST]; item: string }[]
}

/** The realization beside a spec (R484), and the index range of its section that is the statement's own (R483): its heading to the next of its level or above. */
export function realizationOf(
	reading: Reading,
	abs: string,
	id: string,
): { file: string; own?: { from: number; to: number } } | undefined {
	if (!isProjectSpecName(basename(abs))) return undefined
	const file = resolve(dirname(abs), 'realization.md')
	if (!reading.fs.isFile(file)) return undefined
	const doc = read(reading.fs.read(file))
	const at = doc.headings.findIndex((h) => new RegExp(`^${esc(id)}(?=$|[\\s:(—-])`).test(h.text))
	if (at < 0) return { file }
	const h = doc.headings[at] as { level: number; line: number }
	const next = doc.headings.slice(at + 1).find((x) => x.level <= h.level)
	return { file, own: { from: h.line - 1, to: next ? next.line - 1 : doc.lines.length } }
}

/** The verdict record beside a spec file (R450): `verdicts.md` beside a project or feature spec, `<name>.verdicts.md` beside `<name>.spec.md`. */
export function verdictsOf(abs: string): string | undefined {
	if (isProjectSpecName(basename(abs))) return resolve(dirname(abs), 'verdicts.md')
	return abs.endsWith('.spec.md') ? abs.replace(/\.spec\.md$/, '.verdicts.md') : undefined
}

/** A statement ID a record beside a spec file holds as a citation: a realization key or Untraced line (R505), or the first cell of a verdict row (R450). */
export interface RecordCite {
	kind: 'realization-key' | 'verdict-row'
	/** The record, absolute. */
	file: string
	/** 1-based. */
	line: number
	/** The ID, or `<key>#<ID>`. */
	item: string
}

const ITEM = `(?:[a-z][a-z0-9-]*#)?${LABEL}`

export { firstCell }

/** The indexes of the decision-graph table rows that name an edge: a row refers to the edge its statement declares (R546). */
export function edgeRowsOf(doc: Doc, id: string): number[] {
	const graph = section(doc, 'Decision graph')
	const out: number[] = []
	for (let k = graph?.from ?? 0; graph && k < graph.to; k++) {
		const l = (doc.lines[k] as string).trimStart()
		if (!doc.skip[k] && l.startsWith('|') && firstCell(l) === id) out.push(k)
	}
	return out
}

/**
 * What a removal, renumbering, or move leaves for the agent to edit (R573): each item of a state list, in a decision
 * graph with no chart, that names the statement.
 */
export function stateItemsOf(text: string, file: string, id: string): string[] {
	if (graphKind(text) !== 'no-chart') return []
	const lines = text.split('\n')
	/** Each item of the section with the lines that carry on from it. */
	const items: { line: number; text: string }[] = []
	let open: { line: number; text: string } | undefined
	let blank = false
	for (const k of graphLines(text)) {
		const l = lines[k] as string
		if (l.trim() === '') {
			blank = true
			continue
		}
		if (/^\s*(?:[-*+]|\d+[.)])\s/.test(l)) {
			// A statement's own line is no item of the list.
			const statement = /^\s*[-*+]\s+\*\*[A-Z]{1,3}\d+(?:\.\d+)*\*\*\s+\(/.test(l)
			open = statement ? undefined : { line: k, text: l }
			if (open) items.push(open)
			// After a blank line an item goes on only with an indented line.
		} else if (open && !(blank && !/^\s/.test(l)) && !/^\s*(?:#|\||<!--)/.test(l)) open.text += ` ${l.trim()}`
		else open = undefined
		blank = false
	}
	return items
		.filter((i) => bareToken(id).test(i.text))
		.map((i) => `edit the state-list item on line ${i.line + 1} of ${file}, which names ${id} and is left as it is`)
}

/** The citations of the realization and the verdict record beside a spec file. A cell that is no ID, such as the path a judge's row of a piece holds, cites nothing. */
export function recordCitesOf(reading: Reading, abs: string): RecordCite[] {
	const out: RecordCite[] = []
	const realization = realizationFileOf(reading, abs)
	if (realization !== undefined) {
		const doc = read(reading.fs.read(realization))
		const untraced = section(doc, 'Untraced')
		// A key is what the realization's parser reads as one, so any other heading is a plain heading.
		doc.lines.forEach((text, i) => {
			if (doc.skip[i]) return
			const line = text.replace(/\r$/, '')
			const listed = untraced !== undefined && i >= untraced.from && i < untraced.to
			const item = (SECTION_KEY.exec(line) ?? (listed ? UNTRACED_KEY.exec(line) : null))?.[1]
			if (item !== undefined) out.push({ kind: 'realization-key', file: realization, line: i + 1, item })
		})
	}
	const verdicts = verdictsOf(abs)
	if (verdicts !== undefined && reading.fs.isFile(verdicts)) {
		const doc = read(reading.fs.read(verdicts))
		let rows = false
		doc.lines.forEach((line, i) => {
			if (doc.skip[i] || !line.startsWith('|')) {
				rows = false
				return
			}
			const cell = firstCell(line)
			if (/^\|\s*:?-+:?\s*\|/.test(doc.lines[i + 1] ?? '')) rows = cell === 'Criterion'
			else if (rows && new RegExp(`^${ITEM}$`).test(cell))
				out.push({ kind: 'verdict-row', file: verdicts, line: i + 1, item: cell })
		})
	}
	return out
}

/** The realization beside a spec, when there is one. */
function realizationFileOf(reading: Reading, abs: string): string | undefined {
	if (!isProjectSpecName(basename(abs))) return undefined
	const file = resolve(dirname(abs), 'realization.md')
	return reading.fs.isFile(file) ? file : undefined
}

/** The statements a record citation beside `spec` names: a bare ID that spec's own (R450, R484), a keyed one through the spec's records. */
export function recordCiteNames(reading: Reading, spec: string, c: RecordCite): { file: string; id: string }[] {
	if (!c.item.includes('#'))
		return reading.defined.get(reading.shown(spec))?.has(c.item) ? [{ file: spec, id: c.item }] : []
	const r = reading.ctx.resolver.resolveItem(c.item, spec, 'from')
	return r.ok && Array.isArray(r.covers) ? r.covers.map((x) => ({ file: resolve(x.file), id: x.id })) : []
}

/** The heading of the record entry a citing line's paragraph goes under: its ID, its use case for a field bullet, the section for an outcome sentence (R402). */
export function headingOf(reading: Reading, abs: string, c: { index: number; id?: string }): string {
	if (c.id !== undefined) return c.id
	const doc = reading.doc(abs)
	const own = parseAt(doc, c.index)
	for (let k = c.index - 1; k >= 0; k--) {
		if (doc.skip[k]) continue
		const l = doc.lines[k] as string
		if (own.ok && own.field !== undefined) {
			const p = isStatementStart(doc, k) ? parseAt(doc, k) : undefined
			if (p?.ok && p.id !== undefined && /^UC\d+$/.test(p.id)) return p.id
		} else {
			const h = /^#{1,6}\s+(.*)$/.exec(l)
			if (h) return (h[1] as string).trim()
		}
	}
	return basename(abs)
}

/** The test files a code spec lists, absolute. */
export function testsOf(spec: string, front: string | undefined): string[] {
	if (front === undefined) return []
	try {
		const tests = (parse(front, FRONT_YAML) as { tests?: unknown } | null)?.tests
		return (Array.isArray(tests) ? tests : [])
			.filter((t): t is string => typeof t === 'string')
			.map((t) => resolve(dirname(spec), t))
	} catch {
		return []
	}
}

/** An ID as a token of any words, never an end of a range: the coverage of criteria by tests reads with it. */
export const bareToken = (id: string): RegExp => new RegExp(`(?<![\\w.#/-])${esc(id)}(?![\\w-]|\\.\\d|\\.\\.)`, 'g')
/** `<key>#<ID>` as a token of any words, with the key captured. */
export const keyedToken = (id: string): RegExp =>
	new RegExp(`(?<![\\w.#/-])([a-z0-9][a-z0-9-]*)#${esc(id)}(?![\\w-]|\\.\\d|\\.\\.)`, 'g')

export interface TestCite {
	spec: string
	file: string
	/** 0-based. */
	index: number
	name: string
	/** The form the name writes the statement in, as `E9` or `spec#E9`; a member of a braced group is written as its ID. */
	token: string
	/** The key of a keyed token; empty for a bare one. */
	key: string
	/** Where the ID, with its key when it is written beside it, starts and ends in the test file. */
	start: number
	end: number
}

/** What ends an ID of a test name: no word goes on, and it is no end of a range. */
const ENDS = '(?![\\w-]|\\.\\d|\\.\\.)'
const KEY = '[a-z0-9][a-z0-9-]*'
/** An ID of a test name, the key captured when it has one. */
const ANY_TOKEN = new RegExp(`(?<![\\w.#/-])(?:(${KEY})#)?(${LABEL})${ENDS}`, 'g')
/** A braced group under a key in a test name, `<key>#{<member>, <member>}` (R481). */
const GROUP_TOKEN = new RegExp(`(?<![\\w.#/-])(${KEY})#\\{([^{}]*)\\}`, 'g')
/** A list of IDs separated by commas. */
const LISTED = `(?:${KEY}#\\{[^{}]*\\}|(?:${KEY}#)?${LABEL}${ENDS})`
const ID_LIST = `${LISTED}(?:\\s*,\\s*${LISTED})*`
/** The places a bare ID is read at: the list that opens a name, and a list alone in parentheses or square brackets. */
const LIST_PLACES = [
	new RegExp(`^\\s*${ID_LIST}`, 'g'),
	new RegExp(`\\(\\s*${ID_LIST}\\s*\\)`, 'g'),
	new RegExp(`\\[\\s*${ID_LIST}\\s*\\]`, 'g'),
]

/** A bare token that reads as an ID of a code spec: `E` or `UC`, the prefixes its statements take. Any other, as `S3` or `SHA256`, is a word. */
const OWN_ID = /^(?:E|UC)\d/

/** One ID of a test name, and where it is written in the name. */
interface TitleId {
	start: number
	end: number
	/** The form the name writes it in, as `E9` or `spec#E9`; a member of a braced group carries the group's key. */
	token: string
	/** The key of a keyed one; empty for a bare one. */
	key: string
	id: string
}

/**
 * The IDs a test name holds (R387, R481), a keyed one where `declares` its key. For the check, which reports an ID that
 * names nothing, a bare one counts only with the prefix `E` or `UC`, where it opens the name or stands in parentheses or
 * square brackets, alone or in a list. To find the mentions of a statement that exists, `anywhere` counts every bare one.
 */
function titleIds(name: string, declares: (key: string) => boolean, anywhere = false): TitleId[] {
	const places = LIST_PLACES.flatMap((place) =>
		[...name.matchAll(place)].map((m) => ({ from: m.index, to: m.index + m[0].length })),
	)
	const listed = (at: number, id: string): boolean => OWN_ID.test(id) && places.some((p) => at >= p.from && at < p.to)
	const out: TitleId[] = []
	const rest = name.replace(GROUP_TOKEN, (group: string, key: string, members: string, at: number) => {
		for (const m of members.matchAll(ANY_TOKEN)) {
			const id = m[2] as string
			const start = at + key.length + 2 + m.index + m[0].length - id.length
			if (declares(key)) out.push({ start, end: start + id.length, token: `${key}#${id}`, key, id })
		}
		return ' '.repeat(group.length)
	})
	for (const m of rest.matchAll(ANY_TOKEN)) {
		const [token, key = '', id = ''] = m
		const start = m.index
		const counts = key === '' ? anywhere || listed(start, id) : declares(key)
		if (counts) out.push({ start, end: start + token.length, token, key, id })
	}
	return out.sort((a, b) => a.start - b.start)
}

/** The test files each code spec of the project lists, each with those that list it, kept for each reading. */
const LISTERS = new WeakMap<Reading, Map<string, string[]>>()

function listersOf(reading: Reading, test: string): string[] {
	let listers = LISTERS.get(reading)
	if (!listers) {
		listers = new Map()
		for (const spec of reading.files)
			if (spec.endsWith('.spec.md'))
				for (const file of new Set(testsOf(spec, reading.doc(spec).front)))
					listers.set(file, [...(listers.get(file) ?? []), spec])
		LISTERS.set(reading, listers)
	}
	return listers.get(test) ?? []
}

/** An ID a test name holds that names no statement. */
export interface UnknownTestCite {
	file: string
	/** 0-based. */
	index: number
	/** The form the name writes it in, as `E9` or `spec#E9`. */
	token: string
	/** Every code spec that lists the file. */
	specs: string[]
}

/**
 * The IDs in the names of the test files a code spec lists that no code spec listing the file resolves (R375, R387): a
 * bare one is such a spec's own item, and `<key>#<ID>` resolves through a key such a spec declares, as an item written
 * in it does.
 */
export function unknownTestCitesOf(reading: Reading, spec: string): UnknownTestCite[] {
	const out: UnknownTestCite[] = []
	for (const file of testsOf(spec, reading.doc(spec).front)) {
		if (!reading.fs.isFile(file)) continue
		const specs = listersOf(reading, file)
		const listers = specs.map((lister) => {
			const entries = readEntries(reading.doc(lister).front)
			return {
				spec: lister,
				own: reading.defined.get(reading.shown(lister)),
				declares: (key: string): boolean => entries.implements.has(key) || entries.imports.has(key),
			}
		})
		const declares = (key: string): boolean => listers.some((l) => l.declares(key))
		for (const { title, line: index } of testTitles(reading.fs.read(file), file)) {
			const unknown = titleIds(title, declares).filter(
				({ token, key, id }) =>
					!listers.some((l) =>
						key === ''
							? (l.own?.has(id) ?? false)
							: l.declares(key) && reading.ctx.resolver.resolveItem(token, l.spec, 'from').ok,
					),
			)
			for (const token of new Set(unknown.map((u) => u.token))) out.push({ file, index, token, specs })
		}
	}
	return out
}

/** The test names that cite a statement, wherever in a name its ID stands: each code spec that lists its test files reads an ID in a name against itself, and `<key>#<ID>` against the file its record declares for the key (R387). */
export function testCitesOf(reading: Reading, abs: string, id: string): TestCite[] {
	const out: TestCite[] = []
	for (const spec of reading.files) {
		if (!spec.endsWith('.spec.md')) continue
		const doc = reading.doc(spec)
		const entries = readEntries(doc.front)
		const keys = new Map<string, string>()
		for (const r of [entries.implements, entries.imports])
			for (const [k, ref] of r) if (!/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(ref)) keys.set(k, resolve(dirname(spec), ref))
		for (const file of testsOf(spec, doc.front)) {
			if (!reading.fs.isFile(file)) continue
			for (const t of testTitles(reading.fs.read(file), file))
				for (const found of titleIds(t.title, (key) => keys.has(key), true)) {
					if (found.id !== id || (found.key === '' ? spec : keys.get(found.key)) !== abs) continue
					out.push({
						spec,
						file,
						index: t.line,
						name: t.title,
						token: found.token,
						key: found.key,
						start: t.start + found.start,
						end: t.start + found.end,
					})
				}
		}
	}
	return out
}

/** The spec a realization covers, the one beside it (R484), its `spec.md` or its `README.md`, or none for any other file. */
export const projectSpecOf = (file: string, isFile: (path: string) => boolean = existsSync): string | undefined =>
	basename(file) === 'realization.md'
		? (projectSpecFileIn(dirname(file), isFile) ?? resolve(dirname(file), 'spec.md'))
		: undefined

/**
 * What an item names, as the statements it names by its form (a range names its two ends, R490). A bare ID in a
 * realization names the spec beside it (R484), whatever the resolver reads it as.
 */
export function namesOf(reading: Reading, file: string, item: string, list: 'from' | 'serves' | 'decided-by') {
	const design = projectSpecOf(file, reading.fs.isFile)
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
/** The statements an item covers, a range by the IDs its file declares between its ends (R490), and a bare ID of a realization as the spec beside it (R484). */
export function coversOf(
	reading: Reading,
	file: string,
	item: string,
	list: 'from' | 'serves' | 'decided-by',
): { file: string; id: string }[] {
	const design = projectSpecOf(file, reading.fs.isFile)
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

/** The statements the one at line `i` holds: a use case with its extensions, or a heading over criteria (R349). */
export function heldBy(doc: ReturnType<Reading['doc']>, i: number): string[] {
	const held: string[] = []
	const first = doc.lines[i] as string
	const heading = isHeadingStatement(doc, i)
	const level = heading ? (/^#+/.exec(first.trim())?.[0].length as number) : 0
	const indent = indentOf(first)
	for (let k = i + 1; k < doc.lines.length; k++) {
		const l = doc.lines[k] as string
		if (doc.skip[k]) continue
		if (heading) {
			const h = /^(#{1,6})\s/.exec(l)
			if (h && (h[1] as string).length <= level) break
		} else if (l.trim() !== '' && indentOf(l) <= indent) break
		if (isStatementStart(doc, k)) {
			const p = parseAt(doc, k)
			if (p.ok && p.id !== undefined) held.push(p.id)
		}
	}
	return held
}

/**
 * Every statement or line with references that names the statement through one of its lists, the statement's own line
 * left out. With `own` set to the index range of the statement's realization section, the lines of that range are left
 * out too (R409); a renumbering keeps them, since their items are rewritten (R483).
 */
export function citersOf(
	reading: Reading,
	abs: string,
	id: string,
	index: number,
	skip?: { file: string; from: number; to: number },
): Cite[] {
	const cites: Cite[] = []
	for (const file of reading.files) {
		const f = reading.findings(file)
		const byLine = new Map<number, Cite>()
		for (const c of f.cites) {
			const named = namesOf(reading, file, c.item, CITE_LIST[c.list]).some(
				(n) => resolve(n.file) === abs && n.id === id,
			)
			if (!named) continue
			if (file === abs && c.line - 1 === index) continue
			if (skip && file === skip.file && c.line - 1 >= skip.from && c.line - 1 < skip.to) continue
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
	return cites
}

/** The first citation that holds the statement as an end of a range (R321): its file, line, and the range as written. */
export function rangeEndOf(
	reading: Reading,
	cites: Cite[],
	abs: string,
	id: string,
): { file: string; line: number; range: string } | undefined {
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
					return { file: c.abs, line: c.index + 1, range: itemOf(a.q, m) }
		}
	}
	return undefined
}

/** Every range of a reference list that covers a statement, as an end of it or lying inside it (R485): its file, line, and the range as written, in the order of the files and their lines. */
export function rangesCovering(
	reading: Reading,
	abs: string,
	id: string,
): { file: string; line: number; range: string }[] {
	const out: { file: string; line: number; range: string }[] = []
	for (const file of reading.files) {
		const declared = declaredOf(readEntries(reading.doc(file).front))
		for (const c of reading.findings(file).cites) {
			const list = CITE_LIST[c.list]
			if (list === 'decided-by') continue
			const a = atomOf(list, c.item, declared)
			if (a.kind !== 'ids') continue
			for (const m of a.members) {
				if (!isRange(m)) continue
				const item = itemOf(a.q, m)
				const hit = (n: { file: string; id: string }): boolean => resolve(n.file) === abs && n.id === id
				if (namesOf(reading, file, item, list).some(hit) || coversOf(reading, file, item, list).some(hit))
					out.push({ file, line: c.line, range: item })
			}
		}
	}
	return out
}

/**
 * A citing statement or line as a command rewrites it: what it parsed to and the index of its annotation line, or what
 * stops the rewrite, to follow "<file>:<line> " in a refusal. `statement-renumber.ts` and `spec-entry.ts` share it.
 */
export function annotationOf(
	reading: Reading,
	abs: string,
	index: number,
): { ok: true; parsed: Extract<Parsed, { ok: true }>; annotation: number } | { ok: false; message: string } {
	const doc = reading.doc(abs)
	const parsed = parseAt(doc, index)
	if (!parsed.ok) return { ok: false, message: 'is not a readable statement' }
	const span = statementSpan(doc, index)
	for (let k = index + 1; k < doc.lines.length; k++)
		if (isAnnotationComment(doc.lines[k] as string) && (doc.lines[k] as string).trim() === span.annotation)
			return { ok: true, parsed, annotation: k }
	return { ok: false, message: 'has no ail annotation line' }
}

/** Whether an item of a list cites through a key (spec-integrity UC32.2, UC24.31): `<key>#<ID>`, the key alone, or an issue or merge request source, `<key>#<number>` or `<key>!<number>`. */
export function itemThroughKey(a: Atom, key: string): boolean {
	if (a.kind === 'ids') return a.q === key
	return throughKey(a.kind === 'source' ? a.source : a.raw, key)
}

/** Every statement or line of a spec file with an item that cites through one of the file's keys, the items that do (UC32.2). */
export function keyCitersOf(reading: Reading, abs: string, key: string): Cite[] {
	const cites: Cite[] = []
	const declared = declaredOf(readEntries(reading.doc(abs).front))
	const byLine = new Map<number, Cite>()
	for (const c of reading.findings(abs).cites) {
		if (!itemThroughKey(atomOf(CITE_LIST[c.list], c.item, declared), key)) continue
		let cite = byLine.get(c.line)
		if (!cite) {
			cite = {
				abs,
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
	return cites
}

/** The test names of the test files a code spec lists that cite through one of its keys, `<key>#<ID>` (R387, UC32.2). */
export function keyTestCitesOf(
	reading: Reading,
	spec: string,
	key: string,
): { file: string; index: number; name: string }[] {
	const out: { file: string; index: number; name: string }[] = []
	if (!spec.endsWith('.spec.md')) return out
	const through = new RegExp(`(?<![\\w.#/-])${esc(key)}#(?=[A-Z{])`)
	for (const file of testsOf(spec, reading.doc(spec).front)) {
		if (!reading.fs.isFile(file)) continue
		for (const { title: name, line: index } of testTitles(reading.fs.read(file), file))
			if (through.test(name)) out.push({ file, index, name })
	}
	return out
}
