// The command that removes a statement and repairs its citers (spec-integrity UC21, R315, R316, R317, R318, R319, R320,
// R321, R322, R349, R351, R364, R367, R369, R402, R406, R407, R408, R409, R412, R482, R483, R493): the statement, its
// annotation, its record entry, and for an `E` ID of a code spec its decision-graph edge label are gone and its ID is
// retired; each `sdd.from`, `sdd.serves`, and `sdd.decided-by` item that cited it cites its successor, in every spec, realization edge
// line, and test name; its own `verdicts.md` row and realization key go with it. All of it goes through the write step,
// which checks the set whole and writes it with the registry, or writes nothing. With no successor the command removes the
// statement only once nothing cites it, and otherwise marks it to be removed and names the citers (R406); it never drops a
// citing item itself. It is not the registry's update (`update.ts`).
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, relative, resolve, sep } from 'node:path'
import { type Splice, spliced } from '../realization/test-titles.js'
import { type Kept, says, toAnswerOn, withDecision } from '../verdicts/findings.js'
import {
	citersOf,
	coversOf,
	edgeRowsOf,
	esc,
	firstCell,
	headingOf,
	heldBy,
	namesOf,
	rangeEndOf,
	realizationOf,
	stateItemsOf,
	testCitesOf,
	verdictsOf,
} from './citers.js'
import { commitEdits } from './commit.js'
import { reasonProblem, recordFileOf } from './create.js'
import { definingEdges, isEdgeStatement, newlyFailing, relabel } from './edge-graph.js'
import { readEntries } from './entries.js'
import { type Atom, atomOf, declaredOf, itemOf, render } from './list-items.js'
import { locate } from './locate.js'
import { isAnnotationComment, read, section, specFile } from './markdown.js'
import { withParagraph } from './paragraph.js'
import { type Reading, readProject } from './reading.js'
import { entryBody, withoutEntry } from './record-entries.js'
import { STATEMENT_ID } from './reference.js'
import { prepareReferences } from './refwrite.js'
import {
	isSettled,
	onlyTheCouncil,
	type Parsed,
	parseAt,
	parseStatement,
	statementSpan,
	writeAnnotation,
} from './statement.js'
import type { Edit, WriteOptions, Written } from './write.js'

export interface RemoveInput {
	/** The statement to remove, named as R493 says: `<path>#<ID>` with a shell path, or a bare ID. */
	statement: string
	/** The folder a path of `statement` or `successor` is read from; the working directory by default. */
	cwd?: string
	/** The statement that succeeds it, named as R493 says, or the word `none`. */
	successor?: string
	/** The reason of the removal, free text: the mark's when the statement is cited and no successor is named (R406), else kept in the successor's record entry (E23). */
	reason?: string
	/** The words of a finding of the spec's review that say no goal needs the statement's outcome (E26). */
	unneeded?: string
	/** Keeps a statement marked to be removed: removes the mark (R408). */
	keep?: boolean
	/** The source and the evidence of the change, which opens each record paragraph the command writes. */
	record?: string
	/** The Council decision that lets a settled statement be removed. */
	decidedBy?: string[]
	/** Set by the command that moves a statement to another file, which removes nothing the Council decided. */
	moved?: boolean
}

type Reason =
	| 'usage'
	| 'settled'
	| 'finding'
	| 'missing'
	| 'ambiguous'
	| 'key-name'
	| 'holds'
	| 'successor'
	| 'marked-successor'
	| 'range'
	| 'cited'
	| 'not-marked'
	| 'key-collision'
	| 'form'
	| 'reference'
	| 'marked-reference'
	| 'marked-file'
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
			/** The statement's line; none when it was gone from the file before the command ran (E24). */
			line?: number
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
			/** The edges the removal left failing the check of the code spec, which passed it before (R574). */
			failing?: string[]
			/** The state-list items that name the statement, left for the agent to edit (R573). */
			toEdit?: string[]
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

const LISTS = ['from', 'serves', 'decided-by'] as const

/** E26: why a statement with findings of its spec's review to answer is not removed, and what to do instead. */
function refuseFinding(address: string, findings: Kept[], unneeded: string | undefined): Removed {
	const texts = findings.map((f) => `"${f.text}"`).join(' and ')
	const questions = [...new Set(findings.flatMap((f) => f.question ?? []))]
	return refuse(
		'finding',
		[
			`the review of the spec holds a finding to answer on ${address}: ${texts}`,
			unneeded === undefined
				? 'a removal does not answer it'
				: `not each one that has to say so says "${unneeded}", in three words of its own or more`,
			'so nothing was written. Make the statement exact with update instead. Remove it only when another statement keeps its outcome, named with --successor, or when the finding itself says that no goal needs the outcome, in its own words, copied into --unneeded "<those words>". When the Council itself said that this statement goes, name where with --decided-by; no other words of the Council are that, and you never decide it for it',
			...(questions.length > 0
				? [
						`it waits for the Council under ${questions.join(', ')}, so with its answer take that question out of the spec first`,
					]
				: []),
		].join('; '),
		{ item: texts },
	)
}

/** The spec files that no longer hold a statement and still record it, by its record entry or its registry value (E24). */
function leftOf(
	reading: Reading,
	name: string,
	cwd: string,
): { abs: string; index: number; id: string; address: string }[] {
	const hash = name.lastIndexOf('#')
	const id = name.slice(hash + 1).trim()
	if (!STATEMENT_ID.test(id)) return []
	const only = hash > 0 ? specFile(resolve(cwd, name.slice(0, hash))) : undefined
	if (hash > 0 && only === undefined) return []
	return reading.files
		.filter((abs) => {
			if (only !== undefined && abs !== resolve(only)) return false
			const file = reading.shown(abs)
			if (reading.defined.get(file)?.has(id)) return false
			const record = recordFileOf(abs)
			return (
				(existsSync(record) && entryBody(readFileSync(record, 'utf8'), id) !== undefined) ||
				reading.registry?.files[file]?.statements[id] !== undefined
			)
		})
		.map((abs) => ({ abs, index: -1, id, address: `${reading.shown(abs)}#${id}` }))
}

/** Removes a statement and repairs its citers, or marks it, or keeps it, or refuses and writes nothing (UC21). */
/**
 * The cuts that take items out of test names: neighbors in a list are one cut, a braced group left with no member goes
 * whole, and the comma that joined the cut to the rest goes with it.
 */
function cutsOf(text: string, items: readonly { start: number; end: number }[]): Splice[] {
	const runs: { start: number; end: number }[] = []
	for (const t of [...items].sort((a, b) => a.start - b.start)) {
		const run = runs.at(-1)
		if (run && t.end <= run.end) continue
		if (run && /^\s*,\s*$/.test(text.slice(run.end, t.start))) run.end = t.end
		else runs.push({ ...t })
	}
	return runs.map(({ start, end }) => {
		const open = /[a-z0-9][a-z0-9-]*#\{\s*$/.exec(text.slice(0, start))?.[0].length
		const close = /^\s*\}/.exec(text.slice(end))?.[0].length
		const from = open !== undefined && close !== undefined ? start - open : start
		const to = open !== undefined && close !== undefined ? end + close : end
		const after = /^\s*,\s*/.exec(text.slice(to))?.[0].length
		const before = after === undefined ? (/\s*,\s*$/.exec(text.slice(0, from))?.[0].length ?? 0) : 0
		return { start: from - before, end: to + (after ?? 0), text: '' }
	})
}

export function removeStatement(root: string, input: RemoveInput, options: WriteOptions = {}): Removed {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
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

	const reading = readProject(base)
	const found = locate(reading, base, input.statement, cwd)
	// E24: a statement already gone from its spec file, whose removal is not finished.
	const left = !found.ok && found.reason === 'missing' ? leftOf(reading, input.statement, cwd) : []
	if (!found.ok && (left.length !== 1 || input.keep))
		return left.length > 1
			? refuse(
					'ambiguous',
					`${input.statement} is gone from ${left.length} spec files that still record it, so name one by its path: ${left.map((l) => l.address).join(', ')}; nothing was written`,
				)
			: refuse(found.reason, found.message, found.candidates ? { candidates: found.candidates } : {})
	const at = found.ok ? found.at : (left[0] as (typeof left)[number])
	const gone = !found.ok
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
	const parsed = gone ? undefined : parseAt(doc, i)
	if (parsed && !parsed.ok)
		return refuse('form', `${at.address} is not a readable statement (${parsed.message}), so nothing was written`)
	if (parsed && isSettled(parsed.state) && !input.keep && !input.moved && (input.decidedBy ?? []).length === 0)
		return refuse('settled', onlyTheCouncil(at.address, parsed.state, 'removes', '--decided-by'))
	// E26: a finding to answer is answered in the statement, so it takes none out by itself.
	const decided = (input.decidedBy ?? []).filter((d) => d.trim() !== '')
	if (parsed && none && !input.keep && !input.moved && decided.length === 0) {
		const findings = toAnswerOn(abs, id)
		const saying = findings.filter((f) => says(f, input.unneeded ?? ''))
		// One that waits for the Council is not answered by what another finding says.
		const waits = findings.some((f) => f.question !== undefined && !saying.includes(f))
		if (findings.length > 0 && (saying.length === 0 || waits))
			return refuseFinding(at.address, findings, input.unneeded)
	}
	let annotationAt = -1
	if (parsed) {
		const span = statementSpan(doc, i)
		for (let k = i + 1; k < doc.lines.length; k++)
			if (isAnnotationComment(doc.lines[k] as string) && (doc.lines[k] as string).trim() === span.annotation) {
				annotationAt = k
				break
			}
		if (annotationAt < 0)
			return refuse('form', `${at.address} has no ail annotation line under it, so nothing was written`)
	}

	// R349: a statement that holds others is not removed.
	const held = parsed ? heldBy(doc, i) : []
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
	const markEdit = (
		statement: Extract<Parsed, { ok: true }>,
		removing: string | undefined,
		paragraph: string,
	): Done | Removed => {
		let annotation: string
		try {
			annotation = writeAnnotation({
				from: statement.from,
				decidedBy: statement.decidedBy,
				serves: statement.serves,
				...(statement.why !== undefined ? { why: statement.why } : {}),
				...(removing !== undefined ? { removing } : {}),
				...(statement.language !== undefined ? { language: statement.language } : {}),
			})
		} catch (e) {
			return refuse('form', `${e instanceof Error ? e.message : String(e)}, so nothing was written`)
		}
		const check = parseStatement(doc.lines[i] as string, annotation, statementSpan(doc, i).state?.line)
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
		// A statement already gone may leave only its registry value behind, so the registry is refreshed whatever the files are (E24).
		const c = commitEdits(base, edits, gone ? { ...options, refresh: true } : options)
		if (c.ok) return { written: true, files: c.files, registry: c.registry }
		return refuse(c.reason, c.message, {
			...(c.problems ? { problems: c.problems } : {}),
			...(c.written ? { written: c.written } : {}),
		})
	}
	const lead = input.record !== undefined ? `${input.record.trim()} ` : ''

	// UC21.14, R408: the agent keeps a statement marked to be removed.
	if (input.keep && parsed) {
		if (parsed.removing === undefined)
			return refuse('not-marked', `${at.address} is not marked to be removed, so nothing was written`)
		const w = markEdit(
			parsed,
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
	const cites = citersOf(
		reading,
		abs,
		id,
		i,
		real?.own ? { file: real.file, from: real.own.from, to: real.own.to } : undefined,
	)
	const tests = testCitesOf(reading, abs, id)
	const endOf = rangeEndOf(reading, cites, abs, id)
	if (endOf)
		return refuse(
			'range',
			`${shown(endOf.file)}:${endOf.line} cites ${id} as an end of the range ${endOf.range}; the command does not guess a new range, so rewrite it through update; nothing was written`,
			{ item: endOf.range },
		)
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
			// E24: a statement already gone cannot be marked, so its removal waits for the repair of each citer.
			if (!parsed)
				return refuse(
					'cited',
					`${at.address} is gone from ${shown(abs)} and still cited by ${named(all)}; repair each citer through update, then remove it again, so nothing was written`,
					{ citers: all },
				)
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
				parsed,
				input.reason.trim(),
				`${lead}Marked to be removed through the command (sdd.removing: ${input.reason.trim()}); cited by ${named(all)}.${decided.length > 0 ? ` Decided by ${decided.join(', ')}.` : ''}`,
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
	// A use case's lines end at its state, which stands under its annotation (statement.spec.md E24).
	const lineEnd = gone ? annotationAt + 1 : (statementSpan(doc, i).state?.index ?? annotationAt) + 1
	if (!gone) deleteLines(abs, i, lineEnd)
	// The field bullets of a use case that carry no state go with its heading; one with a state is held, and refused above.
	if (!gone && /^#/.test(doc.lines[i] as string)) {
		let end = lineEnd
		for (let k = end; k < doc.lines.length; k++) {
			const l = doc.lines[k] as string
			if (l.trim() === '') continue
			if (doc.skip[k] || !(/^\s*[-*+]\s+(?:\*\*)?[A-Z][\w ]*:/.test(l) || (end > lineEnd && /^\s/.test(l)))) break
			end = k + 1
		}
		if (end > lineEnd) deleteLines(abs, lineEnd, end)
	}
	records.set(record, recordBefore === undefined ? undefined : withoutEntry(recordBefore, id))
	// The decision graph of a code spec (R317): the ID goes from every edge label that defines it, and each table row
	// that names it goes; a line whose label other IDs share stays.
	const isEdgeId = isEdgeStatement(abs, id)
	/** Edge lines rewritten, by their index in the file as it was read. */
	const kept = new Map<number, string>()
	if (isEdgeId) {
		const defining = definingEdges(before, id)
		// R576: removing a line that holds another edge would lose that edge.
		const shared = defining.find((e) => e.nodes > 2)
		if (shared)
			return refuse(
				'form',
				`${shown(abs)}:${shared.index + 1} holds another edge on the line of the edge that defines ${id}, so write each edge on its own line first; nothing was written`,
			)
		for (const e of defining)
			if (e.ids.some((x) => x !== id)) kept.set(e.index, relabel(doc.lines[e.index] as string, id))
			else deleteLines(abs, e.index, e.index + 1)
		for (const k of edgeRowsOf(doc, id)) deleteLines(abs, k, k + 1)
	}
	// Its own `verdicts.md` row, and its realization key with its Untraced line (R369, R409).
	const verdicts = verdictsOf(abs)
	if (verdicts && reading.fs.isFile(verdicts)) {
		const lines = reading.fs.read(verdicts).split('\n')
		lines.forEach((l, k) => {
			if (l.startsWith('|') && firstCell(l) === id) {
				deleteLines(verdicts, k, k + 1)
				dropped.push(`the verdicts row of ${id} in ${sh(verdicts)}`)
			}
		})
		// E26: the Council's decision outlives the statement on the findings it answers.
		if (!gone && none && !input.moved && decided.length > 0)
			for (const [k, l] of withDecision(lines, abs, id, decided)) replaceLine(verdicts, k, l)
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
		let collided = false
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
				if (!p.ok) {
					if (p.collision) collided = true
					return `${sh(file)}: ${p.message}`
				}
				texts.set(file, p.text)
				for (const a of p.added) entries.push({ file: sh(file), record: a.record, key: a.key, reference: a.reference })
				const a = atomOf('from', p.lists.from[0] as string, declaredOf(readEntries(read(p.text).front)))
				result = a.kind === 'ids' ? { q: a.q, id: s.id } : { q: '', id: s.id }
			}
			succItem.set(file, result)
			return result
		}
		const coversSucc = (file: string, list: (typeof LISTS)[number], item: string): boolean => {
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
			if (typeof item === 'string')
				return refuse(collided ? 'key-collision' : 'reference', `${item}, so nothing was written`)
		}
		for (const t of tests) {
			const item = prepare(t.spec)
			if (typeof item === 'string')
				return refuse(collided ? 'key-collision' : 'reference', `${item}, so nothing was written`)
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
			const lists = { from: p.from, serves: p.serves, 'decided-by': p.decidedBy }
			const out = { from: p.from, serves: p.serves, 'decided-by': p.decidedBy }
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
							changes.push(`sdd.${list} ${old} dropped, the list already held ${s.id}`)
							continue
						}
						if (
							namesOf(reading, c.abs, itemOf(a.q, s.id), list).some((n) => resolve(n.file) === s.abs && n.id === s.id)
						) {
							// R482: the item keeps its place while it still names an item of the file its group's qualifier names.
							a.members[m] = s.id
							a.touched = true
							const now = itemOf(a.q, s.id)
							changes.push(`sdd.${list} ${old} became ${now}`)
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
						changes.push(`sdd.${list} ${old} became ${now}`)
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
					from: out.from,
					decidedBy: out['decided-by'],
					serves: out.serves,
					...(p.why !== undefined ? { why: p.why } : {}),
					...(p.removing !== undefined ? { removing: p.removing } : {}),
					...(p.language !== undefined ? { language: p.language } : {}),
				})
			} catch (e) {
				return refuse(
					'form',
					`${sh(c.abs)}:${c.index + 1}: ${e instanceof Error ? e.message : String(e)}, so nothing was written`,
				)
			}
			const check = parseStatement(d.lines[at2] as string, annotation, sp.state?.line)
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
		// A name that cites the successor already is read to hold it, by whichever spec reads it.
		const holdSucc = new Set(testCitesOf(reading, s.abs, s.id).map((t) => `${t.file}\0${t.index}\0${t.name}`))
		for (const [file, list] of Map.groupBy(tests, (t) => t.file)) {
			const text = original(file) as string
			const splices: Splice[] = []
			const cuts: { start: number; end: number }[] = []
			for (const t of list) {
				const where = succItem.get(t.spec) as { q: string; id: string }
				const rep = itemOf(where.q, s.id)
				const had = holdSucc.has(`${file}\0${t.index}\0${t.name}`)
				if (had) {
					cuts.push({ start: t.start, end: t.end })
					dropped.push(`the test-name item ${t.token} of ${sh(file)}:${t.index + 1}`)
				} else if (t.end - t.start < t.token.length) {
					// A member of a braced group takes the successor only when it is under the group's key.
					if (where.q !== t.key)
						return refuse(
							'form',
							`${sh(file)}:${t.index + 1} writes ${t.token} inside a braced group, which cannot take ${rep}; write it outside the group first, so nothing was written`,
							{ item: t.token },
						)
					splices.push({ start: t.start, end: t.end, text: s.id })
				} else splices.push({ start: t.start, end: t.end, text: rep })
				rewritten.push({ file: sh(file), line: t.index + 1, list: 'test name', from: t.token, to: had ? '' : rep })
			}
			texts.set(file, spliced(text, [...splices, ...cutsOf(text, cuts)]))
		}
		// R369: the successor's record entry names what the removal dropped. The removed statement's own entry is gone, so
		// the evidence and the reason the caller gave are kept here too (E23).
		const why = input.reason !== undefined ? ` (${input.reason.trim()})` : ''
		if (dropped.length > 0)
			addParagraph(
				s.abs,
				s.id,
				`${lead}Removing ${id} (${at.address})${why}, replaced by this statement, dropped ${dropped.join('; ')}.`,
			)
		else if (lead !== '' || why !== '')
			addParagraph(
				s.abs,
				s.id,
				`${lead}${id} (${at.address}) was removed through the command${why} and replaced by this statement.`,
			)
	}

	// Apply the line edits, from the bottom of each file, and assemble the edit set.
	const files = new Set<string>([
		...replaces.keys(),
		...deletes.keys(),
		...texts.keys(),
		...(kept.size > 0 ? [abs] : []),
	])
	const edits: Edit[] = []
	for (const file of files) {
		const text = current(file)
		const offset = shift(file)
		const lines = text.split('\n')
		for (const [k, t] of replaces.get(file) ?? []) lines[k] = t
		if (file === abs) for (const [k, t] of kept) lines[k + offset] = t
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
	const after = edits.find((e) => e.path === abs)?.after ?? before
	const failing = isEdgeId ? newlyFailing(before, after) : []
	const toEdit = isEdgeId ? stateItemsOf(after, shown(abs), id) : []
	const w = commit(edits)
	if ('done' in w) return w
	return {
		done: true,
		action: 'removed',
		id,
		address: at.address,
		file: shown(abs),
		...(gone ? {} : { line: i + 1 }),
		...(succ ? { successor: succ.address } : {}),
		rewritten,
		dropped,
		entries,
		record: shown(record),
		files: w.files,
		registry: w.registry,
		...(failing.length > 0 ? { failing } : {}),
		...(toEdit.length > 0 ? { toEdit } : {}),
	}
}
