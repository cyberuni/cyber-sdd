// What is still to do after `rules.mjs` writes a statement of a project spec, so the writer is told by the command it
// ran rather than by text it may not have opened (create.spec.md, statement-update.spec.md).
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'

const DECIDE =
	"decide each choice the words leave open and record it `assumed`, or ask it with its sign (spec-controller's references/write.md, Decide or ask)"
const JUDGE = 'run the cold spec judge on this text (references/judge.md)'
const READER = 'run the independent reader, if it has not read this draft (references/reader.md)'

/** A spec with no readiness row has never been judged ready, so its criteria are those of a new or backfilled spec. */
const neverReady = (file: string): boolean => {
	const verdicts = join(dirname(file), 'verdicts.md')
	if (!existsSync(verdicts)) return true
	const section = readFileSync(verdicts, 'utf8').split(/^## Readiness\s*$/m)[1] ?? ''
	const rows = section.split(/^## /m)[0] ?? ''
	return !rows.split('\n').some((row) => row.split('|')[1]?.trim() === basename(file))
}

/**
 * The `next` of a write that added a statement or changed its text: `id` is the statement's, none for a use case's
 * field bullet, and `outcome` says the outcome sentence changed. None for a code spec.
 */
export function reminder(file: string, change: { id?: string; outcome?: boolean }): { next?: string } {
	if (file.endsWith('.spec.md')) return {}
	const prefix = change.id?.match(/^[A-Z]+/)?.[0]
	const reader = change.outcome || prefix === 'G' || prefix === 'N' || (prefix === 'R' && neverReady(file))
	return { next: `before you return: ${[DECIDE, JUDGE, ...(reader ? [READER] : [])].join('; ')}` }
}
