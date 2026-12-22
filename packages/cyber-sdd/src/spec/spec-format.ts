// The command that formats the reference lists of the spec set (spec-integrity UC33, R320, R364, R374, R391, R470, R474,
// R475, R476, R477, R478, R479, R482, R490, R491, R518): each `sdd.from`, `sdd.serves`, and `sdd.decided-by` list of the
// files it is given holds each item once, a hyphen range is written `..`, ranges that overlap or lie next to each other
// are one, and the items of one file or one decision source are one braced group, until nothing more can change. It
// rewrites each list through the shared atoms (`list-items.ts`, `rewrite-cites.ts`) and writes the files, the record
// paragraphs, and the registry through the write step, which checks the set whole and writes it or refuses and writes
// nothing. Before it asks the step it reads the result and checks that no list names anything it did not (R470).
import { existsSync, readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { headingOf, namesOf, projectSpecOf } from './citers.js'
import { type CommitReason, commitEdits } from './commit.js'
import { recordFileOf } from './create.js'
import { overlay } from './files.js'
import { type Atom, itemOf, placeInGroup, render, writtenMembers } from './list-items.js'
import { withParagraph } from './paragraph.js'
import { type Reading, readProject } from './reading.js'
import { type Ctx, expandRange, member } from './reference.js'
import { type CiteChange, rewriteLists } from './rewrite-cites.js'
import type { Edit, WriteOptions } from './write.js'

export interface FormatInput {
	/** The spec files or folders to format, each read from `cwd`; the whole spec set when none is named (R474). */
	parts?: string[]
	/** The folder a part is read from; the working directory by default. */
	cwd?: string
	/** The source and the evidence of the change, which opens each record paragraph the command writes. */
	record?: string
}

type Reason = 'missing-part' | 'unreadable' | 'form' | 'resolution' | CommitReason

/** What the command did to one item of a list (R476). */
type What = 'rewritten' | 'dropped' | 'merged' | 'gathered'

interface Formatted {
	file: string
	line: number
	list: string
	what: What
	from: string
	/** What the item became, or why it was dropped. */
	to: string
}

export type FormatResult =
	| {
			done: true
			/** False when no list needed a change, which is said and writes no file (R477). */
			changed: boolean
			message: string
			/** The items the command rewrote, dropped, merged, or gathered, by the file and line of their statement. */
			formatted: Formatted[]
			files: string[]
			registry: string
	  }
	| {
			done: false
			reason: Reason
			message: string
			/** The part, file, or line a refusal names. */
			item?: string
			/** The files written before a failure in the writes themselves, which is not undone (R320). */
			written?: string[]
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const refuse = (
	reason: Reason,
	message: string,
	more: Partial<Extract<FormatResult, { done: false }>> = {},
): FormatResult => ({ done: false, reason, message, ...more })

type Change = CiteChange & { what: What }

/** What one item of a `sdd.from` or `sdd.serves` list is, for the rules that drop, merge, and gather (R474, R475, R490). */
interface Item {
	/** The atom of the list the item was read from. */
	atom: number
	/** The atom itself when it is kept as it is: an item that is no ID or range. */
	opaque?: Atom
	q: string
	/** The member as it is written now; a hyphen range is rewritten when it resolves. */
	m: string
	/** The item as it was written, for the record. */
	orig: string
	kind: 'point' | 'range' | 'other'
	/** Whether the item resolves to a statement or an item of a file that opts in (R490, R532). */
	ok: boolean
	/** The file, prefix, level, and width that the numbers `lo` and `hi` are of; none for another item. */
	level: string
	lo: number
	hi: number
	firstId: string
	lastId: string
	/** What the item is, to tell two alike: the statement it names, or the text as written (R374, R478). */
	key: string
}

const ID_RE = /^([A-Z]{1,3})(\d+(?:\.\d+)*)$/
const HYPHEN = /^[A-Z]{1,3}\d+(?:\.\d+)*-[A-Z]{1,3}\d+(?:\.\d+)*$/

/** The level of an ID in a file, and its number: IDs of one file, prefix, extension level, use case, and digit width (R490). */
function positionOf(file: string, id: string): { level: string; n: number } | undefined {
	const x = ID_RE.exec(id)
	if (!x) return undefined
	const parts = (x[2] as string).split('.')
	const last = parts.pop() as string
	return {
		level: `${file}\0${x[1]}\0${parts.join('.')}\0${/^0\d/.test(last) ? last.length : 0}`,
		n: Number(last),
	}
}

/** The same ID ends at the same level. */
const within = (a: Item, b: Item): boolean => a.level === b.level && b.lo <= a.lo && a.hi <= b.hi
const same = (a: Item, b: Item): boolean => a.level === b.level && a.lo === b.lo && a.hi === b.hi

/** Formats the lists of one statement as UC33 says. `reading` is the project as it was read. */
function formatter(reading: Reading, file: string) {
	const design = projectSpecOf(file, reading.fs.isFile)

	/** Whether an item names a statement or an item of a file that opts in, and the file it is of (R490, R484). */
	function resolves(list: Ctx, q: string, form: string): { ok: boolean; file?: string } {
		if (design && q === '') {
			const known = reading.defined.get(reading.shown(design))
			const m = member(form)
			if ('id' in m) return { ok: known?.has(m.id) === true, file: design }
			if ('first' in m) {
				const r = expandRange(m.first, m.last)
				return { ok: Array.isArray(r) && known?.has(m.first) === true && known?.has(m.last) === true, file: design }
			}
			return { ok: false }
		}
		const item = itemOf(q, form)
		const r = reading.ctx.resolver.resolveItem(item, file, list)
		if (r.ok && Array.isArray(r.covers) && r.covers.length > 0)
			return { ok: true, file: resolve(r.covers[0]?.file as string) }
		// An item an older form reads (legacy.ts) names no statement by this reading: it is left as written.
		if (r.ok) return { ok: false }
		// A bare ID that names nothing is still the citing file's own (R437), whichever family an older form reads it through.
		if (q === '') return { ok: false, file: resolve(file) }
		const files = new Set(namesOf(reading, file, item, list as 'from' | 'serves').map((n) => resolve(n.file)))
		return { ok: false, ...(files.size === 1 ? { file: [...files][0] as string } : {}) }
	}

	/** One member of a list as an item. */
	function itemOfMember(atom: number, q: string, written: string, list: Ctx): Item {
		const orig = itemOf(q, written)
		const other: Item = {
			atom,
			q,
			m: written,
			orig,
			kind: 'other',
			ok: false,
			level: '',
			lo: 0,
			hi: 0,
			firstId: '',
			lastId: '',
			key: `text\0${orig}`,
		}
		let form = written
		if (HYPHEN.test(written)) {
			const h = member(written)
			if ('first' in h) form = `${h.first}..${h.last}`
		}
		const m = member(form)
		if ('bad' in m) return other
		const r = resolves(list, q, form)
		if (r.file === undefined) return other
		const rewritten = form !== written && r.ok
		if ('id' in m) {
			const p = positionOf(r.file, m.id)
			if (!p) return other
			return {
				...other,
				m: m.id,
				kind: 'point',
				ok: r.ok,
				level: p.level,
				lo: p.n,
				hi: p.n,
				firstId: m.id,
				lastId: m.id,
				key: r.ok && reading.ctx.isSpec(r.file) ? `statement\0${r.file}\0${m.id}` : other.key,
			}
		}
		const a = positionOf(r.file, m.first)
		const b = positionOf(r.file, m.last)
		if (!a || !b || a.level !== b.level) return { ...other, kind: 'range', m: rewritten ? form : written }
		return {
			...other,
			m: rewritten ? form : written,
			kind: 'range',
			ok: r.ok,
			level: a.level,
			lo: a.n,
			hi: b.n,
			firstId: m.first,
			lastId: m.last,
			key: r.ok && reading.ctx.isSpec(r.file) ? `range\0${r.file}\0${m.first}\0${m.last}` : other.key,
		}
	}

	/** The `sdd.from` or `sdd.serves` list: ID and range items, dropped, merged, and gathered (R474, R475, R476). */
	function ids(list: Ctx, atoms: Atom[]): { atoms: Atom[]; changes: Change[] } | undefined {
		const changes: Change[] = []
		const say = (what: What, from: string, to = ''): void => {
			changes.push({ list: `sdd.${list}`, from, to, what })
		}
		let items: Item[] = []
		const whole = (a: Atom, k: number): Item => ({
			atom: k,
			opaque: a,
			q: '',
			m: a.raw.trim(),
			orig: a.raw.trim(),
			kind: 'other',
			ok: false,
			level: '',
			lo: 0,
			hi: 0,
			firstId: '',
			lastId: '',
			key: `text\0${a.raw.trim()}`,
		})
		atoms.forEach((a, k) => {
			if (a.kind !== 'ids') {
				items.push(whole(a, k))
				return
			}
			const mine = writtenMembers(a).map((m) => itemOfMember(k, a.q, m, list))
			// An item that holds a member that does not resolve names nothing as a whole, and a member joined to it would lose what it named: it is kept as written (R470, R478).
			if (mine.length > 1 && mine.some((i) => !i.ok)) {
				items.push(whole(a, k))
				return
			}
			// A lone item that does not resolve is dropped or kept as it is, and never joined to another (R478).
			for (const i of mine) items.push(i.ok ? i : { ...i, opaque: a })
		})
		for (const it of items) {
			const was = itemOf(it.q, it.m)
			if (it.kind === 'range' && it.ok && it.orig !== was) say('rewritten', it.orig, was)
		}
		/** Why an item is dropped, or none (R474, R478). */
		const dropped = (it: Item, at: number): string | undefined => {
			const earlier = items.slice(0, at).find((o) => o.key === it.key)
			if (earlier) return `a duplicate of ${itemOf(earlier.q, earlier.m)}`
			if (it.kind === 'point') {
				// An ID a range of the list covers is dropped wherever it sits, whether or not it names a statement (R474, R478).
				const r = items.find((o) => o !== it && o.kind === 'range' && o.ok && within(it, o))
				if (r) return `covered by ${itemOf(r.q, r.m)}`
			}
			if (it.kind === 'range' && it.ok) {
				const r = items.find((o) => o !== it && o.kind === 'range' && o.ok && within(it, o) && !same(it, o))
				if (r) return `inside ${itemOf(r.q, r.m)}`
			}
			return undefined
		}
		const touching = (a: Item, b: Item): boolean =>
			a.ok &&
			b.ok &&
			a.kind !== 'other' &&
			b.kind !== 'other' &&
			(a.kind === 'range' || b.kind === 'range') &&
			a.level === b.level &&
			a.lo <= b.hi + 1 &&
			b.lo <= a.hi + 1
		for (let round = 0; round < 100; round++) {
			let moved = false
			const out = items.filter((it, at) => {
				const why = dropped(it, at)
				if (why === undefined) return true
				say('dropped', itemOf(it.q, it.m), why)
				moved = true
				return false
			})
			items = out
			search: for (let i = 0; i < items.length; i++)
				for (let j = i + 1; j < items.length; j++) {
					const a = items[i] as Item
					const b = items[j] as Item
					if (!touching(a, b)) continue
					const low = a.lo <= b.lo ? a : b
					const high = a.hi >= b.hi ? a : b
					const m = `${low.firstId}..${high.lastId}`
					const merged: Item = {
						...a,
						m,
						kind: 'range',
						lo: low.lo,
						hi: high.hi,
						firstId: low.firstId,
						lastId: high.lastId,
						key: `range\0${low.firstId}\0${high.lastId}\0${a.level}`,
					}
					say('merged', itemOf(a.q, a.m), itemOf(a.q, m))
					say('merged', itemOf(b.q, b.m), itemOf(a.q, m))
					items.splice(j, 1)
					items[i] = merged
					moved = true
					break search
				}
			if (!moved) break
		}
		// The items of one qualifier are one braced group, at the place of the first (R476).
		const out: Atom[] = []
		const via = new Map<Atom, Set<number>>()
		for (const it of items) {
			if (it.opaque) {
				// An item kept as written is never a group another item joins (R482).
				out.push(it.opaque.kind === 'ids' ? { kind: 'opaque', raw: it.opaque.raw } : it.opaque)
				continue
			}
			const before = out.length
			placeInGroup(out, it.q, it.m)
			const g = (it.q === '' ? out[before] : out.find((x) => x.kind === 'ids' && x.q === it.q)) as Atom
			via.set(g, (via.get(g) ?? new Set()).add(it.atom))
		}
		return finish(atoms, out, via, changes, say)
	}

	/** The `sdd.decided-by` list: a source and each of its labels is an item, the labels of one source gathered (R518). */
	function decided(list: Ctx, atoms: Atom[]): { atoms: Atom[]; changes: Change[] } | undefined {
		const changes: Change[] = []
		const say = (what: What, from: string, to = ''): void => {
			changes.push({ list: `sdd.${list}`, from, to, what })
		}
		const seen = new Map<string, string>()
		const out: Atom[] = []
		const via = new Map<Atom, Set<number>>()
		atoms.forEach((a, k) => {
			if (a.kind !== 'source') {
				const key = `text\0${a.raw.trim()}`
				if (seen.has(key)) {
					say('dropped', a.raw.trim(), `a duplicate of ${seen.get(key)}`)
					return
				}
				seen.set(key, a.raw.trim())
				out.push(a)
				return
			}
			for (const label of a.labels.length === 0 ? [undefined] : a.labels) {
				const text = label === undefined ? a.source : `${a.source} ${label}`
				const key = `${a.source}\0${label ?? ''}`
				if (seen.has(key)) {
					say('dropped', text, `a duplicate of ${seen.get(key)}`)
					continue
				}
				seen.set(key, text)
				const group =
					label === undefined
						? undefined
						: out.find(
								(x): x is Extract<Atom, { kind: 'source' }> =>
									x.kind === 'source' && x.source === a.source && x.labels.length > 0,
							)
				if (group) {
					group.labels.push(label as string)
					group.touched = true
					via.set(group, (via.get(group) ?? new Set()).add(k))
				} else {
					const made: Atom = {
						kind: 'source',
						raw: '',
						source: a.source,
						labels: label === undefined ? [] : [label],
						touched: true,
					}
					out.push(made)
					via.set(made, new Set([k]))
				}
			}
		})
		return finish(atoms, out, via, changes, say)
	}

	/** The new atoms with each one that is as it was written the atom it was, and what changed, or nothing when no list changed. */
	function finish(
		before: Atom[],
		out: Atom[],
		via: Map<Atom, Set<number>>,
		changes: Change[],
		say: (what: What, from: string, to?: string) => void,
	): { atoms: Atom[]; changes: Change[] } | undefined {
		const used = new Set<Atom>()
		const final = out.map((a) => {
			const was = before.find((o) => {
				if (used.has(o)) return false
				if (a.kind === 'opaque') return o.raw === a.raw
				if (o.kind !== a.kind) return false
				if (o.kind === 'ids' && a.kind === 'ids')
					return o.q === a.q && writtenMembers(o).join('\0') === a.members.join('\0')
				if (o.kind === 'source' && a.kind === 'source')
					return o.source === a.source && o.labels.join('\0') === a.labels.join('\0')
				return o === a
			})
			if (!was) return a
			used.add(was)
			return was
		})
		const text = (xs: Atom[]): string =>
			xs.map((x) => (x.kind === 'opaque' || !x.touched ? x.raw.trim() : render(x))).join('\0')
		if (text(final) === before.map((x) => x.raw.trim()).join('\0')) return undefined
		for (const [k, a] of out.entries()) {
			const from = via.get(a)
			const kept = final[k] as Atom
			if (!from || from.size < 2 || kept !== a) continue
			for (const n of [...from].sort((x, y) => x - y)) say('gathered', (before[n] as Atom).raw.trim(), render(a))
		}
		if (changes.length === 0)
			say(
				'rewritten',
				before.map((x) => x.raw.trim()).join(', '),
				final.map((x) => (x.kind === 'opaque' || !x.touched ? x.raw.trim() : render(x))).join(', '),
			)
		return { atoms: final, changes }
	}

	return (list: Ctx, atoms: Atom[]) => (list === 'decided-by' ? decided(list, atoms) : ids(list, atoms))
}

/** The statements each list of each statement of a file covers, to be told the same after a format (R470). */
function coverage(reading: Reading, file: string): Map<string, Set<string>> {
	const out = new Map<string, Set<string>>()
	for (const c of reading.findings(file).cites) {
		const key = `${c.line}\0${c.list}`
		const set = out.get(key) ?? new Set<string>()
		out.set(key, set)
		if (c.resolution.ok && Array.isArray(c.resolution.covers))
			for (const x of c.resolution.covers) set.add(`${resolve(x.file)}\0${x.id}`)
	}
	return out
}

/** Formats the reference lists of the spec set, or of the spec files and folders named, or refuses and writes nothing (UC33). */
export function formatLists(root: string, input: FormatInput = {}, options: WriteOptions = {}): FormatResult {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const legacy = options.legacy ?? true
	const reading = readProject(base, { legacy })
	const shown = (p: string): string => reading.shown(p)
	const lead = input.record !== undefined && input.record.trim() !== '' ? `${input.record.trim()} ` : ''

	// UC33.2: a part that names no spec file or folder.
	let scope = reading.files
	if (input.parts !== undefined && input.parts.length > 0) {
		const set = new Set<string>()
		for (const part of input.parts) {
			const abs = resolve(cwd, part)
			const hit = reading.files.filter((f) => f === abs || f.startsWith(abs + sep))
			if (hit.length === 0 || !reading.fs.exists(abs))
				return refuse('missing-part', `${part} names no spec file or folder of the project, so nothing was written`, {
					item: part,
				})
			for (const f of hit) set.add(f)
		}
		scope = reading.files.filter((f) => set.has(f))
	}
	// UC33.5: a spec file that cannot be read as statements.
	for (const file of scope) {
		const bad = reading.findings(file).failures.find((f) => f.kind === 'unreadable')
		if (bad)
			return refuse(
				'unreadable',
				`${shown(file)}:${bad.line ?? 1} cannot be read as statements: ${bad.message}, so nothing was written`,
				{ item: `${shown(file)}:${bad.line ?? 1}` },
			)
	}

	const formatted: Formatted[] = []
	const edits: Edit[] = []
	const records = new Map<string, string | undefined>()
	const after = new Map<string, string>()
	for (const file of scope) {
		const lines = reading.text(file).split('\n')
		const lists = formatter(reading, file)
		const seen = new Set<number>()
		let touched = false
		for (const c of reading.findings(file).cites) {
			if (seen.has(c.line)) continue
			seen.add(c.line)
			const index = c.line - 1
			const r = rewriteLists<Change>(reading, file, index, lines, 0, `${shown(file)}:${c.line}`, lists)
			if (!r.ok) return refuse('form', `${r.message}, so nothing was written`, { item: `${shown(file)}:${c.line}` })
			if (r.changes.length === 0) continue
			touched = true
			for (const x of r.changes)
				formatted.push({ file: shown(file), line: c.line, list: x.list, what: x.what, from: x.from, to: x.to })
			// R476: the citing statement's record entry names each item rewritten, dropped, merged, or gathered.
			const record = recordFileOf(file)
			if (!records.has(record)) records.set(record, existsSync(record) ? readFileSync(record, 'utf8') : undefined)
			const verb: Record<What, (to: string) => string> = {
				rewritten: (to) => `was rewritten as ${to}`,
				dropped: (to) => `was dropped (${to})`,
				merged: (to) => `was merged into ${to}`,
				gathered: (to) => `was gathered into ${to}`,
			}
			records.set(
				record,
				withParagraph(
					records.get(record),
					file,
					headingOf(reading, file, { index, ...(c.id !== undefined ? { id: c.id } : {}) }),
					`${lead}The reference lists were formatted through the command (${shown(file)}): ${r.changes.map((x) => `${x.list} ${x.from} ${verb[x.what](x.to)}`).join('; ')}.`,
				),
			)
		}
		if (touched) {
			edits.push({ path: file, before: reading.text(file), after: lines.join('\n') })
			after.set(file, lines.join('\n'))
		}
	}

	// UC33.1 (R477): nothing to format is said, and no file changes.
	if (edits.length === 0)
		return {
			done: true,
			changed: false,
			message:
				'no reference list holds a duplicate, an ID or a range next to a range, a range written with a hyphen, or items to gather into one braced group, so nothing was written',
			formatted: [],
			files: [],
			registry: 'unchanged',
		}

	// R470, R476: every item the command keeps resolves to what it did before; read the result before asking the step.
	const next = readProject(base, { legacy, fs: overlay(after) })
	for (const file of after.keys()) {
		const was = coverage(reading, file)
		const now = coverage(next, file)
		for (const key of new Set([...was.keys(), ...now.keys()])) {
			const a = [...(was.get(key) ?? [])].sort().join('\n')
			const b = [...(now.get(key) ?? [])].sort().join('\n')
			if (a !== b)
				return refuse(
					'resolution',
					`the format would change what a list of ${shown(file)}:${key.split('\0')[0]} names (${a.replaceAll('\n', ' ')} became ${b.replaceAll('\n', ' ')}), so nothing was written`,
					{ item: `${shown(file)}:${key.split('\0')[0]}` },
				)
		}
	}

	for (const [file, text] of records)
		if (text !== undefined)
			edits.push({ path: file, before: existsSync(file) ? readFileSync(file, 'utf8') : undefined, after: text })
	const w = commitEdits(base, edits, options)
	if (!w.ok)
		return refuse(w.reason, w.message, {
			...(w.problems ? { problems: w.problems } : {}),
			...(w.written ? { written: w.written } : {}),
		})
	return {
		done: true,
		changed: true,
		message: `formatted ${formatted.length} item${formatted.length === 1 ? '' : 's'} in ${after.size} file${after.size === 1 ? '' : 's'}`,
		formatted,
		files: w.files,
		registry: w.registry,
	}
}
