// Which of a piece's check findings the change added, and which its base already had (base-findings.spec.md). It reads
// two lists of findings and decides the piece's verdict; it runs no check and edits nothing.
import { readFileSync } from 'node:fs'
import type { Verdict } from './verdicts.js'

export type PieceFinding = {
	/** The check's ID, as `SHP-20`. */
	check: string
	/** The file, by its path in the repository. */
	file: string
	/** What the finding names, such as a missing file, when it names something. */
	subject?: string
	line?: number
}

export type SplitFindings = {
	added: PieceFinding[]
	already: PieceFinding[]
	verdict: Extract<Verdict, 'holds' | 'strained' | 'known-failing'>
	/** The reason a `known-failing` or `strained` row records. */
	reason?: string
}

// E1, E3: a line moves with any edit above it, so it is no part of what makes two findings one.
const keyOf = (f: PieceFinding): string => JSON.stringify([f.check, f.file, f.subject ?? ''])
const shown = (list: PieceFinding[]): string =>
	list.map((f) => [f.check, f.file, f.subject].filter(Boolean).join(' ')).join(', ')

/** Splits the findings of a piece by what its base had; `base` is undefined when there is no change to compare. */
export function splitFindings(now: PieceFinding[], base: PieceFinding[] | undefined): SplitFindings {
	const left = new Map<string, number>()
	for (const f of base ?? []) left.set(keyOf(f), (left.get(keyOf(f)) ?? 0) + 1)
	const added: PieceFinding[] = []
	const already: PieceFinding[] = []
	for (const f of now) {
		const count = left.get(keyOf(f)) ?? 0
		if (count === 0) added.push(f)
		else {
			left.set(keyOf(f), count - 1)
			already.push(f)
		}
	}
	const reasons = [
		...(added.length > 0 ? [`added by the change: ${shown(added)}`] : []),
		...(already.length > 0 ? [`already failing at the change's base: ${shown(already)}`] : []),
	]
	const verdict = added.length > 0 ? 'strained' : already.length > 0 ? 'known-failing' : 'holds'
	return { added, already, verdict, ...(reasons.length > 0 ? { reason: reasons.join('; ') } : {}) }
}

/** E5: a list of findings from a JSON file; anything else is refused, never read as no finding. */
export function readFindings(path: string): PieceFinding[] {
	const list: unknown = JSON.parse(readFileSync(path, 'utf8'))
	const ok = (f: unknown): f is PieceFinding =>
		typeof (f as PieceFinding | null)?.check === 'string' && typeof (f as PieceFinding).file === 'string'
	if (!Array.isArray(list) || !list.every(ok))
		throw new Error(`${path} is no list of findings, each {"check", "file", "subject"?, "line"?}`)
	return list
}
