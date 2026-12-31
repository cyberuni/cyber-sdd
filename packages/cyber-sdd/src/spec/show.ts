// The command that reads a statement and its references (spec-integrity UC19, R307, R308, R309, R366, R493, R530): its
// text and state, each item it cites with what that item resolves to, and every citer of it the graph covers. It reads the
// project through the one reading the check uses (reading.ts) and changes no file.
import { existsSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { recordCiteNames, recordCitesOf, testCitesOf } from './citers.js'
import { keyNameMessage, lineAddress, locate, noState, plainFields, statementsHeld } from './locate.js'
import { projectSpecFileIn } from './markdown.js'
import { type Reading, readProject } from './reading.js'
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
	/** A statement, a use case's field bullet or outcome sentence (R402), a test name, a verdict row, or a realization key that cites it (R307). */
	kind: 'statement' | 'field' | 'test-name' | 'verdict-row' | 'realization-key'
	/** The citer's ID; for a field bullet or outcome sentence, the address `update` accepts (R402); a test's name; a record's cell or heading. */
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
	const lineAt = lineAddress(name)
	if (lineAt) {
		// A line address (R402) names the statement at that line, whatever else holds its ID.
		const found = locate(reading, base, name, cwd)
		if (!found.ok) return none(found.message.replace(/, so nothing was written$/, ''))
		const line = found.at.index + 1
		const abs = found.at.abs
		if (found.at.id === undefined) {
			const p = parseAt(reading.doc(abs), found.at.index)
			return {
				found: true,
				id: '',
				file: reading.shown(abs),
				line,
				state: p.ok ? p.state : 'unreadable',
				text: p.ok ? p.text : '',
				cites: citesAt(reading, abs, line),
				citers: [],
			}
		}
		return shownAt(reading, abs, line, found.at.id)
	}
	if (id === '') return none(`${name} names no ID`)
	let only: string | undefined
	if (path !== undefined && path !== '') {
		// A bare key means nothing on the command line (R493).
		if (!/[/.~]/.test(path) && !existsSync(resolve(cwd, path))) return none(keyNameMessage(name, id))
		const abs = resolve(cwd, path)
		const file = existsSync(abs) && statSync(abs).isDirectory() ? (projectSpecFileIn(abs) ?? join(abs, 'spec.md')) : abs
		if (!existsSync(file)) return none(`${path} is no file, so ${name} names no statement`)
		only = resolve(file)
	}
	const [plain] = plainFields(reading, name, cwd)
	if (plain) return none(noState(plain.address))
	const held = statementsHeld(reading, id, only)
	if (held.length === 0)
		return none(`${id} names no statement${only !== undefined ? ` of ${reading.shown(only)}` : ' of the project'}`)
	if (held.length > 1 && only === undefined)
		return none(
			`${id} names ${held.length} statements of the project, so name one as <path>#${id}: ${held.map((h) => `${h.file}:${h.line}`).join(', ')}`,
			held,
		)
	const { file, line } = held[0] as { file: string; line: number }
	return shownAt(reading, resolve(base, file), line, id)
}

function citesAt(reading: Reading, abs: string, line: number): CiteShown[] {
	return reading
		.findings(abs)
		.cites.filter((c) => c.line === line)
		.map((c): CiteShown => {
			const r = c.resolution
			if (WILDCARD.test(c.item)) return { list: c.list, item: c.item, resolved: [], placeholder: true }
			if (!r.ok) return { list: c.list, item: c.item, resolved: [], unresolved: r.why }
			if (!Array.isArray(r.covers)) return { list: c.list, item: c.item, resolved: [], wholeFile: true }
			return { list: c.list, item: c.item, resolved: r.covers.map((x) => `${reading.shown(x.file)}#${x.id}`) }
		})
}

/** The address `update` accepts for a line with references and no ID (R402): `<path>#<UC ID> <Field>` for a field bullet, the path alone for an outcome sentence. */
function addressOf(reading: Reading, abs: string, line: number, label: string): string {
	const file = reading.shown(abs)
	if (label === 'the line') return file
	const { lines, skip } = reading.doc(abs)
	for (let k = line - 2; k >= 0; k--) {
		const uc = skip[k] ? undefined : /^\s*(?:#{1,6}|[-*+])\s+\*{0,2}(UC\d+)\b/.exec(lines[k] as string)?.[1]
		if (uc) return `${file}#${uc} ${label}`
	}
	return `${file}:${line}`
}

/** The statement `id` at `line` of `abs`, with what it cites and its citers. */
function shownAt(reading: Reading, abs: string, line: number, id: string): Shown {
	const file = reading.shown(abs)
	const parsed = parseAt(reading.doc(abs), line - 1)
	const cites = citesAt(reading, abs, line)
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
				citer: c.id ?? addressOf(reading, other, c.line, c.statement),
				file: reading.shown(other),
				line: c.line,
				list: c.list,
			})
		}
	}
	for (const t of testCitesOf(reading, abs, id)) {
		const at = reading.shown(t.file)
		const key = `${at}\0${t.index}`
		if (seen.has(key)) continue
		seen.add(key)
		citers.push({ kind: 'test-name', citer: t.name, file: at, line: t.index + 1, list: 'test name' })
	}
	for (const spec of reading.files)
		for (const c of recordCitesOf(reading, spec)) {
			if (!recordCiteNames(reading, spec, c).some((n) => resolve(n.file) === abs && n.id === id)) continue
			const list = c.kind === 'verdict-row' ? 'verdicts.md row' : 'realization key'
			citers.push({ kind: c.kind, citer: c.item, file: reading.shown(c.file), line: c.line, list })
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
