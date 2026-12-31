// The command that moves a statement to another spec (spec-integrity UC25, R303, R320, R322, R349, R357, R359, R364, R365,
// R369, R376, R384, R391, R402, R412, R436, R442, R451, R452, R453, R454, R455, R456, R458, R459, R470, R482, R483, R485,
// R493, R506): the statement, its annotation, and its record entry are in the destination under the next ID of its prefix
// there and gone from the source, whose old ID is retired; each reference to it, in a `sdd.from` or `sdd.serves` item, a
// realization edge's annotation, a test name, names the new ID in the form R472 gives; its `verdicts.md` row, realization
// key, and, for an `E` ID of a code spec, decision-graph edge label go with it; and each item it carries that would
// no longer resolve from the destination is rewritten to name what it named. All of it goes through the write step, which
// checks the set whole and writes it with the registry, or writes nothing. It is not the spec file move (`spec-move.ts`).
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { type Splice, spliced } from '../realization/test-titles.js'
import {
	annotationOf,
	citersOf,
	edgeRowsOf,
	esc,
	firstCell,
	heldBy,
	rangesCovering,
	realizationOf,
	stateItemsOf,
	testCitesOf,
	verdictsOf,
} from './citers.js'
import { type CommitReason, commitEdits } from './commit.js'
import { recordFileOf } from './create.js'
import {
	chartFor,
	chartName,
	chartsOf,
	definingEdges,
	failingEdges,
	graphFindings,
	isEdgeStatement,
	newlyFailing,
	relabel,
	renameEnd,
	withEdge,
} from './edge-graph.js'
import { removalMark } from './entries.js'
import { nextId, prefixOf } from './ids.js'
import { render } from './list-items.js'
import { locate } from './locate.js'
import { isAnnotationComment, isProjectSpecName, read, section as sectionOf, specFile } from './markdown.js'
import { insertStatement, sectionOfFamily, sectionRange } from './place.js'
import { readProject } from './reading.js'
import { entryBody, withEntry, withoutEntry } from './record-entries.js'
import { addEntry, KeyCollision } from './refwrite.js'
import { planner, type Renamed } from './retarget.js'
import {
	indentOf,
	isFieldLine,
	isHeadingStatement,
	isStateLine,
	isStatementStart,
	parseAt,
	parseStatement,
	readAnnotation,
	statementSpan,
	withLabel,
	writeAnnotation,
} from './statement.js'
import {
	insertUseCaseLines,
	useCaseOfCriterion,
	useCaseRange,
	withCriteriaGroup,
	withoutPlaceholderAt,
} from './use-case-create.js'
import type { Edit, WriteOptions } from './write.js'

export interface MoveStatementInput {
	/** The statement to move, named as R493 says: `<path>#<ID>` with a shell path, or a bare ID. */
	statement: string
	/** The destination spec, by its path (R493): its spec file, or the folder of a spec. */
	to: string
	/** The heading the statement goes under in the destination, when no statement of its prefix is there to set it beside. */
	section?: string
	/** The folder a path of `statement` or `to` is read from; the working directory by default. */
	cwd?: string
}

type Reason =
	| 'usage'
	| 'missing'
	| 'ambiguous'
	| 'key-name'
	| 'kind'
	| 'not-in-tree'
	| 'same-spec'
	| 'marked-file'
	| 'holds'
	| 'range'
	| 'section'
	| 'key-collision'
	| 'form'
	| CommitReason

export type StatementMoved =
	| {
			moved: true
			id: string
			newId: string
			/** The statement as the agent named it, and where it is now, each as `<path>#<ID>`. */
			address: string
			destination: string
			/** The destination spec file, relative to the project, and the line the statement is on in it. */
			file: string
			line: number
			/** The items the command rewrote: the statement's own, its citers', and the test names that cite it. */
			rewritten: { file: string; line: number; list: string; from: string; to: string }[]
			/** What went with the statement: its record entry, rows, keys, lines, and labels (R376, R458). */
			carried: string[]
			/** The entries the command added so an item could name a file or repository through a key (R473). */
			entries: { file: string; record: string; key: string; reference: string }[]
			/** The record file of the destination, relative to the project. */
			record: string
			files: string[]
			registry: string
			/** What the move left failing the check of a code spec it writes: an edge that passed it before, or the statement (R574). */
			failing?: string[]
			/** The state-list items that name the statement, left for the agent to edit (R573). */
			toEdit?: string[]
	  }
	| {
			moved: false
			reason: Reason
			message: string
			/** The statements a bare ID names, when it names several (UC25.14). */
			candidates?: { file: string; line: number }[]
			/** The item a refusal names: the range, what the statement holds, the mark of the destination. */
			item?: string
			/** The files written before a failure in the writes themselves, which is not undone (R320). */
			written?: string[]
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const refuse = (
	reason: Reason,
	message: string,
	more: Partial<Extract<StatementMoved, { moved: false }>> = {},
): StatementMoved => ({ moved: false, reason, message, ...more })

const LISTS = ['from', 'serves', 'decided-by'] as const

/** The line that starts with an ID, bold or bare: a list item's, or a use case's heading. */
const labelled = (id: string): RegExp =>
	new RegExp(`^\\s*(?:[-*+]|#{1,6})\\s+(?:\\*\\*${esc(id)}\\*\\*|${esc(id)})(?=[\\s:(]|$)`)

/** The line with the leading ID of a statement, heading, or table row written as another. */
const idLine = withLabel

/** The lines of a text, ending in one blank element so that they join to a text that ends in a newline. */
const linesOfText = (text: string): string[] => {
	const lines = text.split('\n')
	if (lines.at(-1) !== '') lines.push('')
	return lines
}

/** The lines with a range taken out, a blank line left doubled by it joined. */
function without(lines: string[], from: number, to: number): void {
	lines.splice(from, to - from)
	if (
		from > 0 &&
		from < lines.length &&
		(lines[from - 1] as string).trim() === '' &&
		(lines[from] as string).trim() === ''
	)
		lines.splice(from, 1)
}

/** A structural change to the lines of a file, by an index of the file as it was read: lines taken out, lines put in. */
interface Op {
	at: number
	drop: number
	put: string[]
}

/** Moves a statement to another spec, or refuses and writes nothing (UC25). */
export function moveStatement(root: string, input: MoveStatementInput, options: WriteOptions = {}): StatementMoved {
	try {
		return move(root, input, options)
	} catch (e) {
		// R498: an entry the moved statement's references need would derive a key another entry holds; none is derived.
		if (e instanceof KeyCollision) return refuse('key-collision', `${e.message}, so nothing was written`)
		throw e
	}
}

function move(root: string, input: MoveStatementInput, options: WriteOptions): StatementMoved {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const to = input.to?.trim() ?? ''
	if (to === '') return refuse('usage', 'name the spec the statement moves to, so nothing was written')

	const reading = readProject(base)
	const shown = (p: string): string => reading.shown(p)
	const found = locate(reading, base, input.statement, cwd)
	if (!found.ok) return refuse(found.reason, found.message, found.candidates ? { candidates: found.candidates } : {})
	const at = found.at
	if (at.id === undefined)
		return refuse(
			'usage',
			`${at.address} is no statement with an ID, which is all a move names, so nothing was written`,
		)
	const abs = at.abs
	const id = at.id
	const i = at.index

	// The destination, named by its path (R493, UC25.1, UC25.14).
	if (!/[/.~]/.test(to) && !existsSync(resolve(cwd, to)))
		return refuse(
			'key-name',
			`${to}: a key means nothing on the command line; name the destination spec by its path, so nothing was written`,
		)
	const dest = existsSync(resolve(cwd, to)) ? specFile(resolve(cwd, to)) : undefined
	if (dest === undefined)
		return refuse(
			'missing',
			`the destination spec ${to} does not exist, so nothing was written; create it first through create-spec`,
			{ item: to },
		)
	const dst = resolve(dest)

	// The kinds (UC25.2, UC25.9): a project or feature spec's statement moves to a project or feature spec of the project's tree, a code spec's to another code spec.
	const specRoot = resolve(base, '.agents', 'spec')
	const kindOf = (f: string): 'project' | 'code' | 'other' =>
		!reading.files.includes(f)
			? 'other'
			: isProjectSpecName(basename(f)) && dirname(f).startsWith(specRoot)
				? 'project'
				: f.endsWith('.spec.md')
					? 'code'
					: 'other'
	const [from, into] = [kindOf(abs), kindOf(dst)]
	if (from === 'other')
		return refuse(
			'usage',
			`${shown(abs)} is neither a project or feature spec of the project's tree nor a code spec, so nothing was written`,
		)
	if (from === 'project' && into === 'code')
		return refuse(
			'kind',
			`${shown(abs)} is a project or feature spec and ${shown(dst)} a code spec, and a statement moves between project and feature specs or between code specs, so nothing was written`,
			{ item: `${shown(abs)} -> ${shown(dst)}` },
		)
	if (from === 'project' && into !== 'project')
		return refuse(
			'not-in-tree',
			`${to} is no project or feature spec of the project tree of ${shown(abs)}, so nothing was written`,
			{ item: to },
		)
	if (from === 'code' && into !== 'code')
		return refuse(
			'kind',
			`${shown(abs)} is a code spec and ${to} is ${into === 'project' ? 'a project or feature spec' : 'no code spec of the project'}, so nothing was written`,
			{ item: `${shown(abs)} -> ${shown(dst)}` },
		)
	if (abs === dst)
		return refuse(
			'same-spec',
			`${shown(abs)} is the spec the statement is in, which a move leaves, so nothing was written`,
		)
	const mark = removalMark(reading.doc(dst).front)
	if (mark !== undefined)
		return refuse(
			'marked-file',
			`${shown(dst)} is marked to be removed (metadata.sdd.removing: ${mark}), so nothing was written`,
			{ item: `${shown(dst)} metadata.sdd.removing: ${mark}` },
		)

	// The statement: readable, with its annotation, holding nothing, but a project or feature spec's use case, which goes with all under its heading (R349, UC25.4).
	const doc = reading.doc(abs)
	const parsed = parseAt(doc, i)
	if (!parsed.ok)
		return refuse('form', `${at.address} is not a readable statement (${parsed.message}), so nothing was written`)
	const ann = annotationOf(reading, abs, i)
	if (!ann.ok) return refuse('form', `${at.address} ${ann.message}, so nothing was written`)
	const annotationAt = ann.annotation
	const held = heldBy(doc, i)
	const ucRange = from === 'project' && /^UC\d+$/.test(id) ? useCaseRange(doc, id) : undefined
	const block = ucRange?.heading === i && held.every((h) => h.startsWith(`${id}.`)) ? ucRange : undefined
	if (held.length > 0 && !block)
		return refuse(
			'holds',
			`${at.address} holds ${held.join(', ')}, so move those first; only a use case under ## Use cases of a spec is moved whole, and nothing was written`,
			{ item: held.join(', ') },
		)
	if (isHeadingStatement(doc, i) && !block)
		return refuse(
			'holds',
			`${at.address} is a heading that holds the lines under it, which a move does not carry, so nothing was written`,
			{ item: at.address },
		)

	// The new ID: the next of the prefix in the destination (R303, R365).
	const prefix = prefixOf(id)
	if (prefix === undefined) return refuse('form', `${id} is no ID of the form R5 or UC24.3, so nothing was written`)
	let newId: string
	try {
		newId = nextId(dst, prefix).id
	} catch (e) {
		const message = e instanceof Error ? e.message : String(e)
		return refuse(/registry/.test(message) ? 'registry' : 'usage', `${message}, so nothing was written`)
	}

	/** What moves: the statement, and with a use case its extensions, which keep their number under its new ID. */
	const parts = [{ id, newId }, ...(block ? held.map((h) => ({ id: h, newId: `${newId}${h.slice(id.length)}` })) : [])]

	// The citers: every item that names what moves, a range that covers it refused (UC25.13, R485).
	const real = realizationOf(reading, abs, id)
	const citing = parts.flatMap((p) =>
		citersOf(
			reading,
			abs,
			p.id,
			i,
			block
				? { file: abs, from: block.heading, to: block.end }
				: real?.own
					? { file: real.file, from: real.own.from, to: real.own.to }
					: undefined,
		),
	)
	const cites = citing.filter((c, n) => citing.findIndex((d) => d.abs === c.abs && d.index === c.index) === n)
	const tests = parts.flatMap((p) => testCitesOf(reading, abs, p.id).map((t) => ({ ...t, newId: p.newId })))
	// R485: every range in the way is named, across what moves.
	const inTheWay = parts.flatMap((p) => rangesCovering(reading, abs, p.id).map((c) => ({ ...c, id: p.id })))
	const ranges = [...new Map(inTheWay.map((c) => [`${c.file}\0${c.line}\0${c.range}`, c])).values()]
	if (ranges.length > 0)
		return refuse(
			'range',
			`${ranges.map((c) => `${shown(c.file)}:${c.line} cites ${c.id} in the range ${c.range}`).join('; ')}; the command does not guess a new range, so rewrite ${ranges.length === 1 ? 'it' : 'each'} through update; nothing was written`,
			{ item: ranges.map((c) => c.range).join(', ') },
		)

	// The destination's section (R303): the one it is named for, the one that holds the last statement of the prefix, or the one of the heading it was under.
	const dDoc = reading.doc(dst)
	const sourceHeading = [...doc.headings].reverse().find((h) => h.line - 1 < i)?.text
	const criteria =
		prefix === 'R' && into === 'project' && [undefined, 'criteria'].includes(input.section?.trim().toLowerCase())
			? sectionRange(dDoc.lines, dDoc.headings, 'Criteria')
			: undefined
	/** The use case of the destination a criterion cites once it is there, whose group it goes in (create E28). */
	const groupOf = (line: string, annotation: string): string | undefined => {
		if (!criteria) return undefined
		const a = readAnnotation(annotation.trim())
		return a.ok ? useCaseOfCriterion('criteria', line, a.annotation.from) : undefined
	}
	const range = block
		? /^(#+\s*)?use cases$/i.test(input.section?.trim() ?? 'use cases')
			? sectionRange(dDoc.lines, dDoc.headings, 'Use cases')
			: undefined
		: input.section !== undefined
			? sectionRange(dDoc.lines, dDoc.headings, input.section, prefix)
			: (sectionOfFamily(dDoc, prefix) ??
				(sourceHeading === undefined ? undefined : sectionRange(dDoc.lines, dDoc.headings, sourceHeading)) ??
				criteria)
	if (range === undefined)
		return refuse(
			'section',
			`${shown(dst)} ${input.section !== undefined ? `has no section ${input.section}` : `holds no statement of ${prefix}, and no section of the heading ${sourceHeading ?? 'it was under'}`}; name the section it goes under, so nothing was written`,
		)

	// The edit set: each file's lines as they will be, built from the files as they were read (an index is of the file as read).
	const extra = new Map<string, string>()
	const texts = new Map<string, string[]>()
	const original = (file: string): string => extra.get(file) ?? reading.fs.read(file)
	const linesOf = (file: string): string[] => {
		let l = texts.get(file)
		if (!l) texts.set(file, (l = original(file).split('\n')))
		return l
	}
	const ops = new Map<string, Op[]>()
	const op = (file: string, o: Op): void => void ops.set(file, [...(ops.get(file) ?? []), o])
	const records = new Map<string, string | undefined>()
	const recordText = (file: string): string | undefined =>
		records.has(file)
			? records.get(file)
			: (records.set(file, existsSync(file) ? readFileSync(file, 'utf8') : undefined), records.get(file))
	const target = `${shown(dst)}#${newId}`
	const rewritten: Extract<StatementMoved, { moved: true }>['rewritten'] = []
	/** Rewritten items of a line the destination holds, whose line is known once it is written. */
	const late: { file: string; id: string; change: (typeof rewritten)[number] }[] = []
	const carried: string[] = []

	// The destination's realization (R483), planned before any item is written, since an item names its entries.
	const dReal = resolve(dirname(dst), 'realization.md')
	const dRealIsNew = !reading.fs.isFile(dReal)
	const untraced = (() => {
		if (!real) return undefined
		const rd = read(reading.fs.read(real.file))
		const u = sectionOf(rd, 'Untraced')
		if (!u) return undefined
		for (let k = u.from; k < u.to; k++)
			if (new RegExp(`^\\s*[-*+]\\s+${esc(id)}\\s*$`).test(rd.lines[k] as string)) return k
		return undefined
	})()
	const needsReal = real !== undefined && (real.own !== undefined || untraced !== undefined)
	if (needsReal && dRealIsNew)
		extra.set(
			dReal,
			`---\nmetadata:\n  ail: "0.1"\n  ail.implements.spec: ./${basename(dst)}\n---\n\n# Realization: ${basename(dirname(dst))}\n`,
		)
	const plan = planner(reading, base, extra)
	const renames: Renamed[] = parts.map((p) => ({ from: { file: abs, id: p.id }, to: { file: dst, id: p.newId } }))

	/** A statement or line read in file `x` and written for file `y`: its annotation and line as they will be, and what changed. */
	const reannotate = (
		x: string,
		y: string,
		index: number,
		how: { id?: string; renames?: Renamed[] },
	):
		| {
				ok: true
				line: string
				annotation: string
				at: number
				changes: { list: string; from: string; to: string }[]
		  }
		| { ok: false; message: string } => {
		const d = reading.doc(x)
		const a = annotationOf(reading, x, index)
		if (!a.ok) return { ok: false, message: a.message }
		const p = a.parsed
		const lists = { from: p.from, serves: p.serves, 'decided-by': p.decidedBy }
		const out = { ...lists }
		const changes: { list: string; from: string; to: string }[] = []
		for (const list of LISTS) {
			const atoms = plan.atomsOf(x, list, lists[list])
			const c = plan.carry(list, atoms, x, y, how.renames)
			if (c.length === 0) continue
			for (const ch of c) changes.push({ list: `sdd.${list}`, ...ch })
			out[list] = atoms.map(render)
		}
		const indent = (d.lines[a.annotation] as string).match(/^\s*/)?.[0] ?? ''
		if (changes.length === 0 && (how.id === undefined || how.id === p.id))
			return {
				ok: true,
				line: d.lines[index] as string,
				annotation: d.lines[a.annotation] as string,
				at: a.annotation,
				changes,
			}
		let annotation: string
		try {
			annotation = writeAnnotation({
				from: out.from,
				decidedBy: out['decided-by'],
				serves: out.serves,
				...(p.why !== undefined ? { why: p.why } : {}),
				...(p.removing !== undefined ? { removing: p.removing } : {}),
				...(p.language !== undefined ? { language: p.language } : {}),
			})
		} catch (e) {
			return { ok: false, message: e instanceof Error ? e.message : String(e) }
		}
		const line =
			how.id !== undefined && p.id !== undefined
				? idLine(d.lines[index] as string, p.id, how.id)
				: (d.lines[index] as string)
		const check = parseStatement(line, annotation, statementSpan(d, index).state?.line)
		if (!check.ok) return { ok: false, message: check.message }
		return { ok: true, line, annotation: `${indent}${annotation}`, at: a.annotation, changes }
	}

	// The statement itself: its lines as they are in the destination, its items written for it (R454, R458).
	const own = reannotate(abs, dst, i, { id: newId, renames: block ? renames : [] })
	if (!own.ok) return refuse('form', `${at.address}: ${own.message}, so nothing was written`)
	for (const c of own.changes) late.push({ file: dst, id: newId, change: { file: shown(dst), line: 0, ...c } })
	const shift = indentOf(doc.lines[i] as string)
	const statementLines = [own.line, ...doc.lines.slice(i + 1, annotationAt), own.annotation]
	const ownGroup = groupOf(own.line, own.annotation)
	if (block) {
		// Its fields and extensions, each with its items written from the destination.
		const lines = doc.lines.slice(block.heading, block.end)
		lines[0] = own.line
		lines[annotationAt - i] = own.annotation
		for (let k = annotationAt + 1; k < block.end; k++) {
			const l = doc.lines[k] as string
			if (doc.skip[k] || isAnnotationComment(l) || !(isStatementStart(doc, k) || isFieldLine(l) || isStateLine(doc, k)))
				continue
			const p = parseAt(doc, k)
			const part = p.ok ? parts.find((x) => x.id === p.id) : undefined
			if (p.ok && p.id === undefined && !annotationOf(reading, abs, k).ok) continue
			const r = reannotate(abs, dst, k, { ...(part ? { id: part.newId } : {}), renames })
			if (!r.ok) {
				// A field with no annotation, as `Extensions:` over its items, holds no reference.
				if (part === undefined && !p.ok) continue
				return refuse('form', `${shown(abs)}:${k + 1} ${r.message}, so nothing was written`)
			}
			lines[k - i] = r.line
			lines[r.at - i] = r.annotation
			for (const c of r.changes)
				late.push({ file: dst, id: part?.newId ?? newId, change: { file: shown(dst), line: 0, ...c } })
		}
		while ((lines.at(-1) as string).trim() === '') lines.pop()
		statementLines.splice(0, statementLines.length, ...lines)
		op(abs, { at: block.heading, drop: block.end - block.heading, put: [] })
	} else {
		// The group of a use case's criteria goes when its last criterion does.
		const h = doc.headings.findIndex(
			(x, n) => x.line - 1 < i && (doc.headings[n + 1]?.line ?? Number.POSITIVE_INFINITY) - 1 > i,
		)
		const head = doc.headings[h]
		const end = (doc.headings[h + 1]?.line ?? doc.lines.length + 1) - 1
		const emptied =
			prefix === 'R' &&
			head !== undefined &&
			head.level === 3 &&
			/^\**UC\d+\b/.test(head.text) &&
			doc.lines.slice(head.line, end).every((l, n) => {
				const k = head.line + n
				return l.trim() === '' || (k >= i && k <= annotationAt)
			})
		if (emptied) op(abs, { at: head.line - 1, drop: end - head.line + 1, put: [] })
		else op(abs, { at: i, drop: annotationAt + 1 - i, put: [] })
	}
	// The decision-graph edge of an `E` ID of a code spec (R365, R458).
	const isEdgeId = isEdgeStatement(abs, id)
	let edge: string | undefined
	let edgeNodeOnce = false
	/** The node the edge ends in. */
	let edgeEnd: string | undefined
	/** The nodes the edge starts from, none of which a renamed end node takes. */
	let edgeStarts: string[] = []
	/** Whether the edge already failed the check where it was. */
	let edgeFailed = false
	/** The row of a graph written as a table, when no edge label names the statement. */
	let edgeRow: string | undefined
	if (isEdgeId) {
		const source = doc.lines.join('\n')
		const defining = definingEdges(source, id)
		const rows = edgeRowsOf(doc, id)
		// R575: one edge or one row goes with the statement; a shared line or more than one of them is left to the agent.
		const shared = defining.find((e) => e.ids.length > 1 || e.nodes > 2)
		if (shared)
			return refuse(
				'form',
				`${shown(abs)}:${shared.index + 1} defines another ID or holds another edge on the line of the edge that defines ${id}, so write ${id}'s edge on its own line first; nothing was written`,
			)
		if (defining.length + rows.length > 1)
			return refuse(
				'form',
				`${shown(abs)} defines or names ${id} on lines ${[...defining.map((e) => e.index), ...rows].map((k) => k + 1).join(', ')} of its decision graph, so which one moves is not said; nothing was written`,
			)
		const old = defining[0]
		if (old) {
			// The node an edge ends in is renamed only when this edge is the one line of the graph that names it.
			edgeEnd = old.to[0]
			edgeStarts = old.from
			edgeNodeOnce =
				edgeEnd !== undefined &&
				!old.from.includes(edgeEnd) &&
				chartsOf(source).reduce((n, c) => n + (c.names.get(edgeEnd as string) ?? 0), 0) === 1
			edgeFailed = failingEdges(source).some((f) => f.index === old.index)
			edge = relabel(doc.lines[old.index] as string, id, newId)
			op(abs, { at: old.index, drop: 1, put: [] })
			carried.push(`the decision-graph edge label ${id} of ${shown(abs)}`)
		}
		// The row of a graph written as a table refers to the statement, so it does not stay behind (R546).
		for (const r of rows) {
			edgeRow = (doc.lines[r] as string).replace(id, newId)
			op(abs, { at: r, drop: 1, put: [] })
			carried.push(`the decision-graph row ${id} of ${shown(abs)}`)
		}
	}

	// The citing statements and lines, each item that names the statement written as its new ID (R451, R452, R453, R456, R483).
	for (const c of cites) {
		const r = reannotate(c.abs, c.abs, c.index, { renames })
		if (!r.ok) return refuse('form', `${shown(c.abs)}:${c.index + 1} ${r.message}, so nothing was written`)
		const lines = linesOf(c.abs)
		lines[c.index] = r.line
		lines[r.at] = r.annotation
		for (const ch of r.changes) rewritten.push({ file: shown(c.abs), line: c.index + 1, ...ch })
	}

	// The test names that cite it (R376, R387): the ID in a name is the new ID, written as its test file's spec writes it.
	for (const [file, list] of Map.groupBy(tests, (t) => t.file)) {
		const splices: Splice[] = []
		const changed = new Map<string, { line: number; from: string; to: string }>()
		for (const t of list) {
			const q = plan.nameIn(t.spec, { file: dst })
			const to = q === '' ? t.newId : `${q}#${t.newId}`
			// A member of a braced group is written under the group's key, so it takes the new ID only when the key stays.
			const member = t.end - t.start < t.token.length
			if (member && q !== t.key)
				return refuse(
					'form',
					`${shown(file)}:${t.index + 1} writes ${t.token} inside a braced group, which cannot take ${to}; write it outside the group first, so nothing was written`,
					{ item: t.token },
				)
			splices.push({ start: t.start, end: t.end, text: member ? t.newId : to })
			changed.set(`${t.index}\0${t.token}`, { line: t.index + 1, from: t.token, to })
		}
		texts.set(file, spliced(reading.fs.read(file), splices).split('\n'))
		for (const c of changed.values()) rewritten.push({ file: shown(file), list: 'test name', ...c })
	}

	// Its `verdicts.md` rows, every one of them (R376, R458, R536).
	const aVerdicts = verdictsOf(abs)
	const dVerdicts = verdictsOf(dst) as string
	if (aVerdicts && reading.fs.isFile(aVerdicts)) {
		const lines = reading.fs.read(aVerdicts).split('\n')
		/** The rows of the statement, under the header of the table each is in. */
		const tables = new Map<string, { header: [string, string]; rows: string[] }>()
		lines.forEach((l, k) => {
			if (!l.startsWith('|') || firstCell(l) !== id) return
			let top = k
			while (top > 0 && (lines[top - 1] as string).startsWith('|')) top--
			const cells = l.split('|')
			cells[1] = (cells[1] as string).replace(id, newId)
			const header: [string, string] = [lines[top] as string, lines[top + 1] as string]
			const table = tables.get(header[0].trim()) ?? { header, rows: [] }
			table.rows.push(cells.join('|'))
			tables.set(header[0].trim(), table)
			op(aVerdicts, { at: k, drop: 1, put: [] })
		})
		if (tables.size > 0) {
			if (!reading.fs.isFile(dVerdicts))
				extra.set(
					dVerdicts,
					`# Verdicts: ${basename(dst).replace(/\.spec\.md$/, '') === basename(dst) ? basename(dirname(dst)) : basename(dst, '.spec.md')}\n\n${[
						...tables.values(),
					]
						.map((t) => [...t.header, ...t.rows].join('\n'))
						.join('\n\n')}\n`,
				)
			else {
				const dl = reading.fs.read(dVerdicts).split('\n')
				/** A table the destination lacks goes at its end. */
				const appended: string[] = []
				for (const [title, t] of tables) {
					let last = -1
					for (let n = 0; n + 1 < dl.length; n++)
						if ((dl[n] as string).trim() === title && (dl[n + 1] as string).startsWith('|')) {
							last = n + 1
							while (last + 1 < dl.length && (dl[last + 1] as string).startsWith('|')) last++
							break
						}
					if (last >= 0) op(dVerdicts, { at: last + 1, drop: 0, put: t.rows })
					else appended.push('', ...t.header, ...t.rows)
				}
				if (appended.length > 0) {
					let end = dl.length
					while (end > 0 && (dl[end - 1] as string).trim() === '') end--
					op(dVerdicts, { at: end, drop: 0, put: appended })
				}
			}
			const n = [...tables.values()].reduce((sum, t) => sum + t.rows.length, 0)
			carried.push(
				`the verdicts ${n === 1 ? 'row' : 'rows'} of ${id} in ${shown(aVerdicts)} as ${newId} in ${shown(dVerdicts)}`,
			)
		}
	}

	// Its realization: the key's section with its edge lines, and its Untraced line (R376, R483).
	const aRecord = recordFileOf(abs)
	const dRecord = recordFileOf(dst)
	const moveEntry = (from: string, toHeading: string): void => {
		const text = recordText(aRecord)
		const body = text === undefined ? undefined : entryBody(text, from)
		if (text !== undefined) records.set(aRecord, withoutEntry(text, from))
		if (body !== undefined && body !== '')
			records.set(dRecord, withEntry(recordText(dRecord), basename(dst), toHeading, body))
	}
	if (real && needsReal) {
		const rd = reading.doc(real.file)
		const dd = dRealIsNew ? read(extra.get(dReal) as string) : reading.doc(dReal)
		const unt = sectionOf(dd, 'Untraced')
		if (real.own) {
			const block: string[] = []
			for (let k = real.own.from; k < real.own.to; k++) block.push(rd.lines[k] as string)
			block[0] = (block[0] as string).replace(new RegExp(`^(#{1,6}\\s+)${esc(id)}(?=$|[\\s:(—-])`), `$1${newId}`)
			for (let k = real.own.from + 1; k < real.own.to; k++) {
				const l = rd.lines[k] as string
				if (rd.skip[k] || !isStatementStart(rd, k) || isAnnotationComment(l)) continue
				const p = parseAt(rd, k)
				if (!p.ok) continue
				const edgeId =
					p.id !== undefined && new RegExp(`^${esc(id)}\\.\\d+$`).test(p.id)
						? `${newId}${p.id.slice(id.length)}`
						: undefined
				const r = reannotate(real.file, dReal, k, { ...(edgeId ? { id: edgeId } : {}), renames })
				if (!r.ok) return refuse('form', `${shown(real.file)}:${k + 1} ${r.message}, so nothing was written`)
				block[k - real.own.from] = r.line
				block[r.at - real.own.from] = r.annotation
				if (p.id !== undefined && edgeId !== undefined) {
					moveEntry(p.id, edgeId)
				}
				for (const ch of r.changes)
					late.push({ file: dReal, id: edgeId ?? newId, change: { file: shown(dReal), line: 0, ...ch } })
			}
			while (block.length > 1 && (block.at(-1) as string).trim() === '') block.pop()
			op(real.file, { at: real.own.from, drop: real.own.to - real.own.from, put: [] })
			const at = unt ? unt.from - 1 : dd.lines.length
			let place = at
			if (!unt) while (place > 0 && (dd.lines[place - 1] as string).trim() === '') place--
			const lead2 = place > 0 && (dd.lines[place - 1] as string).trim() !== '' ? [''] : []
			op(dReal, { at: place, drop: unt ? 0 : dd.lines.length - place, put: [...lead2, ...block, ''] })
			carried.push(`the realization key ${id} of ${shown(real.file)} as ${newId} in ${shown(dReal)}`)
		}
		if (untraced !== undefined) {
			op(real.file, { at: untraced, drop: 1, put: [] })
			if (unt) {
				let end = unt.to
				while (end > unt.from && (dd.lines[end - 1] as string).trim() === '') end--
				op(dReal, { at: end, drop: 0, put: [`- ${newId}`] })
			} else op(dReal, { at: dd.lines.length, drop: 0, put: ['## Untraced', '', `- ${newId}`, ''] })
			carried.push(`the Untraced line ${id} of ${shown(real.file)} as ${newId} in ${shown(dReal)}`)
		}
	}

	// Its record entry (R357, R455): the body moves under the new ID, with no paragraph added.
	moveEntry(id, newId)
	for (const p of parts.slice(1)) {
		moveEntry(p.id, p.newId)
		carried.push(`${p.id} as ${p.newId}, with its record entry`)
	}
	carried.unshift(`the record entry ${id} of ${shown(aRecord)} as ${newId} in ${shown(dRecord)}`)

	/** The edge line as the destination holds it, and why no one chart takes it. */
	let moved: string | undefined
	let unplaced: string | undefined

	// Assemble the files: replacements by index are made already; then structural changes from the bottom, the statement into the destination, and entries into front matter.
	const edits: Edit[] = []
	const files = new Set<string>([
		...texts.keys(),
		...ops.keys(),
		...extra.keys(),
		...plan.planned.map((p) => p.file),
		dst,
	])
	for (const file of files) {
		const isNew = extra.has(file)
		const lines = [...linesOf(file)]
		for (const o of (ops.get(file) ?? []).sort((x, y) => y.at - x.at)) {
			if (o.put.length === 0) without(lines, o.at, o.at + o.drop)
			else lines.splice(o.at, o.drop, ...o.put)
		}
		let text = isNew ? linesOfText(lines.join('\n')).join('\n') : lines.join('\n')
		if (file === dst) {
			const put = (source: string, at: { from: number; to: number }): string =>
				insertStatement(read(source), at, prefix, (indent) =>
					statementLines.map((l) => (l.trim() === '' ? l : `${indent}${l.slice(Math.min(shift, indentOf(l)))}`)),
				)
			const group = ownGroup === undefined ? undefined : withCriteriaGroup(text, ownGroup, true)
			if (block) text = insertUseCaseLines(text, statementLines)
			else if (group?.grouped) {
				const from = sectionRange(read(group.text).lines, read(group.text).headings, ownGroup as string, prefix)
				const cleared = withoutPlaceholderAt(group.text, (from as { from: number }).from)
				const doc2 = read(cleared)
				text = put(cleared, sectionRange(doc2.lines, doc2.headings, ownGroup as string, prefix) as typeof range)
			} else {
				// The placeholder of the section goes, and the range with the lines taken out before its ends.
				const cleared = withoutPlaceholderAt(text, range.from)
				const [was, now] = [text.split('\n'), cleared.split('\n')]
				const gone = was.length - now.length
				const first = was.findIndex((l, n) => l !== now[n])
				const shifted = (n: number): number => (gone > 0 && first < n ? n - gone : n)
				text = put(cleared, { from: shifted(range.from), to: shifted(range.to) })
			}
			if (edgeRow !== undefined) {
				const to = read(text)
				const graph = sectionOf(to, 'Decision graph')
				let last = -1
				for (let n = graph?.from ?? 0; graph && n < graph.to; n++)
					if (!to.skip[n] && (to.lines[n] as string).trimStart().startsWith('|')) last = n
				const cells = (l: string): number => l.trim().replace(/\\\|/g, '').split('|').length
				if (last < 0 || cells(to.lines[last] as string) !== cells(edgeRow))
					return refuse(
						'form',
						`${shown(dst)} holds no decision-graph table with the columns of the row of ${id}, so nothing was written`,
					)
				to.lines.splice(last + 1, 0, edgeRow)
				text = to.lines.join('\n')
			}
			if (edge !== undefined) {
				// The chart that takes the edge (R579); with no one such chart, the first, and the command says so.
				const placed = chartFor(text, edge)
				const chart = placed.ok ? placed.chart : chartsOf(text)[0]
				if (!chart)
					return refuse(
						'form',
						`${shown(dst)} holds no chart in its decision graph for the edge, so nothing was written`,
					)
				if (!placed.ok) unplaced = `${shown(dst)} ${placed.message}: it is in the first chart, so read it there`
				// The edge's own node is renamed when the destination's chart names another by it.
				let line = edge.trim()
				const used = (name: string): boolean => chart.names.has(name)
				if (edgeEnd !== undefined && used(edgeEnd)) {
					if (edgeNodeOnce) {
						const stem = `o${newId.replace(/\D/g, '')}`
						let name = stem
						for (let n = 2; used(name) || edgeStarts.includes(name); n++) name = `${stem}_${n}`
						line = renameEnd(line, edgeEnd, name)
					} else
						carried.push(`the edge ends in ${edgeEnd}, which that chart of ${shown(dst)} already names: read it there`)
				}
				moved = line
				text = withEdge(text, chart, line)
			}
		}
		for (const e of plan.planned.filter((p) => p.file === file)) {
			const next = addEntry(text, e.record, e.key, e.reference)
			if (!next.ok) return refuse('form', `${shown(file)}: ${next.message}, so nothing was written`)
			text = next.text
		}
		edits.push({
			path: file,
			before: isNew || !reading.fs.isFile(file) ? undefined : reading.fs.read(file),
			after: text,
		})
	}
	for (const [file, text] of records)
		if (text !== undefined)
			edits.push({ path: file, before: existsSync(file) ? readFileSync(file, 'utf8') : undefined, after: text })
	const textsOf = (file: string): [string, string] => {
		const e = edits.find((x) => x.path === file)
		const before = e?.before ?? (reading.fs.isFile(file) ? reading.fs.read(file) : '')
		return [before, e?.after ?? before]
	}
	const failing: string[] = []
	const toEdit: string[] = []
	if (isEdgeId) {
		const [sourceBefore, sourceAfter] = textsOf(abs)
		const [destBefore, destAfter] = textsOf(dst)
		failing.push(
			...newlyFailing(sourceBefore, sourceAfter).map((f) => `${shown(abs)} ${f}`),
			...newlyFailing(destBefore, destAfter, edgeFailed ? moved : undefined).map((f) => `${shown(dst)} ${f}`),
		)
		// R574: a statement no edge or row names fails a destination with a chart, so the move names it too.
		const unnamed = graphFindings(destAfter).find((f) => f.message.startsWith(`${newId}: `))
		if (unnamed) failing.push(`${shown(dst)} ${unnamed.message}`)
		toEdit.push(...stateItemsOf(sourceAfter, shown(abs), id))
		if (moved !== undefined) {
			// R574: the chart the edge joined, matched by the node's name, for the agent to read.
			const at = destAfter.split('\n').findIndex((l) => l.trim() === moved)
			const chart = chartsOf(destAfter).find((c) => c.open < at && at < c.close)
			if (unplaced !== undefined) carried.push(unplaced)
			const matched = unplaced === undefined ? ', matched by the node it starts from' : ''
			if (chart) carried.push(`the edge is in ${chartName(chart)} of ${shown(dst)}${matched}`)
		}
	}
	const w = commitEdits(base, edits, options)
	if (!w.ok)
		return refuse(w.reason, w.message, {
			...(w.problems ? { problems: w.problems } : {}),
			...(w.written ? { written: w.written } : {}),
		})
	for (const l of late) {
		const lines = readFileSync(l.file, 'utf8').split('\n')
		const k = lines.findIndex((x) => labelled(l.id).test(x))
		rewritten.push({ ...l.change, line: k + 1 })
	}
	const line =
		readFileSync(dst, 'utf8')
			.split('\n')
			.findIndex((x) => labelled(newId).test(x)) + 1
	return {
		moved: true,
		id,
		newId,
		address: at.address,
		destination: target,
		file: shown(dst),
		line,
		rewritten,
		carried,
		entries: plan.planned.map((p) => ({ file: shown(p.file), record: p.record, key: p.key, reference: p.reference })),
		record: shown(dRecord),
		files: w.files,
		registry: w.registry,
		...(failing.length > 0 ? { failing } : {}),
		...(toEdit.length > 0 ? { toEdit } : {}),
	}
}
