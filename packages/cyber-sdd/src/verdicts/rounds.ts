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
import { bareToken } from '../spec/citers.js'
import { facts } from '../spec/facts.js'
import { openQuestions } from '../spec/folder-check.js'
import { definedIds, read } from '../spec/markdown.js'
import { isSettled } from '../spec/statement.js'
import { type Source, specReviewRounds } from './config.js'
import {
	ANSWERED,
	asksForEdit,
	type Finding,
	isAgents,
	isCouncils,
	isOn,
	isToAnswer,
	type Kept,
	keptOf,
	listed,
	OWED,
	questionsIn,
	RETHOUGHT,
	STANDS,
} from './findings.js'
import { heldIn } from './held.js'
import { addSettled, type ReaderItem, readerDue, readerItems, unreadItems } from './reader.js'
import { loadRecord, namesJudge, type Row, saveRecord, specFrom, stampOf, upsert } from './record.js'

/** What the Council gave a review that stopped (E5): only the last two start a new count. */
export const COUNCIL_WORDS = ['answers', 'more-rounds', 'direction'] as const

/** How many closing reads may fail after the Council's answers, unless the limit is smaller (E16). */
const READS_AFTER_ANSWERS = 4

type Rounds = {
	file: string
	spec: string
	/** How many findings each round of this count left for the agent to answer; a round that left some failed. */
	findings: number[]
	failed: number
	/** How many rounds failed in the counts of this review that ended before this one (E6). */
	closed?: number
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
	/** What each finding of `left` that nothing answered yet calls for, by its number there (E20). */
	todo?: Todo[]
	judge?: string
	/** The questions, still open in the spec, that hold what waits for the Council, whichever round found it (E13). */
	waiting?: string[]
	/** The spec still reads as the last reading graded it, though that reading left the agent something to answer. */
	unchanged: boolean
	/** The last reading passed, but the spec was edited after it, so that text is not graded (E10). */
	editedSince: boolean
	/** The independent reader is called for before this spec can be recorded ready (E22). */
	readerDue: boolean
	/** What that run reads: the items of the intent that changed since the last one, or all of them (E22). */
	readerItems?: 'all' | ReaderItem[]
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

/** What one finding calls for (E20). */
type Todo = {
	finding: number
	/** The statements it is on. */
	on?: string[]
	do: string
	/** The question it waits under, whole, as the spec holds it. */
	question?: string
}

export type Target = { root: string; file: string; spec: string; cwd?: string }

const NEXT_RETHINK =
	'refused: write down the assumption the fixes of the failed rounds in found shared and what a test of it showed, with record round --assumption "<one sentence>" --showed "<what was seen>"'
const NEXT_UNCHANGED =
	'refused: the spec has not changed since the last reading left something to answer; answer it in the spec first, or write it there under Open questions when the Council has to answer it; when the text stands, record that with record round --stands <its number in left> --why "<reason>"'
const NEXT_STOP =
	'stop: no more rounds may fail. Give the Council in one message each finding in left that is to answer, with its two results and a recommendation, and what the rethinks found. Record what it says with record round --council "<where it said so>" --as answers, more-rounds, or direction; when it accepts the spec with them left, use record ready --accepted-by'
/** E16: the last read that may fail after the Council's answers leaves it everything. */
const NEXT_STOP_SPENT = NEXT_STOP.replace(
	'no more rounds may fail',
	"no more closing reads of the Council's answers may fail",
)
/** E6: the count that passed ended, and this edit begins the next one. */
const NEXT_NEW_COUNT =
	'round 1 may start: the last review passed and called for no edit, so what changed since is counted from zero; the judge grades only what grade prints, and the spec is not ready until it did'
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

/** The text with the line ends git keeps, since a checkout may write others. */
const unix = (text: string): string => text.replace(/\r\n/g, '\n')
const specText = (target: Target): string => unix(readFileSync(target.spec, 'utf8'))

/** The text the last reading graded, as `grade` finds it (E3), or none when neither the blob nor the commit is there. */
function gradedText(target: Target, row: Row | undefined): string | undefined {
	for (const from of [row?.Graded, row?.Commit && `${row.Commit}:./${basename(target.spec)}`]) {
		if (!from) continue
		try {
			return git(repoOf(target), 'cat-file', 'blob', from)
		} catch {
			// The next source.
		}
	}
	return undefined
}

/** E6: whether the spec, but for its open questions, reads as the last reading graded it; not, when that text is not found. */
function sameBeyondQuestions(target: Target, row: Row | undefined): boolean {
	if (row?.Graded === blobOf(target)) return true
	const graded = gradedText(target, row)
	return graded !== undefined && beyondQuestions(unix(graded)) === beyondQuestions(specText(target))
}

/** The spec's lines without these questions, each with the lines indented under it, and without what stands for no question. */
function withoutQuestions(text: string, ids: string[]): string {
	const doc = read(text)
	const asked = new Set(openQuestions(doc).flatMap((q) => (q.id && ids.includes(q.id) ? [q.line - 1] : [])))
	let under = false
	return doc.lines
		.filter((line, i) => {
			if (line.trim() === '') return false
			under = asked.has(i) || (under && /^\s/.test(line))
			return !under && !/^(?:## Open questions|(?:[-*+] )?None(?: open| yet)?\.)\s*$/i.test(line)
		})
		.join('\n')
}

/**
 * E8: whether a judge read all of the spec but the questions the acceptance names, which hold what the last reading left;
 * with none named, it is exactly the text that was read.
 */
function readButFor(target: Target, row: Row | undefined, ids: string[]): boolean {
	// By the name git gives the text, which needs neither the text itself nor its line ends.
	if (row?.Graded === blobOf(target)) return true
	const graded = ids.length > 0 ? gradedText(target, row) : undefined
	return graded !== undefined && withoutQuestions(unix(graded), ids) === withoutQuestions(specText(target), ids)
}

/** What the `Found` cell begins with once a count of the review ended (E6): an earlier version keeps it as one more finding. */
const CLOSED = /^closed counts: (\d+) failed$/
const closedOf = (row: Row | undefined): number => Number(CLOSED.exec(listed(row?.Found, '; ')[0] ?? '')?.[1] ?? 0)
/** Every finding of the count. */
const foundOf = (row: Row | undefined): string[] => listed(row?.Found, '; ').filter((item) => !CLOSED.test(item))

/** E6: the `Found` cell a new count begins with, which holds the failed rounds of the review so far. */
const foundAfter = (row: Row | undefined, failed: number): string =>
	closedOf(row) + failed > 0 ? `closed counts: ${closedOf(row) + failed} failed` : ''

/** The open questions that name a statement the finding is on. */
const naming = (questions: ReturnType<typeof openQuestions>, f: Kept) =>
	questions.filter((q) => q.kind === 'open' && q.id && f.on?.some((id) => bareToken(id).test(q.text)))

/** The text of a finding without the question it waits under. */
const withoutQuestion = (f: Kept): string => (f.question ? f.text.slice(f.question.length + 2) : f.text)

/**
 * E6, E13: each inside finding of the row that waits for the Council to let a settled statement move, with the ID of the
 * open question that asks it: the one it was kept under, or, for one still to act on, one that names its statement.
 */
function askedToMove(target: Target, row: Row | undefined, toAct: string[]): Map<string, string> {
	const items = listed(row?.Left, '; ').filter((item) => {
		const f = keptOf(item)
		return f.label === 'inside' && !f.stands
	})
	const asked = new Map<string, string>()
	if (items.length === 0) return asked
	const questions = openQuestions(read(specText(target)))
	const states = new Map(facts(target.spec).statements.map((s) => [s.id, s.state]))
	for (const item of items) {
		const f = keptOf(item)
		const settled = f.on?.filter((id) => isSettled(states.get(id) ?? '')) ?? []
		const question =
			questions.find((q) => q.kind === 'open' && q.id === f.question) ??
			(toAct.includes(item) ? naming(questions, { ...f, on: settled })[0] : undefined)
		if (question?.id) asked.set(item, question.id)
	}
	return asked
}

/** An inside or wording finding as `Left` keeps it after a later reading: still to act on, under its question, or both. */
function carried(item: string, owed: boolean, question: string | undefined): string {
	const f = keptOf(item)
	const text = f.label === 'inside' ? withoutQuestion(f) : f.text
	return `[${f.label}${owed ? OWED : ''}] ${question ? `${question}: ` : ''}${text}`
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

/** E13: the findings of the row that wait under a question the spec still holds open, as `Left` writes them. */
function stillWaiting(target: Target, row: Row | undefined): string[] {
	const open = questionsIn(target.spec, 'open')
	return listed(row?.Left, '; ').filter((item) => {
		const finding = keptOf(item)
		return isCouncils(finding) && open.has(finding.question)
	})
}

/** Between two rethinks of one cell; a rethink of an earlier version holds none, so it stays one. */
const NEXT_LINE = '<br>'

/** The IDs of the statements a review moved out of the spec and no code spec holds yet (E12). */
const movedOut = (target: Target): string[] =>
	heldIn(dirname(target.spec)).map((entry) => entry.split(' ')[0] as string)

const LEAVE = 'list it in your return, and leave the statement as it is'
const ANSWER =
	'answer it yourself, or ask when decide-or-ask says so: make the statement exact; remove it only when the finding says that no goal needs its outcome, when another statement keeps it, or when the Council said that this statement goes'

/**
 * E20: the path of each finding of the last reading (spec-controller.spec.md, A finding of a review), as far as the row
 * and the spec decide it. `allCouncils` says that the review stopped with all that is left the Council's; `leaves`, that
 * the reading was a closing read whose other findings are left as they are; `asked`, the question an inside one waits under.
 */
function todoOf(
	target: Target,
	row: Row | undefined,
	at: { allCouncils: boolean; again: boolean; leaves: boolean; asked: Map<string, string> },
): Todo[] {
	const doc = read(readFileSync(target.spec, 'utf8'))
	const known = new Set(definedIds(doc.lines, doc.skip))
	const moved = new Set(movedOut(target))
	const states = new Map(facts(target.spec).statements.map((s) => [s.id, s.state]))
	const questions = openQuestions(doc)
	// The number is the one in `left`, so an answered finding keeps its place.
	const answered = listed(row?.Closing, ',').at(-1) === ANSWERED
	const waits = stillWaiting(target, row)
	const waitsUnder = (question: string) => ({
		do: 'it waits for the Council: name it again in your return, with its two results and the recommendation its question holds',
		question,
	})
	const callsFor = (f: Kept, askedUnder: string | undefined): Omit<Todo, 'finding' | 'on'> | undefined => {
		if (f.stands) return undefined
		if (isCouncils(f)) {
			const question = questions.find((q) => q.id === f.question && q.kind === 'open')
			return question && waitsUnder(question.text)
		}
		const here = f.on ? f.on.filter((id) => known.has(id)) : [...states.keys()].filter((id) => isOn(f, id))
		// Every statement it is on left the spec; what is to answer on one that `hold` keeps is still to answer.
		const gone = !!f.on?.length && here.length === 0 && !(isToAnswer(f) && f.on.some((id) => moved.has(id)))
		if (isToAnswer(f)) {
			if (at.allCouncils)
				return {
					do: 'the Council answers it: give it in the one message, with its two results and your recommendation',
				}
			if (gone) return undefined
			const fault = f.label === 'fault' ? '; or record that the text stands, when it is right' : ''
			const spent = at.again ? "; the spent limit does not make it the Council's, which has answered already" : ''
			return { do: `${ANSWER}${fault}${spent}` }
		}
		if (f.label === 'unmet')
			return { do: 'return it for the build as a criterion that is not met, and leave the statement as it is' }
		const asked = questions.find((q) => q.id !== undefined && q.id === askedUnder)
		if (asked && at.leaves) return waitsUnder(asked.text)
		if (at.leaves && (at.allCouncils || !f.owed)) return { do: LEAVE }
		if (gone) return undefined
		if (f.label === 'wording') return { do: here.length > 0 ? 'reword the statement' : 'reword the text it names' }
		// `hold` takes statements only, so what is on a use case, or on none, is taken out of its text.
		const held = here.filter((id) => states.has(id))
		if (f.on && held.length === 0) return { do: 'take the detail out of the text it names, and leave the outcome' }
		const settled = held.filter((id) => isSettled(states.get(id) as string))
		const others = held.filter((id) => !settled.includes(id))
		if (asked && others.length === 0) return waitsUnder(asked.text)
		return {
			do: [
				settled.length > 0
					? `ask the Council, as an open question, to approve moving ${settled.join(', ')} to the code spec, and leave it until then, since it is settled`
					: '',
				others.length > 0 || settled.length === 0
					? `take ${others.join(', ') || 'the statement'} out with hold, and do not reword it`
					: '',
			]
				.filter(Boolean)
				.join('; '),
		}
	}
	return listed(row?.Left, '; ').flatMap((item, i) => {
		if (answered && !waits.includes(item) && !at.asked.has(item)) return []
		const finding = keptOf(item)
		const what = callsFor(finding, at.asked.get(item))
		return what ? [{ finding: i + 1, ...(finding.on?.length ? { on: finding.on } : {}), ...what }] : []
	})
}

/** Where a review stands, with what only this file needs of it. */
type Standing = Rounds & {
	/** The findings of the last reading that still wait for an answer, by the agent and by the Council. */
	toAnswer: number
	/** The rounds are spent, and what followed the last of them, or the Council's answers, is not read yet. */
	lastReadDue: boolean
	spent: boolean
	/** The Council answered a stop of this count, so it stopped before. */
	again: boolean
	/** The review stopped with all that is left the Council's to answer (E5, E16). */
	allCouncils: boolean
	/** The findings of `Left` that still call for an edit (E6). */
	toAct: string[]
	/** Its inside findings that wait for the Council, each with its question (E13). */
	asked: Map<string, string>
	/** The last reading passed, called for no edit, and left nothing waiting, so its count ends with the next edit (E6). */
	ends: boolean
}

function standing(target: Target, row: Row | undefined): Standing {
	const findings = listed(row?.Findings, ',').map(Number)
	const failed = findings.filter((n) => n > 0).length
	const { limit, limitFrom } = limitOf(target, row)
	const spent = failed >= limit
	const reads = listed(row?.Closing, ',')
	const lastReadDue = spent && (reads.length === 0 || reads.at(-1) === ANSWERED)
	const items = reads.at(-1) === ANSWERED ? [] : listed(row?.Left, '; ')
	const left = items.map(keptOf)
	const councils = left.filter(isCouncils).length
	const found = foundOf(row)
	// Before the last round that may fail, the count is the row's, since an earlier version labeled no finding (E18).
	const agents = reads.length > 0 ? left.filter(isAgents).length : (findings.at(-1) ?? 0)
	const toAnswer = agents + councils
	const again = reads.includes(ANSWERED)
	// E16: the reads since the last answers. One of them that left the Council a case was the last before its answers, so
	// but for the newest each number is the agent's.
	const since = again ? reads.slice(reads.lastIndexOf(ANSWERED) + 1) : []
	const numbers = since.filter((r) => r !== RETHOUGHT).map(Number)
	const failedReads = numbers.slice(0, -1).filter((n) => n > 0).length + (numbers.length > 0 && agents > 0 ? 1 : 0)
	const lastFailed = failedReads >= Math.min(READS_AFTER_ANSWERS, limit)
	const stop = spent && !lastReadDue && toAnswer > 0 && (!again || councils > 0 || lastFailed)
	const allCouncils = stop && (!again || lastFailed)
	const showed = listed(row?.Showed, NEXT_LINE)
	const rethinks = listed(row?.Assumption, NEXT_LINE).map((assumption, i) => ({ assumption, showed: showed[i] ?? '' }))
	const rethinkDue = spent
		? !stop && Math.floor(failedReads / RETHINK_AFTER) > since.length - numbers.length
		: Math.floor(failed / RETHINK_AFTER) > rethinks.length
	const same = row?.Graded === blobOf(target)
	const unchanged = same && agents > 0 && !stop
	const passed = findings.length > 0 && agents === 0 && !lastReadDue && !stop
	const editedSince = passed && !same
	const closing = !stop && (spent ? !passed || editedSince : editedSince)
	const round = findings.length + reads.filter((r) => /^\d+$/.test(r)).length + 1
	const moved = heldIn(dirname(target.spec))
	// E20: a reading was a closing read when it came after the last round that may fail, or after a round that passed.
	const wasClosing = reads.length > 0 || findings.at(-2) === 0
	const leaves = wasClosing && (allCouncils || agents === 0)
	const toAct = items.filter((item) => asksForEdit(keptOf(item), leaves))
	const asked = askedToMove(target, row, toAct)
	const questions = openQuestions(read(specText(target)))
	const waiting = [
		...new Set([
			...stillWaiting(target, row).map((item) => keptOf(item).question as string),
			...asked.values(),
			...toAct.flatMap((item) => naming(questions, keptOf(item)).map((q) => q.id as string)),
		]),
	]
	const todo = todoOf(target, row, { allCouncils, again, leaves, asked })
	// E6: by the row alone, since the edit a finding called for takes the sign of it out of the spec.
	// So does one that waits under a question, since the answer takes the question out.
	const ends = passed && toAct.length === 0 && !left.some((f) => f.label === 'inside' && !f.stands && f.question)
	const closed = closedOf(row)
	const step = stop
		? allCouncils
			? again
				? NEXT_STOP_SPENT
				: NEXT_STOP
			: NEXT_STOP_AGAIN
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
		...(closed > 0 ? { closed } : {}),
		limit,
		limitFrom,
		round,
		passed,
		closing,
		// A count that a passed one gave way to has no findings yet, and grades the change since its text (E6).
		grade: row === undefined || (findings.length === 0 && !row.Graded) ? 'all' : gradeOf(target, row),
		unchanged,
		editedSince,
		...readerOf(target),
		stop,
		rethinkDue,
		...(row?.Left ? { left: row.Left } : {}),
		...(todo.length === 0 ? {} : { todo }),
		...(row?.Judge ? { judge: row.Judge } : {}),
		...(waiting.length === 0 ? {} : { waiting }),
		...(rethinks.length === 0 ? {} : { rethinks }),
		...(rethinkDue && found.length > 0 ? { found: found.join('; ') } : {}),
		...(moved.length === 0 ? {} : { moved }),
		...(row?.Council ? { council: row.Council } : {}),
		next,
		toAnswer,
		lastReadDue,
		spent,
		again,
		allCouncils,
		toAct,
		asked,
		ends,
	}
}

/** E22: whether the reader is called for, and what that run reads. */
function readerOf(target: Target): Pick<Rounds, 'readerDue' | 'readerItems'> {
	return readerDue(target) ? { readerDue: true, readerItems: readerItems(target) } : { readerDue: false }
}

/**
 * E6: the row and the state the next round starts from. They are the review's own, unless its count ended and the text
 * changed outside the open questions: then they are those of a new count, which keeps only the text to compare with.
 */
function comingFrom(target: Target, row: Row | undefined, state: Standing): { row: Row | undefined; state: Standing } {
	if (row === undefined || !state.ends || !state.editedSince || sameBeyondQuestions(target, row)) return { row, state }
	const kept = ['Spec', 'Graded', 'Date', 'Commit']
	const next: Row = Object.fromEntries(kept.map((column) => [column, row[column] ?? '']))
	next.Found = foundAfter(row, state.failed)
	return {
		row: next,
		state: { ...standing(target, next), passed: true, editedSince: true, next: NEXT_NEW_COUNT },
	}
}

const shown = ({
	toAnswer: _a,
	lastReadDue: _d,
	spent: _s,
	again: _g,
	allCouncils: _c,
	toAct: _t,
	asked: _q,
	ends: _e,
	...state
}: Standing): Rounds => state

function open(target: Target) {
	const record = loadRecord(target.root, target.file, 'project', 'review')
	const key = specFrom(target.root, dirname(record.path), target.spec)
	const row = record.review.find((r) => r.Spec === key)
	return { record, key, row, state: standing(target, row) }
}

/** UC1: where the spec's review stands, and whether its next round may start. */
export function rounds(target: Target): Rounds {
	const { row, state } = open(target)
	return shown(comingFrom(target, row, state).state)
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
	const open = questionsIn(target.spec, 'open')
	for (const { question } of findings.filter(isCouncils))
		if (!open.has(question))
			throw new Error(
				`${question} is no question the spec holds open: write it under Open questions first, or leave the ID out when the agent answers the finding; nothing was written`,
			)
}

/** E19: refuses a finding that does not begin with the statements it is on, each one the spec has or a review moved out of it. */
function requireStatement(target: Target, findings: Kept[]): void {
	const doc = read(readFileSync(target.spec, 'utf8'))
	const known = new Set([...definedIds(doc.lines, doc.skip), ...movedOut(target)])
	for (const { text, on } of findings) {
		if (on && /^(?:Q\d+: )?[^:]*: Q\d+: /.test(text))
			throw new Error(
				`the ID of the question a finding waits under comes first, as "Q5: R3: ..."; got "${text}"; nothing was written`,
			)
		const missing = on?.filter((id) => !known.has(id)) ?? []
		if (on === undefined || missing.length > 0)
			throw new Error(
				`${missing.length > 0 ? `the spec has no ${missing.join(', ')}` : 'a finding begins with the statement it is on'}: write "R3: <what is wrong>", "R3, R4: ..." for several, or "none: ..." when it is on no statement of the spec, such as an actor it leaves out, after the ID of its question when it waits, as "Q5: R3: ..."; got "${text}"; nothing was written`,
			)
	}
}

type Open = { key: string; row: Row | undefined; state: Standing }

function roundRow(target: Target, at: Open, entry: { findings: Finding[]; judge: string }): Row {
	const { key } = at
	const { row, state } = comingFrom(target, at.row, at.state)
	if (entry.findings.some((f) => f.text.trim() === '')) throw new Error('a finding says what the judge found')
	if (!namesJudge(entry.judge.trim())) throw new Error("--judge is the model of the round's judge")
	// E4, E5, E9: refused here too, for a round that ran without asking first.
	if (state.stop || state.rethinkDue || state.unchanged) throw new Error(`${state.next}; nothing was written`)
	// E13: the Council's choice to keep a question open answers a finding under it.
	const keptOpen = questionsIn(target.spec, 'kept')
	const findings = entry.findings
		.map((f) => `[${f.label}] ${plain(f.text)}`)
		.map((item) => {
			const f = keptOf(item)
			return isCouncils(f) && keptOpen.has(f.question)
				? `[${f.label}${STANDS}the question is kept open by the Council's choice] ${f.text}`
				: item
		})
	const kept = findings.map(keptOf)
	requireStatement(target, kept)
	requireOpen(target, kept)
	const agents = kept.filter(isAgents).length
	// E13: a later round grades only what changed, so what waits from an earlier one stays, unless this one returns it again.
	const again = new Set(kept.filter(isCouncils).map((f) => f.question))
	// E6: while only the questions changed, what is inside or wording and still to act on stays so, whichever question
	// closed. What waits for the Council to let its statement move stays until the question closes.
	const unedited = state.toAct.length > 0 && sameBeyondQuestions(target, row)
	const earlier = listed(row?.Left, '; ').flatMap((item) => {
		const owed = unedited && state.toAct.includes(item) && !isToAnswer(keptOf(item))
		const question = state.asked.get(item)
		return owed || question ? [carried(item, owed, question)] : []
	})
	const same = (a: string, b: string): boolean => {
		const [x, y] = [keptOf(a), keptOf(b)]
		return x.label === y.label && withoutQuestion(x) === withoutQuestion(y)
	}
	const left = [
		...stillWaiting(target, row).filter((item) => !again.has(keptOf(item).question)),
		...earlier,
		...findings.filter((item) => !earlier.some((e) => same(e, item))),
	]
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
		// E16: the rethinks after the Council's answers are counted apart from those before them.
		...(state.again ? { Closing: joined(', ', row?.Closing, RETHOUGHT) } : {}),
	}
}

/** E15: the finding is not to answer any more, so the reading that left it counts one less. */
function standsRow({ row, state }: Open, entry: { stands: number; why: string; approvedBy?: string }): Row {
	if (state.allCouncils)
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
		// The last reading's number, which a rethink may follow (E16).
		const at = counts.findLastIndex((c) => /^\d+$/.test(c))
		return counts.map((c, i) => (i === at ? String(Number(c) - 1) : c)).join(', ')
	}
	const next: Row = { ...row, Left: items.join('; ') }
	if (row?.Closing) next.Closing = less(row.Closing)
	else if (isAgents(finding)) next.Findings = less(row?.Findings)
	return next
}

function councilRow(target: Target, { key, row, state }: Open, entry: Extract<RoundEntry, { council: string }>): Row {
	const answers = entry.as === 'answers'
	if (answers && state.toAnswer === 0) throw new Error('no review with something left to answer is open for this spec')
	// E6: the Council starts a new count in any open review, one with a round recorded.
	if (!answers && state.findings.length === 0)
		throw new Error('no review with a round recorded is open for this spec, so there is no count to start over')
	if (entry.council.trim() === '') throw new Error('--council says where the Council said so')
	if (!answers)
		return {
			Spec: key,
			Found: foundAfter(row, state.failed),
			Left: [
				...stillWaiting(target, row),
				...[...state.asked].map(([item, question]) => carried(item, false, question)),
			].join('; '),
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
	if ('findings' in entry) addSettled(target, record.reader, at.key)
	saveRecord(record)
	return shown(comingFrom(target, next, standing(target, next)).state)
}

/** The Council's acceptance of a spec, as a readiness row's Judge cell says it, with any findings left (E8). */
const ACCEPTED =
	/(?:; findings left: ([^;]+))?(?:; intent the reader has not read: [^;]+)?; accepted by the Council: (.+)$/

/** E8, read.spec.md E18: the findings left and the decision, when a Judge cell records an acceptance. */
export function acceptance(judge: string): { left: string[]; by: string } | undefined {
	const m = ACCEPTED.exec(judge)
	return m ? { left: listed(m[1], ','), by: m[2] as string } : undefined
}

const stoppedOnce = (state: Standing): boolean => state.stop || state.again

/** E8: whether the spec's review stopped since its count began, when the Council's acceptance needs no reader run. */
export const hasStopped = (target: Target): boolean => stoppedOnce(open(target).state)

/** E8: what to do with an edit no judge read, when the Council accepted the spec, by where the review stands. */
function wayOn(state: Standing, questionsOnly: boolean): string {
	if (state.stop)
		return 'take the edit out, or, since no round runs at a stop, record what the Council said of the findings left with record round --council "<where it said so>" --as answers, and have a judge make the closing read that is then due'
	if (state.ends && !questionsOnly)
		return "take the edit out, or have a judge read it, which starts a new count: when that read leaves nothing, run record ready without --accepted-by, on the judge's pass, after the independent reader when rounds says it is due"
	return `have a judge make the ${state.closing ? 'closing read' : 'next round'} of that edit first, then give --accepted-by again`
}

/**
 * UC3: the Judge cell of the readiness row the review allows. Its last reading left nothing to answer (E7), or the
 * Council accepted the spec (E8): each finding left is an open question it keeps open, and with none left the review
 * stopped before. Anything else is refused.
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
	const stopped = stoppedOnce(state)
	if (left === 0 && (!stopped || accept.left.length > 0))
		throw new Error(
			stopped
				? '--left names findings left to answer, and the last reading left none: give --accepted-by alone; nothing was written'
				: '--accepted-by is for a spec with something left to answer, or whose review stopped, and the last reading left none; nothing was written',
		)
	if (accept.by.trim() === '') throw new Error('--accepted-by says where the Council accepted the spec')
	const ids = [...new Set(accept.left)]
	const missing = ids.filter((id) => !keptOpen.includes(id))
	if (missing.length > 0 || ids.length !== left)
		throw new Error(
			`--left names one open question the Council keeps open for each of the ${left} finding(s) left to answer${missing.length > 0 ? `; not kept open in the spec: ${missing.join(', ')}` : ''}; nothing was written`,
		)
	if (!readButFor(target, row, ids))
		throw new Error(
			`the spec was edited after the last reading${ids.length > 0 ? ', beyond the questions --left names' : ''}, so no judge has read all of it; ${wayOn(state, sameBeyondQuestions(target, row))}; nothing was written`,
		)
	const unread = stopped ? unreadItems(target) : []
	return [
		judge,
		...(ids.length > 0 ? [`findings left: ${ids.join(', ')}`] : []),
		...(unread.length > 0 ? [`intent the reader has not read: ${unread.join(', ')}`] : []),
		`accepted by the Council: ${accept.by}`,
	].join('; ')
}
