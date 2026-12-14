// The revisions already made of one failure (revisions.spec.md): counted from the history, so a later session counts
// what an earlier one did. It reads git and edits nothing; whether to revise again is read off the count by the workflow.
import { git } from '../spec/markdown.js'

type Revision = { hash: string; subject: string; revision: number | null }

export type Revisions = {
	criterion: string
	check: string
	feature?: string
	kind: RevisionKind
	/** E3, E5: the cap of this kind of failure. */
	limit: number
	count: number
	commits: Revision[]
	/** E3, E5: the cap of revisions have already left the failure, so revising stops and the Council gets it. */
	stop: boolean
}

/** E5: a failing test, or a finding of the judge that grades a changed piece (parent R251, R258). */
export type RevisionKind = 'test' | 'judge'

/** E3, E5: two failed revisions of a test failure, three rounds on one judge finding (implement-workflow.spec.md E29, E30, E154). */
const REVISION_LIMITS: Record<RevisionKind, number> = { test: 2, judge: 3 }

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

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
	if (feature !== undefined) {
		const scope = /^[a-z]+(?:\(([^)]*)\))?!?:/.exec(subject)?.[1]
		if (scope !== feature) return undefined
	}
	if (!new RegExp(`\\brevise ${escapeRe(criterion)}(?![\\w.-])`).test(subject)) return undefined
	if (!subject.includes(`"${check}"`)) return undefined
	const n = /\(revision (\d+)\)/.exec(subject)?.[1]
	return { revision: n === undefined ? null : Number(n) }
}

export function revisions(
	root: string,
	input: { criterion: string; check: string; feature?: string; kind?: RevisionKind },
): Revisions {
	const log = git(root, 'log', '--format=%H%x1f%s')
	if (log === undefined) throw new Error('no git history here')
	const commits: Revision[] = []
	for (const line of log.split('\n')) {
		const [hash, subject] = line.split('\x1f')
		if (!hash || subject === undefined) continue
		const r = revisionOf(subject, input.criterion, input.check, input.feature)
		if (r) commits.push({ hash, subject, revision: r.revision })
	}
	const kind = input.kind ?? 'test'
	const limit = REVISION_LIMITS[kind]
	return {
		criterion: input.criterion,
		check: input.check,
		...(input.feature === undefined ? {} : { feature: input.feature }),
		kind,
		limit,
		count: commits.length,
		commits,
		stop: commits.length >= limit,
	}
}
