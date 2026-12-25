// The command that compacts the record entry of a settled statement into one paragraph (compact.spec.md, project-spec
// R292, R293): the caller writes the paragraph, and the command puts it in place of the entry's paragraphs, so no record
// is edited by hand. It judges nothing about what the paragraph says but its quotations: each must be word for word in the
// entry it replaces.
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { type CommitReason, commitEdits } from './commit.js'
import { recordFileOf } from './create.js'
import { locate } from './locate.js'
import { read } from './markdown.js'
import { readProject } from './reading.js'
import { entryBody, quotesOf, withBody } from './record-entries.js'
import { isSettled, parseAt } from './statement.js'
import type { WriteOptions } from './write.js'

export interface CompactInput {
	/** The statement, `<path>#<ID>` with a shell path, or a bare ID (R493). */
	statement: string
	/** The folder a path of `statement` is read from; the working directory by default. */
	cwd?: string
	/** The one paragraph that replaces the entry's paragraphs. */
	record: string
}

type Reason = 'usage' | 'missing' | 'ambiguous' | 'form' | 'unsettled' | 'entry' | 'quote' | 'unchanged'

export type Compacted =
	| {
			compacted: true
			id: string
			file: string
			record: string
			/** The quotations the entry held that the paragraph does not. */
			dropped: string[]
			files: string[]
			registry: string
	  }
	| {
			compacted: false
			reason: Reason | CommitReason | 'key-name'
			message: string
			candidates?: { file: string; line: number }[]
			written?: string[]
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const refuse = (
	reason: Extract<Compacted, { compacted: false }>['reason'],
	message: string,
	more: Partial<Extract<Compacted, { compacted: false }>> = {},
): Compacted => ({ compacted: false, reason, message: `${message}, so nothing was written`, ...more })

/** Compacts the record entry of a settled statement, or refuses and writes nothing. */
export function compactEntry(root: string, input: CompactInput, options: WriteOptions = {}): Compacted {
	const base = resolve(root)
	const paragraph = input.record.trim()
	if (paragraph === '') return refuse('usage', 'the paragraph is empty')
	if (/[\r\n]/.test(paragraph) || paragraph.startsWith('#'))
		return refuse('usage', 'the entry is one paragraph, written as one line that is no heading')

	const reading = readProject(base)
	const found = locate(reading, base, input.statement, resolve(input.cwd ?? process.cwd()))
	if (!found.ok) return refuse(found.reason, found.message, found.candidates ? { candidates: found.candidates } : {})
	const at = found.at
	const abs = at.abs
	const before = readFileSync(abs, 'utf8')
	const parsed = parseAt(read(before), at.index)
	// A field bullet has no entry of its own: its changes are recorded under its use case's (E9).
	if (at.id === undefined && /^UC\d+$/.test(at.heading))
		return refuse(
			'form',
			`${at.address} is a use case's field bullet, whose changes are recorded in the use case's entry: run compact ${reading.shown(abs)}#${at.heading}`,
		)
	if (at.id === undefined || !parsed.ok)
		return refuse('form', `${at.address} is no statement with an ID; name one as <path>#<ID>`)
	if (!isSettled(parsed.state))
		return refuse(
			'unsettled',
			`${at.address} is ${parsed.state}, and only the entry of a settled statement, approved, decided, or accepted, is compacted`,
		)

	const recordFile = recordFileOf(abs)
	const recordBefore = existsSync(recordFile) ? readFileSync(recordFile, 'utf8') : undefined
	const body = recordBefore === undefined ? undefined : entryBody(recordBefore, at.heading)
	if (recordBefore === undefined || body === undefined)
		return refuse('entry', `${at.address} has no record entry to compact`)
	if (body === paragraph) return refuse('unchanged', `the entry of ${at.address} already is that paragraph`)
	const invented = quotesOf(paragraph).filter((q) => !body.includes(q))
	if (invented.length > 0)
		return refuse(
			'quote',
			`the entry of ${at.address} does not hold "${invented.join('", "')}" word for word, and a compacted entry quotes only what the entry holds`,
		)

	const result = commitEdits(
		base,
		[
			{ path: abs, before, after: before },
			{ path: recordFile, before: recordBefore, after: withBody(recordBefore, at.heading, paragraph) },
		],
		options,
	)
	if (!result.ok)
		return {
			compacted: false,
			reason: result.reason,
			message: result.message,
			...(result.problems ? { problems: result.problems } : {}),
			...(result.written ? { written: result.written } : {}),
		}
	return {
		compacted: true,
		id: at.id,
		file: reading.shown(abs),
		record: reading.shown(recordFile),
		dropped: [...new Set(quotesOf(body))].filter((q) => !paragraph.includes(q)),
		files: result.files,
		registry: result.registry,
	}
}
