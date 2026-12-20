// The command that renumbers a statement and repairs its citers (spec-integrity UC22, R320, R321, R322, R323, R324, R326,
// R349, R351, R353, R354, R364, R370, R384, R391, R402, R482, R483, R493): the statement carries the new ID in its line,
// annotation, and record entry, and for an `E` ID of a functional spec in the decision-graph edge label that defines it; each
// `sdd.from` and `sdd.serves` item that cited the old ID, in every spec, realization edge line, and test name, cites the new
// one; its own `verdicts.md` row and realization key follow it. The old ID is retired. All of it goes through the write
// step, which checks the set whole and writes it with the registry, or writes nothing. It is not the registry's update
// (`update.ts`).
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
	type Cite,
	citersOf,
	esc,
	headingOf,
	heldBy,
	namesOf,
	rangeEndOf,
	realizationOf,
	testCitesOf,
	verdictsOf,
} from './citers.js'
import { recordFileOf } from './create.js'
import { readEntries } from './entries.js'
import { historyIds, registryIds } from './ids.js'
import { type Atom, atomOf, declaredOf, itemOf, render } from './list-items.js'
import { locate, statementsHeld } from './locate.js'
import { definedIds, isAnnotationComment, section, specFile } from './markdown.js'
import { withParagraph } from './paragraph.js'
import { readProject } from './reading.js'
import { isStatementStart, parseAt, parseStatement, statementSpan, writeAnnotation } from './statement.js'
import { type Edit, WriteFailure, type WriteOptions, type Written, writeEdits } from './write.js'

export interface RenumberInput {
	/** The statement to renumber, named as R493 says: `<path>#<ID>` with a shell path, or a bare ID. */
	statement: string
	/** The new ID: bare, or `<path>#<ID>` with the path of the statement's own spec file. */
	newId: string
	/** The folder a path of `statement` or `newId` is read from; the working directory by default. */
	cwd?: string
	/** The source and the evidence of the change, which opens each record paragraph the command writes. */
	record?: string
}

type Reason =
	| 'usage'
	| 'missing'
	| 'ambiguous'
	| 'key-name'
	| 'holds'
	| 'unchanged'
	| 'prefix'
	| 'other-spec'
	| 'in-use'
	| 'used-before'
	| 'range'
	| 'form'
	| 'reference'
	| 'marked-reference'
	| 'registry'
	| 'changed'
	| 'write'
	| 'partial-write'

export type Renumbered =
	| {
			done: true
			id: string
			newId: string
			address: string
			file: string
			line: number
			/** The items the command rewrote to the new ID. */
			rewritten: { file: string; line: number; list: string; from: string; to: string }[]
			/** The rows, keys, lines, and labels that carry the statement's ID and were renamed with it (R370). */
			renamed: string[]
			/** The record file of the statement, relative to the project. */
			record: string
			files: string[]
			registry: string
	  }
	| {
			done: false
			reason: Reason
			message: string
			/** The statements a bare ID names, when it names several (UC22.10). */
			candidates?: { file: string; line: number }[]
			/** The item a refusal names: the range, what the statement holds. */
			item?: string
			/** The files written before a failure in the writes themselves, which is not undone (R320). */
			written?: string[]
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const refuse = (
	reason: Reason,
	message: string,
	more: Partial<Extract<Renumbered, { done: false }>> = {},
): Renumbered => ({
	done: false,
	reason,
	message,
	...more,
})

const LISTS = ['from', 'serves'] as const

/** The prefix of an ID: `R` of `R4`, `UC22` of `UC22.1` (R353). */
const prefixOf = (id: string): string | undefined =>
	/^([A-Z]{1,3}\d+)\.\d+$/.exec(id)?.[1] ?? /^([A-Z]{1,3})\d+$/.exec(id)?.[1]

/** The record file's text with the entry of an ID under another ID, its body kept. */
function renamedEntry(text: string, from: string, to: string): string {
	const lines = text.split('\n')
	const at = lines.findIndex((l) => l.trim() === `## ${from}`)
	if (at < 0) return text
	lines[at] = `## ${to}`
	return lines.join('\n')
}

/** Renumbers a statement and repairs its citers, or refuses and writes nothing (UC22). */
export function renumberStatement(root: string, input: RenumberInput, options: WriteOptions = {}): Renumbered {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const legacy = options.legacy ?? true
	const target = input.newId?.trim() ?? ''
	if (target === '') return refuse('usage', 'name the new ID, so nothing was written')

	const reading = readProject(base, { legacy })
	const shown = (p: string): string => reading.shown(p)
	const found = locate(reading, base, input.statement, cwd)
	if (!found.ok) return refuse(found.reason, found.message, found.candidates ? { candidates: found.candidates } : {})
	const at = found.at
	if (at.id === undefined)
		return refuse(
			'usage',
			`${at.address} is no statement with an ID, which is all a renumbering names, so nothing was written`,
		)
	const abs = at.abs
	const id = at.id
	const i = at.index

	// The new ID: an ID of the form of the old one, bare or with the path of the same spec file (UC22.5, UC22.6).
	const hash = target.lastIndexOf('#')
	const path = hash < 0 ? '' : target.slice(0, hash)
	const newId = (hash < 0 ? target : target.slice(hash + 1)).trim()
	if (path !== '') {
		if (!/[/.~]/.test(path) && !existsSync(resolve(cwd, path)))
			return refuse(
				'key-name',
				`${target}: a key means nothing on the command line; give the new ID alone, or <path>#<ID> with the path of ${shown(abs)}, so nothing was written`,
			)
		const file = specFile(resolve(cwd, path))
		if (!file || resolve(file) !== abs)
			return refuse(
				'other-spec',
				`${target} names a place in ${file ? shown(resolve(file)) : `${path}, which is no spec file`}, and a statement is renumbered within its own spec ${shown(abs)}, so nothing was written`,
			)
	}
	if (newId === id) return refuse('unchanged', `${at.address} already has the ID ${id}, so nothing was changed`)
	const prefix = prefixOf(id)
	const newPrefix = prefixOf(newId)
	if (!/^[A-Z]{1,3}\d+(?:\.\d+)?$/.test(newId))
		return refuse('usage', `${newId} is not an ID of the form R5 or UC24.3, so nothing was written`)
	if (prefix === undefined || newPrefix !== prefix || /\./.test(id) !== /\./.test(newId))
		return refuse(
			'prefix',
			`${newId} has another prefix than ${id}${prefix === undefined ? '' : ` (${prefix})`}, and a renumbering keeps the prefix, so nothing was written`,
		)

	const doc = reading.doc(abs)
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

	// R349: a statement that holds others is not renumbered.
	const held = heldBy(doc, i)
	if (held.length > 0)
		return refuse(
			'holds',
			`${at.address} holds ${held.join(', ')}, so renumber those first; a use case or a heading over criteria is not renumbered whole, and nothing was written`,
			{ item: held.join(', ') },
		)

	// R324: the new ID is in use in the spec file, or was used there before and removed.
	const rel = shown(abs)
	const holding = statementsHeld(reading, base, newId, abs)
	if (holding.length > 0 || definedIds(doc.lines, doc.skip).includes(newId))
		return refuse(
			'in-use',
			`${newId} is held by ${rel}${holding[0] ? `:${holding[0].line}` : ''}, so nothing was written`,
			holding[0] ? { candidates: holding } : {},
		)
	let used: boolean
	try {
		const history = options.history ?? ((f: string) => historyIds(resolve(base, f)))
		used = history(rel).includes(newId) || registryIds(abs).includes(newId)
	} catch (e) {
		return refuse('registry', `${e instanceof Error ? e.message : String(e)}, so nothing was written`)
	}
	if (used) return refuse('used-before', `${newId} was used before in ${rel} and removed, so nothing was written`)

	// The citers: every item of any statement or line that names it, a range that ends on it refused (R321).
	const real = realizationOf(reading, abs, id)
	const cites = citersOf(reading, abs, id, i)
	const tests = testCitesOf(reading, abs, id)
	const endOf = rangeEndOf(reading, cites, abs, id)
	if (endOf)
		return refuse(
			'range',
			`${shown(endOf.file)}:${endOf.line} cites ${id} as an end of the range ${endOf.range}; the command does not guess a new range, so rewrite it through update; nothing was written`,
			{ item: endOf.range },
		)

	// The edit set: each file's lines as they will be, built from the files as they were read (no line moves).
	const originals = new Map<string, string>()
	const original = (file: string): string => {
		if (!originals.has(file)) originals.set(file, reading.fs.read(file))
		return originals.get(file) as string
	}
	const texts = new Map<string, string[]>()
	const linesOf = (file: string): string[] => {
		let l = texts.get(file)
		if (!l) {
			l = original(file).split('\n')
			texts.set(file, l)
		}
		return l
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
	const renameEntry = (spec: string, from: string, to: string): void => {
		const file = recordFileOf(spec)
		const text = recordText(file)
		if (text !== undefined) records.set(file, renamedEntry(text, from, to))
	}
	const lead = input.record !== undefined ? `${input.record.trim()} ` : ''
	const renamed: string[] = []
	const rewritten: Extract<Renumbered, { done: true }>['rewritten'] = []
	const idLine = (line: string, from: string, to: string): string =>
		line.replace(new RegExp(`^(\\s*(?:[-*+]|#{1,6})\\s+)${esc(from)}(?=[\\s:(—-]|$)`), `$1${to}`)

	// The statement's line, annotation, and record entry (R323).
	{
		let annotation: string
		try {
			annotation = writeAnnotation({
				id: newId,
				from: parsed.from,
				decidedBy: parsed.decidedBy,
				serves: parsed.serves,
				...(parsed.why !== undefined ? { why: parsed.why } : {}),
				...(parsed.removing !== undefined ? { removing: parsed.removing } : {}),
			})
		} catch (e) {
			return refuse('form', `${e instanceof Error ? e.message : String(e)}, so nothing was written`)
		}
		const line = idLine(doc.lines[i] as string, id, newId)
		const check = parseStatement(line, annotation)
		if (line === doc.lines[i] || !check.ok || check.id !== newId)
			return refuse('form', `${at.address} cannot be written with the ID ${newId}, so nothing was written`)
		const lines = linesOf(abs)
		lines[i] = line
		lines[annotationAt] = `${(doc.lines[annotationAt] as string).match(/^\s*/)?.[0] ?? ''}${annotation}`
	}
	// A decision-graph edge label that defines an `E` ID of a functional spec (R323).
	if (abs.endsWith('.spec.md'))
		doc.lines.forEach((l, k) => {
			if (doc.skip[k] && new RegExp(`-->\\s*\\|\\s*${esc(id)}\\s*[:|]`).test(l)) {
				linesOf(abs)[k] = l.replace(new RegExp(`(-->\\s*\\|\\s*)${esc(id)}(?=\\s*[:|])`), `$1${newId}`)
				renamed.push(`the decision-graph edge label ${id} in ${rel}:${k + 1}`)
			}
		})
	// Its own `verdicts.md` row (R370).
	const verdicts = verdictsOf(abs)
	if (verdicts && reading.fs.isFile(verdicts)) {
		const lines = linesOf(verdicts)
		lines.forEach((l, k) => {
			if (!l.startsWith('|')) return
			const cells = l.split('|')
			if ((cells[1] ?? '').trim() !== id) return
			cells[1] = (cells[1] as string).replace(id, newId)
			lines[k] = cells.join('|')
			renamed.push(`the verdicts row of ${id} in ${shown(verdicts)}`)
		})
	}
	// Its realization key and Untraced line (R370, R483), and the edge lines under the key: `R<old>.<m>` becomes `R<new>.<m>`.
	const edgeId = (file: string, line: number, x: string | undefined): string | undefined => {
		if (x === undefined || !real?.own || file !== real.file || line < real.own.from || line >= real.own.to) return x
		const m = new RegExp(`^${esc(id)}(\\.\\d+)$`).exec(x)
		return m ? `${newId}${m[1]}` : x
	}
	const edgeLines: Cite[] = []
	if (real) {
		const rl = linesOf(real.file)
		if (real.own) {
			rl[real.own.from] = (rl[real.own.from] as string).replace(
				new RegExp(`^(#{1,6}\\s+)${esc(id)}(?=$|[\\s:(—-])`),
				`$1${newId}`,
			)
			renamed.push(`the realization key ${id} in ${shown(real.file)}`)
			renameEntry(real.file, id, newId)
			const rdoc = reading.doc(real.file)
			for (let k = real.own.from + 1; k < real.own.to; k++) {
				const l = rdoc.lines[k] as string
				if (rdoc.skip[k] || !isStatementStart(l)) continue
				const p = parseAt(rdoc, k)
				if (
					p.ok &&
					p.id !== undefined &&
					new RegExp(`^${esc(id)}\\.\\d+$`).test(p.id) &&
					!cites.some((c) => c.abs === real.file && c.index === k)
				)
					edgeLines.push({ abs: real.file, index: k, label: p.id, id: p.id, items: [] })
			}
		}
		const rd = reading.doc(real.file)
		const untraced = section(rd, 'Untraced')
		if (untraced)
			for (let k = untraced.from; k < untraced.to; k++)
				if (new RegExp(`^\\s*[-*+]\\s+${esc(id)}\\s*$`).test(rd.lines[k] as string)) {
					rl[k] = (rd.lines[k] as string).replace(id, newId)
					renamed.push(`the Untraced line ${id} in ${shown(real.file)}`)
				}
	}
	renameEntry(abs, id, newId)

	// The citing statements and lines, and the edge lines of the statement's own realization section (R323, R370, R483).
	for (const c of [...cites, ...edgeLines]) {
		const d = reading.doc(c.abs)
		const p = parseAt(d, c.index)
		if (!p.ok)
			return refuse('form', `${shown(c.abs)}:${c.index + 1} is not a readable statement, so nothing was written`)
		const sp = statementSpan(d, c.index)
		let aAt = -1
		for (let k = c.index + 1; k < d.lines.length; k++)
			if (isAnnotationComment(d.lines[k] as string) && (d.lines[k] as string).trim() === sp.annotation) {
				aAt = k
				break
			}
		if (aAt < 0)
			return refuse('form', `${shown(c.abs)}:${c.index + 1} has no ail annotation line, so nothing was written`)
		const declared = declaredOf(readEntries(d.front))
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
							`${shown(c.abs)}:${c.index + 1} cites ${id} through ${a.raw}, which the command does not rewrite, so nothing was written`,
							{ item: a.raw },
						)
					continue
				}
				if (a.kind !== 'ids') continue
				for (let m = 0; m < a.members.length; m++) {
					const old = itemOf(a.q, a.members[m] as string)
					if (!namesOf(reading, c.abs, old, list).some((n) => resolve(n.file) === abs && n.id === id)) continue
					// The item keeps its place and its qualifier: the new ID is an item of the same file (R482).
					a.members[m] = newId
					a.touched = true
					touched = true
					const now = itemOf(a.q, newId)
					changes.push(`sdd.${list} ${old} became ${now}`)
					rewritten.push({ file: shown(c.abs), line: c.index + 1, list: `sdd.${list}`, from: old, to: now })
				}
			}
			if (touched) out[list] = atoms.map(render)
		}
		const own = edgeId(c.abs, c.index, p.id)
		let annotation: string
		try {
			annotation = writeAnnotation({
				...(own !== undefined ? { id: own } : {}),
				from: out.from,
				decidedBy: p.decidedBy,
				serves: out.serves,
				...(p.why !== undefined ? { why: p.why } : {}),
				...(p.removing !== undefined ? { removing: p.removing } : {}),
			})
		} catch (e) {
			return refuse(
				'form',
				`${shown(c.abs)}:${c.index + 1}: ${e instanceof Error ? e.message : String(e)}, so nothing was written`,
			)
		}
		const lines = linesOf(c.abs)
		const line =
			own !== p.id && p.id !== undefined && own !== undefined
				? idLine(d.lines[c.index] as string, p.id, own)
				: (d.lines[c.index] as string)
		const check = parseStatement(line, annotation)
		if (!check.ok) return refuse('form', `${shown(c.abs)}:${c.index + 1}: ${check.message}, so nothing was written`)
		lines[c.index] = line
		lines[aAt] = `${(d.lines[aAt] as string).match(/^\s*/)?.[0] ?? ''}${annotation}`
		if (own !== p.id && p.id !== undefined && own !== undefined) {
			renamed.push(`the edge line ${p.id} as ${own} in ${shown(c.abs)}:${c.index + 1}`)
			renameEntry(c.abs, p.id, own)
		}
		// R282: the citing statement's record entry names the old ID and what replaced it.
		if (changes.length > 0)
			addParagraph(
				c.abs,
				edgeId(c.abs, c.index, headingOf(reading, c.abs, c)) as string,
				`${lead}${id} was renumbered through the command and replaced by ${newId} (${at.address.replace(`#${id}`, `#${newId}`)}): ${changes.join('; ')}.`,
			)
	}

	// The test names (R370, R387): the ID in a name is the new ID.
	const byName = new Map<string, typeof tests>()
	for (const t of tests) byName.set(`${t.file}\0${t.index}`, [...(byName.get(`${t.file}\0${t.index}`) ?? []), t])
	for (const group of byName.values()) {
		const first = group[0] as (typeof tests)[number]
		const tokens = [...new Set(group.map((t) => t.token))].sort((x, y) => y.length - x.length)
		const re = new RegExp(`(?<![\\w.#/-])(?:${tokens.map(esc).join('|')})(?![\\w-]|\\.\\d)`, 'g')
		const name = first.name.replace(re, (tok) => `${tok.slice(0, tok.length - id.length)}${newId}`)
		const lines = linesOf(first.file)
		lines[first.index] = (lines[first.index] as string).replace(first.name, name)
		for (const t of tokens)
			rewritten.push({
				file: shown(first.file),
				line: first.index + 1,
				list: 'test name',
				from: t,
				to: `${t.slice(0, t.length - id.length)}${newId}`,
			})
	}

	// The record entry of the statement says what it was.
	addParagraph(
		abs,
		newId,
		`${lead}Renumbered through the command from ${id} to ${newId}${renamed.length > 0 ? `; it carried over ${renamed.join('; ')}` : ''}.`,
	)

	const edits: Edit[] = []
	for (const [file, lines] of texts) edits.push({ path: file, before: original(file), after: lines.join('\n') })
	for (const [file, text] of records)
		if (text !== undefined)
			edits.push({ path: file, before: existsSync(file) ? readFileSync(file, 'utf8') : undefined, after: text })
	let w: Written
	try {
		w = writeEdits(base, edits, options)
	} catch (e) {
		if (e instanceof WriteFailure) return refuse('partial-write', e.message, { written: e.written })
		throw e
	}
	if (!w.written) {
		const reason: Reason =
			w.reason === 'registry'
				? 'registry'
				: w.reason === 'changed'
					? 'changed'
					: w.reason === 'invalid'
						? 'reference'
						: w.reason === 'marked'
							? 'marked-reference'
							: 'write'
		return refuse(reason, w.message, { problems: w.problems })
	}
	return {
		done: true,
		id,
		newId,
		address: at.address,
		file: rel,
		line: i + 1,
		rewritten,
		renamed,
		record: shown(recordFileOf(abs)),
		files: w.files,
		registry: w.registry,
	}
}
