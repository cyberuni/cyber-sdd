import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { parse } from 'yaml'

/**
 * Flags stub replies in the skills' eval suites that claim a change of files without a `patch` to make it.
 *
 * Rule (a cheap tripwire, not a parser of English): a stub's reply says only what the files show after its patch, so a
 * reply that claims a change carries that change as a patch. A reply claims a change when its text has a past-tense change
 * verb (Wrote, Changed, Revised, Placed, Removed, Recorded, Added, Derived, Updated, Deleted, Marked, Moved, Retired,
 * Created; case-insensitive, word-bounded), unless the text says no file changed ("No file changed", "Nothing was
 * written", "Wrote no file", "Placed nothing", "Nothing changed"). A verb negated where it stands claims nothing:
 * right after "no <noun>" ("No code changed") or "is"/"are" (a state, "is marked thin"), or right before
 * "nowhere"/"nothing"/"no" ("Placed nowhere"); another verb in the same text still claims. A reply is the stub's `reply` or `reply-file` (path
 * relative to the evals.yaml folder), at stub level or in an entry of its `replies:` list; an entry's `patch` covers
 * the entry, and the stub-level `patch` covers the stub-level reply.
 *
 * Intentional exceptions go in `CLAIM_ALLOWLIST`, one reason each.
 *
 * Print the hits of the real tree: `pnpm --filter cyber-sdd exec node --import tsx -e "import('./src/stubs/claims.ts').then(m=>console.log(m.formatClaims(m.findUnpatchedClaims(m.defaultSkillsRoot))))"`
 */

/** One reply that claims a change of files with no patch. */
export type UnpatchedClaim = {
	/** The evals.yaml path, relative to the skills root's parent (the package folder). */
	evals: string
	caseId: string
	skill: string
	/** Index in `replies:`, or undefined for the stub-level reply. */
	entry?: number
	firstLine: string
}

/**
 * Intentional exceptions: key `<evals.yaml path>#<case id>#<stub skill>` (add `#<entry index>` for one `replies:` entry,
 * `#stub` for the stub-level reply), value the reason.
 */
const PASSED = 'passed O119/O123 as is; give it a patch when the case next changes (P14)'

const CLAIM_ALLOWLIST: Record<string, string> = {
	'skills/implement-workflow/evals/code/evals.yaml#code-criteria#sdd:spec-controller#stub': PASSED,
	'skills/implement-workflow/evals/code/evals.yaml#code-derive-tests#sdd:spec-controller#stub': PASSED,
	'skills/implement-workflow/evals/delete/evals.yaml#delete-shared-code#sdd:spec-controller#0': PASSED,
	'skills/implement-workflow/evals/delete/evals.yaml#delete-shared-code#sdd:spec-controller#1': PASSED,
	'skills/implement-workflow/evals/delete/evals.yaml#delete-unsettled-dependent#sdd:spec-controller#0': PASSED,
	'skills/implement-workflow/evals/delete/evals.yaml#delete-unsettled-dependent#sdd:spec-controller#1': PASSED,
	'skills/implement-workflow/evals/deprecate/evals.yaml#deprecate-verdicts-kept#sdd:spec-controller#stub': PASSED,
	'skills/implement-workflow/evals/evals.yaml#carry-verdicts#sdd:spec-controller#stub': PASSED,
	'skills/implement-workflow/evals/evals.yaml#carry-gate-by-script#sdd:spec-controller#stub': PASSED,
	'skills/implement-workflow/evals/evals.yaml#thin-found-recorded#sdd:spec-controller#stub': PASSED,
	'skills/implement-workflow/evals/evals.yaml#thin-stands-as-mark#sdd:spec-controller#stub': PASSED,
	'skills/implement-workflow/evals/evals.yaml#thin-stale-row#sdd:spec-controller#stub': PASSED,
}

export const defaultSkillsRoot = join(import.meta.dirname, '../../skills')

const CHANGE_VERBS =
	/\b(wrote|changed|revised|placed|removed|recorded|added|derived|updated|deleted|marked|moved|retired|created|replaced)\b/gi
const NO_CHANGE =
	/\b(no files? (was |were )?(changed|written)|nothing was written|wrote no files?|placed nothing|nothing (was )?changed)\b/i

/** A verb right after "no <noun>" ("No code changed"), or after "is"/"are" (a state: "is marked thin"), claims nothing. */
const NEGATING_BEFORE = /\b(no\s+\w+|is|are)\s+$/i
/** A verb right before "nowhere", "nothing", or "no ..." ("Placed nowhere") claims nothing. */
const NEGATING_AFTER = /^\s+(nowhere|nothing|no)\b/i
/** A participle set off by a comma and followed by "by" ("deprecated, replaced by tidy") names a state, not a change. */
const STATE_BEFORE = /,\s*$/
const STATE_AFTER = /^\s+by\b/i

/** True when the reply text says it changed files. */
export function claimsChange(text: string): boolean {
	if (NO_CHANGE.test(text)) return false
	for (const match of text.matchAll(CHANGE_VERBS)) {
		const before = text.slice(0, match.index)
		const after = text.slice(match.index + match[0].length)
		if (STATE_BEFORE.test(before) && STATE_AFTER.test(after)) continue
		if (!NEGATING_BEFORE.test(before) && !NEGATING_AFTER.test(after)) return true
	}
	return false
}

function findEvalFiles(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) return findEvalFiles(path)
		return entry.name === 'evals.yaml' ? [path] : []
	})
}

function evalFilesOf(skillsRoot: string): string[] {
	return readdirSync(skillsRoot, { withFileTypes: true }).flatMap((skill) => {
		if (!skill.isDirectory()) return []
		try {
			return findEvalFiles(join(skillsRoot, skill.name, 'evals'))
		} catch {
			return []
		}
	})
}

type Reply = { reply?: unknown; 'reply-file'?: unknown; patch?: unknown }

function textOf(holder: Reply, folder: string): string | undefined {
	if (typeof holder['reply-file'] === 'string') return readFileSync(join(folder, holder['reply-file']), 'utf8')
	if (typeof holder.reply === 'string') return holder.reply
	return undefined
}

function cases(node: unknown, out: Record<string, unknown>[] = []): Record<string, unknown>[] {
	if (Array.isArray(node)) for (const item of node) cases(item, out)
	else if (node && typeof node === 'object') {
		const record = node as Record<string, unknown>
		if (record.stubs && typeof record.stubs === 'object' && typeof record.id === 'string') out.push(record)
		else for (const value of Object.values(record)) cases(value, out)
	}
	return out
}

/** Finds every stub reply under `skillsRoot` that claims a change with no patch, minus the allowlist. */
export function findUnpatchedClaims(
	skillsRoot: string,
	allowlist: Record<string, string> = CLAIM_ALLOWLIST,
): UnpatchedClaim[] {
	const hits: UnpatchedClaim[] = []
	for (const file of evalFilesOf(skillsRoot).sort()) {
		const folder = dirname(file)
		const evals = relative(join(skillsRoot, '..'), file)
		for (const kase of cases(parse(readFileSync(file, 'utf8')))) {
			const caseId = kase.id as string
			for (const [skill, stub] of Object.entries(kase.stubs as Record<string, Reply & { replies?: Reply[] }>)) {
				const check = (holder: Reply, entry: number | undefined) => {
					if (holder.patch) return
					const text = textOf(holder, folder)
					if (text === undefined || !claimsChange(text)) return
					const key = `${evals}#${caseId}#${skill}#${entry ?? 'stub'}`
					if (key in allowlist || key.replace(/#[^#]*$/, '') in allowlist) return
					hits.push({ evals, caseId, skill, entry, firstLine: text.trim().split('\n')[0] })
				}
				check(stub, undefined)
				for (const [i, entry] of (stub.replies ?? []).entries()) check(entry, i)
			}
		}
	}
	return hits
}

/** One line per hit, for reading in a terminal. */
export function formatClaims(hits: UnpatchedClaim[]): string {
	return hits.map((h) => `${h.evals} | ${h.caseId} | ${h.skill} | ${h.entry ?? 'stub'} | ${h.firstLine}`).join('\n')
}
