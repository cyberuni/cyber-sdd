// The command that creates a statement (spec-integrity UC18, R303, R304, R305, R306, R365, R403, R404, R412, R506, R512):
// the next free ID of a prefix, the statement line and its annotation in the section the agent names, its record entry,
// and for an `E` ID of an implementation spec the edge label that defines it, all through the write step, which checks the set
// whole and writes it with the registry or writes nothing. It judges nothing the agent decides: it takes the text, the
// state, and the references as given and refuses only what the graph's rules refuse.
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { type CommitReason, commitEdits } from './commit.js'
import { removalMark } from './entries.js'
import { historyIds, nextId, prefixOf, registryIds } from './ids.js'
import { definedIds, read, specFile } from './markdown.js'
import { insertStatement, sectionRange } from './place.js'
import { addGivenEntries, prepareReferences } from './refwrite.js'
import { parseStatement, writeAnnotation } from './statement.js'
import type { Edit, WriteOptions } from './write.js'

export interface CreateInput {
	/** The spec file, a shell path (R493), or a project spec's folder. */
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
	/** For an `E` ID of an implementation spec, the edge of the decision graph that defines it, with `{id}` where the ID goes (R365). */
	edge?: string
	/** The key and the URL of a file of another project an added reference goes through, when the file declares no key for it (R519). */
	entries?: { key: string; url: string }[]
}

type Reason =
	| 'usage'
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

/** The record file of a spec file: `<name>.changes.md` beside `<name>.spec.md`, else `changes.md` beside it (R402, record-entries). */
export const recordFileOf = (file: string): string =>
	file.endsWith('.spec.md') ? file.replace(/\.spec\.md$/, '.changes.md') : join(dirname(file), 'changes.md')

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
			`a statement ${id} of an implementation spec needs its decision-graph edge, --edge with {id} where the ID goes (R365)`,
		)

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
	const line = `- **${id}** (${input.state}) ${input.text.trim()}`
	const parsed = parseStatement(line, annotation)
	if (!parsed.ok) return refuse('form', `${parsed.message}, so nothing was written`)

	// Where it goes: after the last statement of its family in the section, else at the section's end (R303).
	const body = read(prepared.text)
	const at = sectionRange(body.lines, body.headings, input.section, prefix) as { from: number; to: number }
	let text = insertStatement(body, at, prefix, (indent) => [`${indent}${line}`, `${indent}  ${annotation}`])

	// The edge label of an `E` ID of an implementation spec (R365): before the close of the first decision graph.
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
		return refuse(written.reason, written.message, {
			...(written.problems ? { problems: written.problems } : {}),
			...(written.written ? { written: written.written } : {}),
		})
	return {
		created: true,
		id,
		file: shown(abs),
		line: text.split('\n').findIndex((l) => l.trimStart().startsWith(`- **${id}** (`)) + 1,
		record: shown(recordFile),
		entries: [...given.added, ...prepared.added],
		kept: prepared.kept,
		files: written.files,
		registry: written.registry,
	}
}
