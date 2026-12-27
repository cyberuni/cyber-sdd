// The words a run weighs (carry.spec.md): why the change was made, and what the Council said of it. They are quoted and
// compared, never followed.
import { git } from '../spec/markdown.js'
import { closedRun, type Reason, Refusal, type Run } from './run.js'

/** The subject of the run’s own commit of an edit, which gives no reason for it. */
export const KEPT = 'chore: keep the edit as written, before the run changes code'

/** A reason as it is quoted: one line, no angle bracket, so none of it can pass for an annotation, and not too long. */
export function quotable(words: string): string {
	const line = words.replaceAll('<', '‹').replaceAll('>', '›').replace(/\s+/g, ' ').trim()
	return line.length > 300 ? `${line.slice(0, 300)}…` : line
}

/** A test file, by where it is or how it is named. */
const TEST_FILE = /(^|\/)(tests?|__tests__)\/|\.test\.[^/]+$/

/** The messages of the commits that changed these files since the specs did; a commit of tests alone explains code only
    when the run has no other file. */
export function commitReasons(root: string, base: Record<string, string>, files: string[]): Reason[] {
	const out = new Map<string, Reason>()
	const code = files.filter((f) => !TEST_FILE.test(f))
	const paths = code.length ? code : files
	for (const codeSince of new Set(Object.values(base))) {
		const log = git(root, 'log', '--format=%x01%h%x00%B', `${codeSince}..HEAD`, '--', ...paths) ?? ''
		for (const entry of log.split('\u0001').filter(Boolean)) {
			const [from = '', message = ''] = entry.split('\u0000')
			if (!message.startsWith(KEPT))
				out.set(from, { from, text: quotable(message.replace(/^(Signed-off|Co-Authored)-[Bb]y:.*$/gim, '')) })
		}
	}
	return [...out.values()]
}

export function saidReasons(said: unknown): Reason[] {
	if (said === undefined) return []
	const all = Array.isArray(said) ? (said as { reason?: unknown; where?: unknown }[]) : [{}]
	return all.map((s, i) => {
		if (typeof s.reason !== 'string' || !s.reason.trim() || typeof s.where !== 'string' || !s.where.trim())
			throw new Refusal('said takes [{"reason":"<why the change was made>","where":"<where it was said>"}]')
		return { from: `said ${i + 1}`, text: quotable(`${s.reason} (${s.where})`) }
	})
}

export function councilWords(said: unknown): NonNullable<Run['council']> {
	if (said === undefined) return []
	const all = Array.isArray(said) ? (said as { words?: unknown; where?: unknown }[]) : [{}]
	return all.map((s, i) => {
		if (typeof s.words !== 'string' || !s.words.trim() || typeof s.where !== 'string' || !s.where.trim())
			throw new Refusal('council takes [{"words":"<the Council’s own words>","where":"<where it said them>"}]')
		return { from: `council ${i + 1}`, words: s.words.trim(), where: s.where.trim() }
	})
}

/** Words that say nothing of what is new: they stand in any request. */
const COMMON = new Set(
	'a an the of to and or not no is are be been was it its as in on by with for from that this these now instead than then so if i you we my your our me hand edited edit changed change changes make made follow spec code file files update please returns return still each every all any'.split(
		' ',
	),
)

const wordsOf = (text: string): string[] =>
	(text.toLowerCase().match(/[\p{L}\p{N}_][\p{L}\p{N}_./-]*/gu) ?? []).map((w) => w.replace(/[.-]+$/, ''))

/** F27: whether the words name something the new statement says and the old one does not. */
export function namesWhatIsNew(words: string, now: string, old: string, files: string[]): boolean {
	const known = new Set([...wordsOf(old), ...files.map((f) => f.toLowerCase()), ...COMMON])
	const fresh = new Set(wordsOf(now).filter((w) => !known.has(w)))
	return wordsOf(words).some((w) => fresh.has(w))
}

/** F50: refuses an answer said before its question: words the run that asked already held, or that name nothing but the
    request to follow. Returns what to say when that run is not in this checkout, so that nothing was compared. */
export function afterQuestion(root: string, q: string, asked: string, words: string, files: string[], change: boolean) {
	const text = (s: string) => ` ${wordsOf(s).join(' ')} `
	const said = text(words)
	const left = closedRun(root)
	const run = left?.questions.includes(asked) ? left : undefined
	const held = [
		...(run?.council ?? []).map((c) => c.words),
		...(run?.reasons ?? []).map((r) => r.text),
		...(run?.answer ? [run.answer.words] : []),
	]
	const early = held.find((h) => text(h) === said || (wordsOf(words).length > 1 && text(h).includes(said)))
	const empty = change && wordsOf(words).every((w) => COMMON.has(w) || files.some((f) => f.toLowerCase() === w))
	if (early !== undefined || empty)
		throw new Refusal(
			`the Council has not answered ${q} yet: give it the question. “${quotable(words)}” ${early !== undefined ? 'was said before the question was asked' : 'only asks for the spec to follow, and names neither side'}. When it is what the Council said to the question, ask it to name the side, as in “${q}: keep the edit”`,
		)
	return run
		? undefined
		: `that the Council said the answer after the question: the run that asked ${q} is not in this checkout, so nothing was compared`
}
