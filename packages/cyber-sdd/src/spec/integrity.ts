// The findings of the spec reference graph for one spec file (spec-integrity R327 to R330, R373, R374, R399, R446, R502,
// R503, R504, R507, R509, R518): what its statements cite, what its front matter declares, and the IDs it labels.
// Reading is `resolve.ts`'s, `entries.ts`'s, and `labels.ts`'s; this piece judges. The whole-project check (`project.ts`)
// and the structural check `folder-check.ts` V2 both call it, so the two report the same finding for the same file.
import { homedir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { parse } from 'yaml'
import { edgeRows } from '../edges/parse-graph.js'
import { entryLine, FRONT_YAML, RECORDS, readEntries } from './entries.js'
import { disk, type Files } from './files.js'
import { declaredItems, declaredLabelsAt, unpadded } from './labels.js'
import { type Doc, read, section } from './markdown.js'
import { SOURCE } from './reference.js'
import { makeResolver, type Resolution, type Resolver, specFiles } from './resolve.js'
import { isStatementStart, lint, parseAt } from './statement.js'
import { useCaseFormFailures } from './use-case-form.js'

/** The kinds of failure the check tells apart (R328, R329, R374, R373): none is another's. */
type Kind =
	| 'invalid-reference'
	| 'removed-reference'
	| 'unrecognized-reference'
	| 'self-citation'
	| 'duplicate'
	| 'duplicate-id'
	| 'record'
	| 'unreadable'
	| 'unknown-part'
	| 'use-case-form'
	| 'registry'

export interface Failure {
	line?: number
	kind: Kind
	message: string
	/** What the registry held for the reference, when it knows it (R363). */
	before?: string[]
}

export type List = 'sdd.from' | 'sdd.serves' | 'sdd.decided-by'

/** One item of one reference list of one statement, and what it resolved to. */
export interface Cite {
	/** The ID of the statement, or its field, or `the line`. */
	statement: string
	/** The statement's ID, when it has one. */
	id?: string
	line: number
	list: List
	item: string
	resolution: Resolution
}

export interface Statement {
	id: string
	line: number
	removing?: string
}

export interface Marked {
	id: string
	line: number
	removing: string
}

/** What the registry tells the check about a file's citations (R331, R363); the registry's own reading is `registry.ts`'s. */
export interface RegistryView {
	/** Whether the statement is retired, or gone from the files and kept marked, in the registry (R331). */
	removed: (file: string, id: string) => boolean
	/** The statements the registry held an item of a statement's list resolving to (R363), when it held the statement. */
	held: (file: string, id: string, list: List, item: string) => string[] | undefined
}

export interface Context {
	resolver: Resolver
	/** The registry, when the project has one that can be read. */
	registry?: RegistryView
	/** Whether a file is a spec file of the project, so that an item it declares is a statement (R374). */
	isSpec: (file: string) => boolean
}

/** A context over the spec files under a package root (files.ts). */
export function makeContext(root: string, registry?: RegistryView, fs: Files = disk): Context {
	let spec: Set<string> | undefined
	return {
		...(registry ? { registry } : {}),
		resolver: makeResolver(root, { fs }),
		isSpec: (file) => (spec ??= new Set(specFiles(root, fs).map((f) => resolve(f)))).has(resolve(file)),
	}
}

const CTX = { 'sdd.from': 'from', 'sdd.serves': 'serves', 'sdd.decided-by': 'decided-by' } as const

/** The statements a cite names by its form, whether or not they exist (R331, R405). */
export const namesOfCite = (ctx: Context, file: string, cite: Cite): { file: string; id: string }[] =>
	ctx.resolver.names(cite.item, file, CTX[cite.list])

/** Each line that reads as a statement, outside code fences and front matter. */
function parsedStatements(doc: Doc) {
	return doc.lines.flatMap((_line, index) => {
		if (doc.skip[index] || !isStatementStart(doc, index)) return []
		const parsed = parseAt(doc, index)
		return parsed.ok ? [{ index, parsed }] : []
	})
}

const statementOf = (id: string, index: number, removing: string | undefined): Statement => ({
	id,
	line: index + 1,
	...(removing !== undefined ? { removing } : {}),
})

/** The statements of a file, each ID with its line, with no reference of them resolved (reading.spec.md E5). */
export const statementsOf = (doc: Doc): Statement[] =>
	parsedStatements(doc).flatMap(({ index, parsed: p }) =>
		p.id === undefined ? [] : [statementOf(p.id, index, p.removing)],
	)

/** The cites of every statement of a file, and the statements it marks to be removed (R410), read outside code fences and front matter. */
function readCites(
	file: string,
	doc: Doc,
	resolver: Resolver,
): { cites: Cite[]; marked: Marked[]; statements: Statement[]; unreadable: Failure[] } {
	const cites: Cite[] = []
	const marked: Marked[] = []
	const statements: Statement[] = []
	// A realization's `## Untraced` list holds bare criterion IDs, which are keys and no statements (R505).
	const untraced = basename(file) === 'realization.md' ? section(doc, 'Untraced') : undefined
	const unreadable: Failure[] = lint(doc.lines.join('\n'))
		.malformed.filter((x) => !(untraced && x.line > untraced.from && x.line <= untraced.to))
		.map((x) => ({
			line: x.line,
			kind: 'unreadable' as const,
			message: `${x.id ? `${x.id}: ` : ''}${x.message}`,
		}))
	for (const { index: i, parsed: p } of parsedStatements(doc)) {
		const statement = p.id ?? p.field ?? 'the line'
		if (p.id !== undefined) statements.push(statementOf(p.id, i, p.removing))
		if (p.id !== undefined && p.removing !== undefined) marked.push({ id: p.id, line: i + 1, removing: p.removing })
		for (const list of ['sdd.from', 'sdd.serves', 'sdd.decided-by'] as const) {
			const items = list === 'sdd.from' ? p.from : list === 'sdd.serves' ? p.serves : p.decidedBy
			for (const item of items)
				cites.push({
					statement,
					...(p.id !== undefined ? { id: p.id } : {}),
					line: i + 1,
					list,
					item,
					resolution: resolver.resolveItem(item, file, CTX[list]),
				})
		}
	}
	return { cites, marked, statements, unreadable }
}

/** The labels of an item of a reference list, as a duplicate is judged (R374, R518): the source and each label for a decision, the reference and each member for any other item. */
function textKeys(list: List, item: string): string[] {
	const it = item.trim()
	const braced = (rest: string): string[] =>
		(rest.startsWith('{') && rest.endsWith('}') ? rest.slice(1, -1).split(',') : [rest])
			.map((m) => m.trim())
			.filter((m) => m !== '')
	// A `sdd.decided-by` item counts one item for each label it carries (R518).
	if (list === 'sdd.decided-by') {
		const source = SOURCE.exec(it)
		if (source) {
			const rest = (source.groups?.labels ?? '').trim()
			const labels = rest.startsWith('{') ? braced(rest) : rest.split(/\s+/).filter((m) => m !== '')
			return labels.length === 0 ? [source[1] as string] : labels.map((l) => `${source[1]} ${l}`)
		}
	}
	// Any other item that names no statement is a duplicate only when written alike: the same key or path and the same label as written (R374, cyber-sdd#304 Q14), a braced member counted alone.
	const at = it.indexOf('#')
	if (at < 0 || /\s/.test(it.slice(0, at))) return [it]
	const labels = braced(it.slice(at + 1).trim())
	return labels.length === 0 ? [it] : labels.map((l) => `${it.slice(0, at)}#${l}`)
}

/**
 * The failures of a file's citations: an item that does not resolve (R328), a path to no file or an item of no kind
 * (R329), a statement that cites itself (R330), and an item that repeats another of its list (R374, R518), each told
 * apart by its kind, with the line of the statement.
 */
function referenceFailures(file: string, cites: readonly Cite[], ctx: Context): Failure[] {
	const out: Failure[] = []
	const me = resolve(file)
	const byList = new Map<string, Cite[]>()
	for (const c of cites) {
		const key = `${c.line}\0${c.list}`
		byList.set(key, [...(byList.get(key) ?? []), c])
	}
	for (const list of byList.values()) {
		const seenStatement = new Map<string, string>()
		const seenText = new Map<string, string>()
		for (const c of list) {
			const noun =
				c.list === 'sdd.decided-by'
					? `the sdd.decided-by item "${c.item}" is not valid`
					: `the item "${c.item}" does not resolve`
			const r = c.resolution
			if (!r.ok) {
				// An item that names a removed statement is told apart from one that names none (R331), and the registry's prior value is named (R363).
				const gone = ctx.registry
					? ctx.resolver
							.names(c.item, file, CTX[c.list])
							.filter((x) => ctx.registry?.removed(x.file, x.id))
							.map((x) => x.id)
					: []
				const before = c.id !== undefined && ctx.registry ? ctx.registry.held(me, c.id, c.list, c.item) : undefined
				const remembered =
					before !== undefined && before.length > 0 ? `; the registry held it as ${before.join(', ')}` : ''
				out.push({
					line: c.line,
					kind: gone.length > 0 ? 'removed-reference' : r.unrecognized ? 'unrecognized-reference' : 'invalid-reference',
					message:
						gone.length > 0
							? `${c.statement}: the item "${c.item}" cites ${gone.join(', ')}, which ${gone.length === 1 ? 'was' : 'were'} removed: ${r.why}${remembered}`
							: `${c.statement}: ${noun}: ${r.why}${remembered}`,
					...(before !== undefined ? { before } : {}),
				})
				continue
			}
			const covered = Array.isArray(r.covers) ? r.covers : []
			const statements = covered.filter((x) => ctx.isSpec(x.file))
			if (c.id !== undefined && statements.some((x) => resolve(x.file) === me && x.id === c.id))
				out.push({
					line: c.line,
					kind: 'self-citation',
					message: `${c.id} cites itself, through "${c.item}" in ${c.list}`,
				})
			let dup: string | undefined
			if (statements.length > 0) {
				for (const x of statements) {
					const k = `${resolve(x.file)}\0${x.id}`
					const prev = seenStatement.get(k)
					if (prev !== undefined && dup === undefined) dup = `"${c.item}" repeats "${prev}": both cover ${x.id}`
					if (prev === undefined) seenStatement.set(k, c.item)
				}
			} else
				for (const k of textKeys(c.list, c.item)) {
					const prev = seenText.get(k)
					if (prev !== undefined && dup === undefined) dup = `"${c.item}" repeats "${prev}": both name ${k}`
					if (prev === undefined) seenText.set(k, c.item)
				}
			if (dup !== undefined)
				out.push({ line: c.line, kind: 'duplicate', message: `${c.statement}: ${c.list} holds a duplicate: ${dup}` })
		}
	}
	return out
}

/** The IDs a file labels twice or more (R399, R533), the padding of a number aside: each such item, with its line. */
function duplicateIds(text: string, doc: Doc): Failure[] {
	const at = new Map<string, { label: string; line: number }[]>()
	// A heading under Criteria that starts with a use case's label groups the criteria that cite it (folder-check E25) and labels no item.
	const criteria = section(doc, 'Criteria')
	for (const { label, line } of declaredLabelsAt(text)) {
		if (criteria && line > criteria.from && line <= criteria.to && /^#{3,}\s/.test(doc.lines[line - 1] ?? '')) continue
		const key = unpadded(label)
		at.set(key, [...(at.get(key) ?? []), { label, line }])
	}
	const out: Failure[] = []
	for (const items of at.values()) {
		if (items.length < 2) continue
		const ids = [...new Set(items.map((x) => x.label))].join(' and ')
		const lines = items.map((x) => x.line).join(', ')
		for (const { line } of items)
			out.push({
				line,
				kind: 'duplicate-id',
				message: `${ids} labels ${items.length === 2 ? 'two' : items.length} items of one file, at lines ${lines}`,
			})
	}
	return out
}

/** The edges a table row of the decision graph names that no statement of the file declares: a row refers to an item and declares none (R546). */
function undeclaredEdges(text: string): Failure[] {
	const declared = new Set(declaredLabelsAt(text).map((l) => l.label))
	return edgeRows(text)
		.filter((e) => !declared.has(e.id))
		.map((e) => ({
			line: e.line,
			kind: 'invalid-reference',
			message: `a row of the decision graph names ${e.id}, which no statement of the file declares`,
		}))
}

/** The duplicate labels of a file a reference names that is no spec file, cited or not (R533); a file that is not opted in declares none. */
export function referencedDuplicates(file: string, text: string): Failure[] {
	return declaredItems(text, file) ? duplicateIds(text, read(text)) : []
}

/** The file an entry's path names. */
const targetOf = (ref: string, file: string): string =>
	ref.startsWith('~/') ? join(homedir(), ref.slice(2)) : resolve(dirname(file), ref)

/** Whether a path names the spec file of the folder that directly holds the folder of `file` (R509). */
export const namesParent = (file: string, ref: string, isFile: (path: string) => boolean): boolean => {
	if (!['README.md', 'spec.md'].includes(basename(file))) return false
	const parent = join(dirname(dirname(resolve(file))), basename(file))
	return isFile(parent) && resolve(dirname(file), ref) === parent
}

/** How a record at the top level of the front matter is refused: its line, and the line each entry takes now (R507). */
function oldRecord(record: string, front: string, lines: readonly string[]): string {
	const name = record === 'implements' ? 'implements' : 'imports'
	const held: unknown = (parse(front) as Record<string, unknown> | null)?.[record]
	const entries = typeof held === 'string' ? [held] : Array.isArray(held) ? held : undefined
	const pairs: [string, unknown][] = entries
		? entries.map((v, i) => [entries.length === 1 ? '<key>' : `<key${i + 1}>`, v])
		: Object.entries((held ?? {}) as Record<string, unknown>)
	const written = pairs.map(([key, v]) => `\`ail.${name}.${key}: ${typeof v === 'string' ? v : '<reference>'}\``)
	const found = lines.find((l) => new RegExp(`^["']?${record}["']?\\s*:`).test(l)) ?? `${record}:`
	return `the \`${record}:\` record at the top level of the front matter is in an old form, on the line \`${found.trim()}\` (R507): delete it and its entries, and write under \`metadata\` ${written.length ? written.join(', ') : `one line per entry, \`ail.${name}.<key>: <reference>\``}${entries ? ', naming each <key> in lowercase letters, digits, and hyphens' : ''}`
}

/**
 * The failures of a file's `implements:` and `imports:` (R446, R503, R504, R507, R509): a record in the form before this
 * one, a key that breaks the key rule, a key declared twice in one record or across the two, a file declared twice, an
 * entry that is no reference or whose path names no file, an
 * `implements:` entry whose path names a file that is no spec file, and a feature spec whose `implements:` names its parent.
 */
export function recordFailures(file: string, doc: Doc, { resolver, isSpec }: Context): Failure[] {
	if (doc.front === undefined) return []
	const e = readEntries(doc.front)
	const out: Failure[] = []
	const fail = (key: string, message: string) => out.push({ line: entryLine(doc.lines, key), kind: 'record', message })
	for (const p of e.problems) {
		if (p.kind === 'old-form')
			out.push({
				line: doc.lines.findIndex((l) => new RegExp(`^["']?${p.record}["']?\\s*:`).test(l)) + 1 || 1,
				kind: 'record',
				message: oldRecord(p.record, doc.front, doc.lines),
			})
		else if (p.kind === 'bad-key')
			fail(
				p.key,
				`${p.record}: the key "${p.key}" breaks the key rule (R446): one to 64 lowercase letters, digits, or hyphens, beginning with a letter, not ending with a hyphen, and no two hyphens in a row`,
			)
		else if (p.kind === 'bad-entry')
			fail(p.key, `${p.record}: the entry "${p.key}" is no reference: it holds a path or a URL (R507)`)
		else if (p.kind === 'key-twice')
			fail(
				p.key,
				`the key "${p.key}" is declared ${new Set(p.records).size === 1 ? `${p.records.length === 2 ? 'twice' : `${p.records.length} times`} in ${p.records[0]}` : `in ${[...new Set(p.records)].join(' and ')}`}, and a key is unique across the two records (R503)`,
			)
		else
			fail(
				p.keys[p.keys.length - 1] as string,
				`the file "${p.reference}" is declared under ${p.keys.map((k) => `"${k}"`).join(' and ')}, and a file or repository is declared once (R504)`,
			)
	}
	for (const record of RECORDS)
		for (const [key, ref] of e[record]) {
			const why = resolver.entryWhy(ref, file)
			if (why !== undefined) fail(key, `${record}: the entry "${key}": ${why} (R507)`)
			else if (record === 'implements' && namesParent(file, ref, resolver.isFile))
				fail(key, `implements: the entry "${key}" names the parent of this spec, which is declared in imports: (R509)`)
			else if (record === 'implements' && !/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(ref) && !isSpec(targetOf(ref, file)))
				fail(
					key,
					`implements: the entry "${key}" names ${ref}, which is no spec file, and a file the spec only cites is declared in imports: (R507); move it with \`rules.mjs entry move <spec file> ${key}\``,
				)
		}
	return out
}

/** The failures of a code spec's `tests:` record (R333, R517): an entry that names no file, or a path that leaves the project. */
function testsFailures(file: string, doc: Doc, resolver: Resolver): Failure[] {
	if (doc.front === undefined || !file.endsWith('.spec.md')) return []
	let tests: unknown
	try {
		tests = (parse(doc.front, FRONT_YAML) as { tests?: unknown } | null)?.tests
	} catch {
		return []
	}
	return (Array.isArray(tests) ? tests : []).flatMap((ref): Failure[] => {
		if (typeof ref !== 'string') return []
		// A `tests:` path is read from the spec file's folder, inside a skill too.
		const why = resolver.entryWhy(/^([./~]|[A-Za-z][A-Za-z0-9+.-]*:\/\/)/.test(ref) ? ref : `./${ref}`, file)
		if (why === undefined) return []
		const line = doc.lines.findIndex((l) => l.trim().replace(/^-\s+["']?|["']$/g, '') === ref) + 1 || 1
		return [{ line, kind: 'record', message: `tests: the entry "${ref}": ${why}` }]
	})
}

/** Every finding of one spec file's citations, records, and IDs, with its cites and the statements it marks. */
export function fileFindings(
	file: string,
	text: string,
	doc: Doc,
	ctx: Context,
): { failures: Failure[]; cites: Cite[]; marked: Marked[]; statements: Statement[] } {
	const { cites, marked, statements, unreadable } = readCites(file, doc, ctx.resolver)
	return {
		failures: [
			...unreadable,
			...referenceFailures(file, cites, ctx),
			...recordFailures(file, doc, ctx),
			...testsFailures(file, doc, ctx.resolver),
			// A spec's verdict record is no spec file: its rows cite criteria, and one ID may have several (R536).
			...(basename(file) === 'verdicts.md' ? [] : duplicateIds(text, doc)),
			...undeclaredEdges(text),
			...useCaseFormFailures(doc, file.endsWith('.spec.md')).map((f) => ({ ...f, kind: 'use-case-form' as const })),
		],
		cites,
		marked,
		statements,
	}
}
