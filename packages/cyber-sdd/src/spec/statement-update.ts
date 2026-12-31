// The command that updates a statement (spec-integrity UC20, R310, R311, R312, R313, R314, R343, R348, R402, R471, R486, R492,
// R493, R512, R518, R519): its text, its state, an item of one of its reference lists, or an item of its `sdd.decided-by`
// list, through the write step, which checks the set whole and writes it with the registry or writes nothing. It judges
// nothing the agent decides (R343): it carries the change out as told when the graph stays valid. It is not the registry's
// update (`update.ts`), which brings the registry up to date.
import { existsSync, readFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import { type Committed, commitEdits } from './commit.js'
import { entries } from './conservative.js'
import { recordFileOf } from './create.js'
import {
	chartFor,
	chartsOf,
	definingEdges,
	edgeFormProblem,
	isDeparture,
	isEdgeStatement,
	newlyFailing,
	takes,
	withEdge,
} from './edge-graph.js'
import { type RecordName, readEntries } from './entries.js'
import type { Files } from './files.js'
import { type Atom, declaredOf, itemOf, render, atomOf as sharedAtomOf } from './list-items.js'
import { locate, type PlainField, plainFields } from './locate.js'
import { type Doc, isAnnotationComment, read, specFile } from './markdown.js'
import { withParagraph } from './paragraph.js'
import { replacePassage } from './passage.js'
import { type Reading, readProject } from './reading.js'
import { entryBody } from './record-entries.js'
import { type Ctx, expandRange, member } from './reference.js'
import { addGivenEntries, type Prepared, prepareReferences } from './refwrite.js'
import { reminder } from './reminder.js'
import { settledAbove, unread } from './settled-above.js'
import {
	indentOf,
	isFieldLine,
	isHeadingStatement,
	isSettled,
	isStateLine,
	isStatementLine,
	onlyTheCouncil,
	parseAt,
	parseStatement,
	statementSpan,
	withLabel,
	writeAnnotation,
} from './statement.js'
import { plainHeadingMessage, plainHeadings } from './use-case-form.js'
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
	/** A passage of the statement past its first paragraph, one line, which `with` takes the place of (E53). */
	replace?: string
	/** The words put in the place of `replace`, one line. */
	with?: string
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
	/** Each settled statement this one rests on, as `<file>#<ID>`, whose text the caller has read and which still holds. */
	stillTrue?: string[]
	/** The new `sdd.why` of the statement, one line (E30). */
	why?: string
	/** Takes the `sdd.why` out of the statement (E56). */
	removeWhy?: boolean
	/** For an `E` statement of a code spec, the edge of the decision graph that defines it, with `{id}` for its ID (R567). */
	edge?: string
	/** The source and the evidence of the change: the paragraph of its record entry (record-entries step 3, R310). */
	record?: string
}

type Reason =
	| 'settled'
	| 'settled-source'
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
			/** Set when the text of a spec's statement changed: what is still to do before the writer returns. */
			next?: string
			/** Set when the text of an `E` statement of a code spec changed with no edge given: its edge lines, to read (R567). */
			edge?: { lines: string[]; next: string }
			/** The edges the change left failing the check of the code spec, which passed it before (R574). */
			failing?: string[]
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
): Extract<Updated, { updated: false }> => ({ updated: false, reason, message, ...more })

const failed = (...args: Parameters<typeof refuse>): { result: Extract<Updated, { updated: false }> } => ({
	result: refuse(...args),
})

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
function plainUseCase(name: string, cwd: string, fs: Files): string | undefined {
	const m = /^(.*)#(UC\d+)$/.exec(name.trim())
	if (!m || m[1] === '') return undefined
	const path = specFile(resolve(cwd, m[1] as string))
	if (!path?.endsWith('.spec.md') || !fs.exists(path)) return undefined
	const doc = read(fs.read(path))
	const heading = plainHeadings(doc).find((h) => h.id === m[2])
	if (!heading) return undefined
	const said = plainHeadingMessage(heading.id, doc.lines[heading.line - 1] as string)
	return `${name.slice(0, name.lastIndexOf('#'))} line ${heading.line} is no statement: ${said}; nothing was written`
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

type Refused = Extract<Updated, { updated: false }>
type Single = Extract<Updated, { updated: true }>

/** Where one change reads the project from and writes it to: the disk, or a batch's copy in memory. */
interface Session {
	reading: Reading
	commit: (edits: readonly Edit[]) => Committed
}

/** A change made, and the record entry it went to, or a change refused. */
type Changed = { result: Single; abs: string; recordFile: string; heading: string; wrote: string } | { result: Refused }

/** Updates a statement, or refuses and writes nothing (UC20). */
export function updateStatement(root: string, input: UpdateInput, options: WriteOptions = {}): Updated {
	const base = resolve(root)
	const reading = readProject(base)
	const made = change(base, input, { reading, commit: (edits) => commitEdits(base, edits, options) })
	if (!('abs' in made)) return made.result
	const written = reading.with(new Map([[made.abs, readFileSync(made.abs, 'utf8')]]))
	return { ...made.result, ...compactHint(written, base, made.abs, made.recordFile, made.heading) }
}

type Problems = NonNullable<Refused['problems']>

export type UpdatedMany =
	| {
			updated: true
			/** Each change in the order given, as one call reports it, its `line`, `compact`, and `next` read after all of them. */
			results: ({ at: number } & Omit<Single, 'updated' | 'files' | 'registry'>)[]
			files: string[]
			registry: string
	  }
	| (Refused & {
			/** The place, from 1, of the change refused on its own, and the statement it names. */
			at?: number
			statement?: string
			/** The changes a refusal of the write step names. */
			changes?: { at: number; statement: string }[]
			/** What became of the other changes. */
			outcome: string
	  })

/**
 * Updates several statements, all or none (UC20.18, UC20.19): each change is applied in order to the project held in
 * memory, which the changes after it read, and one write of the write step judges what all of them leave.
 */
export function updateStatements(
	root: string,
	inputs: readonly UpdateInput[],
	options: WriteOptions = {},
): UpdatedMany {
	const base = resolve(root)
	if (inputs.length === 0)
		return { ...refuse('usage', 'the list holds no change, so nothing was written'), outcome: 'nothing was written' }
	const shown = (p: string): string => relative(base, p).split(sep).join('/')
	let reading = readProject(base)
	const pending = new Map<string, { before: string | undefined; after: string }>()
	const commit = (edits: readonly Edit[]): Committed => {
		const written = new Map<string, string>()
		for (const e of edits) {
			const abs = resolve(base, e.path)
			if (e.after === e.before || e.after === null) continue
			pending.set(abs, { before: pending.has(abs) ? pending.get(abs)?.before : e.before, after: e.after })
			written.set(abs, e.after)
		}
		reading = reading.with(written)
		return { ok: true, files: [...written.keys()].map(shown), registry: 'unchanged' }
	}
	const made: Extract<Changed, { abs: string }>[] = []
	for (const [k, input] of inputs.entries()) {
		const one = change(base, input, { reading, commit })
		if (!('abs' in one))
			return {
				...one.result,
				at: k + 1,
				statement: input.statement,
				outcome: `change ${k + 1} of ${inputs.length} was refused, so none was written`,
			}
		made.push(one)
	}
	// The registry is brought up to date even when the changes undo one another, as one call each would leave it.
	const result = commitEdits(
		base,
		[...pending].map(([path, e]) => ({ path, ...e })),
		{ ...options, refresh: true },
	)
	if (!result.ok)
		return {
			...refuse(result.reason, result.message, {
				...(result.problems ? { problems: result.problems } : {}),
				...(result.written ? { written: result.written } : {}),
			}),
			...(result.problems
				? {
						changes: changesAt(reading, base, made, result.problems).map((k) => ({
							at: k + 1,
							statement: (inputs[k] as UpdateInput).statement,
						})),
					}
				: {}),
			outcome:
				result.reason === 'partial-write'
					? 'the write failed partway'
					: `none of the ${inputs.length} changes was written`,
		}
	return {
		updated: true,
		results: made.map((m, k) => {
			const { updated: _, files: __, registry: ___, ...one } = m.result
			const line = lineNow(reading, m)
			return {
				at: k + 1,
				...one,
				...(line === undefined ? {} : { line }),
				...compactHint(reading, base, m.abs, m.recordFile, m.heading),
			}
		}),
		files: result.files,
		registry: result.registry,
	}
}

/** The line a change's statement is on once every change is made. */
function lineNow(reading: Reading, m: Extract<Changed, { abs: string }>): number | undefined {
	const held = m.result.id === undefined ? undefined : reading.statements(m.abs).find((s) => s.id === m.result.id)
	if (held) return held.line
	const at = reading.text(m.abs).split(/\r?\n/).indexOf(m.wrote)
	return at < 0 ? undefined : at + 1
}

/**
 * The changes, by their place from 0, that the problems of a refusal are about: those whose statement is on the line of a
 * problem, or, for a problem on no changed statement's line, those of its file.
 */
function changesAt(
	reading: Reading,
	base: string,
	made: readonly Extract<Changed, { abs: string }>[],
	problems: Problems,
): number[] {
	const out = new Set<number>()
	for (const p of problems) {
		const abs = resolve(base, p.file)
		const inFile = [...made.keys()].filter((k) => made[k]?.abs === abs)
		const onLine = inFile.filter((k) => lineNow(reading, made[k] as Extract<Changed, { abs: string }>) === p.line)
		for (const k of onLine.length > 0 ? onLine : inFile) out.add(k)
	}
	return [...out].sort((a, b) => a - b)
}

/** The line index after the text of a bullet with no state, which wraps to the next blank line, list item, heading, or annotation. */
function plainTextEnd(doc: Doc, i: number): number {
	let end = i + 1
	while (
		end < doc.lines.length &&
		(doc.lines[end] as string).trim() !== '' &&
		!doc.skip[end] &&
		!/^\s*(?:[-*+]|\d+\.)\s|^\s*>|^\s*\|.*\|\s*$|^\s*(?:-{3,}|\*{3,}|_{3,})\s*$|^#{1,6}\s/.test(
			doc.lines[end] as string,
		) &&
		!isAnnotationComment(doc.lines[end] as string) &&
		// A table need not close its rows with a pipe: its delimiter row under the line says it is one.
		!(/^\s*\|/.test(doc.lines[end] as string) && /^\s*\|?\s*:?-+:?\s*\|/.test(doc.lines[end + 1] ?? ''))
	)
		end++
	return end
}

/**
 * A bullet with no state as the statement a state makes of it (E57): where its text and its list item end, and what an
 * annotation already under it holds.
 */
function plainStatement(doc: Doc, at: PlainField) {
	const i = at.index
	const indent = indentOf(doc.lines[i] as string)
	const textEnd = plainTextEnd(doc, i)
	let itemEnd = textEnd
	for (let k = textEnd; k < doc.lines.length; k++) {
		if ((doc.lines[k] as string).trim() === '') continue
		if (indentOf(doc.lines[k] as string) <= indent) break
		itemEnd = k + 1
	}
	// The bullet's annotation: the line right after its text, however it is indented, or the last line of its list item.
	const last = itemEnd - 1
	const oldAt = isAnnotationComment(doc.lines[textEnd] ?? '')
		? textEnd
		: last > i && isAnnotationComment(doc.lines[last] as string) && indentOf(doc.lines[last] as string) === indent + 2
			? last
			: undefined
	if (oldAt !== undefined) itemEnd = Math.max(itemEnd, oldAt + 1)
	const annotation = oldAt === undefined ? writeAnnotation({}) : (doc.lines[oldAt] as string).trim()
	const text = [(doc.lines[i] as string).slice(at.lead.length), ...doc.lines.slice(i + 1, textEnd)]
		.map((l) => l.trim())
		.join(' ')
		.trim()
	const read = parseStatement(`- ${at.label} (assumed) ${text || ':'}`, annotation)
	return { textEnd, itemEnd, oldAt, annotation, text, read }
}

/**
 * Rewords a field bullet that has no state (E48). It takes none, and no reference, since the line holds no annotation; as
 * with a hand edit of such a line, the record gets a paragraph only when one is given, under the use case's entry.
 */
function changePlainField(at: PlainField, input: UpdateInput, session: Session, noText: boolean): Changed {
	const { reading, commit } = session
	const { abs, index: i, address } = at
	if (
		noText ||
		input.text === undefined ||
		input.state !== undefined ||
		input.why !== undefined ||
		input.removeWhy ||
		input.edge !== undefined ||
		input.entries?.length
	)
		return failed(
			'form',
			`${address} is a field with no state, so it holds no why and no reference: give it a state with --state <state> (a derived one with --add-from <source>), and the why and the references in the same call; a new --text alone needs no state; nothing was written`,
		)
	const before = reading.text(abs)
	const doc = reading.doc(abs)
	const lines = [...doc.lines]
	const end = plainTextEnd(doc, i)
	const text = input.text.trim()
	if (text === '') return failed('form', `${address}: the new text is empty, so nothing was written`)
	const wrote = `${at.lead} ${text}`
	const now = [lines[i] as string, ...lines.slice(i + 1, end).map((l) => l.trim())].join(' ')
	if (now === wrote) return failed('unchanged', `${address} already holds that text, so nothing was written`)
	lines.splice(i, end - i, wrote)
	const recordFile = recordFileOf(abs)
	const recordBefore = reading.fs.exists(recordFile) ? reading.fs.read(recordFile) : undefined
	const edits: Edit[] = [{ path: abs, before, after: lines.join('\n') }]
	// A use case with a state nowhere has no record entry, and `check` refuses one (folder-check.spec.md E32, V2).
	const useCase = /UC\d+/.exec(at.heading)?.[0] ?? at.heading
	const stated = [...entries(before).byId.values()].some((e) => e.id === useCase || e.useCase === useCase)
	if (input.record?.trim() && stated)
		edits.push({
			path: recordFile,
			before: recordBefore,
			after: withParagraph(recordBefore, abs, at.heading, input.record.trim()),
		})
	const result = commit(edits)
	if (!result.ok)
		return failed(result.reason, result.message, {
			...(result.problems ? { problems: result.problems } : {}),
			...(result.written ? { written: result.written } : {}),
		})
	return {
		abs,
		recordFile,
		heading: at.heading,
		wrote,
		result: {
			updated: true,
			...reminder(abs),
			address,
			file: reading.shown(abs),
			line: i + 1,
			record: reading.shown(recordFile),
			changes: ['text'],
			entries: [],
			kept:
				input.record?.trim() && !stated
					? [
							`the record paragraph is not written: ${useCase} carries no state, so it has no record entry. When it says why a statement changed, give it with that statement`,
						]
					: [],
			files: result.files,
			registry: result.registry,
		},
	}
}

/** One change of a statement, read and written through the session. */
function change(base: string, input: UpdateInput, session: Session): Changed {
	const { reading, commit } = session
	const fs = reading.fs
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
		input.replace === undefined &&
		input.with === undefined &&
		input.state === undefined &&
		input.why === undefined &&
		!input.removeWhy &&
		input.edge === undefined &&
		!listChange &&
		(input.entries ?? []).length === 0
	if (recordOnly && input.record === undefined)
		return failed(
			'usage',
			'nothing to change: give the new text, the new state, the new why, or a reference or a decision to add or remove, or a record paragraph alone, so nothing was written',
		)
	if (recordOnly && input.record?.trim() === '')
		return failed('usage', 'the record paragraph is empty, so nothing was written')
	if (input.why !== undefined && input.removeWhy)
		return failed('usage', '--remove-why takes the why out, so it is not given with --why, so nothing was written')
	if (input.why !== undefined && (input.why.trim() === '' || /[\r\n]/.test(input.why)))
		return failed('usage', 'the new why is one line of text, so nothing was written')
	if (input.text !== undefined && /[\r\n]/.test(input.text))
		return failed('form', 'the statement text is one line, so nothing was written')
	const passage = input.replace !== undefined || input.with !== undefined
	if (passage && [input.replace, input.with].some((t) => t === undefined || t.trim() === '' || /[\r\n]/.test(t)))
		return failed(
			'usage',
			'a passage is replaced by --replace and --with together, each one line that is not empty, so nothing was written',
		)
	if (passage && input.text !== undefined)
		return failed('usage', '--text gives the whole text, so it is not given with --replace, so nothing was written')

	let found = locate(reading, base, input.statement, cwd)
	/** The bullet with no state that the given state makes a statement (E57). */
	let stateless: PlainField | undefined
	if (!found.ok) {
		const plainAt =
			found.reason === 'missing' && input.statement.includes('#')
				? plainFields(reading, input.statement, cwd)[0]
				: undefined
		if (plainAt && input.state === undefined) return changePlainField(plainAt, input, session, recordOnly || listChange)
		if (plainAt) {
			stateless = plainAt
			const { abs, index, label, address, heading } = plainAt
			found = { ok: true, at: { abs, index, id: undefined, field: label, address, heading } }
		} else {
			const plain = plainUseCase(input.statement, cwd, fs)
			if (found.reason === 'missing' && plain !== undefined) return failed('form', plain)
			return failed(found.reason, found.message, found.candidates ? { candidates: found.candidates } : {})
		}
	}
	const at = found.at
	const abs = at.abs
	// A use case of a code spec takes its state from its field bullets, so none is set on it (E32, project-spec R305).
	const isUseCase = at.id !== undefined && /^UC\d+$/.test(at.id) && abs.endsWith('.spec.md')
	/** A use case of any spec, whose text is the title and actors after its state and dash (E31). */
	const isTitle = at.id !== undefined && /^UC\d+$/.test(at.id)
	if (isUseCase && input.state !== undefined)
		return failed(
			'form',
			`${at.address}: the state of a use case of a code spec is derived from its field bullets, the lowest weight among those that carry one, and derived when none does (project-spec#R305), so it is not set; change a field bullet, so nothing was written`,
		)
	// The text the statement was found in, so a change by another writer since then is found by the write (R364).
	const before = reading.text(abs)
	const shown = (p: string): string => reading.shown(p)
	const recordFile = recordFileOf(abs)
	const recordBefore = fs.exists(recordFile) ? fs.read(recordFile) : undefined
	// A record paragraph alone goes to the entry as given: the spec is left as it is, so the paragraph claims no change (E34).
	if (recordOnly) {
		const paragraph = (input.record as string).trim()
		const result = commit([
			{ path: abs, before, after: before },
			{ path: recordFile, before: recordBefore, after: withParagraph(recordBefore, abs, at.heading, paragraph) },
		])
		if (!result.ok)
			return failed(result.reason, result.message, {
				...(result.problems ? { problems: result.problems } : {}),
				...(result.written ? { written: result.written } : {}),
			})
		return {
			abs,
			recordFile,
			heading: at.heading,
			wrote: before.split(/\r?\n/)[at.index] as string,
			result: {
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
			},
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
		return failed(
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
				return failed(p.collision ? 'key-collision' : 'reference', `${p.message}, so nothing was written`, { item })
			text = p.text
			addedEntries.push(...p.added)
			kept.push(...p.kept)
			normalizedAdds[list].push(pick(p, list))
		}
	// A removal names an item on its own, read as an add reads it; it adds no entry (UC20.2).
	const normalizedRemoves = { from: [] as string[], serves: [] as string[], 'decided-by': [] as string[] }
	// An item the list carries as written that no other form reads (a `../` path read from the package root, an old `parent R1`)
	// is removed as written, when the given text equals it exactly (UC20.2): read on its own from the citing file, it would name another file or none.
	const own = stateless ? plainStatement(read(before), stateless).read : parseAt(read(before), at.index)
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
				return failed(p.collision ? 'key-collision' : 'reference', `${p.message}, so nothing was written`, { item })
			normalizedRemoves[list].push(pick(p, list))
		}

	// The statement in the text with its entries: they only add lines to the front matter, above everything else.
	const offset = text.split('\n').length - before.split('\n').length
	const doc = read(text)
	const i = at.index + offset
	const bare = stateless ? plainStatement(doc, { ...stateless, index: i }) : undefined
	// A bullet with no state is read as holding none, so any state given is a change of it (E57).
	let parsed = !bare ? parseAt(doc, i) : bare.read.ok ? { ...bare.read, state: '', text: bare.text } : bare.read
	// A heading with no annotation line is read with an empty one, which the update then writes (E33).
	if (!parsed.ok && isHeadingStatement(doc, i) && statementSpan(doc, i).annotation === undefined)
		parsed = parseStatement(statementSpan(doc, i).text, writeAnnotation({}), statementSpan(doc, i).state?.line)
	if (!parsed.ok)
		return failed('form', `${at.address} is not a readable statement (${parsed.message}), so nothing was written`)
	// The words or the state of a settled statement, or a state that makes one settled, change only on a decision of the Council.
	if (passage && (isTitle || parsed.field !== undefined))
		return failed(
			'form',
			`${at.address} is a use case or a field of one, whose words --text replaces whole, so nothing was written`,
		)
	const rewords = passage || (input.text !== undefined && input.text.trim() !== parsed.text.trim())
	const restates = input.state !== undefined && input.state !== parsed.state
	const settled = isSettled(parsed.state)
		? parsed.state
		: restates && isSettled(input.state ?? '')
			? input.state
			: undefined
	if ((rewords || restates) && settled !== undefined && adds['decided-by'].length === 0)
		return failed('settled', onlyTheCouncil(at.address, settled, 'changes', '--add-decided-by'))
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
	// A bullet with no state: its annotation goes at the end of its list item, in the place of one already there (E57).
	if (bare) annotationAt = bare.itemEnd - 1
	if (annotationAt < 0)
		return failed('form', `${at.address} has no ail annotation line under it, so nothing was written`)

	// What the references name, read through the resolver over the text as it will be (R311, R437).
	const next = reading.with(new Map([[abs, text]]))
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
	// New words of an unsettled statement can hide that the code no longer does what a settled one it rests on says.
	if (rewords && settled === undefined) {
		const own = { from: [...parsed.from, ...(input.addFrom ?? [])], text: parsed.text }
		const left = unread(at.address, settledAbove(next, abs, own, at.id), input.stillTrue ?? [])
		if (left !== undefined) return failed('settled-source', left)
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
				if (atoms.some((a) => a.kind === 'opaque' && a.raw.trim() === cand.raw.trim())) {
					// A decision already carried still names the Council for a new change of the words or state (E47).
					if (list === 'decided-by' && (rewords || restates)) continue
					return failed('already-carried', `${NAME[list]} already carries ${item}, so nothing was written`, { item })
				}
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
					if (carried && list === 'decided-by' && (rewords || restates)) continue
					if (carried)
						return failed('already-carried', `${NAME[list]} already carries ${shownItem}, so nothing was written`, {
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
					return failed('reference', `${itemOf(cand.q, m)} names the statement itself, so nothing was written`, {
						item: itemOf(cand.q, m),
					})
				for (const a of atoms) {
					if (a.kind !== 'ids') continue
					for (const em of a.members) {
						const r = relation(spanOf(list, a.q, em), s)
						if (r === 'same')
							return failed(
								'already-carried',
								`${NAME[list]} already carries ${itemOf(cand.q, m)} as ${itemOf(a.q, em)}, so nothing was written`,
								{ item: itemOf(a.q, em) },
							)
						if (r === 'overlap')
							return failed(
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
					return failed('not-carried', `${NAME[list]} does not carry ${item}, so nothing was written`, { item })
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
						return failed('not-carried', `${NAME[list]} does not carry ${shownItem}, so nothing was written`, {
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
							return failed(
								'partial-range',
								`${itemOf(cand.q, m)} is covered in whole or in part by ${itemOf(a.q, em)}, which is not that range as written; the command does not guess a new range, so rewrite ${itemOf(a.q, em)} through update; nothing was written`,
								{ item: itemOf(a.q, em) },
							)
						if (r === 'same' && !hit) hit = { atom: a, at: at2 }
					}
				}
				if (!hit)
					return failed('not-carried', `${NAME[list]} does not carry ${itemOf(cand.q, m)}, so nothing was written`, {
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
		return failed('unchanged', `${at.address} already holds ${held.join(' and ')}, so nothing was written`)

	// The line: the new text and state, or the statement as it is (UC20.3, R313).
	const lines = [...doc.lines]
	const indent = (doc.lines[i] as string).match(/^\s*/)?.[0] ?? ''
	const textEnd = bare ? bare.textEnd : textEndOf(doc, i, annotationAt)
	const newState = input.state ?? parsed.state
	const wanted = input.text?.trim()
	// A use case's text follows its state and its dash: the title and the actors, which the given text may begin with it (E31).
	const newText = wanted === undefined ? parsed.text : isTitle ? `— ${wanted.replace(/^—\s*/, '')}` : wanted
	let replacement: string[] = lines.slice(i, textEnd)
	const lineChanged = newState !== parsed.state || newText !== parsed.text
	// A use case's state stands on its own line under its heading (statement.spec.md E24), so a change of it leaves the heading.
	const stateAt = span.state?.index
	if (stateless) {
		const head = `${indent}- ${stateless.label} (${newState})`
		// The text as it is keeps its lines as they are, the state going in after the label (E29).
		replacement =
			newText === parsed.text
				? [
						// A colon opens a list under the label (E27), and stands only where no text follows on a later line.
						`${head}${(doc.lines[i] as string).slice(stateless.lead.length).trimEnd() || (parsed.text === '' ? ':' : '')}`,
						// An outdented line of the text is indented, so that the annotation under it stays the bullet's.
						...replacement.slice(1).map((l) => (indentOf(l) <= indent.length ? `${indent}  ${l.trim()}` : l)),
					]
				: [`${head} ${newText}`]
		changes.push(`state ${newState}`)
		if (newText !== parsed.text) changes.push('text')
	} else if (stateAt !== undefined) {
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
	// The paragraphs, tables, and lists between the statement's own text and its annotation (E53).
	let rest = bare
		? lines.slice(textEnd, bare.itemEnd).filter((_, k) => textEnd + k !== bare.oldAt)
		: lines.slice(textEnd, annotationAt)
	if (passage) {
		const replaced = replacePassage(
			doc,
			{ first: i, textEnd, end: annotationAt },
			input.replace as string,
			input.with as string,
		)
		if (!replaced.ok) return failed(replaced.reason, `${at.address}: ${replaced.message}, so nothing was written`)
		if (replaced.lines.join('\n') !== rest.join('\n')) changes.push('text')
		rest = replaced.lines
	}
	const annotationNow = bare
		? bare.annotation
		: bareHeading
			? writeAnnotation({})
			: (doc.lines[annotationAt] as string).trim()
	const listsChanged = LISTS.some((l) => out[l].join('\0') !== lists[l].join('\0'))
	if (input.removeWhy && parsed.why === undefined)
		return failed('not-carried', `${at.address} holds no sdd.why, so nothing was written`)
	const newWhy = input.removeWhy ? undefined : input.why === undefined ? parsed.why : input.why.trim()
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
				...(parsed.language !== undefined ? { language: parsed.language } : {}),
			})
		} catch (e) {
			return failed('form', `${e instanceof Error ? e.message : String(e)}, so nothing was written`)
		}
	}
	// R313: the statement as it will be must read back as a statement.
	const check = parseStatement(
		replacement.map((l, k) => (k === 0 ? l.trimEnd() : l.trim())).join(' '),
		annotation,
		stateAt === undefined ? undefined : lines[stateAt],
	)
	if (!check.ok) return failed('form', `${check.message}, so nothing was written`)
	lines.splice(
		i,
		annotationAt - i + 1,
		...replacement,
		...rest,
		...(bareHeading ? [''] : []),
		bare
			? `${indent}  ${annotation}`
			: `${(doc.lines[annotationAt] as string).match(/^\s*/)?.[0] ?? indent}${annotation}`,
	)
	let after = lines.join('\n')

	// The edge label that defines an `E` ID of a code spec (R567): the one given, or the lines to read.
	const edgeId = parsed.id !== undefined && isEdgeStatement(abs, parsed.id) ? parsed.id : undefined
	let readEdge: { lines: string[]; next: string } | undefined
	let failing: string[] = []
	if (input.edge !== undefined) {
		if (edgeId === undefined)
			return failed(
				'usage',
				`${at.address} is no E statement of a code spec, so it takes no edge, and nothing was written`,
			)
		const malformed = edgeFormProblem(input.edge, edgeId)
		if (malformed) return failed('form', `${malformed}, so nothing was written`)
		const defined = relabeled(after, edgeId, input.edge.replaceAll('{id}', edgeId).trim())
		if (!defined.ok) return failed('form', `${shown(abs)} ${defined.message}, so nothing was written`)
		// R535: the edge it already has is a change with no effect, which refuses the whole call.
		if (defined.text === after)
			return failed('unchanged', `${at.address} already holds that edge, so nothing was written`)
		changes.push('edge')
		failing = newlyFailing(after, defined.text)
		after = defined.text
	} else if (edgeId !== undefined && changes.includes('text') && chartsOf(after).length > 0) {
		// An accepted departure takes no edge, so none is asked for one that has none.
		const held = definingEdges(after, edgeId).map((e) => e.text)
		if (held.length > 0 || !isDeparture(newText))
			readEdge = {
				lines: held,
				next:
					held.length > 0
						? `read the edge of ${edgeId}: when it no longer holds, give the one that does with --edge`
						: `no edge label defines ${edgeId}: give one with --edge`,
			}
	}
	if (changes.length === 0 && addedEntries.length === 0)
		return failed('unchanged', `${at.address} already says that, so nothing was written`)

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
	const result = commit(edits)
	if (!result.ok)
		return failed(result.reason, result.message, {
			...(result.problems ? { problems: result.problems } : {}),
			...(result.written ? { written: result.written } : {}),
		})
	return {
		abs,
		recordFile,
		heading: at.heading,
		wrote: replacement[0] as string,
		result: {
			updated: true,
			...(changes.includes('text') ? reminder(abs) : {}),
			...(parsed.id !== undefined ? { id: parsed.id } : {}),
			address: at.address,
			file: shown(abs),
			...(readEdge ? { edge: readEdge } : {}),
			...(failing.length > 0 ? { failing } : {}),
			line: after.split('\n').findIndex((l, k) => k >= i && l === (replacement[0] as string)) + 1,
			record: shown(recordFile),
			changes,
			entries: addedEntries,
			kept,
			files: result.files,
			registry: result.registry,
		},
	}
}

/**
 * The text with the edge as the label that defines the ID (R567): in the line of the one edge that does, when its chart,
 * read without that edge, takes it, a node the line declared staying declared when the edge declares it too, else in the
 * chart that does, as a new edge is.
 */
function relabeled(
	text: string,
	id: string,
	edge: string,
): { ok: true; text: string } | { ok: false; message: string } {
	const defining = definingEdges(text, id)
	if (defining.length > 1)
		return { ok: false, message: `defines ${id} on ${defining.length} edges, so which one changes is not said` }
	const lines = text.split('\n')
	const old = defining[0]
	// R570: replacing a line that defines another ID, or holds another edge, would drop it unsaid.
	if (old && (old.ids.length > 1 || old.nodes > 2))
		return { ok: false, message: `defines ${id} on a line that holds another ID or edge, so change it by hand` }
	if (old) {
		const at = chartsOf(text).findIndex((c) => c.open < old.index && old.index < c.close)
		const without = lines.filter((_, k) => k !== old.index).join('\n')
		const charts = chartsOf(without)
		const own = charts[at]
		if (own && takes(own, charts, edge, lines[old.index])) {
			// R535: the edge it already has stays as written, its spacing too.
			if ((lines[old.index] as string).trim() === edge) return { ok: true, text }
			const indent = /^\s*/.exec(lines[old.index] as string)?.[0] ?? ''
			lines[old.index] = `${indent}${edge}`
			return { ok: true, text: lines.join('\n') }
		}
		lines.splice(old.index, 1)
	}
	const rest = lines.join('\n')
	const placed = chartFor(rest, edge)
	return placed.ok ? { ok: true, text: withEdge(rest, placed.chart, edge) } : placed
}

/**
 * The `compact` note of a result (E37, project-spec R292): the record entry the change went to holds more than one
 * paragraph, and the statement it is headed by is settled. A field bullet's entry is its use case's.
 */
function compactHint(
	reading: Reading,
	base: string,
	abs: string,
	recordFile: string,
	heading: string,
): { compact?: string } {
	if (!existsSync(recordFile)) return {}
	const count = entryBody(readFileSync(recordFile, 'utf8'), heading)?.split(/\n\s*\n/).length ?? 0
	if (count < 2) return {}
	const found = locate(reading, base, `${abs}#${heading}`, base)
	if (!found.ok) return {}
	const parsed = parseAt(reading.doc(abs), found.at.index)
	if (!parsed.ok || !isSettled(parsed.state)) return {}
	const name = `${reading.shown(abs)}#${heading}`
	return {
		compact: `the record entry of ${name} holds ${count} paragraphs; before you hand back, replace them with one: compact ${name} --record '<the paragraph>'`,
	}
}
