// The revisions already made of one failure (revisions.spec.md): counted from the history, so a later session counts
// what an earlier one did, and whether the next try may start (nextTry). It reads git and edits nothing.
import { git } from '../spec/markdown.js'

type Revision = { hash: string; subject: string; revision: number | null }

export type Revisions = {
	criterion: string
	check: string
	feature?: string
	kind: RevisionKind
	count: number
	commits: Revision[]
	/** E6: the rethink noted after the second revision. */
	note?: Rethink & { hash: string }
} & NextTry

/** E5: a failing test, or a finding of the judge that grades a changed piece (parent R251, R258). */
export type RevisionKind = 'test' | 'judge'

/** What a rethink writes down: the assumption the failed fixes shared, and what a test of it showed. */
export type Rethink = { assumption: string; showed: string }

type NextTry = {
	/** Failed tries before the Council gets it. */
	limit: number
	/** The limit is reached: no try is left, and the Council gets it. */
	stop: boolean
	/** The next try is refused until a rethink is written down. */
	rethinkDue: boolean
}

const LIMIT = 4
/** E7: where the Council said to keep going, in the commit that starts a new count. */
const COUNCIL = /^Council:[ \t]*\S/m
/** The failed tries before a rethink, the same for a spec's review (rounds.spec.md E4). */
export const RETHINK_AFTER = 2

/** E3, E6: two tries, a rethink, two more tries, then the Council. A spec's review has its own limit (rounds.spec.md E17). */
function nextTry(failed: number, rethought: boolean): NextTry {
	const stop = failed >= LIMIT
	return { limit: LIMIT, stop, rethinkDue: !stop && failed >= RETHINK_AFTER && !rethought }
}

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** E2, E6: whether a subject holds `<verb> <criterion>` as a whole word and the check in double quotes, in the feature's scope. */
function names(verb: string, subject: string, criterion: string, check: string, feature?: string): boolean {
	const scope = /^[a-z]+(?:\(([^)]*)\))?!?:/.exec(subject)?.[1]
	return (
		(feature === undefined || scope === feature) &&
		new RegExp(`\\b${verb} ${escapeRe(criterion)}(?![\\w.-])`).test(subject) &&
		subject.includes(`"${check}"`)
	)
}

/** E6: the assumption and what its test showed, from a rethink commit's body; undefined when either line is missing. */
function rethinkOf(body: string): Rethink | undefined {
	const assumption = /^Assumption:[ \t]*(\S.*)$/m.exec(body)?.[1]
	const showed = /^Showed:[ \t]*(\S.*)$/m.exec(body)?.[1]
	return assumption && showed ? { assumption, showed } : undefined
}

/**
 * E1, E2: a revision's commit message holds `revise <criterion>`, the failing check in double quotes, and
 * `(revision <n>)`, as `fix(stale): revise R1 for "lists the oldest first" (revision 1)`.
 */
export function revisionOf(
	subject: string,
	criterion: string,
	check: string,
	feature?: string,
): { revision: number | null } | undefined {
	if (!names('revise', subject, criterion, check, feature)) return undefined
	const n = /\(revision (\d+)\)/.exec(subject)?.[1]
	return { revision: n === undefined ? null : Number(n) }
}

export function revisions(
	root: string,
	input: { criterion: string; check: string; feature?: string; kind?: RevisionKind },
): Revisions {
	const log = git(root, 'log', '--format=%H%x1f%s%x1f%b%x1e')
	if (log === undefined) throw new Error('no git history here')
	const commits: Revision[] = []
	// The log is newest first: `newer` is how many revisions came after the rethink.
	const rethinks: { note: Rethink & { hash: string }; newer: number }[] = []
	for (const entry of log.split('\x1e')) {
		const [hash, subject, body = ''] = entry.trimStart().split('\x1f')
		if (!hash || subject === undefined) continue
		// E7: the Council said to keep going, so what came before it is not in this count.
		if (names('keep going on', subject, input.criterion, input.check, input.feature) && COUNCIL.test(body)) break
		if (names('rethink', subject, input.criterion, input.check, input.feature)) {
			const note = rethinkOf(body)
			if (note) rethinks.push({ note: { ...note, hash }, newer: commits.length })
		}
		const r = revisionOf(subject, input.criterion, input.check, input.feature)
		if (r) commits.push({ hash, subject, revision: r.revision })
	}
	const kind = input.kind ?? 'test'
	// The revisions older than a rethink are the ones that failed before it.
	const note = rethinks.find((r) => commits.length - r.newer >= RETHINK_AFTER)?.note
	return {
		criterion: input.criterion,
		check: input.check,
		...(input.feature === undefined ? {} : { feature: input.feature }),
		kind,
		count: commits.length,
		commits,
		...(note === undefined ? {} : { note }),
		...nextTry(commits.length, note !== undefined),
	}
}
