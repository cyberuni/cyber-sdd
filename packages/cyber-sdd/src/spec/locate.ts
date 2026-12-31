// The statement a command line names (spec-integrity R493, R402): `<path>#<ID>` with a shell path, a bare ID, a use case's
// field bullet as `<UC ID> <Field>`, or a spec's outcome sentence by the path of its spec file. `read` (show.ts), `update`,
// and `remove` find their statement here, so each names it the same way and refuses what names none the same way.
import { existsSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { type Doc, specFile } from './markdown.js'
import type { Reading } from './reading.js'
import { sectionHeading } from './record.js'
import {
	FIELDS,
	indentOf,
	isFieldLine,
	isHeadingStatement,
	isStateLine,
	isStatementLine,
	parseAt,
} from './statement.js'

/** The statements of the project, or of one file, that hold an ID: each with its file relative to the project and its line. */
export function statementsHeld(reading: Reading, id: string, only?: string): { file: string; line: number }[] {
	const held: { file: string; line: number }[] = []
	// The statement lines alone name what holds an ID, so no reference of any file is resolved (reading.spec.md E5).
	const files = only === undefined ? reading.files : reading.files.includes(only) ? [only] : []
	for (const file of files) {
		const hit = reading.statements(file).find((s) => s.id === id)
		if (hit) held.push({ file: reading.shown(file), line: hit.line })
	}
	return held
}

/** Why a name that begins with a key names nothing on the command line, where no file declares it (R493). */
export const keyNameMessage = (name: string, id: string): string =>
	`${name}: a key means nothing on the command line, where no file declares it; name the file by its path, as <path>#${id}, or the ID alone`

/** The path and 1-based line of a line address `<path>:<line>` (R402); undefined when `name` is no such address. */
export function lineAddress(name: string): { path: string; line: number } | undefined {
	if (name.includes('#')) return undefined
	const m = /^(.*[/.~].*):(\d+)$/.exec(name)
	return m ? { path: m[1] as string, line: Number(m[2]) } : undefined
}

interface Located {
	abs: string
	/** The index of the statement's first line in the file as it was read. */
	index: number
	id?: string
	/** The field label of a use case's field bullet. */
	field?: string
	address: string
	/** The heading of the record entry its paragraph goes under. */
	heading: string
}

type LocateReason = 'usage' | 'missing' | 'ambiguous' | 'key-name'

export type Locate =
	| { ok: true; at: Located }
	| { ok: false; reason: LocateReason; message: string; candidates?: { file: string; line: number }[] }

/** The statement the agent names (R493, R402), or the refusal that says why none is named. */
export function locate(reading: Reading, base: string, name: string, cwd: string): Locate {
	const found = find(reading, base, name, cwd)
	if (found.ok || found.reason !== 'missing') return found
	const [plain] = plainFields(reading, name, cwd)
	if (!plain) return found
	return { ok: false, reason: 'missing', message: `${noState(plain.address)}; nothing was written` }
}

/** What a command says of a bullet with no state: the reason, and the call that gives it one (E57). */
export const noState = (address: string): string =>
	`${address} is a bullet with no state, so it is no statement: give it one with \`update "${address}" --state <state>\` (a derived one with --add-from <source>), with any why or reference in the same call`

export interface PlainField {
	abs: string
	index: number
	/** The bullet as far as its label, in the form it is written in. */
	lead: string
	label: string
	address: string
	heading: string
}

/**
 * The use case field bullets with no state, `- **Success:** …`, that `<path>#UC1 Success` or `UC1 Success` names: no
 * statement, and still a line to reword or to give a state (statement-update.spec.md E48, E57).
 */
export function plainFields(reading: Reading, name: string, cwd: string): PlainField[] {
	const m = new RegExp(`^(?:(.+)#)?(UC\\d+) (${FIELDS.join('|')})$`).exec(name.trim())
	if (!m) return []
	const [, path, id, label] = m as unknown as [string, string | undefined, string, string]
	const named = path === undefined ? undefined : specFile(resolve(cwd, path))
	const files = path === undefined ? reading.files : reading.files.filter((f) => named && f === resolve(named))
	return files.flatMap((abs) => {
		const doc = reading.doc(abs)
		const at = doc.headings.findIndex((h) => new RegExp(`^\\**${id}\\b`).test(h.text))
		if (at < 0) return []
		const end = (doc.headings[at + 1]?.line ?? doc.lines.length + 1) - 1
		for (let k = (doc.headings[at] as { line: number }).line; k < end; k++) {
			const lead = new RegExp(`^\\s*[-*+]\\s+(?:\\*\\*${label}:\\*\\*|\\*\\*${label}\\*\\*:|${label}:)(?=\\s|$)`).exec(
				doc.lines[k] as string,
			)?.[0]
			if (lead !== undefined && !doc.skip[k])
				return [{ abs, index: k, lead, label, address: `${reading.shown(abs)}#${id} ${label}`, heading: id }]
		}
		return []
	})
}

/** The statement a name matches, before what a bullet with no state adds to the answer. */
function find(reading: Reading, base: string, name: string, cwd: string): Locate {
	const none = (
		reason: LocateReason,
		message: string,
		more: { candidates?: { file: string; line: number }[] } = {},
	): Locate => ({ ok: false, reason, message, ...more })
	const lineAt = lineAddress(name)
	if (lineAt) return locateLine(reading, name, lineAt, cwd)
	const hash = name.lastIndexOf('#')
	let path = hash < 0 ? undefined : name.slice(0, hash)
	let rest = hash < 0 ? name.trim() : name.slice(hash + 1).trim()
	// The outcome sentence of a spec file: the path alone, with no `#` (R402).
	let outcome = false
	if (hash < 0 && /[/.~]/.test(name) && existsSync(resolve(cwd, name))) {
		path = name
		rest = ''
		outcome = true
	}
	if (rest === '' && !outcome) return none('usage', `${name} names no ID`)
	let only: string | undefined
	if (path !== undefined && path !== '') {
		// A bare key means nothing on the command line (R493).
		if (!/[/.~]/.test(path) && !existsSync(resolve(cwd, path)))
			return none('key-name', `${keyNameMessage(name, rest)}, so nothing was written`)
		const abs = resolve(cwd, path)
		const file = specFile(abs)
		if (!file) return none('missing', `${path} is no spec file, so ${name} names no statement, and nothing was written`)
		only = resolve(file)
	}
	const field = /^(\S+) (Trigger|Entry node|Entry points|Inputs|Success|Extensions)$/.exec(rest)
	const id = field ? (field[1] as string) : rest
	const shown = (f: string): string => reading.shown(f)
	if (outcome) {
		if (only === undefined || !reading.files.includes(only))
			return none('missing', `${name} is no spec file of the project, so nothing was written`)
		const doc = reading.doc(only)
		const hits: number[] = []
		doc.lines.forEach((l, i) => {
			if (doc.skip[i] || !isStateLine(doc, i) || /^\s*[-*+]\s/.test(l)) return
			const p = parseAt(doc, i)
			if (p.ok && p.bare) hits.push(i)
		})
		if (hits.length === 0) return none('missing', `${shown(only)} holds no outcome sentence, so nothing was written`)
		if (hits.length > 1)
			return none(
				'ambiguous',
				`${shown(only)} holds ${hits.length} lines that open with a state and no ID, so nothing was written`,
				{ candidates: hits.map((i) => ({ file: shown(only), line: i + 1 })) },
			)
		const i = hits[0] as number
		return { ok: true, at: { abs: only, index: i, address: shown(only), heading: entryHeadingAbove(doc, i, only) } }
	}
	const held = statementsHeld(reading, id, only)
	// A use case's heading in the form of R199 that holds no annotation line is no statement yet, and is still the one named (spec-integrity R548).
	if (held.length === 0 && !field && only !== undefined && /^UC\d+$/.test(id) && reading.files.includes(only)) {
		const doc = reading.doc(only)
		const at = doc.lines.findIndex(
			(l, k) => !doc.skip[k] && isHeadingStatement(doc, k) && new RegExp(`^#{1,6}\\s+\\*{0,2}${id}\\b`).test(l),
		)
		if (at >= 0) return { ok: true, at: { abs: only, index: at, id, address: `${shown(only)}#${id}`, heading: id } }
	}
	// A field bullet of a use case whose heading is no statement, as in an older spec, is still named by its use case (E57).
	if (held.length === 0 && field && only !== undefined && reading.files.includes(only)) {
		const line = reading.doc(only).headings.find((h) => new RegExp(`^\\**${id}\\b`).test(h.text))?.line
		if (line !== undefined && /^UC\d+$/.test(id)) held.push({ file: shown(only), line })
	}
	if (held.length === 0)
		return none(
			'missing',
			`${id} names no statement${only !== undefined ? ` of ${shown(only)}` : ' of the project'}, so nothing was written`,
		)
	if (held.length > 1)
		return none(
			'ambiguous',
			`${id} names ${held.length} statements of the project, so name one as <path>#${id}: ${held.map((h) => `${h.file}:${h.line}`).join(', ')}; nothing was written`,
			{ candidates: held },
		)
	const hit = held[0] as { file: string; line: number }
	const abs = resolve(base, hit.file)
	if (!field) return { ok: true, at: { abs, index: hit.line - 1, id, address: `${hit.file}#${id}`, heading: id } }
	// A use case's field bullet: the first bullet of that label under the use case, before the next heading or use case (R402).
	const doc = reading.doc(abs)
	const start = hit.line - 1
	const ucIndent = indentOf(doc.lines[start] as string)
	const label = field[2] as string
	for (let k = start + 1; k < doc.lines.length; k++) {
		const l = doc.lines[k] as string
		if (doc.skip[k]) continue
		if (/^#{1,6}\s/.test(l) && !isHeadingStatement(doc, k)) break
		if (
			isHeadingStatement(doc, k) ||
			(isStatementLine(l) && indentOf(l) <= ucIndent && !isHeadingStatement(doc, start))
		)
			break
		if (isFieldLine(l) && new RegExp(`^\\s*[-*+]\\s+${label}(?= \\()`).test(l))
			return {
				ok: true,
				at: { abs, index: k, id: undefined, field: label, address: `${hit.file}#${id} ${label}`, heading: id },
			}
	}
	return none('missing', `${id} holds no ${label} line, so nothing was written`)
}

/** The heading above line `i`, or the file's name when none is. */
function headingAbove(doc: Doc, i: number, file: string): string {
	for (let k = i - 1; k >= 0; k--) {
		const h = /^#{1,6}\s+(.*)$/.exec(doc.lines[k] as string)
		if (h && !doc.skip[k]) return (h[1] as string).trim()
	}
	return basename(file)
}

/**
 * The heading of the record entry of a line that opens with its state and holds no ID (folder-check E32): the use case's `UC<n>`
 * for a field bullet under a use case's heading, else `Section: <the heading above it>`.
 */
function entryHeadingAbove(doc: Doc, i: number, file: string): string {
	const above = headingAbove(doc, i, file)
	const uc = /^\s*[-*+]\s/.test(doc.lines[i] as string)
		? /^\**(UC\d+)\b/.exec(above.replace(/^\*+/, ''))?.[1]
		: undefined
	return uc ?? sectionHeading(above)
}

/** The state-opening line at a line of a spec file (R402): a statement with an ID, or a paragraph that opens with its state and has none. */
function locateLine(reading: Reading, name: string, at: { path: string; line: number }, cwd: string): Locate {
	const none = (reason: LocateReason, message: string): Locate => ({ ok: false, reason, message })
	const file = specFile(resolve(cwd, at.path))
	if (!file || !reading.files.includes(resolve(file)))
		return none(
			'missing',
			`${at.path} is no spec file of the project, so ${name} names no statement, and nothing was written`,
		)
	const abs = resolve(file)
	const doc = reading.doc(abs)
	const shown = reading.shown(abs)
	const i = at.line - 1
	const line = doc.lines[i]
	if (line === undefined)
		return none('missing', `${shown} has no line ${at.line} (it has ${doc.lines.length}), so nothing was written`)
	const there = doc.skip[i]
		? 'a line of a code fence or the front matter'
		: line.trim() === ''
			? 'a blank line'
			: `\`${line.trim().slice(0, 80)}\``
	if (!doc.skip[i]) {
		// The ID comes from the line itself: the snapshot keeps one statement for an ID that a file declares twice.
		const id = /^\s*[-*+]\s+\*{0,2}([^\s:*]+)/.exec(line)?.[1]
		if (id !== undefined && isStatementLine(line) && !isFieldLine(line))
			return { ok: true, at: { abs, index: i, id, address: `${shown}:${at.line}`, heading: id } }
		// A paragraph that opens with its state, or a list item that does (E23): a use case's field bullet written `- (state) **Trigger:** text`.
		if (isStateLine(doc, i)) {
			const p = parseAt(doc, i)
			if (p.ok && p.bare)
				return {
					ok: true,
					at: { abs, index: i, address: `${shown}:${at.line}`, heading: entryHeadingAbove(doc, i, abs) },
				}
		}
	}
	return none('usage', `${shown}:${at.line} is no statement line, it is ${there}, so nothing was written`)
}
