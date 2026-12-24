// The one-pass migration of every spec into the statement form of parent R199 (migrate.spec.md): each statement line
// `- <ID> (<state>[, <source>]...) <text>` becomes `- **<ID>** (<state>) <text>` with its `ail` annotation under it, and
// its old parenthesis, whole, goes to its record entry (parent R292). It is the only code that reads the old form.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { SKIPPED } from './files.js'
import { ID, isAnnotationComment, read } from './markdown.js'
import { entryHeadings, isRecordPath, recordFileOf, recordSource, sectionHeading } from './record.js'
import { DECISION } from './reference.js'
import { isBareId, makeResolver, specFiles } from './resolve.js'
import {
	closeOf,
	FIELDS,
	isFieldLine,
	isSettled,
	isState,
	isStatementLine,
	lowestWeight,
	optedIn,
	statementSpan,
	withOptIn,
	writeAnnotation,
} from './statement.js'
import { ROOT_SECTIONS } from './validate.js'
import { type Edit, WriteFailure, writeEdits } from './write.js'

const LIFECYCLE = ['approved', 'directed', 'tentative', 'induced', 'assumed', 'retired']

/** A line, a fixture, or a file the migration cannot map (E2), with its file relative to the root and its reason. */
interface Unmapped {
	file: string
	line?: number
	reason: string
	/**
	 * What a mapping does to the listing: `refused` is a value parent R289 refuses, which stays listed even when the
	 * Council confirmed the mapping; `no-source` is an induced statement left with none, which any source clears;
	 * `file-name` is a file name that resolves to none or several files, and `states` a line that holds a settled state
	 * besides the one it opens with, which only a confirmed mapping clears (E33). Any other listing stays until its line is fixed.
	 */
	kind?: 'refused' | 'no-source' | 'file-name' | 'states'
}

export interface Migration {
	root: string
	/** Whether files were written: never on a dry run, nor while anything is listed (E2, E3). */
	written: boolean
	unmapped: Unmapped[]
	/**
	 * The sources the script left out of an annotation for an agent to map from the words of the old text (E32): an item
	 * that does not resolve. They hold no write back, unless the statement is settled, which is also in `unmapped`.
	 */
	worklist: { file: string; line: number; id: string; state: string; item: string; reason: string }[]
	/** The counts of what was, or on a dry run would be, written. */
	files: number
	statements: number
	/** The list items marked retired that are deleted (E10). */
	removed: number
	records: number
}

export interface Options {
	dryRun?: boolean
	/** The day of the run, `YYYY-MM-DD`, which opens each record entry (E24). */
	date?: string
	/** For a test of E23: write files through this, which may throw partway. */
	write?: (path: string, text: string) => void
	/** What an agent mapped from the worklist, and the Council confirmed or not (E33). */
	mappings?: Mapping[]
}

/**
 * One statement's judgment mapping (E33), found by its file and its line. Its items are put through the criterion
 * validator like any other (E32). A `confirmed` mapping is one the Council confirmed, so a settled statement it
 * covers, or an induced one it gives a source, is not listed again; an empty one confirms that the old
 * parenthesis stays in the record only.
 */
export interface Mapping {
	file: string
	line: number
	from?: string[]
	serves?: string[]
	why?: string
	/** A state the Council gave the statement in place of its own, such as `assumed` for an induced one with no source. */
	state?: string
	confirmed?: boolean
}

/** Splits at a separator outside double quotes, backticks, brackets, and parentheses. */
function splitTop(s: string, sep: string): string[] {
	const out: string[] = []
	let depth = 0
	let quoted = false
	let code = false
	let cur = ''
	for (const c of s) {
		if (c === '"' && !code) quoted = !quoted
		else if (c === '`' && !quoted) code = !code
		else if (!quoted && !code && (c === '(' || c === '[')) depth++
		else if (!quoted && !code && (c === ')' || c === ']')) depth--
		if (c === sep && depth === 0 && !quoted && !code) {
			out.push(cur.trim())
			cur = ''
		} else cur += c
	}
	out.push(cur.trim())
	return out.filter((p) => p !== '')
}

/**
 * The index of the first colon outside quotes, backticks, brackets, and parentheses, or -1. A reason colon is one a
 * space or the end follows (cyber-sdd#289 F60), so `check:trace` is a name and not a reason.
 */
function topColon(s: string): number {
	let depth = 0
	let quoted = false
	let code = false
	for (let i = 0; i < s.length; i++) {
		const c = s[i]
		if (c === '"' && !code) quoted = !quoted
		else if (c === '`' && !quoted) code = !code
		else if (!quoted && !code && (c === '(' || c === '[')) depth++
		else if (!quoted && !code && (c === ')' || c === ']')) depth--
		else if (c === ':' && depth === 0 && !quoted && !code && (i + 1 === s.length || /\s/.test(s[i + 1] as string)))
			return i
	}
	return -1
}

const squash = (s: string): string => s.replace(/\s+/g, ' ').trim()
const DATE = /\b\d{4}-\d{2}-\d{2}\b/
const ID_TOKEN = new RegExp(`^(?:${ID}|${DECISION}|[A-Z]{1,3}\\*)$`)
const ISSUE = /^[A-Za-z0-9_.-]+[#!]\d+$/
const FILE_NAME = /^[\w.@*-]+\.(?:md|ts|mts|mjs|js|json|ya?ml|feature|diff|sh|txt)$/
/**
 * Words that carry no source of their own (E5 to E7): the function words and the verbs of a provenance, and who made
 * the change. They join or introduce the IDs, paths, and references a source cites; with none of those, a source made
 * of them alone, with the Council, a date, or a quote, adds no item.
 */
const CONNECTIVE = new Set(
	(
		'a an and as at by for from in into of on or out the to was with its it which ' +
		'revised revises revise confirmed placed directed induced moved split renumbered added renamed refines refined ' +
		'amends amended modeled read approved sharpened kept decision decisions agent fix evidence ' +
		"council council’s council's"
	).split(' '),
)

/** The `docs/adr/` folder at or above a folder, where an `ADR-NNNN` name resolves (E5). */
function adrFolder(from: string): string | undefined {
	for (let dir = resolve(from); ; dir = dirname(dir)) {
		const adr = join(dir, 'docs', 'adr')
		if (existsSync(adr) && statSync(adr).isDirectory()) return adr
		if (dirname(dir) === dir) return undefined
	}
}

/** The files under a folder with a given name, `node_modules` and the like left out. */
function filesNamed(dir: string, name: string): string[] {
	const out: string[] = []
	const walk = (d: string) => {
		for (const e of readdirSync(d, { withFileTypes: true })) {
			if (SKIPPED.has(e.name)) continue
			const p = join(d, e.name)
			if (e.isDirectory()) walk(p)
			else if (e.name === name) out.push(p)
		}
	}
	walk(dir)
	return out
}

/** A path as a spec file's folder sees it, with forward slashes. */
const relPath = (here: string, p: string): string => relative(here, p).split('\\').join('/')

type Kind = 'from' | 'serves'
interface Item {
	values: string[]
	problem?: string
	/** The qualifier a run of IDs carried, which covers the bare IDs that follow it up to the next item or `;` (E28). */
	qualifier?: string
	/** The source named the Council with a date and no ID, so its only value is `Council <date>` (E7). */
	councilDate?: boolean
}

/** The path of a file as an item keeps it: relative to the package root (E34, cyber-sdd#289 Q110 O276). */
function rootPath(p: string, here: string, root: string): string {
	if (existsSync(resolve(root, p))) return relPath(root, resolve(root, p))
	if (existsSync(resolve(here, p))) return relPath(root, resolve(here, p))
	return p
}

/** A path as a source keeps (E5): a backticked or bare file path, or a file name, without its backticks. */
function pathOf(token: string): string | undefined {
	const bare = token.replace(/^`|`$/g, '')
	if (bare.includes(' ')) return undefined
	if (/^[\w.@*-]*\/[\w./@*-]*$/.test(bare) && /[\w*]/.test(bare)) return bare
	if (FILE_NAME.test(bare)) return bare
	return undefined
}

/**
 * Maps one source of the old form, an item between commas (E5 to E7), to the values it keeps. `here` is the folder of
 * the spec, `root` the root, where a bare file name must resolve.
 */
function mapSource(source: string, here: string, root: string): Item {
	let text = source.trim()
	// A Markdown link: to a file, its bare path; to an issue or pull request, its reference as written (E5).
	// Any other external link becomes its bare URL (E5).
	text = text.replace(/\[([^\]]*)\]\(([^)\s]+)\)/g, (_, label: string, target: string) => {
		if (/^https?:/.test(target)) {
			if (ISSUE.test(label.replace(/`/g, '')) && /\/(issues|pull|merge_requests)\/\d+/.test(target))
				return ` ${label.replace(/`/g, '')} `
			return ` ${target} `
		}
		// A link is read from its file's folder (cyber-sdd#289 Q110 O276).
		const file = target.split('#')[0] as string
		return ` \`${file ? relPath(root, resolve(here, file)) : label}\` `
	})
	// An ADR name becomes the path of its record under `docs/adr/`, from the spec's folder (E5).
	let adrProblem: string | undefined
	text = text.replace(/\bADR-(\d{4})\b/g, (name: string, n: string) => {
		const adr = adrFolder(here)
		const file = adr && readdirSync(adr).find((f) => f.startsWith(`${n}-`) && f.endsWith('.md'))
		if (!adr || !file) {
			adrProblem = `an ADR with no record under docs/adr/: ${name}`
			return ' '
		}
		return ` ${relPath(root, join(adr, file))} `
	})
	if (adrProblem) return { values: [], problem: adrProblem }
	// A quote is in the record entry only (E6).
	text = text.replace(/"[^"]*"?/g, ' ')
	const date = DATE.exec(text)?.[0]
	text = text.replace(new RegExp(DATE.source, 'g'), ' ')
	text = text.replace(/\bagent choice accepted\b/gi, ' ')
	// `round 16` names a review round: it is not a source, and its finding stays (J), as a decision does (E5).
	text = text.replace(/\bround \d+\b/g, ' ')
	// A session of the Council, as an eval fixture names it, is the Council (E7).
	const council = /\bthe Council\b|\bCouncil\b|\bsession\b/.test(text)
	text = text.replace(/\b(?:the )?Council(?:['’]s)?/g, ' ')
	const tokens = (text.match(/`[^`]*`|\S+/g) ?? []).map((t) => t.replace(/^[,;:(]+|[,.;:)]+$/g, '')).filter(Boolean)
	const kinds = tokens.map((t) => {
		if (ID_TOKEN.test(t)) return 'id'
		if (/^[0-9a-f]{7,40}$/.test(t) && /[a-f]/.test(t)) return 'commit'
		if (ISSUE.test(t)) return 'issue'
		if (/^https?:\/\//.test(t)) return 'url'
		if (pathOf(t) !== undefined) return 'path'
		if (CONNECTIVE.has(t.toLowerCase())) return 'connective'
		return 'word'
	})
	// A source with no ID, no path, and no link is the Council with its date, or is in the record entry only (E7).
	if (!kinds.some((k) => k === 'id' || k === 'issue' || k === 'path' || k === 'url' || k === 'commit'))
		return council && date ? { values: [`Council ${date}`], councilDate: true } : { values: [] }
	// A skill a source names, where a bare file name may resolve (E5).
	const skills = tokens
		.map((t) => t.replace(/^`|`$/g, ''))
		.filter((t) => /^[\w-]+$/.test(t) && existsSync(join(root, 'skills', t, 'SKILL.md')))
	const values: string[] = []
	let lastQualifier: string | undefined
	let i = 0
	while (i < tokens.length) {
		const k = kinds[i]
		if (k === 'connective') {
			i++
			continue
		}
		if (k === 'url' || k === 'commit') {
			values.push(tokens[i] as string)
			i++
			continue
		}
		// A run of IDs, with a range's `to` inside it: one item as written (E5, E9).
		const ids = (from: number): number => {
			let j = from
			while (j < tokens.length && (kinds[j] === 'id' || (tokens[j] === 'to' && kinds[j + 1] === 'id' && j > from))) j++
			return j
		}
		if (k === 'id') {
			const end = ids(i)
			values.push(tokens.slice(i, end).join(' '))
			i = end
			continue
		}
		// A qualifier (a path, an issue, or words) followed by IDs: it stays on each ID it covers (E5, E28, parent R294).
		let j = i
		while (j < tokens.length && (kinds[j] === 'word' || kinds[j] === 'path' || kinds[j] === 'issue')) j++
		if (j < tokens.length && kinds[j] === 'id') {
			const end = ids(j)
			// A path or an issue next to the IDs qualifies them alone; a run of words qualifies them as a whole, except
			// `parent`, which stands alone before them, so a phrase written before it is history, in the record (E28).
			const near = tokens[j - 1] as string
			const qualifier = kinds[j - 1] === 'word' && near !== 'parent' ? tokens.slice(i, j).join(' ') : near
			const run = tokens.slice(j, end)
			if (DECISION_FORM.test(run[0] as string)) values.push(`${qualifier} ${run.join(' ')}`)
			else {
				// Each ID, with its range, takes the qualifier (E28).
				for (let x = 0; x < run.length; x++) {
					const unit =
						run[x + 1] === 'to' && run[x + 2] !== undefined ? run.slice(x, x + 3).join(' ') : (run[x] as string)
					values.push(`${qualifier} ${unit}`)
					x += unit.split(' ').length - 1
				}
				lastQualifier = qualifier
			}
			i = end
			continue
		}
		// No ID follows: each path is kept as its path, each issue as written, and the words go to the record (E5).
		for (let x = i; x < j; x++) {
			const t = tokens[x] as string
			if (kinds[x] === 'issue') values.push(t)
			else if (kinds[x] === 'path') {
				const p = pathOf(t) as string
				if (!p.includes('/') && !existsSync(resolve(here, p)) && !existsSync(resolve(root, p))) {
					// A file name the source qualifies by a skill: its path when exactly one file of that name is in the skill's folder.
					const found = [...new Set(skills.flatMap((skill) => filesNamed(join(root, 'skills', skill), p)))]
					if (found.length !== 1) return { values: [], problem: `${NO_PATH}: ${squash(source)}` }
					values.push(relPath(root, found[0] as string))
				} else values.push(rootPath(p, here, root))
			}
		}
		i = j === i ? i + 1 : j
	}
	return { values, ...(lastQualifier !== undefined ? { qualifier: lastQualifier } : {}) }
}

interface Mapped {
	from: string[]
	serves: string[]
	why?: string
	problems: string[]
	/** The problems that are values parent R289 refuses, which a Council confirmation does not clear (E33). */
	refused: string[]
}

/** The start of the problem of a file name that resolves to none or several files (E5, E33). */
const NO_PATH = 'a file name with no path that resolves'
const DECISION_FORM = new RegExp(`^${DECISION}$`)
const DECISION_TOKEN = new RegExp(`\\b${DECISION}\\b`)

/**
 * Maps the inside of an old parenthesis after its state (E4 to E11). `id` is the statement's ID, or undefined on a field
 * bullet or a line with no ID. `field` says it is a use case's field bullet, whose bare `G` and `A` IDs E9 reads as
 * `sdd.serves`; it is true when `id` is undefined, and false for a line with no ID, whose bare IDs stay in `sdd.from`.
 */
export function mapParenthesis(
	state: string,
	after: string,
	id: string | undefined,
	here: string,
	root: string,
	field: boolean = id === undefined,
): Mapped {
	const out: Mapped = { from: [], serves: [], problems: [], refused: [] }
	const rest = after.trim()
	if (rest === '') return out
	const servesBare = (v: string): boolean =>
		(id !== undefined && /^G\d+$/.test(id) && /^A\d+(\.\d+)?$/.test(v)) ||
		((field || (id !== undefined && /^UC\d+\.\d+/.test(id))) && /^[GA]\d+(\.\d+)?$/.test(v))
	const bareGoals: string[] = []
	const groups = splitTop(rest, ';')
	for (const raw of groups) {
		let group = raw
		if (/^was\b/.test(group)) break // a `was:` trail runs to the end, in the record only (E6)
		if (/^amended by\b/.test(group)) continue // an `amended by` list is in the record only (E6)
		const colon = topColon(group)
		if (colon >= 0) {
			const reason = group.slice(colon + 1).trim()
			const before = group.slice(0, colon)
			// A reason of an assumed or induced statement goes to sdd.why (E11); on any other state it is in the record only.
			if ((state === 'assumed' || state === 'induced') && !/\bwas\s*$/.test(before) && reason !== '') {
				if (out.why !== undefined) out.problems.push(`a second reason after a colon: ${reason}`)
				else if (reason.includes(';')) {
					out.problems.push(`a reason that holds a semicolon: ${squash(reason)}`)
					out.refused.push(`a reason that holds a semicolon: ${squash(reason)}`)
				} else out.why = reason.replace(/\s+/g, ' ')
			}
			group = before
		}
		let kind: Kind | undefined
		if (/^serves\s/.test(group)) {
			kind = 'serves'
			group = group.slice('serves'.length)
		} else if (/^from\s/.test(group)) {
			kind = 'from'
			group = group.slice('from'.length)
		}
		const sources: string[] = []
		for (const source of splitTop(group, ',')) {
			if (/^was\b/.test(source)) break
			sources.push(source.replace(/^and\s+/, ''))
		}
		// A qualifier covers each bare ID that follows it, up to the next item that is not a bare ID, or the `;` (E28).
		let covering: string | undefined
		sources.forEach((source, n) => {
			let k = kind
			// `replaces X` and `revises X` are history, in the record entry only (E6).
			if (/^(?:replaces|revises)\s/.test(source)) {
				covering = undefined
				return
			}
			const prefix = /^(serves|(?:induced\s+)?from)\s+(.*)$/.exec(source)
			let text = source
			if (prefix) {
				k = prefix[1] === 'serves' ? 'serves' : 'from'
				text = prefix[2] as string
			}
			const item = mapSource(text, here, root)
			if (item.problem) {
				out.problems.push(item.problem)
				covering = undefined
				return
			}
			// `Council <date>` only when no decision follows before the next Council or agent phrase or the `;` (E7).
			if (item.councilDate) {
				let decided = false
				for (const later of sources.slice(n + 1)) {
					if (/\b(?:Council|agent)\b/.test(later)) break
					if (DECISION_TOKEN.test(later)) {
						decided = true
						break
					}
				}
				if (decided) item.values = []
			}
			if (item.qualifier !== undefined) covering = item.qualifier
			else if (!(item.values.length === 1 && isBareId(item.values[0] as string))) covering = undefined
			for (let v of item.values) {
				if (covering !== undefined && item.qualifier === undefined && isBareId(v)) v = `${covering} ${v}`
				const bare = k === undefined && servesBare(v)
				if (bare && /^G\d+$/.test(v)) bareGoals.push(v)
				const list = k === 'serves' || bare ? out.serves : out.from
				if (v.includes(';')) {
					out.problems.push(`a value that holds a semicolon: ${squash(v)}`)
					out.refused.push(`a value that holds a semicolon: ${squash(v)}`)
				} else if (!list.includes(v)) list.push(v) // the same item twice is one item; the record keeps both
			}
		})
	}
	// An induced line whose only cited IDs are goals has them as its sources, so it is not left with none (E9); the
	// statements it serves by an explicit `serves` stay in sdd.serves.
	if (state === 'induced' && out.from.length === 0 && bareGoals.length > 0) {
		out.from = bareGoals
		out.serves = out.serves.filter((v) => !bareGoals.includes(v))
	}
	return out
}

interface Statement {
	file: string
	/** 0-based index of the first line, and of the line after the last line of text. */
	at: number
	end: number
	kind: 'id' | 'field' | 'bare'
	id: string | undefined
	field: string | undefined
	useCase: string | undefined
	/** The title of the nearest heading above a line with no ID (E29). */
	section: string | undefined
	state: string
	/** The old parenthesis, whole, joined onto one line, and each state folded in from the text (E30). */
	paren: string
	inline: string[]
	/** The first words of the line, which tell the lines of one section's entry apart (E29). */
	snippet: string
	/** The lines that replace the statement's lines from `at` to `end`. */
	head: string[]
	indent: string
	mapped: Mapped
	/** The paragraphs that the removal of an ID this statement cited adds to its entry (E22). */
	extra: string[]
}

interface Removal {
	at: number
	end: number
	id: string | undefined
}

interface FileWork {
	file: string
	text: string
	statements: Statement[]
	/** The list items marked retired, which the migration deletes (E10). */
	removals: Removal[]
	/** A use case heading that takes a state from its stateful field bullets (E31), by its UC ID. */
	headings: { at: number; uc: string; states: string[] }[]
	/** True when it has a statement and no opt-in yet (E14). */
	optIn: boolean
}

const STATE_PAREN = /^\((approved|directed|tentative|induced|assumed)(?=[\s,;)])/

/** Each parenthesis in a text that opens with a state (E30), outside backticks. */
function inlineStates(text: string): { start: number; end: number; inside: string; state: string }[] {
	const out: { start: number; end: number; inside: string; state: string }[] = []
	let code = false
	for (let i = 0; i < text.length; i++) {
		const c = text[i]
		if (c === '`') code = !code
		if (code || c !== '(') continue
		const m = STATE_PAREN.exec(text.slice(i))
		if (!m) continue
		const close = closeOf(text, i)
		if (close < 0) continue
		out.push({ start: i, end: close + 1, inside: text.slice(i + 1, close), state: m[1] as string })
		i = close
	}
	return out
}

/** The text with the given spans removed, with the spaces around each, and a line left empty, closed up (E30). */
function without(text: string, spans: { start: number; end: number }[]): string {
	let out = text
	for (const sp of [...spans].sort((a, b) => b.start - a.start)) {
		let ws = sp.start
		let b = sp.end
		while (ws > 0 && (out[ws - 1] === ' ' || out[ws - 1] === '\t')) ws--
		const atLineStart = ws === 0 || out[ws - 1] === '\n'
		if (atLineStart) {
			while (b < out.length && (out[b] === ' ' || out[b] === '\t')) b++
			// A line of continuation keeps its indent; one that starts with punctuation joins the line before it.
			if (ws > 0 && /[.,;:]/.test(out[b] ?? '')) out = out.slice(0, ws - 1) + out.slice(b)
			else out = out.slice(0, sp.start) + out.slice(b)
		} else out = out.slice(0, ws) + out.slice(b)
	}
	return out.replace(/\n[ \t]*\n/g, '\n').replace(/[ \t]+\n/g, '\n')
}

/** The state and the sources of an old parenthesis whose inside is given: `induced from G2` reads as `induced, from G2` (E19). */
function splitState(inside: string): { state: string; after: string } | undefined {
	const state = /^[a-z]+/.exec(inside)?.[0] ?? ''
	if (!LIFECYCLE.includes(state)) return undefined
	const sep = inside[state.length]
	if (sep === undefined || sep === ')') return { state, after: '' }
	if (sep === ',' || sep === ';') return { state, after: inside.slice(state.length + 1) }
	if (/^\s+from\s/.test(inside.slice(state.length))) return { state, after: inside.slice(state.length).trim() }
	return undefined
}

const LIST_ITEM = /^(\s*)([-*+]|\d+\.)\s+(.*)$/

/** A label that starts as an ID does, in bold, in backticks, or bare, before a parenthesis that opens with a state (E54). */
const NEAR_LABEL = new RegExp(
	`^(?:\\*\\*|\`)?([A-Z]{1,3}\\d[\\w.-]*?)\\.?(?:\\*\\*|\`)?:?\\s*\\((?:${LIFECYCLE.join('|')})(?=[\\s,;)])`,
)
/** Bold text that opens with an ID, then a period or a colon (E54): `**K1. Aspect.**`. */
const BOLD_TITLE = new RegExp(`^\\*\\*(${ID})[.:](?=\\s|\\*\\*)`)

/** Why a list item whose label is close to an ID is not mapped (E54), or undefined when it is not one. */
function nearLabel(body: string, migrated: boolean): string | undefined {
	const near = NEAR_LABEL.exec(body)
	if (near) return `${near[1]} is not the ID of a statement as written; write it as \`- <ID> (<state>) <text>\``
	const title = BOLD_TITLE.exec(body)
	// An open question carries no state, and a decision or a finding is no statement: their labels stay as they are.
	if (!title || DECISION_FORM.test(title[1] as string)) return undefined
	if (migrated && inlineStates(body).length === 0) return undefined
	return `${title[1]} is in bold together with other text, so it is not read as an ID; write it as \`- ${title[1]} (<state>) <text>\``
}

/** The end, as the index of the line after the last, of the list item at line `i` and what is nested under it. */
function itemEnd(lines: string[], skip: boolean[], i: number): number {
	const indent = (lines[i] as string).search(/\S/)
	let j = i + 1
	let end = j
	for (; j < lines.length; j++) {
		const l = lines[j] as string
		if (l.trim() === '') continue
		if (skip[j] || l.search(/\S/) <= indent) break
		end = j + 1
	}
	return end
}

/** What a mapping does to the listing of a problem of an old parenthesis (E33). */
function problemKind(mapped: Mapped, problem: string): Unmapped['kind'] {
	if (mapped.refused.includes(problem)) return 'refused'
	return problem.startsWith(NO_PATH) ? 'file-name' : undefined
}

/** Reads one spec file: each statement still in the old form, and each line it cannot map. */
function readFile(file: string, root: string, unmapped: Unmapped[]): FileWork {
	const text = readFileSync(file, 'utf8')
	const doc = read(text)
	const rel = relative(root, file)
	const work: FileWork = { file, text, statements: [], removals: [], headings: [], optIn: false }
	let useCase: string | undefined
	let heading: string | undefined
	let extState: string | undefined
	let extFrom: string[] = []
	let any = false
	const headingAt = new Map(doc.headings.map((h) => [h.line - 1, h]))
	const covered = new Set<number>()
	const migrated = optedIn(doc)
	for (let i = 0; i < doc.lines.length; i++) {
		const h = headingAt.get(i)
		if (h) {
			heading = h.text
			useCase = /^(UC\d+)\b/.exec(h.text)?.[1] ?? (h.level <= 3 ? undefined : useCase)
			extState = undefined
			extFrom = []
			const uc = /^#{3}\s+(UC\d+)\s+—\s/.exec(doc.lines[i] as string)
			if (uc && !doc.skip[i]) work.headings.push({ at: i, uc: uc[1] as string, states: [] })
			continue
		}
		if (doc.skip[i] || covered.has(i)) continue
		const line = doc.lines[i] as string
		const list = (reason: string, kind?: Unmapped['kind']) =>
			unmapped.push({ file: rel, line: i + 1, reason, ...(kind ? { kind } : {}) })
		const mark = (to: number) => {
			for (let j = i; j < to; j++) covered.add(j)
		}
		// A list item marked retired, with or without an ID, is deleted with what is nested under it (E10).
		const ret = /^(\s*)[-*+]\s+(?:(\S+)\s+)?\(retired(?=[\s,;)])/.exec(line)
		if (ret && (ret[2] === undefined || new RegExp(`^${ID}$`).test(ret[2]))) {
			const end = itemEnd(doc.lines, doc.skip, i)
			work.removals.push({ at: i, end, id: ret[2] })
			mark(end)
			continue
		}
		const isId = isStatementLine(line)
		const isField = isFieldLine(line)
		if (isId || isField) {
			any = true
			const span = statementSpan(doc, i)
			if (span.annotation !== undefined) {
				mark(span.end)
				continue // already in the new form (E16)
			}
			const m = new RegExp(`^(\\s*)([-*+]\\s+)(${ID}|${FIELDS.join('|')})(?=\\s|:\\s|$)`).exec(line)
			if (!m) {
				// a line in the bold form with no annotation under it is no old form: the check of the spec names it (statement.spec.md E14)
				mark(span.end)
				continue
			}
			const indent = m[1] as string
			const label = m[3] as string
			const id = isId ? label : undefined
			const last = span.end - 1
			const joined = doc.lines.slice(i, last + 1).join('\n')
			const rest = joined.slice((m[0] as string).length)
			mark(span.end)
			let state: string
			let after: string
			let paren = ''
			let afterText: string
			if (!rest.startsWith(' (')) {
				// An extension with no state of its own takes its Extensions bullet's state (E31).
				if (id !== undefined && /^UC\d+\.\d+$/.test(id) && extState !== undefined && rest.trim() !== '') {
					state = extState
					after = ''
					afterText = rest.replace(/^:/, '').replace(/^(?=\S)/, ' ')
				} else {
					list(`${label} has no parenthesized state, so it is in neither form`)
					continue
				}
			} else {
				const close = closeOf(rest)
				if (close < 0) {
					list(`${label} opens a parenthesis it never closes`)
					continue
				}
				const inside = rest.slice(2, close)
				const split = splitState(inside)
				if (!split) {
					const word = /^[a-z]+/.exec(inside)?.[0] ?? ''
					list(
						LIFECYCLE.includes(word)
							? `${label}: the state ${word} is followed by words with no comma: (${inside.replace(/\s+/g, ' ')})`
							: `${label}: "${inside.slice(0, 40)}" does not start with a state`,
					)
					continue
				}
				if (rest.slice(close + 1).trim() === '') {
					list(`${label} has no text after its parenthesis`)
					continue
				}
				state = split.state
				after = split.after
				paren = `(${inside.replace(/\s*\n\s*/g, ' ')})`
				afterText = rest.slice(close + 1)
			}
			const mapped = mapParenthesis(state, after, id, dirname(file), root)
			// An extension with no state takes the sources of its Extensions bullet along with its state (E36).
			if (paren === '') for (const v of extFrom) if (!mapped.from.includes(v)) mapped.from.push(v)
			// A state written inside the text folds into the statement (E30).
			const found = inlineStates(afterText)
			const inline: string[] = []
			for (const f of found) {
				const split = splitState(f.inside)
				if (!split) continue
				const m2 = mapParenthesis(split.state, split.after, id, dirname(file), root)
				for (const p of m2.problems) mapped.problems.push(p)
				mapped.refused.push(...m2.refused)
				for (const v of m2.from) if (!mapped.from.includes(v)) mapped.from.push(v)
				for (const v of m2.serves) if (!mapped.serves.includes(v)) mapped.serves.push(v)
				inline.push(`(${f.inside.replace(/\s*\n\s*/g, ' ')})`)
				if (isSettled(split.state) && !isSettled(state))
					list(`${label}: the text holds a ${split.state} state and the statement is ${state}`, 'states')
			}
			afterText = found.length > 0 ? without(afterText, found).replace(/\s+$/, '') : afterText
			for (const p of mapped.problems) list(`${label}: ${p}`, problemKind(mapped, p))
			if (state === 'induced' && mapped.from.length === 0 && mapped.problems.length === 0)
				list(`${label} is induced, and no source of it is left for sdd.from`, 'no-source')
			if (id === undefined && useCase === undefined) list(`the field bullet ${label} is under no use case heading`)
			if (id === undefined) {
				if (label === 'Extensions') {
					extState = state
					extFrom = [...mapped.from]
				}
				const uc = work.headings.find((x) => x.uc === useCase)
				if (uc) uc.states.push(state)
			}
			work.statements.push({
				file,
				at: i,
				end: span.end,
				kind: id === undefined ? 'field' : 'id',
				id,
				field: id === undefined ? label : undefined,
				useCase,
				section: undefined,
				state,
				paren,
				inline,
				snippet: '',
				// The old separator, a colon after the state, is dropped: the form is `- **<ID>** (<state>) <text>` (statement.spec.md E27).
				head: `${indent}${m[2] as string}${id !== undefined ? `**${label}**` : label} (${state})${afterText.replace(/^:(?=\s*\S)/, '')}`.split(
					'\n',
				),
				indent: `${indent}${' '.repeat((m[2] as string).length)}`,
				mapped,
				extra: [],
			})
			continue
		}
		// A line with a state and no ID: a list item or a paragraph holding a state in a parenthesis (E29).
		if (doc.lines[i]?.trim() === '' || /^(\||>|#|<!--)/.test(line.trim())) continue
		const item = LIST_ITEM.exec(line)
		let end: number
		if (item) {
			// The item's own lines, not what is nested under it (E29).
			const span = statementSpan(doc, i)
			if (span.annotation !== undefined) {
				mark(span.end)
				continue
			}
			end = span.end
			const near = nearLabel(item[3] as string, migrated)
			if (near !== undefined) {
				mark(end)
				list(near)
				continue
			}
		} else if (line.startsWith(' ') || line.startsWith('\t')) continue
		else {
			end = i + 1
			while (end < doc.lines.length) {
				const next = doc.lines[end] as string
				if (
					doc.skip[end] ||
					next.trim() === '' ||
					/^(#|\||>|\s*([-*+]|\d+\.)\s)/.test(next) ||
					isAnnotationComment(next)
				)
					break
				end++
			}
		}
		// A line with an annotation under it is already in the new form (E16).
		if (end < doc.lines.length && isAnnotationComment(doc.lines[end] as string)) {
			mark(end + 1)
			continue
		}
		const block = doc.lines.slice(i, end).join('\n')
		const bodyStart = item ? (item[1] as string).length + (item[2] as string).length + 1 : 0
		const prefix = block.slice(0, bodyStart)
		const body = block.slice(bodyStart)
		const found = inlineStates(body)
		mark(end)
		if (found.length === 0) continue
		any = true
		const parts = found.map((f) => ({ ...f, split: splitState(f.inside) }))
		if (parts.some((p) => !p.split)) {
			list(
				`a line holds a parenthesis that opens with a state and goes on in words with no comma: (${(parts.find((p) => !p.split) as { inside: string }).inside.slice(0, 50)})`,
			)
			continue
		}
		const states = parts.map((p) => (p.split as { state: string }).state)
		const low = lowestWeight(states) as string
		for (const p of parts)
			if (
				isSettled((p.split as { state: string }).state) &&
				(p.split as { state: string }).state !== low &&
				!isSettled(low)
			)
				list(`a line with no ID holds a ${(p.split as { state: string }).state} state and opens with ${low}`, 'states')
		const mapped: Mapped = { from: [], serves: [], problems: [], refused: [] }
		for (const p of parts) {
			const sp = p.split as { state: string; after: string }
			const m2 = mapParenthesis(sp.state, sp.after, undefined, dirname(file), root, false)
			mapped.problems.push(...m2.problems)
			mapped.refused.push(...m2.refused)
			for (const v of m2.from) if (!mapped.from.includes(v)) mapped.from.push(v)
			for (const v of m2.serves) if (!mapped.serves.includes(v)) mapped.serves.push(v)
			if (m2.why !== undefined && mapped.why === undefined) mapped.why = m2.why
		}
		for (const p of mapped.problems) list(`a line with no ID: ${p}`, problemKind(mapped, p))
		if (heading === undefined)
			list('a line with a state and no ID stands above the first heading, so it has no section for its record entry')
		if (low === 'induced' && mapped.from.length === 0 && mapped.problems.length === 0)
			list('a line with no ID is induced, and no source of it is left for sdd.from', 'no-source')
		const stripped = without(body, found).replace(/^\s+/, '').replace(/\s+$/, '')
		const paren = parts.map((p) => `(${p.inside.replace(/\s*\n\s*/g, ' ')})`)
		work.statements.push({
			file,
			at: i,
			end,
			kind: 'bare',
			id: undefined,
			field: undefined,
			useCase: undefined,
			section: heading,
			state: low,
			paren: paren[0] as string,
			inline: paren.slice(1),
			snippet: stripped.replace(/\s+/g, ' ').split(' ').slice(0, 8).join(' '),
			head: `${prefix}(${low}) ${stripped}`.split('\n'),
			indent: item ? ' '.repeat(bodyStart) : '',
			mapped,
			extra: [],
		})
	}
	work.optIn = (any || work.headings.some((x) => x.states.length > 0)) && !optedIn(doc)
	if (work.optIn) {
		// A file whose front matter cannot take the key is listed now, as any line the migration cannot map is (E2).
		try {
			withOptIn(text)
		} catch (e) {
			unmapped.push({ file: rel, reason: `cannot be opted in: ${(e as Error).message}` })
		}
	}
	return work
}

/** The sources of an induced use case heading: those of its induced field bullets, once each, as the state comes from them (E35). */
function headingSources(work: FileWork, uc: string): string[] {
	const out: string[] = []
	for (const s of work.statements)
		if (s.kind === 'field' && s.useCase === uc && s.state === 'induced')
			for (const v of s.mapped.from) if (!out.includes(v)) out.push(v)
	return out
}

/** The `##` headings of a record file. */
function entriesOf(text: string): Set<string> {
	return new Set(entryHeadings(text))
}

const REMOVED = '\u0000removed\u0000'

/** Whether a section title is one the spec's form requires, so a deletion that empties it leaves its heading (E10, cyber-sdd#289 Q125 O315). */
function isRequiredSection(title: string): boolean {
	const t = title.toLowerCase()
	return ROOT_SECTIONS.some((w) => w.toLowerCase() === t)
}

/** The rewritten text of a file: each old-form statement as its line and annotation (E4), the opt-in (E14), and the deletions (E10). */
function rewrite(work: FileWork): string {
	const lines = work.text.split('\n')
	const skip = read(work.text).skip
	type Edit = { at: number; end: number; lines: string[] }
	const edits: Edit[] = []
	for (const s of work.statements) {
		const annotation = writeAnnotation({
			from: s.mapped.from,
			serves: s.mapped.serves,
			why: s.mapped.why,
		})
		// A list item that holds a nested item or a table takes its annotation as its last line, after them, which is where
		// `ail` reads it from (E37); any other statement takes it right under its text.
		const item = /^\s*([-*+]|\d+\.)\s/.test(lines[s.at] as string)
		const tail = item ? itemEnd(lines, skip, s.at) : s.end
		if (tail > s.end) {
			edits.push({ at: s.at, end: s.end, lines: s.head })
			edits.push({ at: tail, end: tail, lines: [`${s.indent}${annotation}`] })
		} else edits.push({ at: s.at, end: s.end, lines: [...s.head, `${s.indent}${annotation}`] })
	}
	for (const r of work.removals) edits.push({ at: r.at, end: r.end, lines: [REMOVED] })
	for (const h of work.headings) {
		const low = lowestWeight(h.states)
		if (low === undefined) continue
		const m = /^(#{3}\s+)(UC\d+)(\s+—\s.*)$/.exec(lines[h.at] as string)
		if (m)
			edits.push({
				at: h.at,
				end: h.at + 1,
				lines: [
					`${m[1]}**${m[2]}** (${low})${m[3]}`,
					'',
					writeAnnotation({ from: low === 'induced' ? headingSources(work, h.uc) : [] }),
				],
			})
	}
	for (const e of edits.sort((a, b) => b.at - a.at || b.end - a.end)) lines.splice(e.at, e.end - e.at, ...e.lines)
	if (work.removals.length > 0) tidy(lines)
	const out = lines.join('\n')
	return work.optIn ? withOptIn(out) : out
}

/**
 * Closes up after the deletions (E10): a lead-in line that ended in a colon and now has nothing under it, then a heading
 * the deletions left with nothing under it that the spec's form does not require, each with the blank line that stood
 * after it. Only the blank lines the deletions leave double are closed, and nothing inside a fence is read as a heading.
 */
function tidy(lines: string[]): void {
	const headings = () => new Map(read(lines.join('\n')).headings.map((h) => [h.line - 1, h]))
	const blank = (l: string | undefined): boolean => l !== undefined && l.trim() === ''
	// The headings a deletion touched, by position and not by text, so another heading with the same text, empty already, stays.
	// `touched` runs alongside `lines`: whatever leaves one leaves the other.
	let touched: boolean[] = []
	const cut = (at: number, count = 1): void => {
		lines.splice(at, count)
		touched.splice(at, count)
	}
	// A gap the deletion left: the blank line before `at` and the one at it close up to one.
	const closeGap = (at: number): void => {
		if (at > 0 && blank(lines[at - 1]) && blank(lines[at])) cut(at)
	}
	const sites: number[] = []
	const above = headings()
	const kept: string[] = []
	const at = new Map<number, number>() // a line's place before the deletions, to its place after them
	const touchedAbove: number[] = []
	for (let i = 0; i < lines.length; ) {
		if (lines[i] !== REMOVED) {
			kept.push(lines[i] as string)
			at.set(i, kept.length - 1)
			i++
			continue
		}
		for (let k = i - 1; k >= 0; k--) {
			const h = above.get(k)
			if (h) {
				touchedAbove.push(k)
				break
			}
		}
		let end = i
		while (lines[end] === REMOVED) end++
		sites.push(kept.length)
		// A blank line before the deletions and one after them close up to one.
		i = blank(kept[kept.length - 1]) && blank(lines[end]) ? end + 1 : end
	}
	lines.splice(0, lines.length, ...kept)
	touched = kept.map(() => false)
	for (const k of touchedAbove) touched[at.get(k) as number] = true
	// A lead-in: the nearest non-blank line above a deletion ends in a colon and nothing is listed or nested after it (E10).
	const headingAt = headings()
	for (const site of [...new Set(sites)].reverse()) {
		let k = site - 1
		while (k >= 0 && blank(lines[k])) k--
		let n = site
		while (n < lines.length && blank(lines[n])) n++
		const next = lines[n]
		const followed = next !== undefined && /^\s+\S|^\s*([-*+]|\d+\.)\s/.test(next)
		if (k >= 0 && /:\s*$/.test(lines[k] as string) && !headingAt.has(k) && !followed) {
			cut(k)
			closeGap(k)
		}
	}
	// A heading with nothing under it, up to the next heading of its level or above, goes unless the spec requires it.
	for (let again = true; again; ) {
		again = false
		const hs = headings()
		for (let i = 0; i < lines.length; i++) {
			const h = hs.get(i)
			if (!h || h.level < 2) continue
			let j = i + 1
			while (j < lines.length && blank(lines[j])) j++
			const nxt = hs.get(j)
			const empty = j >= lines.length || (nxt !== undefined && nxt.level <= h.level)
			if (!empty || !touched[i] || isRequiredSection(h.text)) continue
			cut(i, j - i)
			// The heading above it, which may now be empty in its turn, is touched too.
			for (let k = i - 1; k >= 0; k--) {
				const up = hs.get(k)
				if (up && up.level < h.level) {
					touched[k] = true
					break
				}
			}
			again = true
			break
		}
	}
}

/**
 * The fixtures under `skills/*\/evals/**` that are not spec files but hold a statement line in the old form (E20), to
 * be fixed by hand.
 */
function fixtures(root: string, specs: Set<string>): Unmapped[] {
	const out: Unmapped[] = []
	const old = new RegExp(`- (?:${ID}|${FIELDS.join('|')}) \\((?:${LIFECYCLE.join('|')})[,;]`)
	const walk = (dir: string, inEvals: boolean) => {
		for (const e of readdirSync(dir, { withFileTypes: true })) {
			if (SKIPPED.has(e.name)) continue
			const p = join(dir, e.name)
			if (e.isDirectory()) walk(p, inEvals || e.name === 'evals')
			else if (inEvals && !specs.has(p) && !isRecordPath(root, relative(root, p))) {
				let text: string
				try {
					text = readFileSync(p, 'utf8')
				} catch {
					continue
				}
				const n = text.split('\n').findIndex((l) => old.test(l))
				if (n >= 0)
					out.push({
						file: relative(root, p),
						line: n + 1,
						reason: 'a fixture that is not a spec file holds a statement in the old form; fix it by hand',
					})
			}
		}
	}
	const skills = join(root, 'skills')
	if (existsSync(skills)) walk(skills, false)
	return out
}

/** Whether an item of `sdd.from` or `sdd.serves` cites a removed ID (E22): bare in its own file, or qualified by a file that held it. */
function citesRemoved(item: string, citing: string, removed: Map<string, Set<string>>): string | undefined {
	const q = /^(`[^`]+`|\S+) ([A-Z]{1,3}\d[\w.-]*)$/.exec(item)
	if (!q) return removed.get(citing)?.has(item) ? item : undefined
	const qual = (q[1] as string).replace(/`/g, '')
	for (const [file, ids] of removed) {
		if (!ids.has(q[2] as string)) continue
		const posix = file.split('\\').join('/')
		const hit =
			qual === 'parent'
				? /(^|\/)\.agents\/spec\/(README|realization)\.md$/.test(posix) && file !== citing
				: posix === qual ||
					posix.endsWith(`/${qual}`) ||
					(!qual.includes('/') && (basename(file) === qual || basename(file) === `${qual}.spec.md`))
		if (hit) return q[2]
	}
	return undefined
}

/**
 * A bare `R<n>` that a code spec cites and does not define is its parent's (E28, cyber-sdd#289 Q143 O357): it is
 * `parent R<n>` when the parent defines it, or when the run removes it there, so E22 drops it. Any other item is as it was.
 */
function parentsId(
	item: string,
	citing: string,
	own: ReadonlySet<string | undefined>,
	resolves: (item: string) => boolean,
	removed: Map<string, Set<string>>,
): string {
	if (!citing.endsWith('.spec.md') || !/^R\d+$/.test(item) || own.has(item)) return item
	const lifted = `parent ${item}`
	return resolves(lifted) || citesRemoved(lifted, citing, removed) !== undefined ? lifted : item
}

/** Runs the migration over a root (UC1, UC2): lists what it cannot map, and writes nothing while anything is listed. */
export function migrate(rootPath: string, opts: Options = {}): Migration {
	const root = resolve(rootPath)
	const result: Migration = {
		root,
		written: false,
		unmapped: [],
		worklist: [],
		files: 0,
		statements: 0,
		removed: 0,
		records: 0,
	}
	if (!existsSync(root) || !statSync(root).isDirectory()) return result // E27
	const files = specFiles(root)
	const works: FileWork[] = []
	for (const file of files) {
		try {
			works.push(readFile(file, root, result.unmapped))
		} catch (e) {
			result.unmapped.push({ file: relative(root, file), reason: `cannot be read: ${(e as Error).message}` })
		}
	}
	result.unmapped.push(...fixtures(root, new Set(files)))
	// The IDs the migration removes with their retired items (E10), and every citation of one dropped (E22).
	const removed = new Map<string, Set<string>>()
	for (const w of works)
		for (const r of w.removals) if (r.id) removed.set(w.file, (removed.get(w.file) ?? new Set()).add(r.id))
	result.removed = works.reduce((n, w) => n + w.removals.length, 0)
	const resolver = makeResolver(root, removed)
	const byPlace = new Map((opts.mappings ?? []).map((m) => [`${m.file}:${m.line}`, m]))
	for (const w of works) {
		const rel = relative(root, w.file)
		const fixture = /(^|[\\/])evals[\\/]/.test(rel)
		const own = new Set([...w.statements.map((s) => s.id), ...w.removals.map((r) => r.id)])
		for (const s of w.statements) {
			const mapping = byPlace.get(`${rel}:${s.at + 1}`)
			const given = new Set<string>()
			if (mapping) {
				for (const [list, items] of [
					[s.mapped.from, mapping.from],
					[s.mapped.serves, mapping.serves],
				] as const)
					for (const item of items ?? []) {
						given.add(item)
						if (!list.includes(item)) list.push(item)
					}
				if (mapping.why !== undefined) {
					if (mapping.why.includes(';'))
						result.unmapped.push({
							file: rel,
							line: s.at + 1,
							reason: `a mapped reason holds a semicolon, which parent R289 refuses: ${mapping.why}`,
							kind: 'refused',
						})
					else s.mapped.why = mapping.why
				}
			}
			if (mapping?.state !== undefined && mapping.state !== s.state) {
				if (!isState(mapping.state))
					result.unmapped.push({
						file: rel,
						line: s.at + 1,
						reason: `a mapped state is not a state: ${mapping.state}`,
						kind: 'refused',
					})
				else {
					s.head[0] = (s.head[0] as string).replace(`(${s.state})`, `(${mapping.state})`)
					s.extra.push(
						`State changed from ${s.state} to ${mapping.state} by the migration, as the Council decided in its mapping: its old parenthesis above is the record of what it was.`,
					)
					s.state = mapping.state
				}
			}
			const confirmed = mapping?.confirmed === true
			// What the file's reading listed for this statement goes once a mapping gives it a source: an induced
			// statement with no source. A mapping the Council confirmed also clears the two listings E33 names, a file name
			// with no path that resolves and a line that holds several states. Any other listing stays, a value that
			// parent R289 refuses among them, since a confirmation is no fix for them.
			if (confirmed || s.mapped.from.length > 0)
				result.unmapped = result.unmapped.filter(
					(u) =>
						!(
							u.file === rel &&
							u.line === s.at + 1 &&
							(u.kind === 'no-source' || (confirmed && (u.kind === 'file-name' || u.kind === 'states')))
						),
				)
			for (const list of [s.mapped.from, s.mapped.serves]) {
				for (const bare of [...list]) {
					// A bare R ID of a code spec that the spec does not define is its parent's (E28).
					const item = parentsId(bare, w.file, own, (q) => resolver.why(q, w.file) === undefined, removed)
					if (item !== bare) {
						if (list.includes(item)) {
							list.splice(list.indexOf(bare), 1)
							continue
						}
						list[list.indexOf(bare)] = item
					}
					const gone = citesRemoved(item, w.file, removed)
					if (gone !== undefined) {
						list.splice(list.indexOf(item), 1)
						s.extra.push(
							`Removed ${gone}, which this statement cited as \`${item}\`: its ID is no longer in \`sdd.from\` or \`sdd.serves\` (no statement is kept as retired).`,
						)
						continue
					}
					// An item that does not resolve is left out of the annotation, kept in the record, and listed (E32).
					const why = fixture ? undefined : resolver.why(item, w.file)
					if (why === undefined) continue
					list.splice(list.indexOf(item), 1)
					const id = s.id ?? s.field ?? s.snippet
					result.worklist.push({ file: rel, line: s.at + 1, id, state: s.state, item, reason: why })
					if (isSettled(s.state) && (!confirmed || given.has(item)))
						result.unmapped.push({
							file: rel,
							line: s.at + 1,
							reason: `${id} is ${s.state}, and its source "${item}" does not resolve: ${why}`,
						})
				}
			}
			// An induced statement left with no source once the unresolved are out of it is listed (E2, `statement.spec.md` E6).
			if (s.state === 'induced' && s.mapped.from.length === 0 && s.mapped.problems.length === 0 && !confirmed) {
				const at = s.at + 1
				if (!result.unmapped.some((u) => u.file === rel && u.line === at && u.kind === 'no-source'))
					result.unmapped.push({
						file: rel,
						line: at,
						reason: `${s.id ?? s.field ?? 'a line with no ID'} is induced, and no source of it is left for sdd.from`,
						kind: 'no-source',
					})
			}
		}
		// A use case heading that comes out induced takes the sources of its induced field bullets; with none it is listed (E35).
		for (const h of w.headings)
			if (lowestWeight(h.states) === 'induced' && headingSources(w, h.uc).length === 0)
				result.unmapped.push({
					file: rel,
					line: h.at + 1,
					reason: `${h.uc} comes out induced, and none of its induced field bullets names a source for its sdd.from`,
				})
	}
	// The record entries (E24, E25), one record file per spec, or per folder for README.md and realization.md.
	const date = opts.date ?? new Date().toISOString().slice(0, 10)
	const records = new Map<string, { existing: string | undefined; entries: Set<string>; add: string[] }>()
	for (const w of works) {
		if (w.statements.length === 0 && !w.headings.some((h) => h.states.length > 0)) continue
		const rf = recordFileOf(w.file)
		if (!rf) {
			result.unmapped.push({
				file: relative(root, w.file),
				reason:
					'a spec file with statements that is neither README.md, realization.md, nor <name>.spec.md has no record file',
			})
			continue
		}
		let r = records.get(rf)
		if (!r) {
			const existing = existsSync(rf) ? readFileSync(rf, 'utf8') : undefined
			r = { existing, entries: existing ? entriesOf(existing) : new Set(), add: [] }
			records.set(rf, r)
		}
		const grouped = new Map<string, string[]>()
		for (const s of w.statements) {
			const heading =
				s.kind === 'id'
					? (s.id as string)
					: s.kind === 'field'
						? (s.useCase as string)
						: sectionHeading(s.section ?? '')
			const folded = s.inline.map((p) => ` Folded from its text: ${p}.`).join('')
			if (s.kind === 'id') {
				if (r.entries.has(heading)) {
					result.unmapped.push({
						file: relative(root, w.file),
						line: s.at + 1,
						reason: `${s.id} is still in the old form and already has an entry in ${basename(rf)}`,
					})
					continue
				}
				r.entries.add(heading)
				const body = [
					`Record before ${date}: ${s.paren || '(no parenthesis of its own, its state and its sources taken from its Extensions bullet, cyber-sdd#289 Q121 O307)'}${folded}`,
					...s.extra,
				]
				r.add.push(`## ${heading}\n\n${body.join('\n\n')}\n`)
			} else {
				const lines = grouped.get(heading) ?? []
				const what =
					s.kind === 'field'
						? `${s.field} ${s.paren}${folded}`
						: `${s.paren}${s.inline.length > 0 ? ` ${s.inline.join(' ')}` : ''} on the line "${s.snippet}…"`
				lines.push(`Record before ${date}: ${what}`, ...s.extra)
				grouped.set(heading, lines)
			}
		}
		for (const h of w.headings) if (h.states.length > 0 && !grouped.has(h.uc)) grouped.set(h.uc, [])
		for (const [heading, lines] of grouped) {
			if (r.entries.has(heading)) {
				result.unmapped.push({
					file: relative(root, w.file),
					reason: `the lines of ${heading} are still in the old form and ${heading} already has an entry in ${basename(rf)}`,
				})
				continue
			}
			r.entries.add(heading)
			r.add.push(`## ${heading}\n\n${lines.join('\n\n')}\n`)
		}
	}
	const changed = works.filter(
		(w) => w.statements.length > 0 || w.removals.length > 0 || w.optIn || w.headings.some((h) => h.states.length > 0),
	)
	result.files = changed.length
	result.statements = works.reduce((n, w) => n + w.statements.length, 0)
	result.records = [...records.values()].filter((r) => r.add.length > 0).length
	if (opts.dryRun || result.unmapped.length > 0) return result
	// Write through the write step (R320, R345): the set is checked whole against the project and its registry, then the
	// files and the registry are written together, and on a failure partway every file written is restored (E23).
	const edits: Edit[] = []
	for (const w of changed) edits.push({ path: w.file, before: w.text, after: rewrite(w) })
	for (const [rf, r] of records) {
		if (r.add.length === 0) continue
		const head = r.existing ?? `# Changes\n\nThe record of the statements of \`${recordSource(rf)}\` (parent R292).\n`
		edits.push({ path: rf, before: r.existing, after: `${head.trimEnd()}\n\n${r.add.join('\n')}` })
	}
	try {
		const done = writeEdits(root, edits, { ...(opts.write ? { write: opts.write } : {}), restore: true })
		if (!done.written) {
			// A write the check refuses is listed as a line the migration cannot map is, and nothing is written (E2, R384).
			for (const p of done.problems)
				result.unmapped.push({
					file: p.file,
					...(p.line ? { line: p.line } : {}),
					reason: `the write step refused it: ${p.message}`,
					kind: 'refused',
				})
			return result
		}
	} catch (e) {
		if (!(e instanceof WriteFailure)) throw e
		throw new Error(
			e.stuck.length === 0
				? `the migration failed partway, and every file is restored: ${e.failed}`
				: `the migration failed partway (${e.failed}), and these files could not be restored: ${e.stuck.join('; ')}`,
		)
	}
	result.written = true
	return result
}
