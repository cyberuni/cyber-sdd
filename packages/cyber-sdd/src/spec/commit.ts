// The one place a command turns the write step's answer into a refusal reason (spec-integrity R320, R364, R384, R397,
// R412): the step refuses with the registry, a changed file, an invalid reference, or a reference to a statement marked to
// be removed, or fails partway in the writes, which is not undone. Every command that writes a spec file goes through it.
import { type Edit, WriteFailure, type WriteOptions, type Written, writeEdits } from './write.js'

/** Why a write did not complete, in the words every command's refusal uses. */
export type CommitReason =
	| 'registry'
	| 'changed'
	| 'reference'
	| 'marked-reference'
	| 'marked-file'
	| 'write'
	| 'partial-write'

export type Committed =
	| { ok: true; files: string[]; registry: Extract<Written, { written: true }>['registry'] }
	| {
			ok: false
			reason: CommitReason
			message: string
			/** The files written before a failure in the writes themselves, which is not undone (R320). */
			written?: string[]
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const REASONS = {
	registry: 'registry',
	changed: 'changed',
	invalid: 'reference',
	marked: 'marked-reference',
	'marked-file': 'marked-file',
	outside: 'write',
} as const

/** Writes an edit set through the write step, and tells what stopped it, or what it wrote. */
export function commitEdits(root: string, edits: readonly Edit[], options: WriteOptions = {}): Committed {
	try {
		const w = writeEdits(root, edits, options)
		if (w.written) return { ok: true, files: w.files, registry: w.registry }
		return { ok: false, reason: REASONS[w.reason], message: w.message, problems: w.problems }
	} catch (e) {
		if (e instanceof WriteFailure) return { ok: false, reason: 'partial-write', message: e.message, written: e.written }
		throw e
	}
}
