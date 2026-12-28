// The rounds of a spec review (rounds.spec.md): one row per spec in its record, so a later session counts what an
// earlier one did. Each finding carries the label its judge gave it, and only what the agent has to answer fails a round.
// It says what the next reading grades, refuses one without a written rethink after each second failed round, asks for a
// closing read of text no judge has read, stops for the Council once no more rounds may fail, and says whether the review
// ended in a way that lets the spec be recorded ready.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { basename, dirname, relative, resolve } from 'node:path'
import { RETHINK_AFTER, type Rethink } from '../implement/revisions.js'
import { openQuestions } from '../spec/folder-check.js'
import { read } from '../spec/markdown.js'
import { type Source, specReviewRounds } from './config.js'
import { heldIn } from './held.js'
import { loadRecord, namesJudge, type Row, saveRecord, specFrom, stampOf, upsert } from './record.js'

/** What the judge says a finding is (E13): `data-case` is a case that can lose or expose data, `unmet` a program fault against a settled statement. */
export const LABELS = ['case', 'data-case', 'fault', 'unmet', 'inside', 'wording'] as const
type Label = (typeof LABELS)[number]
export type Finding = { text: string; label: Label }

/** The labels that are to answer, by the agent or by the Council. */
const TO_ANSWER: readonly (Label | undefined)[] = ['case', 'data-case', 'fault']

/** What the Council gave a review that stopped (E5): only the last two start a new count. */
export const COUNCIL_WORDS = ['answers', 'more-rounds', 'direction'] as const

type Rounds = {
	file: string
	spec: string
	/** How many findings each round of this count left for the agent to answer; a round that left some failed. */
	findings: number[]
	failed: number
	/** How many rounds may fail, and the layer that set it (E17). */
	limit: number
	limitFrom: Source
	/** The number of the next reading. */
	round: number
	/** Whether the last reading left the agent nothing to answer, and the review waits for no other but a closing read. */
	passed: boolean
	/** The next reading is a closing read (E16). */
	closing: boolean
	/** What the next reading grades: `all` that the change touched, or the text this command prints. */
	grade: string
	/** The findings the last reading left, each with its label, and the model of its judge. */
	left?: string
	judge?: string
	/** The questions, still open in the spec, that hold what waits for the Council, whichever round found it (E13). */
	waiting?: string[]
	/** The spec still reads as the last reading graded it, though that reading left the agent something to answer. */
	unchanged: boolean
	/** The last reading passed, but the spec was edited after it, so that text is not graded (E10). */
	editedSince: boolean
	/** No more rounds may fail, and the last closing read left something for the Council (E5). */
	stop: boolean
	/** The next round is refused until a rethink is written down (E4). */
	rethinkDue: boolean
	/** The rethinks of this count, the oldest first. */
	rethinks?: Rethink[]
	/** Every finding of this count, given while a rethink is due. */
	found?: string
	/** The statements moved out and not yet in a code spec, which the next round's judge reads for outcomes. */
	moved?: string[]
	/** Where the Council gave its answers, or asked for this count. */
	council?: string
	next: string
}

export type Target = { root: string; file: string; spec: string; cwd?: string }

const NEXT_RETHINK =
	'refused: write down the assumption the fixes of the failed rounds in found shared and what a test of it showed, with record round --assumption "<one sentence>" --showed "<what was seen>"'
const NEXT_UNCHANGED =
	'refused: the spec has not changed since the last reading left something to answer; answer it in the spec first, or write it there under Open questions when the Council has to answer it; when the text stands, record that with record round --stands <its number in left> --why "<reason>"'
const NEXT_STOP =
	'stop: no more rounds may fail. Give the Council in one message each finding in left that is to answer, with its two results and a recommendation, and what the rethinks found. Record what it says with record round --council "<where it said so>" --as answers, more-rounds, or direction; when it accepts the spec with them left, use record ready --accepted-by'
/** E16: the closing read of the Council's answers stops the review for the Council's findings only. */
const NEXT_STOP_AGAIN =
	'stop: the closing read of the Council\'s answers left it something. Give it in one message each finding in left that is its to answer, with its two results and a recommendation, and answer the others yourself. Record what it says with record round --council "<where it said so>" --as answers, more-rounds, or direction; when it accepts the spec with them left, use record ready --accepted-by'
const NEXT_CLOSING =
	'a closing read is due: a judge that did not write the text reads only what grade prints, and any conflict it causes'

const git = (root: string, ...args: string[]): string =>
	execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

/** The folder git reads and writes the spec's text from: the spec's own, since the command may run outside the project (E14). */
const repoOf = (target: Target): string => dirname(target.spec)

/** The name git gives the spec's text, shortened as the row keeps it. */
const blobOf = (target: Target, ...write: string[]): string =>
	git(repoOf(target), 'hash-object', ...write, '--', target.spec).slice(0, 12)

function gradeOf(target: Target, row: Row): string {
	// The caller runs the printed command where they are.
	const path = relative(target.cwd ?? target.root, target.spec)
	let from = row.Graded ?? ''
	try {
		git(repoOf(target), 'cat-file', '-e', from)
	} catch {
		// E3: the graded text is kept in this clone only; elsewhere the round's commit is the nearest text.
		from = row.Commit ?? ''
	}
	return `git diff ${from} -- ${path}`
}

/** The spec's text with its open questions left out, which an acceptance writes into (E8). */
const beyondQuestions = (text: string): string =>
	text.replace(/^## Open questions[ \t]*\n[\s\S]*?(?=^## |(?![\s\S]))/m, '').trim()

/** E8: whether the spec, but for its open questions, reads as the last reading graded it; not, when that text is not found. */
function readAsItIs(target: Target, row: Row | undefined): boolean {
	const now = beyondQuestions(readFileSync(target.spec, 'utf8'))
	for (const from of [row?.Graded, row?.Commit && `${row.Commit}:./${basename(target.spec)}`]) {
		if (!from) continue
		try {
			return beyondQuestions(git(repoOf(target), 'cat-file', 'blob', from)) === now
		} catch {
			// The next source, as `grade` falls back to it (E3).
		}
	}
	return false
}

/** E17, E18: the limit the count began with, or the setting's when no count began or an earlier version began it. */
function limitOf(target: Target, row: Row | undefined): { limit: number; limitFrom: Source } {
	const kept = /^(\d+) \((repo|user|default)\)$/.exec(row?.Limit ?? '')
	if (kept) return { limit: Number(kept[1]), limitFrom: kept[2] as Source }
	const { value, source } = specReviewRounds({
		repoRoot: git(repoOf(target), 'rev-parse', '--show-toplevel'),
		home: homedir(),
	})
	return { limit: value, limitFrom: source }
}

/** Parts a list cell. */
const listed = (cell: string | undefined, by: string): string[] =>
	(cell ?? '')
		.split(by)
		.map((part) => part.trim())
		.filter((part) => part !== '')

/** The mark a finding gets when its answer is that the text stands (E15). */
const STANDS = ', stands: '
/** One finding of the `Left` cell; an earlier version wrote some with no label, or with one of its own (E18). */
type Kept = { text: string; label?: Label; stands: boolean; question?: string }

function keptOf(item: string): Kept {
	const m = /^\[([a-z-]+)(, stands: [^\]]*)?\] (.*)$/.exec(item)
	const text = m?.[3] ?? item
	const question = /^(Q\d+): /.exec(text)?.[1]
	const label = LABELS.find((l) => l === m?.[1])
	return {
		text,
		stands: m?.[2] !== undefined,
		...(label ? { label } : {}),
		...(label && question ? { question } : {}),
	}
}

const isToAnswer = (f: Kept): boolean => !f.stands && (f.label === undefined || TO_ANSWER.includes(f.label))
const isAgents = (f: Kept): boolean => isToAnswer(f) && f.question === undefined
const isCouncils = (f: Kept): boolean => isToAnswer(f) && f.question !== undefined

/** The IDs of the questions the spec holds open for the Council, or of those the Council chose to keep open. */
const questionsIn = (target: Target, kind: 'open' | 'kept'): Set<string | undefined> =>
	new Set(
		openQuestions(read(readFileSync(target.spec, 'utf8')))
			.filter((q) => q.kind === kind)
			.map((q) => q.id),
	)

/** E13: the findings of the row that wait under a question the spec still holds open, as `Left` writes them. */
function stillWaiting(target: Target, row: Row | undefined): string[] {
	const open = questionsIn(target, 'open')
	return listed(row?.Left, '; ').filter((item) => {
		const finding = keptOf(item)
		return isCouncils(finding) && open.has(finding.question)
	})
}

/** What the `Closing` cell holds where the Council's answers came (E5). */
const ANSWERED = 'answered'
/** Between two rethinks of one cell; a rethink of an earlier version holds none, so it stays one. */
const NEXT_LINE = '<br>'

/** Where a review stands, with what only this file needs of it. */
type Standing = Rounds & {
	/** The findings of the last reading that still wait for an answer, by the agent and by the Council. */
	toAnswer: number
	/** The rounds are spent, and what followed the last of them, or the Council's answers, is not read yet. */
	lastReadDue: boolean
	spent: boolean
}

function standing(target: Target, row: Row | undefined): Standing {
	const findings = listed(row?.Findings, ',').map(Number)
	const failed = findings.filter((n) => n > 0).length
	const { limit, limitFrom } = limitOf(target, row)
	const spent = failed >= limit
	const reads = listed(row?.Closing, ',')
	const lastReadDue = spent && (reads.length === 0 || reads.at(-1) === ANSWERED)
	const left = reads.at(-1) === ANSWERED ? [] : listed(row?.Left, '; ').map(keptOf)
	const councils = left.filter(isCouncils).length
	const waiting = [...new Set(stillWaiting(target, row).map((item) => keptOf(item).question as string))]
	// Before the last round that may fail, the count is the row's, since an earlier version labeled no finding (E18).
	const agents = reads.length > 0 ? left.filter(isAgents).length : (findings.at(-1) ?? 0)
	const toAnswer = agents + councils
	const stop = spent && !lastReadDue && toAnswer > 0 && (!reads.includes(ANSWERED) || councils > 0)
	const showed = listed(row?.Showed, NEXT_LINE)
	const rethinks = listed(row?.Assumption, NEXT_LINE).map((assumption, i) => ({ assumption, showed: showed[i] ?? '' }))
	const rethinkDue = !spent && Math.floor(failed / RETHINK_AFTER) > rethinks.length
	const same = row?.Graded === blobOf(target)
	const unchanged = same && agents > 0 && !stop
	const passed = findings.length > 0 && agents === 0 && !lastReadDue && !stop
	const editedSince = passed && !same
	const closing = !stop && (spent ? !passed || editedSince : editedSince)
	const round = findings.length + reads.filter((r) => r !== ANSWERED).length + 1
	const moved = heldIn(dirname(target.spec))
	const step = stop
		? reads.includes(ANSWERED)
			? NEXT_STOP_AGAIN
			: NEXT_STOP
		: rethinkDue
			? NEXT_RETHINK
			: unchanged
				? NEXT_UNCHANGED
				: closing
					? NEXT_CLOSING
					: !passed
						? `round ${round} may start`
						: waiting.length > 0
							? 'the round passed, and the spec is not ready'
							: 'the review passed: no round is needed'
	const next =
		waiting.length > 0
			? `${step}. It waits for the Council on ${waiting.join(', ')}: name each again in your return, with its two results and the recommendation, and write the answer into the spec when it comes, which a closing read then reads`
			: step
	return {
		file: target.file,
		spec: specFrom(target.root, dirname(resolve(target.root, target.file)), target.spec),
		findings,
		failed,
		limit,
		limitFrom,
		round,
		passed,
		closing,
		grade: findings.length === 0 || row === undefined ? 'all' : gradeOf(target, row),
		unchanged,
		editedSince,
		stop,
		rethinkDue,
		...(row?.Left ? { left: row.Left } : {}),
		...(row?.Judge ? { judge: row.Judge } : {}),
		...(waiting.length === 0 ? {} : { waiting }),
		...(rethinks.length === 0 ? {} : { rethinks }),
		...(rethinkDue && row?.Found ? { found: row.Found } : {}),
		...(moved.length === 0 ? {} : { moved }),
		...(row?.Council ? { council: row.Council } : {}),
		next,
		toAnswer,
		lastReadDue,
		spent,
	}
}

const shown = ({ toAnswer: _a, lastReadDue: _d, spent: _s, ...state }: Standing): Rounds => state

function open(target: Target) {
	const record = loadRecord(target.root, target.file, 'project', 'review')
	const key = specFrom(target.root, dirname(record.path), target.spec)
	const row = record.review.find((r) => r.Spec === key)
	return { record, key, row, state: standing(target, row) }
}

/** UC1: where the spec's review stands, and whether its next round may start. */
export function rounds(target: Target): Rounds {
	return shown(open(target).state)
}

/** What one call writes: the findings of a round, a rethink, an answer that the text stands, or the Council's word. */
export type RoundEntry =
	| { findings: Finding[]; judge: string }
	| Rethink
	| { stands: number; why: string; approvedBy?: string }
	| { council: string; as: (typeof COUNCIL_WORDS)[number] }

/** A text as a cell that lists several keeps it: no `;`, which parts one finding from the next. */
const plain = (text: string): string => text.trim().replace(/;/g, ',')
/** A text as a rethink cell keeps it. */
const line = (text: string): string => text.trim().replaceAll(NEXT_LINE, ' ')
const joined = (by: string, ...parts: (string | undefined)[]): string => parts.filter((p) => p).join(by)

/** E13: refuses a finding that waits for the Council under an ID the spec does not hold open. */
function requireOpen(target: Target, findings: Kept[]): void {
	const open = questionsIn(target, 'open')
	for (const { question } of findings.filter(isCouncils))
		if (!open.has(question))
			throw new Error(
				`${question} is no question the spec holds open: write it under Open questions first, or leave the ID out when the agent answers the finding; nothing was written`,
			)
}

type Open = { key: string; row: Row | undefined; state: Standing }

function roundRow(target: Target, { key, row, state }: Open, entry: { findings: Finding[]; judge: string }): Row {
	if (entry.findings.some((f) => f.text.trim() === '')) throw new Error('a finding says what the judge found')
	if (!namesJudge(entry.judge.trim())) throw new Error("--judge is the model of the round's judge")
	// E4, E5, E9: refused here too, for a round that ran without asking first.
	if (state.stop || state.rethinkDue || state.unchanged) throw new Error(`${state.next}; nothing was written`)
	// E13: the Council's choice to keep a question open answers a finding under it.
	const keptOpen = questionsIn(target, 'kept')
	const findings = entry.findings
		.map((f) => `[${f.label}] ${plain(f.text)}`)
		.map((item) => {
			const f = keptOf(item)
			return isCouncils(f) && keptOpen.has(f.question)
				? `[${f.label}${STANDS}the question is kept open by the Council's choice] ${f.text}`
				: item
		})
	const kept = findings.map(keptOf)
	requireOpen(target, kept)
	const agents = kept.filter(isAgents).length
	// E13: a later round grades only what changed, so what waits from an earlier one stays, unless this one returns it again.
	const again = new Set(kept.filter(isCouncils).map((f) => f.question))
	const left = [...stillWaiting(target, row).filter((item) => !again.has(keptOf(item).question)), ...findings]
	return {
		...row,
		Spec: key,
		...(state.spent
			? { Closing: joined(', ', row?.Closing, String(left.map(keptOf).filter(isToAnswer).length)) }
			: { Findings: [...state.findings, agents].join(', ') }),
		Left: left.join('; '),
		Found: joined('; ', row?.Found, ...findings),
		Limit: `${state.limit} (${state.limitFrom})`,
		Judge: entry.judge,
		// E3: the text this round graded, kept as a git blob, since a round is often not committed.
		Graded: blobOf(target, '-w'),
		...stampOf(repoOf(target)),
	}
}

function rethinkRow({ row, state }: Open, entry: Rethink): Row {
	if (!state.rethinkDue) throw new Error(`a rethink follows each second failed round; ${state.failed} failed so far`)
	if (entry.assumption.trim() === '' || entry.showed.trim() === '')
		throw new Error('a rethink holds the assumption and what its test showed')
	return {
		...row,
		Assumption: joined(NEXT_LINE, row?.Assumption, line(entry.assumption)),
		Showed: joined(NEXT_LINE, row?.Showed, line(entry.showed)),
	}
}

/** E15: the finding is not to answer any more, so the reading that left it counts one less. */
function standsRow({ row, state }: Open, entry: { stands: number; why: string; approvedBy?: string }): Row {
	if (state.stop && !listed(row?.Closing, ',').includes(ANSWERED))
		throw new Error(
			'the review stopped, so what is left is the Council\'s to answer: record its word with --council "<where it said so>" --as answers',
		)
	const items = state.lastReadDue && row?.Closing ? [] : listed(row?.Left, '; ')
	const item = items[entry.stands - 1]
	if (item === undefined) throw new Error(`--stands is the number of a finding in left, 1 to ${items.length}`)
	const finding = keptOf(item)
	if (!isToAnswer(finding)) throw new Error(`finding ${entry.stands} is not to answer: ${item}`)
	if (entry.why.trim() === '') throw new Error('--why says why the text stands')
	const by = entry.approvedBy?.trim()
	if (!by && !(finding.label === 'fault' && isAgents(finding)))
		throw new Error(
			'only a program fault is answered this way by the agent; any other finding is contested, so --approved-by says where the Council ruled that the text stands; nothing was written',
		)
	const why = plain(by ? `${entry.why}, ${by}` : entry.why).replace(/\]/g, ')')
	items[entry.stands - 1] = `[${finding.label ?? 'case'}${STANDS}${why}] ${finding.text}`
	const less = (cell: string | undefined): string => {
		const counts = listed(cell, ',')
		return [...counts.slice(0, -1), Number(counts.at(-1)) - 1].join(', ')
	}
	const next: Row = { ...row, Left: items.join('; ') }
	if (row?.Closing) next.Closing = less(row.Closing)
	else if (isAgents(finding)) next.Findings = less(row?.Findings)
	return next
}

function councilRow(target: Target, { key, row, state }: Open, entry: Extract<RoundEntry, { council: string }>): Row {
	if (state.toAnswer === 0) throw new Error('no review with something left to answer is open for this spec')
	if (entry.council.trim() === '') throw new Error('--council says where the Council said so')
	if (entry.as !== 'answers')
		return {
			Spec: key,
			Left: stillWaiting(target, row).join('; '),
			Council: entry.council,
			...stampOf(repoOf(target)),
		}
	if (!state.stop)
		throw new Error(
			'the review did not stop, so an answer of the Council needs no entry: write it into the spec, and the next reading reads it; nothing was written',
		)
	// The date and the commit stay those of the last reading, which `grade` falls back to (E3).
	return { ...row, Closing: joined(', ', row?.Closing, ANSWERED), Council: entry.council }
}

/** UC2: writes one entry into the spec's review row, and returns where the review then stands. */
export function recordRound(target: Target, entry: RoundEntry): Rounds {
	const { record, ...at } = open(target)
	const next =
		'findings' in entry
			? roundRow(target, at, entry)
			: 'council' in entry
				? councilRow(target, at, entry)
				: 'stands' in entry
					? standsRow(at, entry)
					: rethinkRow(at, entry)
	upsert(record.review, next, 'Spec')
	saveRecord(record)
	return shown(standing(target, next))
}

/** The Council's acceptance of a spec with findings left, as a readiness row's Judge cell says it (E8). */
const ACCEPTED = /; findings left: (.+?); accepted by the Council: (.+)$/

/** E8, read.spec.md E18: the findings left and the decision, when a Judge cell records an acceptance. */
export function acceptance(judge: string): { left: string[]; by: string } | undefined {
	const m = ACCEPTED.exec(judge)
	return m ? { left: (m[1] as string).split(', '), by: m[2] as string } : undefined
}

/**
 * UC3: the Judge cell of the readiness row the review allows. Its last reading left nothing to answer (E7), or the
 * Council accepted what is left, each finding an open question it keeps open (E8). Anything else is refused.
 */
export function judgeCell(
	target: Target,
	judge: string,
	keptOpen: string[],
	accept?: { by: string; left: string[] },
): string {
	const { state, row } = open(target)
	const left = state.toAnswer
	if (acceptance(judge) || judge.includes('accepted by the Council'))
		throw new Error("--judge is the judge's model; the Council's acceptance is given with --accepted-by")
	if (state.findings.length === 0)
		throw new Error('no round of the spec judge is recorded for this spec; nothing was written')
	// E8: a last fix that no judge has read is not accepted either.
	if (state.lastReadDue) throw new Error(`${NEXT_CLOSING}; nothing was written`)
	if (accept === undefined) {
		if (left === 0) {
			if (state.editedSince)
				throw new Error(
					'the spec was edited after the round that passed it; have a judge make the closing read of that edit; nothing was written',
				)
			return judge
		}
		throw new Error(
			`the last reading of the spec judge left ${left} finding(s) to answer; answer them and have the judge read again, or, only when the Council accepted them, give --accepted-by and --left; nothing was written`,
		)
	}
	if (left === 0)
		throw new Error('--accepted-by is for a spec with something left to answer, and the last reading left none')
	if (accept.by.trim() === '') throw new Error('--accepted-by says where the Council accepted the spec')
	if (!readAsItIs(target, row))
		throw new Error(
			'the spec was edited outside its open questions after the last reading, so no judge has read all of it; have a judge read that edit first; nothing was written',
		)
	const ids = [...new Set(accept.left)]
	const missing = ids.filter((id) => !keptOpen.includes(id))
	if (missing.length > 0 || ids.length !== left)
		throw new Error(
			`--left names one open question the Council keeps open for each of the ${left} finding(s) left to answer${missing.length > 0 ? `; not kept open in the spec: ${missing.join(', ')}` : ''}; nothing was written`,
		)
	return `${judge}; findings left: ${ids.join(', ')}; accepted by the Council: ${accept.by}`
}
