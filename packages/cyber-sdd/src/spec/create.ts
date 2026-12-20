// The command that creates a statement (spec-integrity UC18, R303, R304, R305, R306, R365, R403, R404, R412, R506, R512):
// the next free ID of a prefix, the statement line and its annotation in the section the agent names, its record entry,
// and for an `E` ID of a functional spec the edge label that defines it, all through the write step, which checks the set
// whole and writes it with the registry or writes nothing. It judges nothing the agent decides: it takes the text, the
// state, and the references as given and refuses only what the graph's rules refuse.
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { parse } from 'yaml'
import { commitEdits } from './commit.js'
import { historyIds, nextId, registryIds } from './ids.js'
import { definedIds, read, specFile } from './markdown.js'
import { prepareReferences } from './refwrite.js'
import { parseStatement, statementSpan, writeAnnotation } from './statement.js'
import type { Edit, WriteOptions } from './write.js'

export interface CreateInput {
	/** The spec file, a shell path (R493), or a design spec's folder. */
	spec: string
	/** The heading the statement goes under: its text, or its first word, as `UC18`. */
	section: string
	/** The prefix the next ID is taken from, as `R`, `E`, or `UC24` for the next extension of it (R303, R365). */
	prefix?: string
	/** The ID the agent asks for; refused unless it is the next one (R404). */
	id?: string
	state: string
	text: string
	from?: string[]
	serves?: string[]
	decidedBy?: string[]
	why?: string
	/** The paragraph of the statement's record entry; its source and the evidence. */
	record?: string
	/** For an `E` ID of a functional spec, the edge of the decision graph that defines it, with `{id}` where the ID goes (R365). */
	edge?: string
}

type Reason =
	| 'usage'
	| 'missing-file'
	| 'missing-section'
	| 'marked-file'
	| 'form'
	| 'id-held'
	| 'id-removed'
	| 'id-not-next'
	| 'registry'
	| 'reference'
	| 'write'
	| 'partial-write'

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
	  }
	| {
			created: false
			reason: Reason
			message: string
			/** The next ID, when the one asked for was refused (R303, R404). */
			offer?: string
			/** The statement that holds an ID asked for (R403). */
			heldBy?: { file: string; line: number }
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

/** The prefix an ID's next number is taken from: `UC24` for `UC24.3`, `R` for `R5`. */
const prefixOfId = (id: string): string | undefined =>
	/^([A-Z]{1,3}\d+)\.\d+$/.exec(id)?.[1] ?? /^([A-Z]{1,3})\d+$/.exec(id)?.[1]

/** The record file of a spec file: `<name>.changes.md` beside `<name>.spec.md`, else `changes.md` beside it (R402, record-entries). */
export const recordFileOf = (file: string): string =>
	file.endsWith('.spec.md') ? file.replace(/\.spec\.md$/, '.changes.md') : join(dirname(file), 'changes.md')

/** The reason a file is marked to be removed in its front matter (R494), or none. */
function removalMark(front: string | undefined): string | undefined {
	if (front === undefined) return undefined
	try {
		const mark = (parse(front) as { metadata?: { sdd?: { removing?: unknown } } } | null)?.metadata?.sdd?.removing
		return mark === undefined || mark === null ? undefined : String(mark)
	} catch {
		return undefined
	}
}

/** The line index range of a section: after its heading, up to the next heading of any level, so a section's own statements are its own. */
function sectionRange(lines: string[], headings: { level: number; text: string; line: number }[], name: string) {
	const wanted = name
		.replace(/^#+\s*/, '')
		.trim()
		.toLowerCase()
	const at = headings.findIndex((h) => {
		const text = h.text.toLowerCase()
		return text === wanted || text.split(/\s+/)[0] === wanted
	})
	if (at < 0) return undefined
	const next = headings[at + 1]
	return { from: (headings[at] as { line: number }).line, to: next ? next.line - 1 : lines.length }
}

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
	const range = sectionRange(doc.lines, doc.headings, input.section)
	if (!range) return refuse('missing-section', `${shown(abs)} has no section ${input.section}, so nothing was written`)

	// The ID: the next of the prefix, counting the file, its history, and the registry (R303, R365), or the one asked for when it is that.
	const prefix = input.id === undefined ? input.prefix : prefixOfId(input.id)
	if (prefix === undefined)
		return refuse(
			'usage',
			'a prefix or an ID is required: the prefix the next ID is taken from, or the ID asked for, which must be an ID of the form R5 or UC24.3',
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
				(l, i) => !doc.skip[i] && new RegExp(`^\\s*(?:[-*+]|#{1,6})\\s+${input.id}(?=[\\s:(]|$)`).test(l),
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
	if (isFunctional && /^E\d+$/.test(id) && (input.edge === undefined || !input.edge.includes('{id}')))
		return refuse(
			'usage',
			`a statement ${id} of a functional spec needs its decision-graph edge, --edge with {id} where the ID goes (R365)`,
		)

	// The references through their keys (R472, R473), then the line and its annotation (R305).
	const prepared = prepareReferences({
		file: abs,
		text: before,
		root: base,
		lists: { from: input.from ?? [], serves: input.serves ?? [], decidedBy: input.decidedBy ?? [] },
	})
	if (!prepared.ok) return refuse('reference', `${prepared.message}, so nothing was written`)
	let annotation: string
	try {
		annotation = writeAnnotation({
			id,
			from: prepared.lists.from,
			decidedBy: prepared.lists.decidedBy,
			serves: prepared.lists.serves,
			...(input.why !== undefined ? { why: input.why } : {}),
		})
	} catch (e) {
		return refuse('form', `${e instanceof Error ? e.message : String(e)}, so nothing was written`)
	}
	if (/[\r\n]/.test(input.text)) return refuse('form', 'the statement text is one line, so nothing was written')
	const line = `- ${id} (${input.state}) ${input.text.trim()}`
	const parsed = parseStatement(line, annotation)
	if (!parsed.ok) return refuse('form', `${parsed.message}, so nothing was written`)

	// Where it goes: after the last statement of its family in the section, else at the section's end (R303).
	const body = read(prepared.text)
	const at = sectionRange(body.lines, body.headings, input.section) as { from: number; to: number }
	const family = (other: string): boolean => {
		const parent = /^([A-Z]{1,3}\d+)$/.test(prefix)
		return parent ? new RegExp(`^${prefix}\\.\\d+$`).test(other) : new RegExp(`^${prefix}\\d+$`).test(other)
	}
	let insertAt = -1
	let indent = ''
	let sibling = false
	for (let i = at.from; i < at.to; i++) {
		const m = /^(\s*)[-*+]\s+([A-Z]{1,3}\d+(?:\.\d+)*)(?=[\s:(]|$)/.exec(body.lines[i] as string)
		if (body.skip[i] || !m || !family(m[2] as string)) continue
		insertAt = statementSpan(body, i).end
		indent = m[1] as string
		sibling = true
	}
	if (insertAt < 0) {
		insertAt = at.to
		while (insertAt > at.from && (body.lines[insertAt - 1] as string).trim() === '') insertAt--
	}
	const added = [`${indent}${line}`, `${indent}  ${annotation}`]
	const lines = [...body.lines]
	const needBlank =
		!sibling &&
		insertAt > 0 &&
		(lines[insertAt - 1] as string).trim() !== '' &&
		!/^\s*[-*+]\s/.test(lines[insertAt - 1] as string)
	lines.splice(insertAt, 0, ...(needBlank ? ['', ...added] : added))
	let text = lines.join('\n')

	// The edge label of an `E` ID of a functional spec (R365): before the close of the first decision graph.
	if (input.edge?.includes('{id}')) {
		const out = text.split('\n')
		const open = out.findIndex((l) => /^\s*```mermaid/.test(l))
		const close = open < 0 ? -1 : out.findIndex((l, i) => i > open && /^\s*```\s*$/.test(l))
		if (open < 0 || close < 0)
			return refuse('form', `${shown(abs)} holds no decision graph for the edge, so nothing was written`)
		out.splice(close, 0, `  ${input.edge.replaceAll('{id}', id).trim()}`)
		text = out.join('\n')
	}

	// The record entry: a paragraph under the heading that is its ID (record-entries step 2).
	const recordFile = recordFileOf(abs)
	const recordBefore = existsSync(recordFile) ? readFileSync(recordFile, 'utf8') : undefined
	const paragraph =
		input.record ??
		`Created through the command (${input.state}), from ${[...prepared.lists.from, ...prepared.lists.decidedBy].join(', ') || 'the agent'}.`
	const recordText = `${(recordBefore ?? `# Changes\n\nThe record of the statements of \`${basename(abs)}\`.\n`).trimEnd()}\n\n## ${id}\n\n${paragraph.trim()}\n`
	const edits: Edit[] = [
		{ path: abs, before, after: text },
		{ path: recordFile, before: recordBefore, after: recordText },
	]
	const written = commitEdits(base, edits, options)
	if (!written.ok)
		// A refusal of the graph's check is `write` here, as it was before the shared step; the registry and a partial write keep theirs.
		return refuse(
			written.reason === 'registry' || written.reason === 'partial-write' ? written.reason : 'write',
			written.message,
			{
				...(written.problems ? { problems: written.problems } : {}),
				...(written.written ? { written: written.written } : {}),
			},
		)
	return {
		created: true,
		id,
		file: shown(abs),
		line: text.split('\n').findIndex((l) => l.trimStart().startsWith(`- ${id} (`)) + 1,
		record: shown(recordFile),
		entries: prepared.added,
		kept: prepared.kept,
		files: written.files,
		registry: written.registry,
	}
}
