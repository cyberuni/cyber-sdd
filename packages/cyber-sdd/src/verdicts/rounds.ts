// The rounds of a spec review (rounds.spec.md): one row per spec in its record, so a later session counts what an
// earlier one did. It says what the next round grades, refuses the third without a written rethink and the fifth
// without the Council, and says whether the review ended in a way that lets the spec be recorded ready.
import { execFileSync } from 'node:child_process'
import { dirname, relative, resolve } from 'node:path'
import { type NextTry, nextTry, RETHINK_AFTER, type Rethink } from '../implement/revisions.js'
import { loadRecord, namesJudge, type Row, saveRecord, specFrom, stampOf, upsert } from './record.js'

export type Rounds = {
	file: string
	spec: string
	/** The findings that counted in each round of this count. */
	findings: number[]
	/** The number of the next round. */
	round: number
	/** Whether the last round left no finding that counts, so the review is over. */
	passed: boolean
	/** What the next round grades: `all` that the change touched, or the text this command prints. */
	grade: string
	/** The findings the last round left, and the model of its judge. */
	left?: string
	judge?: string
	/** The spec still reads as the last round graded it, though that round left findings. */
	unchanged: boolean
	/** The last round left nothing, but the spec was edited after it, so that text is not graded (E10). */
	editedSince: boolean
	note?: Rethink
	/** Where the Council said to go on, when it started this count. */
	council?: string
	next: string
} & NextTry

export type Target = { root: string; file: string; spec: string; cwd?: string }

const NEXT_RETHINK =
	'refused: write down the assumption the fixes of the last two rounds shared and what a test of it showed, with record round --assumption "<one sentence>" --showed "<what was seen>"'
const NEXT_UNCHANGED = 'refused: the spec has not changed since the last round left findings; fix them first'
const NEXT_STOP =
	'stop: give the Council the findings left and what the rethink found, to accept as is, keep going, or change direction'

const git = (root: string, ...args: string[]): string =>
	execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

/** The name git gives the spec's text, shortened as the row keeps it. */
const blobOf = (target: Target, ...write: string[]): string =>
	git(target.root, 'hash-object', ...write, '--', target.spec).slice(0, 12)

function gradeOf(target: Target, row: Row): string {
	// The caller runs the printed command where they are.
	const path = relative(target.cwd ?? target.root, target.spec)
	let from = row.Graded ?? ''
	try {
		git(target.root, 'cat-file', '-e', from)
	} catch {
		// E3: the graded text is kept in this clone only; elsewhere the round's commit is the nearest text.
		from = row.Commit ?? ''
	}
	return `git diff ${from} -- ${path}`
}

function stateOf(target: Target, row: Row | undefined): Rounds {
	const all = (row?.Findings ?? '')
		.split(',')
		.filter((n) => n.trim() !== '')
		.map(Number)
	const passed = all.at(-1) === 0
	const findings = passed ? [] : all
	const note = row?.Assumption && row.Showed ? { assumption: row.Assumption, showed: row.Showed } : undefined
	const tries = nextTry(findings.length, note !== undefined)
	const same = row?.Graded === blobOf(target)
	const unchanged = findings.length > 0 && same
	const editedSince = passed && !same
	return {
		file: target.file,
		spec: specFrom(target.root, dirname(resolve(target.root, target.file)), target.spec),
		findings: all,
		round: findings.length + 1,
		passed,
		grade: all.length === 0 || row === undefined ? 'all' : gradeOf(target, row),
		unchanged,
		editedSince,
		...(row?.Left ? { left: row.Left } : {}),
		...(row?.Judge ? { judge: row.Judge } : {}),
		...(note === undefined ? {} : { note }),
		...(row?.Council ? { council: row.Council } : {}),
		...tries,
		next: tries.stop
			? NEXT_STOP
			: tries.rethinkDue
				? NEXT_RETHINK
				: unchanged
					? NEXT_UNCHANGED
					: passed && !editedSince
						? 'the review passed: no round is needed'
						: `round ${findings.length + 1} may start`,
	}
}

function open(target: Target) {
	const record = loadRecord(target.root, target.file, 'project', 'review')
	const key = specFrom(target.root, dirname(record.path), target.spec)
	const row = record.review.find((r) => r.Spec === key)
	return { record, key, row, state: stateOf(target, row) }
}

/** UC1: where the spec's review stands, and whether its next round may start. */
export function rounds(target: Target): Rounds {
	return open(target).state
}

/** What one call writes: the findings of a round, a rethink, or the Council's word to go on. */
export type RoundEntry = { findings: string[]; judge: string } | Rethink | { council: string }

/** UC2: writes one entry into the spec's review row, and returns where the review then stands. */
export function recordRound(target: Target, entry: RoundEntry): Rounds {
	const { record, key, row, state } = open(target)
	const stamp = stampOf(target.root)
	let next: Row
	if ('findings' in entry) {
		if (entry.findings.some((f) => f.trim() === '')) throw new Error('a finding says what the judge found')
		if (!namesJudge(entry.judge.trim())) throw new Error("--judge is the model of the round's judge")
		// E4, E5, E9: refused here too, for a round that ran without asking first.
		if (state.stop || state.rethinkDue || state.unchanged) throw new Error(`${state.next}; nothing was written`)
		next = {
			...(state.passed ? {} : row),
			Spec: key,
			Findings: [...(state.passed ? [] : state.findings), entry.findings.length].join(', '),
			Left: entry.findings.join('; '),
			Judge: entry.judge,
			// E3: the text this round graded, kept as a git blob, since a round is often not committed.
			Graded: blobOf(target, '-w'),
			...stamp,
		}
	} else {
		if (row === undefined || state.passed || state.findings.length === 0)
			throw new Error('no review with findings left is open for this spec')
		if ('council' in entry) {
			if (entry.council.trim() === '') throw new Error('--council says where the Council said to go on')
			next = { Spec: key, Council: entry.council, ...stamp }
		} else {
			if (state.findings.length < RETHINK_AFTER) throw new Error('a rethink follows two rounds that left findings')
			if (entry.assumption.trim() === '' || entry.showed.trim() === '')
				throw new Error('a rethink holds the assumption and what its test showed')
			next = { ...row, Assumption: entry.assumption, Showed: entry.showed }
		}
	}
	upsert(record.review, next, 'Spec')
	saveRecord(record)
	return stateOf(target, next)
}

/** The Council's acceptance of a spec with findings left, as a readiness row's Judge cell says it (E8). */
const ACCEPTED = /; findings left: (.+?); accepted by the Council: (.+)$/

/** E8, read.spec.md E18: the findings left and the decision, when a Judge cell records an acceptance. */
export function acceptance(judge: string): { left: string[]; by: string } | undefined {
	const m = ACCEPTED.exec(judge)
	return m ? { left: (m[1] as string).split(', '), by: m[2] as string } : undefined
}

/**
 * UC3: the Judge cell of the readiness row the review allows. Its last round left nothing (E7), or the Council accepted
 * what is left, each finding an open question it keeps open (E8). Anything else is refused.
 */
export function judgeCell(
	target: Target,
	judge: string,
	keptOpen: string[],
	accept?: { by: string; left: string[] },
): string {
	const state = rounds(target)
	const left = state.findings.at(-1)
	if (acceptance(judge) || judge.includes('accepted by the Council'))
		throw new Error("--judge is the judge's model; the Council's acceptance is given with --accepted-by")
	if (left === undefined) throw new Error('no round of the spec judge is recorded for this spec; nothing was written')
	if (accept === undefined) {
		if (left === 0) {
			if (state.editedSince)
				throw new Error(
					'the spec was edited after the round that passed it; have the judge grade that edit; nothing was written',
				)
			return judge
		}
		throw new Error(
			`the last round of the spec judge left ${left} finding(s); fix them and have the judge grade again, or, only when the Council accepted them, give --accepted-by and --left; nothing was written`,
		)
	}
	if (left === 0) throw new Error('--accepted-by is for a spec with findings left, and the last round left none')
	if (accept.by.trim() === '') throw new Error('--accepted-by says where the Council accepted the spec')
	const ids = [...new Set(accept.left)]
	const missing = ids.filter((id) => !keptOpen.includes(id))
	if (missing.length > 0 || ids.length !== left)
		throw new Error(
			`--left names one open question the Council keeps open for each of the ${left} finding(s) left${missing.length > 0 ? `; not kept open in the spec: ${missing.join(', ')}` : ''}; nothing was written`,
		)
	return `${judge}; findings left: ${ids.join(', ')}; accepted by the Council: ${accept.by}`
}
