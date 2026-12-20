// The command that reads a statement and its references (spec-integrity UC19, R307, R308, R309, R366, R493, R530): its
// text and state, each item it cites with what that item resolves to, and every citer of it the graph covers. It reads the
// project through the one reading the check uses (reading.ts) and changes no file.
import { existsSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { readProject } from './reading.js'
import { parseAt } from './statement.js'

interface CiteShown {
	list: string
	item: string
	/** What the item resolves to, as `<file>#<ID>` with the file relative to the project. */
	resolved: string[]
	/** The item names the whole of a file (R528). */
	wholeFile?: true
	/** A wildcard where V5 allows it (R530): a placeholder, never unresolved. */
	placeholder?: true
	/** Why an item does not resolve (R366). */
	unresolved?: string
}

interface Citer {
	/** A statement, or a use case's field bullet or outcome sentence (R402) that cites it. */
	kind: 'statement' | 'field'
	/** The citer's ID, or its field's label. */
	citer: string
	file: string
	line: number
	list: string
}

export type Shown =
	| {
			found: true
			id: string
			file: string
			line: number
			state: string
			text: string
			cites: CiteShown[]
			citers: Citer[]
	  }
	| { found: false; message: string; candidates: { file: string; line: number }[] }

const WILDCARD = /^[A-Z]{1,3}\d*(?:\.\d+)*\*$/

/** Reads a statement named as R493 says: `<path>#<ID>` (a shell path from `cwd`), or a bare ID. */
export function showStatement(root: string, name: string, cwd: string = process.cwd()): Shown {
	const base = resolve(root)
	const reading = readProject(base)
	const at = name.lastIndexOf('#')
	const id = at < 0 ? name : name.slice(at + 1)
	const path = at < 0 ? undefined : name.slice(0, at)
	const none = (message: string, candidates: { file: string; line: number }[] = []): Shown => ({
		found: false,
		message,
		candidates,
	})
	if (id === '') return none(`${name} names no ID`)
	let only: string | undefined
	if (path !== undefined && path !== '') {
		// A bare key means nothing on the command line (R493).
		if (!/[/.~]/.test(path) && !existsSync(resolve(cwd, path)))
			return none(
				`${name}: a key means nothing on the command line, where no file declares it; name the file by its path, as <path>#${id}, or the ID alone`,
			)
		const abs = resolve(cwd, path)
		const file = existsSync(abs) && statSync(abs).isDirectory() ? join(abs, 'README.md') : abs
		if (!existsSync(file)) return none(`${path} is no file, so ${name} names no statement`)
		only = resolve(file)
	}
	const held: { file: string; line: number }[] = []
	for (const [file, f] of reading.snapshot()) {
		const abs = resolve(base, file)
		if (only !== undefined && abs !== only) continue
		for (const s of f.statements) if (s.id === id) held.push({ file, line: s.line })
	}
	if (held.length === 0)
		return none(`${id} names no statement${only !== undefined ? ` of ${reading.shown(only)}` : ' of the project'}`)
	if (held.length > 1 && only === undefined)
		return none(
			`${id} names ${held.length} statements of the project, so name one as <path>#${id}: ${held.map((h) => `${h.file}:${h.line}`).join(', ')}`,
			held,
		)
	const { file, line } = held[0] as { file: string; line: number }
	const abs = resolve(base, file)
	const parsed = parseAt(reading.doc(abs), line - 1)
	const cites: CiteShown[] = reading
		.findings(abs)
		.cites.filter((c) => c.line === line)
		.map((c): CiteShown => {
			const r = c.resolution
			if (WILDCARD.test(c.item)) return { list: c.list, item: c.item, resolved: [], placeholder: true }
			if (!r.ok) return { list: c.list, item: c.item, resolved: [], unresolved: r.why }
			if (!Array.isArray(r.covers)) return { list: c.list, item: c.item, resolved: [], wholeFile: true }
			return { list: c.list, item: c.item, resolved: r.covers.map((x) => `${reading.shown(x.file)}#${x.id}`) }
		})
	// Every citer the graph covers: each statement and each field bullet or outcome sentence whose item resolves to it (R307, R402).
	const citers: Citer[] = []
	const seen = new Set<string>()
	for (const other of reading.files) {
		for (const c of reading.findings(other).cites) {
			if (!c.resolution.ok || !Array.isArray(c.resolution.covers)) continue
			if (!c.resolution.covers.some((x) => resolve(x.file) === abs && x.id === id)) continue
			if (resolve(other) === abs && c.line === line) continue
			const key = `${other}\0${c.line}\0${c.list}`
			if (seen.has(key)) continue
			seen.add(key)
			citers.push({
				kind: c.id !== undefined ? 'statement' : 'field',
				citer: c.statement,
				file: reading.shown(other),
				line: c.line,
				list: c.list,
			})
		}
	}
	citers.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line)
	return {
		found: true,
		id,
		file,
		line,
		state: parsed.ok ? parsed.state : 'unreadable',
		text: parsed.ok ? parsed.text : '',
		cites,
		citers,
	}
}
