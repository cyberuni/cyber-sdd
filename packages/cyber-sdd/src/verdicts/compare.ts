// Two verdict records compared, row by row (compare.spec.md): which criteria changed verdict between a record and the
// one it was before. A pure decision over two texts; it edits nothing.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname } from 'node:path'
import { criterionIn, parseRecord } from './record.js'
import { isVerdict, passesGate, type Verdict } from './verdicts.js'

type Direction = 'newly-failing' | 'newly-holding' | 'other'

export type Comparison = {
	/** True when no criterion changed, was added, or was removed (E6). */
	same: boolean
	unchanged: { criterion: string; verdict: Verdict }[]
	changed: { criterion: string; before: Verdict; after: Verdict; direction: Direction }[]
	added: { criterion: string; after: Verdict }[]
	removed: { criterion: string; before: Verdict }[]
}

type KeyOf = (criterion: string) => string

function verdictsOf(record: string, keyOf: KeyOf): Map<string, Verdict> {
	const out = new Map<string, Verdict>()
	for (const row of parseRecord(record).verdicts) {
		const criterion = keyOf(row.Criterion ?? '')
		const verdict = row.Verdict ?? ''
		if (!isVerdict(verdict))
			throw new Error(`${criterion} has an unknown verdict: ${verdict === '' ? '(none)' : verdict}`)
		out.set(criterion, verdict)
	}
	return out
}

// E3: newly failing is a verdict that passed the gate and no longer does; newly holding is a `holds` that was not.
function direction(before: Verdict, after: Verdict): Direction {
	if (passesGate(before) && !passesGate(after)) return 'newly-failing'
	if (after === 'holds') return 'newly-holding'
	return 'other'
}

/** E1 to E4: compares the verdict of each criterion in the record before with the record after. */
export function compareRecords(before: string, after: string, keyOf: KeyOf = (c) => c): Comparison {
	const b = verdictsOf(before, keyOf)
	const a = verdictsOf(after, keyOf)
	const result: Comparison = { same: true, unchanged: [], changed: [], added: [], removed: [] }
	for (const [criterion, was] of b) {
		const now = a.get(criterion)
		if (now === undefined) result.removed.push({ criterion, before: was })
		else if (now === was) result.unchanged.push({ criterion, verdict: was })
		else result.changed.push({ criterion, before: was, after: now, direction: direction(was, now) })
	}
	for (const [criterion, now] of a) if (!b.has(criterion)) result.added.push({ criterion, after: now })
	result.same = result.changed.length + result.added.length + result.removed.length === 0
	return result
}

function atRevision(file: string, rev: string): string {
	try {
		return execFileSync('git', ['show', `${rev}:./${basename(file)}`], {
			cwd: dirname(file),
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'pipe'],
			maxBuffer: 1 << 26,
		})
	} catch {
		throw new Error(`${basename(file)} has no version at ${rev}`)
	}
}

const text = (file: string): string => {
	if (!existsSync(file)) throw new Error(`no record at ${file}`)
	return readFileSync(file, 'utf8')
}

/** Two record files, or one record file against its version at a revision (E5). */
export function compareFiles(input: { before?: string; after: string; rev?: string; root?: string }): Comparison {
	// record.spec.md E38: both read a criterion as its bare ID, whichever form an older version wrote.
	const keyOf = (criterion: string) => criterionIn(input.after, input.root ?? process.cwd(), criterion)
	if (input.rev !== undefined) {
		text(input.after)
		return compareRecords(atRevision(input.after, input.rev), text(input.after), keyOf)
	}
	if (input.before === undefined) throw new Error('give the record before, or --before <rev>')
	return compareRecords(text(input.before), text(input.after), keyOf)
}
