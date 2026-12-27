// The rounds of a spec review (rounds.spec.md): one row per spec in its record, so a later session counts what an
// earlier one did. It says what the next round grades, refuses the third without a written rethink that sorted the
// earlier findings into outcomes and mechanics, and the fifth without the Council, and says whether the review ended in a way that lets the spec be recorded ready.
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { type NextTry, nextTry, RETHINK_AFTER, type Rethink } from '../implement/revisions.js'
import { recordFileOf } from '../spec/record.js'
import { changeOf } from './finding.js'
import { heldIn } from './held.js'
import { readerDue } from './reader.js'
import { loadRecord, namesJudge, type Row, saveRecord, specFrom, stampOf, upsert } from './record.js'

/** Whether an actor would notice a different outcome, or it is only how the thing works inside. */
export const LABELS = ['outcome', 'mechanics'] as const
type Label = (typeof LABELS)[number]
/** `older` marks one the text before the change had too, as the judge said (E21). */
export type Finding = { text: string; label?: Label; older?: boolean }

export type Rounds = {
	file: string
	spec: string
	/** How many findings counted in each round of this count. */
	findings: number[]
	/** The number of the next round. */
	round: number
	/** Whether the last round left no finding that counts, so the review is over. */
	passed: boolean
	/** What the next round grades: `all` that the change touched, or the text this command prints. */
	grade: string
	/** The statements added or reworded since the last commit, when there are any: what the change is (parent K14). */
	changed?: string[]
	/** What the judge's brief says, in every round, when the spec holds a change. */
	brief?: string
	/** The findings the last round left, and the model of its judge. */
	left?: string
	/** The findings of the last round on other text, which hold nothing (E18). */
	reported?: string
	judge?: string
	/** The spec still reads as the last round graded it, though that round left findings. */
	unchanged: boolean
	/** Whether the independent reader is called for as well. */
	reader: 'due' | 'not called for'
	/** The last round left nothing, but the spec was edited after it, so that text is not graded (E10). */
	editedSince: boolean
	note?: Rethink
	/** The findings the rethink has to sort, numbered in the order it takes their labels. */
	toSort?: string[]
	/** How the rethink sorted them. */
	sorted?: { finding: string; label: string }[]
	/** Most of the sorted findings are mechanics, so their statements move to the code spec. */
	move?: boolean
	/** The statements moved out and not yet in a code spec, which the next round's judge reads for outcomes. */
	moved?: string[]
	/** Where the Council said to go on, when it started this count. */
	council?: string
	next: string
} & NextTry

/** `changed` names the statements of a change already committed, which the spec's last commit no longer tells. */
export type Target = { root: string; file: string; spec: string; cwd?: string; changed?: string[] }

const NEXT_RETHINK =
	'refused: sort each finding in toSort by the placement test, write down the assumption the fixes of the last two rounds shared and what a test of it showed, with record round --assumption "<one sentence>" --showed "<what was seen>" --sort "<outcome|mechanics>,..."'
const NEXT_UNCHANGED = 'refused: the spec has not changed since the last round left findings; fix them first'
const NEXT_STOP =
	'stop: give the Council the findings left and what the rethink found, to accept as is, keep going, or change direction'

const git = (root: string, ...args: string[]): string =>
	execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

/** The folder git reads and writes the spec's text from: the spec's own, since the command may run outside the project (E14). */
const repoOf = (target: Target): string => dirname(target.spec)

/** The name git gives the spec's text, shortened as the row keeps it. */
const blobOf = (target: Target, ...write: string[]): string =>
	git(repoOf(target), 'hash-object', ...write, '--', target.spec).slice(0, 12)

/** The files beside the spec that a finding may be on as well: its record, and the realization (E16). */
const besideOf = (target: Target): string[] =>
	[recordFileOf(target.spec), join(dirname(target.spec), 'realization.md')].filter(
		(f): f is string => f !== undefined && f !== target.spec && existsSync(f),
	)

/** The text a round graded, as the `Graded` cell keeps it: the spec's blob, then `+<file>=<blob>` for each beside it. */
function gradedOf(target: Target): string {
	const beside = besideOf(target).map((f) => `${basename(f)}=${blobOf({ ...target, spec: f }, '-w')}`)
	return [blobOf(target, '-w'), ...beside].join('+')
}

/** What of that text reads differently now: the files, each with the blob the round graded. */
function sinceRound(target: Target, row: Row): { file: string; from: string; spec: boolean }[] {
	const [spec = '', ...beside] = (row.Graded ?? '').split('+')
	const held = [
		{ file: target.spec, from: spec, spec: true },
		...beside.map((e) => {
			const [name = '', from = ''] = e.split('=')
			return { file: join(dirname(target.spec), name), from, spec: false }
		}),
	]
	return held.filter((h) => !existsSync(h.file) || blobOf({ ...target, spec: h.file }) !== h.from)
}

function gradeOf(target: Target, row: Row): string {
	const changed = sinceRound(target, row)
	const spec = { file: target.spec, from: (row.Graded ?? '').split('+')[0] as string }
	return (changed.length === 0 ? [spec] : changed)
		.map((h) => {
			let from = h.from
			try {
				git(repoOf(target), 'cat-file', '-e', from)
			} catch {
				// E3: the graded text is kept in this clone only; elsewhere the round's commit is the nearest text.
				from = row.Commit ?? ''
			}
			// The caller runs the printed command where they are.
			return `git diff ${from} -- ${relative(target.cwd ?? target.root, h.file)}`
		})
		.join(' && ')
}

function stateOf(target: Target, row: Row | undefined): Rounds {
	const { changed } = changeOf(target.root, target.spec, target.changed)
	const all = (row?.Findings ?? '')
		.split(',')
		.filter((n) => n.trim() !== '')
		.map(Number)
	const passed = all.at(-1) === 0
	const findings = passed ? [] : all
	const note = row?.Assumption && row.Showed ? { assumption: row.Assumption, showed: row.Showed } : undefined
	const tries = nextTry(findings.length, note !== undefined)
	const since = row === undefined ? [] : sinceRound(target, row)
	// A finding may be on the record, so a fix there is a fix; only the spec's own text undoes a pass (E10).
	const unchanged = findings.length > 0 && since.length === 0
	const editedSince = passed && (row === undefined || since.some((s) => s.spec))
	const kept = passed || !row?.Found ? [] : row.Found.split('; ')
	// A review open before findings were kept: its older ones are still counted, so each still takes a label.
	const unkept = Math.max(0, findings.reduce((a, b) => a + b, 0) - kept.length)
	const found = [...Array<string>(unkept).fill('(a finding of an earlier round, not kept)'), ...kept]
	const labels = passed || !row?.Sorted ? [] : row.Sorted.split(', ')
	const sorted = labels.map((label, i) => ({ finding: found[i] ?? '', label }))
	const moved = heldIn(dirname(target.spec))
	return {
		file: target.file,
		spec: specFrom(target.root, dirname(resolve(target.root, target.file)), target.spec),
		findings: all,
		round: findings.length + 1,
		passed,
		grade: all.length === 0 || row === undefined ? 'all' : gradeOf(target, row),
		...(changed.length === 0
			? {}
			: {
					changed,
					brief: `Changed: ${changed.join(', ')}. Say so to the judge in this and every round: findings on these statements, and conflicts with a settled one, count; a finding on other text is reported and does not hold the change. Nor does one the text before the change had too, such as a case no statement ever covered: the judge compares with that text (\`git show HEAD:<spec>\` while the change is not committed) and calls it older, and --older records it. Open each finding with the one statement, use case field, or section it is on, as “R1: …”, “UC1 Inputs: …”, or “R1 conflicts with N2: …”; a missing criterion is on the statement that promises it, a use case that does not state the outcome of a criterion citing it is on that field, as “UC1 Success: …”, and the wording of an entry in the record file is “record R1: …”, which holds nothing unless R1 is settled.`,
				}),
		unchanged,
		reader: readerDue(target) ? 'due' : 'not called for',
		editedSince,
		...(row?.Left ? { left: row.Left } : {}),
		...(row?.Reported ? { reported: row.Reported } : {}),
		...(row?.Judge ? { judge: row.Judge } : {}),
		...(note === undefined ? {} : { note }),
		...(tries.rethinkDue ? { toSort: found.map((f, i) => `${i + 1}. ${f}`) } : {}),
		...(sorted.length === 0
			? {}
			: { sorted, move: labels.filter((l) => l === 'mechanics').length * 2 > labels.length }),
		...(moved.length === 0 ? {} : { moved }),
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
export type RoundEntry = { findings: Finding[]; judge: string } | (Rethink & { sort: string[] }) | { council: string }

/** A finding as the row keeps it: its label first, and no `;`, which separates one finding from the next. */
const written = ({ text, label, older }: Finding): string =>
	`${older ? '[older] ' : label ? `[${label}] ` : ''}${text.replace(/;/g, ',')}`

/** UC2: writes one entry into the spec's review row, and returns where the review then stands. */
export function recordRound(target: Target, entry: RoundEntry): Rounds {
	const { record, key, row, state } = open(target)
	const stamp = stampOf(repoOf(target))
	let next: Row
	if ('findings' in entry) {
		if (entry.findings.some((f) => f.text.trim() === '')) throw new Error('a finding says what the judge found')
		const { counts } = changeOf(target.root, target.spec, target.changed)
		const counted = entry.findings.filter((f) => counts(f.text, f.older))
		const others = entry.findings.filter((f) => !counted.includes(f))
		if (!namesJudge(entry.judge.trim())) throw new Error("--judge is the model of the round's judge")
		// E4, E5, E9: refused here too, for a round that ran without asking first.
		if (state.stop || state.rethinkDue || state.unchanged) throw new Error(`${state.next}; nothing was written`)
		// E11: after the rethink, each finding says which of the two it is, so a stop gives the Council both.
		if (state.note && counted.some((f) => f.label === undefined && !f.older))
			throw new Error('label each finding with --outcome or --mechanics, not --finding; nothing was written')
		const findings = counted.map(written)
		next = {
			...(state.passed ? {} : row),
			Spec: key,
			Findings: [...(state.passed ? [] : state.findings), counted.length].join(', '),
			Left: findings.join('; '),
			Reported: others.map(written).join('; '),
			Found: [...(state.passed || !row?.Found ? [] : [row.Found]), ...findings].join('; '),
			...(state.passed ? { Sorted: '' } : {}),
			Judge: entry.judge,
			// E3: the text this round graded, kept as a git blob, since a round is often not committed.
			Graded: gradedOf(target),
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
			const count = state.findings.reduce((a, b) => a + b, 0)
			const sort = entry.sort.map((l) => l.trim())
			if (sort.length !== count || sort.some((l) => !(LABELS as readonly string[]).includes(l)))
				throw new Error(
					`a rethink sorts each of the ${count} earlier finding(s): --sort takes one outcome or mechanics for each, in the order of toSort; nothing was written`,
				)
			next = { ...row, Assumption: entry.assumption, Showed: entry.showed, Sorted: sort.join(', ') }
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
