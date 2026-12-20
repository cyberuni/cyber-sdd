// The statement a command line names (spec-integrity R493, R402): `<path>#<ID>` with a shell path, a bare ID, a use case's
// field bullet as `<UC ID> <Field>`, or a spec's outcome sentence by the path of its spec file. `read` (show.ts), `update`,
// and `remove` find their statement here, so each names it the same way and refuses what names none the same way.
import { existsSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { specFile } from './markdown.js'
import type { Reading } from './reading.js'
import { indentOf, isFieldLine, isHeadingStatement, isStateLine, isStatementLine, parseAt } from './statement.js'

/** The statements of the project, or of one file, that hold an ID: each with its file relative to the project and its line. */
export function statementsHeld(
	reading: Reading,
	base: string,
	id: string,
	only?: string,
): { file: string; line: number }[] {
	const held: { file: string; line: number }[] = []
	for (const [file, f] of reading.snapshot()) {
		if (only !== undefined && resolve(base, file) !== only) continue
		for (const s of f.statements) if (s.id === id) held.push({ file, line: s.line })
	}
	return held
}

/** Why a name that begins with a key names nothing on the command line, where no file declares it (R493). */
export const keyNameMessage = (name: string, id: string): string =>
	`${name}: a key means nothing on the command line, where no file declares it; name the file by its path, as <path>#${id}, or the ID alone`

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
	const none = (
		reason: LocateReason,
		message: string,
		more: { candidates?: { file: string; line: number }[] } = {},
	): Locate => ({ ok: false, reason, message, ...more })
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
			if (doc.skip[i] || !isStateLine(l) || /^\s*[-*+]\s/.test(l)) return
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
		let heading = basename(only)
		for (let k = i - 1; k >= 0; k--) {
			const h = /^#{1,6}\s+(.*)$/.exec(doc.lines[k] as string)
			if (h && !doc.skip[k]) {
				heading = (h[1] as string).trim()
				break
			}
		}
		return { ok: true, at: { abs: only, index: i, address: shown(only), heading } }
	}
	const held = statementsHeld(reading, base, id, only)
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
		if (/^#{1,6}\s/.test(l) && !isHeadingStatement(l)) break
		if (
			isHeadingStatement(l) ||
			(isStatementLine(l) && indentOf(l) <= ucIndent && !isHeadingStatement(doc.lines[start] as string))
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
