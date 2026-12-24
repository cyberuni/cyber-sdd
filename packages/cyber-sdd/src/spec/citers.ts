// What cites a statement, found the one way for the commands that rewrite or drop its citers (spec-integrity R316, R318,
// R369, R370, R387, R402, R409, R483, R484): the statements and lines whose reference lists name it, the test names that
// cite it, its realization section, its verdict rows, and what it holds. `statement-remove.ts` and `statement-renumber.ts`
// share it.
import { existsSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { parse } from 'yaml'
import { testTitles } from '../realization/test-titles.js'
import { FRONT_YAML, readEntries } from './entries.js'
import { type Atom, atomOf, declaredOf, isRange, itemOf } from './list-items.js'
import { isAnnotationComment, isProjectSpecName, projectSpecFileIn, read, section } from './markdown.js'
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

/** The realization beside a project spec (R484), and the index range of its section that is the statement's own (R483): its heading to the next of its level or above. */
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

/** The verdict record beside a spec file (R450): `verdicts.md` beside a project spec, `<name>.verdicts.md` beside `<name>.spec.md`. */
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

/** The citations of the realization and the verdict record beside a spec file. A cell that is no ID, such as the path a judge's row of a piece holds, cites nothing. */
export function recordCitesOf(reading: Reading, abs: string): RecordCite[] {
	const out: RecordCite[] = []
	const realization = realizationFileOf(reading, abs)
	if (realization !== undefined) {
		const doc = read(reading.fs.read(realization))
		const untraced = section(doc, 'Untraced')
		const key = new RegExp(`^\\**(${LABEL})(?![\\w.#-])`)
		for (const h of doc.headings) {
			const item = h.level === 2 ? key.exec(h.text)?.[1] : undefined
			if (item !== undefined) out.push({ kind: 'realization-key', file: realization, line: h.line, item })
		}
		if (untraced)
			for (let i = untraced.from; i < untraced.to; i++) {
				const item = new RegExp(`^- \\**(${LABEL})(?![\\w#-])`).exec(doc.lines[i] as string)?.[1]
				if (item !== undefined && !doc.skip[i])
					out.push({ kind: 'realization-key', file: realization, line: i + 1, item })
			}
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
			const cell = (line.split('|')[1] ?? '').trim().replace(/^[*`]+|[*`]+$/g, '')
			if (/^\|\s*:?-{3,}/.test(doc.lines[i + 1] ?? '')) rows = cell === 'Criterion'
			else if (rows && new RegExp(`^${ITEM}$`).test(cell))
				out.push({ kind: 'verdict-row', file: verdicts, line: i + 1, item: cell })
		})
	}
	return out
}

/** The realization beside a project spec, when there is one. */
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
			const p = isStatementStart(l) ? parseAt(doc, k) : undefined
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

/** An ID as a token of a test name, never an end of a range. */
export const bareToken = (id: string): RegExp => new RegExp(`(?<![\\w.#/-])${esc(id)}(?![\\w-]|\\.\\d|\\.\\.)`, 'g')
/** `<key>#<ID>` as a token of a test name, with the key captured. */
export const keyedToken = (id: string): RegExp =>
	new RegExp(`(?<![\\w.#/-])([a-z0-9][a-z0-9-]*)#${esc(id)}(?![\\w-]|\\.\\d|\\.\\.)`, 'g')

export interface TestCite {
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

/** Every ID token of a test name, the key captured when it has one: the shapes of `bareToken` and `keyedToken`, for any ID. */
const ANY_TOKEN = new RegExp(`(?<![\\w.#/-])(?:([a-z0-9][a-z0-9-]*)#)?(${LABEL})(?![\\w-]|\\.\\d|\\.\\.)`, 'g')
/** A braced group under a key in a test name, `<key>#{<member>, <member>}` (R481). */
const GROUP_TOKEN = /(?<![\w.#/-])([a-z0-9][a-z0-9-]*)#\{([^{}]*)\}/g

/** The IDs of a test name as written, each with its key when it has one; a group's members carry its key (R387, R481). */
function testTokensOf(name: string): { token: string; key?: string; id: string }[] {
	const out: { token: string; key?: string; id: string }[] = []
	const rest = name.replace(GROUP_TOKEN, (_, key: string, members: string) => {
		for (const [, , id] of members.matchAll(ANY_TOKEN))
			out.push({ token: `${key}#${id as string}`, key, id: id as string })
		return ' '
	})
	for (const [token, key, id] of rest.matchAll(ANY_TOKEN))
		out.push({ token, ...(key !== undefined ? { key } : {}), id: id as string })
	return out
}

/** A bare token that reads as an ID of a code spec: `E` or `UC`, the prefixes its statements take. Any other, as `S3` or `SHA256`, is a word. */
const OWN_ID = /^(?:E|UC)\d/

/** An ID a test name holds that names no statement. */
export interface UnknownTestCite {
	file: string
	/** 0-based. */
	index: number
	/** The form the name writes it in, as `E9` or `spec#E9`. */
	token: string
}

/**
 * The IDs in the names of the test files a code spec lists that name nothing (R375, R387): a bare one is that spec's own
 * item, read as an ID only when it has a prefix of a code spec's statements, and `<key>#<ID>` resolves through a key the
 * spec declares, as an item written in it does.
 */
export function unknownTestCitesOf(reading: Reading, spec: string): UnknownTestCite[] {
	const out: UnknownTestCite[] = []
	const doc = reading.doc(spec)
	const entries = readEntries(doc.front)
	const own = reading.defined.get(reading.shown(spec))
	const names = (token: string, key: string | undefined, id: string): boolean => {
		if (key === undefined) return !OWN_ID.test(id) || (own?.has(id) ?? false)
		return (
			(entries.implements.has(key) || entries.imports.has(key)) &&
			reading.ctx.resolver.resolveItem(token, spec, 'from').ok
		)
	}
	for (const file of testsOf(spec, doc.front)) {
		if (!reading.fs.isFile(file)) continue
		for (const { title, line: index } of testTitles(reading.fs.read(file))) {
			const unknown = new Set<string>()
			for (const { token, key, id } of testTokensOf(title)) if (!names(token, key, id)) unknown.add(token)
			for (const token of unknown) out.push({ file, index, token })
		}
	}
	return out
}

/** The test names that cite a statement: each code spec that lists its test files reads an ID in a name against itself, and `<key>#<ID>` against the file its record declares for the key (R387). */
export function testCitesOf(reading: Reading, abs: string, id: string): TestCite[] {
	const out: TestCite[] = []
	const bare = bareToken(id)
	const keyed = keyedToken(id)
	for (const spec of reading.files) {
		if (!spec.endsWith('.spec.md')) continue
		const doc = reading.doc(spec)
		const entries = readEntries(doc.front)
		const keys = new Map<string, string>()
		for (const r of [entries.implements, entries.imports])
			for (const [k, ref] of r) if (!/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(ref)) keys.set(k, resolve(dirname(spec), ref))
		for (const file of testsOf(spec, doc.front)) {
			if (!reading.fs.isFile(file)) continue
			for (const { title: name, line: index } of testTitles(reading.fs.read(file))) {
				if (spec === abs)
					for (const t of name.matchAll(bare)) out.push({ spec, file, index, name, token: t[0], key: '' })
				for (const t of name.matchAll(keyed))
					if (keys.get(t[1] as string) === abs) out.push({ spec, file, index, name, token: t[0], key: t[1] as string })
			}
		}
	}
	return out
}

/** The project spec a realization covers, the one beside it (R484), its `spec.md` or its `README.md`, or none for any other file. */
export const projectSpecOf = (file: string, isFile: (path: string) => boolean = existsSync): string | undefined =>
	basename(file) === 'realization.md'
		? (projectSpecFileIn(dirname(file), isFile) ?? resolve(dirname(file), 'spec.md'))
		: undefined

/**
 * What an item names, as the statements it names by its form (a range names its two ends, R490). A bare ID in a
 * realization names the project spec beside it (R484), whatever the resolver reads it as.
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
/** The statements an item covers, a range by the IDs its file declares between its ends (R490), and a bare ID of a realization as the project spec beside it (R484). */
export function coversOf(
	reading: Reading,
	file: string,
	item: string,
	list: 'from' | 'serves',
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
		for (const { title: name, line: index } of testTitles(reading.fs.read(file)))
			if (through.test(name)) out.push({ file, index, name })
	}
	return out
}
