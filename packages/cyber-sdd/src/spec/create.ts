// The command that creates a statement (spec-integrity UC18, R303, R304, R305, R306, R365, R403, R404, R412, R506, R512):
// the next free ID of a prefix, the statement line and its annotation in the section the agent names, its record entry,
// for an `E` ID of a code spec the edge label that defines it, and for a use case its heading and field bullets
// (use-case-create.ts), all through the write step, which checks the set
// whole and writes it with the registry or writes nothing. It judges nothing the agent decides: it takes the text, the
// state, and the references as given and refuses only what the graph's rules refuse.
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { type CommitReason, commitEdits } from './commit.js'
import { chartFor, edgeFormProblem, graphKind, isDeparture, isEdgeStatement, withEdge } from './edge-graph.js'
import { removalMark } from './entries.js'
import { historyIds, nextId, prefixOf, registryIds } from './ids.js'
import { definedIds, read, specFile } from './markdown.js'
import { insertStatement, sectionRange } from './place.js'
import { recordFileOf as specRecordOf } from './record.js'
import { addGivenEntries, prepareReferences } from './refwrite.js'
import { reminder } from './reminder.js'
import { isSettled, onlyTheCouncil, parseStatement, writeAnnotation } from './statement.js'
import {
	insertExtension,
	insertUseCase,
	type UseCaseFields,
	useCaseLines,
	useCaseOfCriterion,
	useCaseOptions,
	useCaseProblem,
	useCaseRange,
	withCriteriaGroup,
	withoutPlaceholderAt,
} from './use-case-create.js'
import type { Edit, WriteOptions } from './write.js'

export interface CreateInput {
	/** The spec file, a shell path (R493), or a spec's folder. */
	spec: string
	/** The heading the statement goes under: its text, or its first word, as `UC18`. */
	section: string
	/** The prefix the next ID is taken from, as `R`, `E`, or `UC24` for the next extension of it (R303, R365). */
	prefix?: string
	/** The ID the agent asks for; refused unless it is the next one (R404). */
	id?: string
	state: string
	/** The statement's text; a use case's title. */
	text: string
	/** The actors of a use case, as `A1` (E22). */
	actors?: string[]
	/** The field bullets of a use case (E22). */
	fields?: UseCaseFields
	from?: string[]
	serves?: string[]
	decidedBy?: string[]
	why?: string
	/** The paragraph of the statement's record entry; its source and the evidence. */
	record?: string
	/** For an `E` ID of a code spec, the edge of the decision graph that defines it, with `{id}` where the ID goes (R365). */
	edge?: string
	/** The key and the URL of a file of another project an added reference goes through, when the file declares no key for it (R519). */
	entries?: { key: string; url: string }[]
}

type Reason =
	| 'usage'
	| 'settled'
	| 'missing-file'
	| 'missing-section'
	| 'marked-file'
	| 'form'
	| 'entry'
	| 'id-held'
	| 'id-removed'
	| 'id-not-next'
	| 'key-collision'
	| CommitReason

export type Created =
	| {
			created: true
			id: string
			/** The spec file, relative to the project. */
			file: string
			line: number
			/** The record file the entry went to, relative to the project. */
			record: string
			/** The entries added to the file's records, each written through its key (R473). */
			entries: { record: string; key: string; reference: string }[]
			/** What the command wrote as given, and why (R529). */
			kept: string[]
			files: string[]
			registry: string
			/** What is still to do before the writer returns, for a spec. */
			next?: string
	  }
	| {
			created: false
			reason: Reason
			message: string
			/** The next ID, when the one asked for was refused (R303, R404). */
			offer?: string
			/** The statement that holds an ID asked for (R403). */
			heldBy?: { file: string; line: number }
			/** The key or URL of an entry given that was refused (R519). */
			item?: string
			/** The files written before a failure in the writes themselves, which is not undone (R320). */
			written?: string[]
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const refuse = (
	reason: Reason,
	message: string,
	more: Partial<Extract<Created, { created: false }>> = {},
): Created => ({
	created: false,
	reason,
	message,
	...more,
})

/** The record file of a spec file, as `record.ts` finds it, else `changes.md` beside the file (R402, record-entries). */
export const recordFileOf = (file: string): string => specRecordOf(file) ?? join(dirname(file), 'changes.md')

/** A reason the command writes as a mark to be removed, on a statement's annotation or a spec file's front matter: free text, never empty, never holding `;` or `-->`, and one line (R406, R494). */
export const reasonProblem = (reason: string): string | undefined =>
	reason.trim() === ''
		? 'the reason is empty'
		: reason.includes(';') || reason.includes('-->')
			? 'the reason holds `;` or `-->`'
			: /[\r\n]/.test(reason)
				? 'the reason is one line'
				: undefined

/** Creates a statement in a spec file, or refuses and writes nothing (UC18). */
export function createStatement(root: string, input: CreateInput, options: WriteOptions = {}): Created {
	const base = resolve(root)
	const found = specFile(resolve(input.spec))
	if (!found) return refuse('missing-file', `no spec file at ${input.spec}, so nothing was written`)
	const abs = resolve(found)
	const before = readFileSync(abs, 'utf8')
	const doc = read(before)
	const shown = (p: string): string => p.slice(base.length + 1)
	const mark = removalMark(doc.front)
	if (mark !== undefined)
		return refuse(
			'marked-file',
			`${shown(abs)} is marked to be removed (metadata.sdd.removing: ${mark}), so nothing was written`,
		)
	const asked = input.id === undefined ? input.prefix : prefixOf(input.id)
	const range = sectionRange(doc.lines, doc.headings, input.section, asked)
	if (!range) return refuse('missing-section', `${shown(abs)} has no section ${input.section}, so nothing was written`)

	// The ID: the next of the prefix, counting the file, its history, and the registry (R303, R365), or the one asked for when it is that.
	const prefix = asked
	if (prefix === undefined)
		return refuse(
			'usage',
			'a prefix or an ID is required: the prefix the next ID is taken from, or the ID asked for, which must be an ID of the form R5 or UC24.3',
		)
	// An open question is not a statement: it holds no state, annotation, or record entry (spec-integrity N19).
	if (prefix === 'Q')
		return refuse(
			'usage',
			'an open question is not a statement: write it by hand under Open questions as `- Q<n>: <the question>`, with the number next-id gives, so nothing was written',
		)
	if (input.prefix !== undefined && input.prefix !== prefix)
		return refuse('usage', `the ID ${input.id} is not of the prefix ${input.prefix}`)
	let next: string
	try {
		next = nextId(abs, prefix).id
	} catch (e) {
		const message = e instanceof Error ? e.message : String(e)
		return refuse(/registry/.test(message) ? 'registry' : 'usage', `${message}, so nothing was written`)
	}
	let id = next
	if (input.id !== undefined && input.id !== next) {
		const held = definedIds(doc.lines, doc.skip).includes(input.id)
		const used = historyIds(abs).includes(input.id) || registryIds(abs).includes(input.id)
		if (held) {
			const at = doc.lines.findIndex(
				(l, i) => !doc.skip[i] && new RegExp(`^\\s*(?:[-*+]|#{1,6})\\s+\\*\\*${input.id}\\*\\*(?=[\\s:(]|$)`).test(l),
			)
			return refuse(
				'id-held',
				`${input.id} is held by ${shown(abs)}${at >= 0 ? `:${at + 1}` : ''}, the next is ${next}, so nothing was written`,
				{
					offer: next,
					heldBy: { file: shown(abs), line: at + 1 },
				},
			)
		}
		if (used)
			return refuse(
				'id-removed',
				`${input.id} was used before in ${shown(abs)} and removed, so it is never offered again; the next is ${next}, so nothing was written`,
				{ offer: next },
			)
		return refuse('id-not-next', `${input.id} is not the next ID, which is ${next}, so nothing was written`, {
			offer: next,
		})
	}
	id = input.id ?? next

	const isFunctional = abs.endsWith('.spec.md')
	const sectionName = input.section.replace(/^#+\s*/, '').trim()
	// A use case is its heading and field bullets (E22), and one belongs under `## Use cases` only (E24).
	const isUseCase = prefix === 'UC'
	const fieldOptions = useCaseOptions(input.actors, input.fields)
	if (!isUseCase && fieldOptions.length > 0)
		return refuse(
			'usage',
			`${fieldOptions.join(', ')} are of a use case only, --prefix UC under ## Use cases, so nothing was written`,
		)
	const title = input.text.trim().replace(/^—\s*/, '')
	const actors = input.actors ?? []
	const fields = input.fields ?? {}
	if (isUseCase) {
		if (sectionName.toLowerCase() !== 'use cases')
			return refuse('missing-section', 'a use case goes under ## Use cases, so nothing was written')
		const problem = useCaseProblem(title, actors, fields, isFunctional ? undefined : doc)
		if (problem) return refuse(problem.reason, `${problem.message}, so nothing was written`)
	}
	// An extension of a use case that has its heading goes under its Extensions bullet (E26, E27).
	const extended =
		/^UC\d+$/.test(prefix) && [prefix.toLowerCase(), 'use cases'].includes(sectionName.toLowerCase())
			? prefix
			: undefined
	const underHeading = extended !== undefined && useCaseRange(doc, extended) !== undefined
	if (extended !== undefined && !underHeading && sectionName.toLowerCase() === 'use cases')
		return refuse(
			'missing-section',
			`${shown(abs)} holds no use case ${extended} under ## Use cases, so nothing was written`,
		)
	// Only an `E` statement of a code spec, an extension such as `E6.1` among them, takes an edge (R365, R578).
	const isEdgeId = isEdgeStatement(abs, id)
	if (input.edge !== undefined) {
		if (!isEdgeId)
			return refuse('usage', `${id} is no E statement of a code spec, so it takes no edge, and nothing was written`)
		const malformed = edgeFormProblem(input.edge, id)
		if (malformed) return refuse('form', `${malformed}, so nothing was written`)
	}

	// An accepted departure from a check, `SHP-25: <reason>`, says what does not apply, so it decides nothing (E3).
	const departure = input.edge === undefined && isDeparture(input.text.trim())
	// R573: a graph with no chart takes a row or an item, written by hand; a spec with no graph section is not covered.
	let byHand = false
	if (isEdgeId && !departure) {
		const graph = graphKind(before)
		if (graph === 'none')
			return refuse(
				'usage',
				`${shown(abs)} has no ## Decision graph section, so no E statement but an accepted departure from a check is created in it, and nothing was written`,
			)
		if (input.edge === undefined) {
			if (graph === 'chart')
				return refuse(
					'usage',
					`a statement ${id} of a code spec needs its decision-graph edge, --edge with {id} where the ID goes (R365)`,
				)
			byHand = true
		}
	}

	if (isSettled(input.state) && (input.decidedBy ?? []).length === 0)
		return refuse('settled', onlyTheCouncil(`a new ${input.state} statement`, input.state, 'writes', '--decided-by'))

	// The entries the agent gives (R519), then the references through their keys (R472, R473), then the line and its annotation (R305).
	const given = addGivenEntries(before, input.entries ?? [], {
		from: input.from ?? [],
		serves: input.serves ?? [],
		decidedBy: input.decidedBy ?? [],
	})
	if (!given.ok)
		return refuse(
			given.reason,
			`${given.message}, so nothing was written`,
			given.item !== undefined ? { item: given.item } : {},
		)
	const prepared = prepareReferences({
		file: abs,
		text: given.text,
		root: base,
		lists: { from: input.from ?? [], serves: input.serves ?? [], decidedBy: input.decidedBy ?? [] },
	})
	if (!prepared.ok)
		return refuse(prepared.collision ? 'key-collision' : 'reference', `${prepared.message}, so nothing was written`)
	let annotation: string
	try {
		annotation = writeAnnotation({
			from: prepared.lists.from,
			decidedBy: prepared.lists.decidedBy,
			serves: prepared.lists.serves,
			...(input.why !== undefined ? { why: input.why } : {}),
		})
	} catch (e) {
		return refuse('form', `${e instanceof Error ? e.message : String(e)}, so nothing was written`)
	}
	if (/[\r\n]/.test(input.text)) return refuse('form', 'the statement text is one line, so nothing was written')
	const line = isUseCase
		? `### **${id}** — ${title} (${actors.map((a) => a.trim()).join(', ')})`
		: `- **${id}** (${input.state}) ${input.text.trim()}`
	const items: { line: string; annotation: string; state?: string }[] = isUseCase
		? useCaseLines(line, annotation, input.state, fields, prepared.lists)
		: [{ line, annotation }]
	for (const item of items) {
		const parsed = parseStatement(item.line, item.annotation, item.state)
		if (!parsed.ok) return refuse('form', `${parsed.message}, so nothing was written`)
	}

	// Where it goes: after the last statement of its family in the section, else at the section's end (R303). A use case,
	// its extension, and the group of its criteria have their own places (E25, E26, E28).
	let text: string
	let replaced: string | undefined
	if (isUseCase) text = insertUseCase(prepared.text, items)
	else if (underHeading) ({ text, replaced } = insertExtension(prepared.text, prefix, line, annotation))
	else {
		let source = prepared.text
		let name = input.section
		if (prefix === 'R') {
			const uc = useCaseOfCriterion(sectionName, input.text, input.from ?? [])
			const group =
				uc === undefined ? undefined : withCriteriaGroup(source, uc, sectionName.toLowerCase() === 'criteria')
			if (group?.grouped) {
				source = group.text
				name = uc as string
			}
		}
		const named = read(source)
		const found = sectionRange(named.lines, named.headings, name, prefix) as { from: number; to: number }
		const body = read(withoutPlaceholderAt(source, found.from))
		const at = sectionRange(body.lines, body.headings, name, prefix) as { from: number; to: number }
		text = insertStatement(body, at, prefix, (indent) => [`${indent}${line}`, `${indent}  ${annotation}`])
	}

	// The edge label of an `E` ID of a code spec (R365): in the chart that holds the node it starts from (R579).
	if (input.edge !== undefined) {
		const edge = input.edge.replaceAll('{id}', id)
		const placed = chartFor(text, edge)
		if (!placed.ok) return refuse('form', `${shown(abs)} ${placed.message}, so nothing was written`)
		text = withEdge(text, placed.chart, edge)
	}

	// The record entry: a paragraph under the heading that is its ID (record-entries step 2).
	const recordFile = recordFileOf(abs)
	const recordBefore = existsSync(recordFile) ? readFileSync(recordFile, 'utf8') : undefined
	const said =
		input.record ??
		`Created through the command (${input.state}), from ${[...prepared.lists.from, ...prepared.lists.decidedBy].join(', ') || 'the agent'}.`
	const paragraph = replaced === undefined ? said : `${said.trim()} Replaced the line of ${prefix}: "${replaced}".`
	const recordText = `${(recordBefore ?? `# Changes\n\nThe record of the statements of \`${basename(abs)}\`.\n`).trimEnd()}\n\n## ${id}\n\n${paragraph.trim()}\n`
	const edits: Edit[] = [
		{ path: abs, before, after: text },
		{ path: recordFile, before: recordBefore, after: recordText },
	]
	const written = commitEdits(base, edits, options)
	if (!written.ok)
		return refuse(written.reason, written.message, {
			...(written.problems ? { problems: written.problems } : {}),
			...(written.written ? { written: written.written } : {}),
		})
	return {
		created: true,
		...reminder(abs),
		...(byHand
			? { next: `write the row or item of ${id} in the decision graph of ${shown(abs)}, which has no chart` }
			: {}),
		id,
		file: shown(abs),
		line:
			text.split('\n').findIndex((l) => l.trimStart().startsWith(isUseCase ? `### **${id}** —` : `- **${id}** (`)) + 1,
		record: shown(recordFile),
		entries: [...given.added, ...prepared.added],
		kept: prepared.kept,
		files: written.files,
		registry: written.registry,
	}
}
