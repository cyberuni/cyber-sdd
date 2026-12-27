// What a commit the run did not make brought into the checkout (carry.spec.md): a merge, a pull, or the commits a rebase
// lands on. The log git keeps of where HEAD stood tells them from commits made here.
import { entries } from '../spec/conservative.js'
import { git } from '../spec/markdown.js'

/** Commits from elsewhere, as the two ends of what they changed. */
export interface Move {
	from: string
	to: string
}

type Held = { text: string; state: string | undefined } | undefined

/** A log entry of a commit made here, the ones a rebase makes again among them; a merge is none. */
const MADE_HERE = /^(commit(?! \(merge\))( \([^)]*\))?:|revert:|rebase\b.*\((?!start\)))/

export const headOf = (root: string): string | undefined => git(root, 'rev-parse', '--verify', '-q', 'HEAD')?.trim()

/** The moves of HEAD since it stood at `head` that brought commits from elsewhere, oldest first. */
export function movesSince(root: string, head: string | undefined): Move[] {
	if (head === undefined || headOf(root) === head) return []
	const log = (git(root, 'reflog', 'show', '--format=%H %gs', 'HEAD') ?? '')
		.split('\n')
		.filter(Boolean)
		.map((l) => ({ hash: l.slice(0, l.indexOf(' ')), said: l.slice(l.indexOf(' ') + 1) }))
	const until = log.findIndex((l) => l.hash === head)
	return log
		.slice(0, Math.max(until, 0))
		.flatMap(({ hash, said }, i): Move[] => {
			const from = log[i + 1]?.hash as string
			if (from === hash || MADE_HERE.test(said)) return []
			const [first, ...others] = (git(root, 'log', '-1', '--format=%P', hash) ?? '').trim().split(' ')
			// A merge holds the work of both sides, so what it brought is what the other side changed.
			return first === from && others.length > 0
				? others.map((to) => ({ from: git(root, 'merge-base', from, to)?.trim() ?? from, to }))
				: [{ from, to: hash }]
		})
		.reverse()
}

const same = (a: Held, b: Held) => a?.text === b?.text && a?.state === b?.state

export const statementIn = (root: string, rev: string, path: string, id: string): Held =>
	entries(git(root, 'show', `${rev}:./${path}`) ?? '').byId.get(id)

/** Whether a statement reads as one of the moves brought it. */
export const statementBrought = (root: string, moves: Move[], path: string, id: string, now: Held): boolean =>
	moves.some(
		({ from, to }) => same(statementIn(root, to, path, id), now) && !same(statementIn(root, from, path, id), now),
	)

/** Whether a file holds what one of the moves brought, `hash` being what it holds now, or `gone`. */
export const fileBrought = (root: string, moves: Move[], path: string, hash: string): boolean => {
	const at = (rev: string) => git(root, 'rev-parse', '--verify', '-q', `${rev}:./${path}`)?.trim() ?? 'gone'
	return moves.some(({ from, to }) => at(to) === hash && at(from) !== hash)
}

/** The last commit of the moves that changed a file, as `<hash> “<subject>”`. */
export const commitOf = (root: string, moves: Move[], path: string): string | undefined =>
	moves
		.map(({ from, to }) =>
			git(root, 'log', '-1', '--no-merges', '--format=%h “%s”', `${from}..${to}`, '--', path)?.trim(),
		)
		.findLast(Boolean)
