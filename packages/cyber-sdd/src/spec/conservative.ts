// Whether a spec change is conservative (conservative.spec.md): parent K11 read over the statements before and after. A pure decision.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname } from 'node:path'
import { read, specFile } from './markdown.js'
import {
	afterId,
	indentOf,
	isAnnotationLine,
	isFieldLine,
	isHeadingStatement,
	isSettled,
	isStatementLine,
	parseStatement,
	readAnnotation,
	statementSpan,
	stateWordOf,
	WEIGHT_ORDER,
	writeAnnotation,
} from './statement.js'

interface Entry {
	id: string
	/** The state word, or undefined when the line names none. */
	state: string | undefined
	/** The statement's text, continuation lines joined and spaces collapsed. A line that does not parse keeps its parenthesis in it, unless that is its bare state. */
	text: string
	/** The annotation line under it, which is not part of its words (E5). `conservative` leaves it out; `statementChanges` of `src/sdd/changes.ts` compares it. */
	annotation: string | undefined
	/** Whether the line parses as a statement; on one that does not, the state word is part of its words, as the spec says. */
	parsed: boolean
	line: number
	/** On a use case's field bullet, its use case's ID. */
	useCase?: string
}

interface Reason {
	edge: string
	id: string
	reason: string
}

/** E12: what a Reconcile still owes after this answer, for the command's output. */
export const NEXT_REVIEW =
	'this answer is not the review: on a Reconcile, a fresh subagent still reviews the consistency and structure of the rung the change touches, whether or not readiness is recorded. Give it the settled statements above the change, such as the parent spec’s, and return, apart from the change, each other spec that breaks one the change broke'

export type Conservative =
	| { decision: 'conservative'; settled: number; reasons: [] }
	| { decision: 'not-conservative'; settled: number; reasons: Reason[] }
	| { decision: 'undecided'; settled: number; reasons: Reason[]; question: string }

const squash = (s: string): string => s.replace(/\s+/g, ' ').trim()

/**
 * The statements of a spec text by ID, use-case headings included (`### **UC1** — …` with its state under it, Q117 O303), and the IDs it
 * labels more than once. A use case's field bullet with a state has no ID and is read under `UC<n> <Field>`
 * (cyber-sdd#314 Q28 O32).
 */
export function entries(text: string): { byId: Map<string, Entry>; twice: string[] } {
	const doc = read(text)
	const byId = new Map<string, Entry>()
	const twice: string[] = []
	const headingAt = new Map(doc.headings.map((h) => [h.line - 1, h]))
	let useCase: string | undefined
	doc.lines.forEach((line, i) => {
		const h = headingAt.get(i)
		if (h) useCase = /^\**(UC\d+)\b/.exec(h.text)?.[1] ?? (h.level <= 3 ? undefined : useCase)
		const heading = isHeadingStatement(doc, i)
		const field = isFieldLine(line)
		if (doc.skip[i] || !(heading || isStatementLine(line) || (field && useCase))) return
		const indent = indentOf(line)
		const span = statementSpan(doc, i)
		const parsed = parseStatement(span.text, span.annotation, span.state?.line)
		// A field bullet's label, which the parse gives as its field, or as its `id` when the line does not parse.
		const label = field ? ((parsed.ok ? parsed.field : parsed.id) as string) : undefined
		// A line that does not parse keeps its parenthesis in its words, unless it is only the state, as the new form writes
		// it: then its words are what follows, as they are when the line parses, so an annotation-only change is no other
		// words (E5); the state word is compared apart for a line that does not parse, so a change to it is other words.
		const unparsed = label ? span.text.replace(new RegExp(`^\\s*[-*+]\\s+${label}\\s*`), '') : afterId(span.text)
		const bare = new RegExp(`^\\((?:${WEIGHT_ORDER.join('|')})\\)\\s*`).exec(unparsed)
		let body = parsed.ok ? parsed.text : bare ? unparsed.slice(bare[0].length) : unparsed
		// The lines nested under it are part of its words; an annotation line is not (E5, parent R280).
		for (let j = span.end; !heading && j < doc.lines.length; j++) {
			const next = doc.lines[j] as string
			if (doc.skip[j] || next.trim() === '' || isStatementLine(next)) break
			if (indentOf(next) <= indent) break
			if (!isAnnotationLine(next)) body += ` ${next}`
		}
		const id = label ? `${useCase} ${label}` : (parsed.id as string)
		// A use case's state stands under its heading (statement.spec.md E24); the old form holds it in the heading.
		const state = parsed.ok
			? parsed.state
			: label
				? /^\(([a-z]+)/.exec(unparsed)?.[1]
				: stateWordOf(span.state?.line ?? line)
		// A field label followed by a parenthesis that names no word is prose, not a field with a state.
		if (label && state === undefined) return
		if (byId.has(id)) twice.push(id)
		byId.set(id, {
			id,
			state,
			text: squash(body),
			annotation: canonical(span.annotation),
			parsed: parsed.ok,
			line: i + 1,
			...(label ? { useCase: useCase as string } : {}),
		})
	})
	return { byId, twice: [...new Set(twice)] }
}

/** The annotation without the keys SDD does not use, so sealing a statement changes nothing of it; as it stands when unreadable. */
function canonical(annotation: string | undefined): string | undefined {
	if (annotation === undefined) return undefined
	const read = readAnnotation(annotation)
	try {
		return read.ok ? writeAnnotation({ ...read.annotation, language: undefined }) : annotation
	} catch {
		return annotation
	}
}

/** Reads K11 for a spec change: every settled statement before keeps its ID, stays settled, and keeps its text. */
export function conservative(before: string, after: string): Conservative {
	const b = entries(before)
	const a = entries(after)
	const notC: Reason[] = []
	const asked: Reason[] = []
	for (const id of [...b.twice, ...a.twice]) {
		asked.push({ edge: 'E8', id, reason: `${id} labels more than one statement, so which one is meant is not known` })
	}
	let settled = 0
	for (const old of b.byId.values()) {
		if (old.state === undefined || !isSettled(old.state)) continue
		settled++
		const now = a.byId.get(old.id)
		if (!now) {
			// A removed use case is named once, by its settled heading, not again for each of its fields.
			const uc = old.useCase === undefined ? undefined : b.byId.get(old.useCase)
			if (uc?.state !== undefined && isSettled(uc.state) && !a.byId.has(uc.id)) continue
			notC.push({ edge: 'E2', id: old.id, reason: `${old.state} ${old.id} is gone` })
		} else if (now.state === undefined || !isSettled(now.state)) {
			notC.push({ edge: 'E3', id: old.id, reason: `${old.state} ${old.id} is ${now.state ?? 'no state'} now` })
		} else if (now.text !== old.text || ((!old.parsed || !now.parsed) && now.state !== old.state)) {
			asked.push({
				edge: 'E5',
				id: old.id,
				reason: `${old.id} keeps its ID with other words; is it the same statement?`,
			})
		}
	}
	if (notC.length > 0) return { decision: 'not-conservative', settled, reasons: notC }
	if (asked.length > 0) {
		return {
			decision: 'undecided',
			settled,
			reasons: asked,
			question: 'Is each statement named here still the same statement (parent R61)?',
		}
	}
	return { decision: 'conservative', settled, reasons: [] }
}

/** The text of a spec file at a revision, read where the file lives. */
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

const spec = (path: string): string => {
	const file = specFile(path)
	if (!file || !existsSync(file)) throw new Error(`no spec at ${path}`)
	return file
}

/** Two spec files, or one spec file against its version at a revision (before is the revision). */
export function conservativeOf(input: { before?: string; after: string; rev?: string }): Conservative {
	const after = spec(input.after)
	if (input.rev !== undefined) return conservative(atRevision(after, input.rev), readFileSync(after, 'utf8'))
	if (input.before === undefined) throw new Error('give the spec before the change, or --before <rev>')
	return conservative(readFileSync(spec(input.before), 'utf8'), readFileSync(after, 'utf8'))
}
