// The findings of the spec reference graph for one spec file (spec-integrity R327 to R330, R373, R374, R399, R446, R502,
// R503, R504, R507, R509, R518): what its statements cite, what its front matter declares, and the IDs it labels.
// Reading is `resolve.ts`'s, `entries.ts`'s, and `labels.ts`'s; this piece judges. The whole-project check (`project.ts`)
// and the structural check `validate.ts` V2 both call it, so the two report the same finding for the same file.
import { basename, dirname, join, resolve } from 'node:path'
import { readEntries } from './entries.js'
import { disk, type Files } from './files.js'
import { declaredLabelsAt } from './labels.js'
import { type Doc, section } from './markdown.js'
import { makeResolver, type Resolution, type Resolver, specFiles } from './resolve.js'
import { isStatementStart, lint, parseAt } from './statement.js'
import { ENFORCE_USE_CASE_FORM, useCaseFormFailures } from './use-case-form.js'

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
	/** Whether the finding of spec-integrity R549 is reported (use-case-form.ts holds the switch that is its default). */
	useCaseForm: boolean
}

/** A context over the spec files under a package root; `legacy: false` refuses the forms before the keyed ones (R502). */
export function makeContext(
	root: string,
	legacy = true,
	registry?: RegistryView,
	fs: Files = disk,
	useCaseForm: boolean = ENFORCE_USE_CASE_FORM,
): Context {
	let spec: Set<string> | undefined
	return {
		...(registry ? { registry } : {}),
		resolver: makeResolver(root, new Map(), { legacy, fs }),
		useCaseForm,
		isSpec: (file) => (spec ??= new Set(specFiles(root, fs).map((f) => resolve(f)))).has(resolve(file)),
	}
}

const CTX = { 'sdd.from': 'from', 'sdd.serves': 'serves', 'sdd.decided-by': 'decided-by' } as const

/** The statements a cite names by its form, whether or not they exist (R331, R405). */
export const namesOfCite = (ctx: Context, file: string, cite: Cite): { file: string; id: string }[] =>
	ctx.resolver.names(cite.item, file, CTX[cite.list])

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
	doc.lines.forEach((line, i) => {
		if (doc.skip[i] || !isStatementStart(line)) return
		const p = parseAt(doc, i)
		if (!p.ok) return
		const statement = p.id ?? p.field ?? 'the line'
		if (p.id !== undefined)
			statements.push({ id: p.id, line: i + 1, ...(p.removing !== undefined ? { removing: p.removing } : {}) })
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
	})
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
		const source = /^(Council(?: \d{4}-\d{2}-\d{2})?|[^\s#]+#\d+)(?:\s+(.+))?$/.exec(it)
		if (source) {
			const rest = (source[2] ?? '').trim()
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

/** The IDs a file labels twice or more (R399): each such item, with its line. */
function duplicateIds(text: string, doc: Doc): Failure[] {
	const at = new Map<string, number[]>()
	// A heading under Criteria that starts with a use case's label groups the criteria that cite it (validate E25) and labels no item.
	const criteria = section(doc, 'Criteria')
	// The rows of a table headed `Edge` list the edges that the criteria of the same IDs carry out, and label no item.
	const edgeRows = new Set<number>()
	for (let i = 0; i < doc.lines.length; i++)
		if (/^\|\s*Edge\s*\|/i.test(doc.lines[i] as string))
			for (let j = i + 1; (doc.lines[j] ?? '').startsWith('|'); j++) edgeRows.add(j + 1)
	for (const { label, line } of declaredLabelsAt(text)) {
		if (edgeRows.has(line)) continue
		if (criteria && line > criteria.from && line <= criteria.to && /^#{3,}\s/.test(doc.lines[line - 1] ?? '')) continue
		at.set(label, [...(at.get(label) ?? []), line])
	}
	const out: Failure[] = []
	for (const [id, lines] of at)
		if (lines.length > 1)
			for (const line of lines)
				out.push({
					line,
					kind: 'duplicate-id',
					message: `${id} labels ${lines.length === 2 ? 'two' : lines.length} items of one file, at lines ${lines.join(', ')}`,
				})
	return out
}

const lineOfKey = (doc: Doc, key: string): number => {
	const i = doc.lines.findIndex(
		(l, n) => n > 0 && doc.skip[n] && new RegExp(`^\\s+${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`).test(l),
	)
	return i < 0 ? 1 : i + 1
}

/** Whether a path names the spec file of the folder that directly holds the folder of `file` (R509). */
export const namesParent = (file: string, ref: string, isFile: (path: string) => boolean): boolean => {
	if (!['README.md', 'spec.md'].includes(basename(file))) return false
	const parent = join(dirname(dirname(resolve(file))), basename(file))
	return isFile(parent) && resolve(dirname(file), ref) === parent
}

/**
 * The failures of a file's `implements:`, `imports:`, and `sources:` (R446, R503, R504, R507, R509): a key that breaks
 * the key rule, a key declared twice across the three, a file declared twice, an entry that is no reference or whose
 * path names no file, and a child design spec whose `implements:` names its parent. A record written as a list, the
 * form before the keyed one, holds no key and is accepted until the migration.
 */
export function recordFailures(file: string, doc: Doc, resolver: Resolver): Failure[] {
	if (doc.front === undefined) return []
	const e = readEntries(doc.front)
	const out: Failure[] = []
	const fail = (key: string, message: string) => out.push({ line: lineOfKey(doc, key), kind: 'record', message })
	for (const p of e.problems) {
		if (p.kind === 'bad-key')
			fail(
				p.key,
				`${p.record}: the key "${p.key}" breaks the key rule (R446): one to 64 lowercase letters, digits, or hyphens, not beginning or ending with one, and no two in a row`,
			)
		else if (p.kind === 'bad-entry')
			fail(p.key, `${p.record}: the entry "${p.key}" is no reference: it holds a path or a URL (R507)`)
		else if (p.kind === 'key-twice')
			fail(
				p.key,
				`the key "${p.key}" is declared in ${p.records.join(' and ')}, and a key is unique across the three records (R503)`,
			)
		else
			fail(
				p.keys[p.keys.length - 1] as string,
				`the file "${p.reference}" is declared under ${p.keys.map((k) => `"${k}"`).join(' and ')}, and a file is declared once (R504)`,
			)
	}
	for (const record of ['implements', 'imports', 'sources'] as const)
		for (const [key, ref] of e[record]) {
			const why = resolver.entryWhy(ref, file)
			if (why !== undefined) fail(key, `${record}: the entry "${key}": ${why} (R507)`)
			else if (record === 'implements' && namesParent(file, ref, resolver.isFile))
				fail(
					key,
					`implements: the entry "${key}" names the parent of this design spec, which is declared in imports: (R509)`,
				)
		}
	return out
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
			...recordFailures(file, doc, ctx.resolver),
			...duplicateIds(text, doc),
			...(ctx.useCaseForm && file.endsWith('.spec.md')
				? useCaseFormFailures(doc).map((f) => ({ ...f, kind: 'use-case-form' as const }))
				: []),
		],
		cites,
		marked,
		statements,
	}
}
