// The structural checks V1 to V16 of the `spec` skill's folder check (folder-check.spec.md), run over a spec folder.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { hasChildTable } from './children-table.js'
import { entries } from './conservative.js'
import { graphFindings } from './edge-graph.js'
import { type Failure, fileFindings, makeContext, recordFailures } from './integrity.js'
import {
	type Doc,
	definedIds,
	git,
	graph,
	isNoExtensions,
	isPlaceholder,
	isPointer,
	isProjectSpecName,
	items,
	leadingId,
	links,
	namesNode,
	projectSpecFileIn,
	type Range,
	read,
	section,
	specFile,
	unbold,
} from './markdown.js'
import { readProject } from './reading.js'
import { entryKind, recordFileOf, sectionHeading } from './record.js'
import { corruptFailure, loadRegistry } from './registry.js'
import { packageRootOf } from './resolve.js'
import {
	FIELDS,
	headingStateAt,
	isFieldLine,
	isHeadingStatement,
	isStateLine,
	isStatementLine,
	parseAt,
	WEIGHT_ORDER,
} from './statement.js'

type Status = 'pass' | 'fail' | 'manual' | 'na'
interface Finding {
	line?: number
	/** The kind of failure, for a finding of the spec reference graph (spec-integrity R328, R329, R373, R374). */
	kind?: Failure['kind']
	message: string
}
interface Check {
	id: string
	status: Status
	findings: Finding[]
	note?: string
}
export interface Options {
	kind?: 'child' | 'standalone'
	ready?: boolean
	reviewSince?: string
	split?: string
	tests?: string[]
}
export interface FolderCheck {
	file: string
	kind: 'child' | 'standalone'
	checks: Check[]
	summary: Record<Status, number>
	ok: boolean
}

/** The sections of a spec, in order (E1, E20). A spec holds the ones it has items for. */
export const SECTIONS = [
	'What',
	'Key terms',
	'Goals',
	'Non-goals',
	'Actors',
	'Use cases',
	'What it serves',
	'Decision graph',
	'Criteria',
	'Causes',
	'Open questions',
	'References',
]
/** The sections V1 requires of each kind of spec (E20). */
export const REQUIRED_SECTIONS = {
	standalone: ['What', 'Use cases', 'Criteria', 'Open questions', 'References'],
	child: ['Use cases', 'Criteria', 'Open questions'],
}
/** The sections a standalone or parent spec presented as ready also requires (E20). */
const READY_SECTIONS = ['Goals', 'Non-goals', 'Actors']
/** The sections a new root spec starts with (spec-create E30): each one but those a spec has only when it
 * holds their items. */
export const ROOT_SECTIONS = SECTIONS.filter((w) => !['What it serves', 'Decision graph', 'Causes'].includes(w))
const PREFIX: [string, RegExp][] = [
	['Non-goals', /^N\d+$/],
	['Key terms', /^K\d+$/],
	['Goals', /^G\d+$/],
	['Actors', /^A\d+$/],
	['Criteria', /^R\d+$/],
	['Causes', /^W\d+$/],
	['Open questions', /^Q\d+$/],
]
export const DELIVERY = ['cli', 'lib', 'library', 'skill', 'mcp']

/** The start of V9's note that lists the questions kept open (E23), which `ready.ts` reads back. */
export const KEPT_OPEN = 'kept open by the Council, not counted: '
/** The start of V9's note part that lists the questions that only ask to confirm an assumed statement (E27). */
export const ASSUMED = 'asks to confirm an assumed statement, not counted: '
/** An open question that only asks to confirm an assumed statement (E27): its text ends with `It is assumed.` */
const isAssumed = (text: string) => /\bIt is assumed\.\s*$/.test(text.trim())
/** An open question the Council chose to keep open (E23): `kept open` in the parenthetical right after its ID, such as `Q65: (kept open by the Council, ...)`. */
const isKeptOpen = (text: string) => /^Q\d+:?\s*\((?:[^()]|\([^()]*\))*\bkept open\b/i.test(text.trim())
/** The items of a section that label an item of their own: the Open questions placeholder and pointers are not. */
const labelled = (title: string, its: { line: number; text: string }[]) =>
	title.toLowerCase() === 'open questions' ? its.filter((it) => !isPlaceholder(it.text) && !isPointer(it.text)) : its

/** A spec's open questions, each open, only asking to confirm an assumed statement (E27), or kept open by the Council (E23). */
export function openQuestions(
	doc: Doc,
): { id: string | undefined; line: number; text: string; kind: 'open' | 'assumed' | 'kept' }[] {
	const oq = section(doc, 'Open questions')
	return (oq ? labelled('Open questions', items(doc, oq)) : []).map((it) => ({
		id: leadingId(it.text),
		line: it.line,
		text: it.text,
		kind: isKeptOpen(it.text) ? 'kept' : isAssumed(it.text) ? 'assumed' : 'open',
	}))
}

const check = (id: string, findings: Finding[], note?: string): Check => ({
	id,
	status: findings.length > 0 ? 'fail' : 'pass',
	findings,
	...(note ? { note } : {}),
})
const other = (id: string, status: Status, note: string, findings: Finding[] = []): Check => ({
	id,
	status,
	findings,
	note,
})

interface Spec {
	file: string
	dir: string
	doc: Doc
	kind: 'child' | 'standalone'
	sec: (title: string, level?: number) => Range | undefined
}

function load(file: string, kind?: Options['kind']): Spec {
	const doc = read(readFileSync(file, 'utf8'))
	const toParent = links(doc).some(
		(l) =>
			/^\.\.\/(?:README\.md|spec\.md)?(#.*)?$/.test(l.target) &&
			existsSync(resolve(dirname(file), l.target.split('#')[0] as string)),
	)
	return {
		file,
		dir: dirname(file),
		doc,
		kind: kind ?? (toParent ? 'child' : 'standalone'),
		sec: (t, l) => section(doc, t, l),
	}
}

/** The feature specs of a spec: each folder directly under its own that holds a `spec.md` or a `README.md`, at any depth of the tree (R413). */
function children(s: Spec): Spec[] {
	return readdirSync(s.dir, { withFileTypes: true }).flatMap((e) => {
		const file = e.isDirectory() ? projectSpecFileIn(join(s.dir, e.name)) : undefined
		return file === undefined ? [] : [load(file, 'child')]
	})
}

function useCases(s: Spec): { heading: number; id: string; title: string; end: number }[] {
	const range = s.sec('Use cases')
	if (!range) return []
	const hs = s.doc.headings.filter((h) => h.level === 3 && h.line > range.from && h.line <= range.to)
	return hs.map((h) => {
		const next = s.doc.headings.find((x) => x.line > h.line && x.level <= 3)
		return {
			heading: h.line,
			id: /^(UC\d+)\b/.exec(unbold(h.text))?.[1] ?? '',
			title: h.text,
			end: next ? next.line - 1 : s.doc.lines.length,
		}
	})
}

function v1(s: Spec, ready = false): Check {
	const f: Finding[] = []
	const h1 = s.doc.headings.filter((h) => h.level === 1)
	if (h1.length !== 1) f.push({ message: `expected one H1 title, found ${h1.length}` })
	const first = h1[0]
	// R443: a spec with both a parent and children carries what a child carries and what only a parent does.
	const both = s.kind === 'child' && children(s).length > 0
	if (first && (s.kind === 'standalone' || both)) {
		const body = s.doc.lines.slice(first.line).find((l) => l.trim() !== '')
		if (body === undefined || /^(#|[-*|>]|```)/.test(body.trim()))
			f.push({ line: first.line, message: 'no one-sentence outcome follows the title' })
	}
	if (first && s.kind === 'child' && !links(s.doc).some((l) => /^\.\./.test(l.target))) {
		f.push({ line: first.line, message: "a feature spec links the parent's terms" })
	}
	let at = -1
	const got = s.doc.headings.filter((h) => h.level === 2)
	for (const h of got) {
		const i = SECTIONS.findIndex((w) => w.toLowerCase() === h.text.toLowerCase())
		if (i < 0) f.push({ line: h.line, message: `unexpected section: ${h.text}` })
		else if (i <= at) f.push({ line: h.line, message: `section out of order: ${h.text}` })
		else at = i
	}
	if (both && !hasChildTable(s.doc.lines.join('\n')))
		f.push({ message: 'a spec with children has a table of children' })
	const parent = s.kind === 'standalone' || both
	const needed = [
		...REQUIRED_SECTIONS[s.kind],
		...(both ? ['References'] : []),
		...(ready && parent ? READY_SECTIONS : []),
	]
	for (const w of needed) {
		if (!got.some((h) => h.text.toLowerCase() === w.toLowerCase())) f.push({ message: `missing section: ${w}` })
	}
	return check('V1', f, 'that the outcome is one sentence is not judged')
}

interface Defined {
	id: string
	file: string
	line: number
}

/**
 * What a spec file holds that its record file needs an entry for (E32): `ids`, its statement IDs; `useCases`, its use
 * cases that hold a field bullet with a state or a heading with a state under it (statement.spec.md E24); `bullets`, the subset of
 * those held by a field bullet, so a missing entry is worded for bullets and not for a heading; and `sections`, the
 * headings above a line with a state and no ID.
 */
function heldBy(file: string): {
	ids: Set<string>
	useCases: Set<string>
	bullets: Set<string>
	sections: Set<string>
} {
	const ids = new Set<string>()
	const useCases = new Set<string>()
	const bullets = new Set<string>()
	const sections = new Set<string>()
	if (!existsSync(file)) return { ids, useCases, bullets, sections }
	const doc = read(readFileSync(file, 'utf8'))
	const headingAt = new Map(doc.headings.map((h) => [h.line - 1, h]))
	let useCase: string | undefined
	let heading: string | undefined
	doc.lines.forEach((line, i) => {
		const h = headingAt.get(i)
		if (h) {
			heading = h.text
			useCase = /^(UC\d+)\b/.exec(unbold(h.text))?.[1] ?? (h.level <= 3 ? undefined : useCase)
		}
		if (doc.skip[i]) return
		if (isHeadingStatement(doc, i)) {
			const uc = /^#+\s+\*{0,2}(UC\d+)/.exec(line)?.[1]
			if (uc) useCases.add(uc)
		} else if (isStatementLine(line)) {
			const id = leadingId(line.replace(/^\s*[-*+]\s+/, ''))
			if (id) ids.add(id)
		} else if (isFieldLine(line) && useCase) {
			useCases.add(useCase)
			bullets.add(useCase)
		} else if (isStateLine(doc, i) && heading !== undefined) sections.add(sectionHeading(heading))
	})
	return { ids, useCases, bullets, sections }
}

/**
 * E32: the record file of a spec matches its statements by `##` heading: `changes.md` the statements of `spec.md` (or `README.md`) and
 * `realization.md`, `<name>.changes.md` those of `<name>.spec.md`, `## UC<n>` the field bullets of a use case or its
 * stateful heading, and a `##` heading of the spec's own text the lines with a state and no ID beneath it.
 */
function records(file: string): Finding[] {
	const rf = recordFileOf(file)
	if (!rf) return []
	const name = basename(rf)
	const held = heldBy(file)
	if (isProjectSpecName(basename(file))) {
		const r = heldBy(join(dirname(file), 'realization.md'))
		for (const id of r.ids) held.ids.add(id)
		for (const sec of r.sections) held.sections.add(sec)
	}
	const f: Finding[] = []
	const seen = new Set<string>()
	if (existsSync(rf)) {
		const doc = read(readFileSync(rf, 'utf8'))
		for (const h of doc.headings.filter((x) => x.level === 2)) {
			const key = h.text.trim()
			if (seen.has(key)) f.push({ message: `${key}: the heading appears twice in ${name}` })
			seen.add(key)
			const kind = entryKind(key).kind
			if (
				kind === 'section'
					? !held.sections.has(key)
					: kind === 'use-case'
						? !held.useCases.has(key)
						: !held.ids.has(key)
			)
				f.push({
					message:
						kind === 'section'
							? `${key}: the entry in ${name} names no heading of the spec above a line with a state and no ID`
							: kind === 'use-case'
								? `${key}: the entry in ${name} names no use case of the spec with a field bullet or a heading that carries a state`
								: `${key}: the entry in ${name} names no statement of the spec`,
				})
		}
	}
	for (const id of held.ids) if (!seen.has(id)) f.push({ message: `${id} has no entry in ${name}` })
	for (const uc of held.useCases)
		if (!seen.has(uc))
			f.push({
				message: `${uc} has ${held.bullets.has(uc) ? 'field bullets' : 'a heading'} with a state and no entry in ${name}`,
			})
	for (const sec of held.sections)
		if (!seen.has(sec)) f.push({ message: `${sec}: a line with a state and no ID has no entry in ${name}` })
	return f
}

function v2(s: Spec): Check {
	const f: Finding[] = []
	for (const [title, pattern] of PREFIX) {
		const range = s.sec(title)
		if (!range) continue
		for (const it of labelled(title, items(s.doc, range))) {
			const id = leadingId(it.text)
			if (!id || !pattern.test(id))
				f.push({
					line: it.line,
					message: `${title}: item does not start with its ID (${pattern.source}): ${it.text.slice(0, 50)}`,
				})
		}
	}
	const uc = s.sec('Use cases')
	if (uc) {
		for (const h of s.doc.headings.filter((x) => x.level === 3 && x.line > uc.from && x.line <= uc.to)) {
			if (!/^UC\d+\b/.test(unbold(h.text)))
				f.push({ line: h.line, message: `Use cases: heading does not start with its ID: ${h.text.slice(0, 50)}` })
		}
	}
	const dg = s.sec('Decision graph')
	if (dg) {
		for (const e of graph(s.doc, dg).edges)
			if (!e.id) f.push({ line: e.line, message: `Decision graph: edge has no ID: ${e.label || e.from}` })
	}
	// E30, E33, E35, E36, E37, E38: the statements, their reference lists, the records of the front matter, and the IDs of the file,
	// read as the whole-project check reads them (integrity.ts).
	const text = s.doc.lines.join('\n')
	// The registry, when the project has one, tells a citation of a removed statement from one of no statement (R331, R400).
	const base = packageRootOf(s.file)
	const registry = loadRegistry(base)
	if (registry.state === 'corrupt') f.push({ kind: 'registry', message: corruptFailure(registry).message })
	const ctx = registry.state === 'ok' ? readProject(base, { registry: registry.registry }).ctx : makeContext(base)
	f.push(...fileFindings(s.file, text, s.doc, ctx).failures)
	f.push(...records(s.file))
	// R399: an edge ID of the graph labels one edge; the IDs of the file are fileFindings's.
	if (dg) {
		const edges = graph(s.doc, dg).edges.filter((e) => e.id)
		for (const e of edges)
			if (edges.filter((x) => x.id === e.id).length > 1)
				f.push({ line: e.line, kind: 'duplicate-id', message: `${e.id} labels two edges of the Decision graph` })
	}
	return check(
		'V2',
		f.filter((x, i) => f.findIndex((y) => y.message === x.message) === i),
	)
}

/** The IDs a spec labels its items with, once each per item: the items of the sections, the use case headings and their extensions, the edges. */
function ownIds(s: Spec): Defined[] {
	const out: Defined[] = []
	const add = (id: string | undefined, line: number) => id && out.push({ id, file: s.file, line })
	// A spec's Actors may repeat the family's actors under the same IDs (E26), so they label no item of their own here.
	for (const [title] of PREFIX.filter(([t]) => t !== 'Actors')) {
		const r = s.sec(title)
		if (r) for (const it of labelled(title, items(s.doc, r))) add(leadingId(it.text), it.line)
	}
	for (const u of useCases(s)) {
		add(u.id, u.heading)
		for (let i = u.heading; i < u.end; i++) {
			const m = /^\s+[-*+]\s+\*{0,2}(UC\d+\.\d+)\b/.exec(s.doc.lines[i] as string)
			if (m && !s.doc.skip[i]) add(m[1], i + 1)
		}
	}
	const dg = s.sec('Decision graph')
	if (dg) for (const e of graph(s.doc, dg).edges) add(e.id, e.line)
	return out
}

function v3(s: Spec): Check {
	const log = git(s.dir, 'log', '-p', '--follow', '--format=%H', '--', basename(s.file))
	if (log === undefined) return other('V3', 'manual', 'the spec has no git history to read')
	const now = new Set(definedIds(s.doc.lines, s.doc.skip))
	const f: Finding[] = []
	for (const commit of log.split(/\n(?=[0-9a-f]{40}\n)/)) {
		const lines = commit.split('\n').slice(1)
		const sign = (c: string) =>
			definedIds(
				lines.filter((l) => l.startsWith(c) && !/^(\+\+\+|---) (a\/|b\/|\/dev\/null)/.test(l)).map((l) => l.slice(1)),
			)
		const removed = new Set(sign('-'))
		const added = new Set(sign('+'))
		const kept = (id: string): boolean => {
			// The spec as the commit left it: an ID it still labels was a second label dropped, not an item removed.
			const text = git(s.dir, 'show', `${commit.slice(0, 40)}:./${basename(s.file)}`)
			if (text === undefined) return false
			const doc = read(text)
			return definedIds(doc.lines, doc.skip).includes(id)
		}
		for (const id of removed)
			if (!added.has(id) && now.has(id) && !kept(id))
				f.push({ message: `${id} was removed in ${commit.slice(0, 7)} and labels an item again` })
	}
	return check(
		'V3',
		[...new Map(f.map((x) => [x.message, x])).values()],
		'an ID kept through an edit of the same item is not a removal',
	)
}

/** A use case's field labels, the statement form's (`statement.spec.md` E21). */
const LABELS: readonly string[] = FIELDS

/**
 * A use case's labelled bullet: the skill's `- **Trigger:** text`, or the house form `- Trigger (decided) text` with
 * its annotation under it, and `- Extensions: none yet.` (E24). The house parenthetical may nest parentheses and run past the line; the text is
 * what follows it on the same line, after a colon when there is one, empty when the parenthetical does not close there.
 */
function field(line: string): { label: string; text: string } | undefined {
	const bold = /^- \*\*([^*:]+):?\*\*:?\s*(.*)$/.exec(line)
	if (bold)
		return LABELS.includes(bold[1] as string) ? { label: bold[1] as string, text: bold[2] as string } : undefined
	const label = LABELS.find((l) => new RegExp(`^- ${l}(?=\\s*[(:])`).test(line))
	if (!label) return undefined
	let rest = line.slice(2 + label.length).trimStart()
	if (rest.startsWith('(')) {
		let depth = 0
		let end = -1
		for (let i = 0; i < rest.length; i++) {
			if (rest[i] === '(') depth++
			else if (rest[i] === ')' && --depth === 0) {
				end = i
				break
			}
		}
		rest = end < 0 ? '' : rest.slice(end + 1)
	}
	return { label, text: rest.replace(/^\s*:?\s*/, '') }
}

const UC_TITLE = /^\*\*(UC\d+)\*\* — (.+) \(([^)]*)\)$/

function v4(s: Spec): Check {
	const f: Finding[] = []
	const dg = s.sec('Decision graph')
	const g = dg ? graph(s.doc, dg) : undefined
	for (const u of useCases(s)) {
		const m = UC_TITLE.exec(u.title)
		if (!m && /^\*\*UC\d+\*\* \(/.test(u.title))
			f.push({
				line: u.heading,
				message: `the heading holds its state, the old form: move it to its own line under the heading, after the annotation: ${u.title}`,
			})
		else if (!m)
			f.push({ line: u.heading, message: `heading is not "### **UCn** — <title> (<actor IDs>)": ${u.title}` })
		else if (!(m[3] as string).split(',').every((a) => /^A\d+(\.\d+)?$/.test(a.trim())))
			f.push({ line: u.heading, message: `${m[1]}: actor IDs are not A<n> or A<n>.<m>: ${m[3]}` })
		const body = s.doc.lines.slice(u.heading, u.end)
		const at = new Map<string, { i: number; text: string }>()
		body.forEach((l, i) => {
			const b = field(l)
			if (b && !s.doc.skip[u.heading + i]) at.set(b.label, { i, text: b.text })
		})
		const need = g ? LABELS : LABELS.filter((l) => l !== 'Entry node')
		let last = -1
		for (const l of need) {
			const x = at.get(l)
			if (!x) f.push({ line: u.heading, message: `${u.id}: missing ${l}` })
			else if (x.i < last) f.push({ line: u.heading + x.i + 1, message: `${u.id}: ${l} is out of order` })
			else last = x.i
		}
		const entry = at.get('Entry node')
		if (g && entry) {
			if (!namesNode(g, entry.text))
				f.push({ line: u.heading + entry.i + 1, message: `${u.id}: Entry node names no node of the Decision graph` })
		}
		const ext = at.get('Extensions')
		if (ext) {
			const subs = body.slice(ext.i + 1).filter((l) => /^\s+[-*+]\s/.test(l))
			if (subs.length === 0) {
				if (!isNoExtensions(ext.text))
					f.push({
						line: u.heading + ext.i + 1,
						message: `${u.id}: Extensions is neither UCn.m items nor "none, <why>"`,
					})
			} else
				for (const l of subs) {
					if (!new RegExp(`^\\s+[-*+]\\s+(?:\\*\\*)?${u.id}\\.\\d+\\b`).test(l) && /^ {1,3}[-*+]\s/.test(l))
						f.push({
							line: u.heading + body.indexOf(l) + 1,
							message: `${u.id}: extension does not start with ${u.id}.m`,
						})
				}
		}
	}
	return check('V4', f)
}

/** A code span: a run of backticks, up to the next run of as many. */
const CODE_SPAN = /(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/g

/** E41: what a criterion's text cites. Text in backticks is an example, and cites nothing. */
function citesOf(prose: string): { uc: string[]; edges: string[] } {
	const text = prose.replace(CODE_SPAN, ' ')
	return {
		uc: [...text.matchAll(/\bUC(\d+(?:\.\d+)?|\*)/g)].map((m) => `UC${m[1]}`),
		edges: [...text.matchAll(/\bE\d+\b/g)].map((m) => m[0]),
	}
}

/**
 * What a criterion cites in the `sdd.from` and `sdd.serves` of its annotation (E40): whether that names a use case, through
 * a key or not, and the edges of its own graph. V2 checks that each item resolves, so V5 does not check it again.
 */
function annotationCites(doc: Doc, line: number): { useCase: boolean; edges: string[] } {
	if (!isStatementLine(doc.lines[line - 1] as string)) return { useCase: false, edges: [] }
	const p = parseAt(doc, line - 1)
	if (!p.ok) return { useCase: false, edges: [] }
	const cited = [...p.from, ...p.serves]
	return {
		useCase: cited.some((x) => /(?:^|[#{,\s])UC\d+(?:\.\d+)?(?=$|[},\s]|\.\.)/.test(x)),
		edges: cited.filter((x) => /^E\d+$/.test(x)),
	}
}

/** Whether a text names an ID of its own spec: not one of another file (`a#R1`), and not a longer ID. */
const namedIn = (text: string, id: string): boolean =>
	new RegExp(`(?<![\\w.#])${id.replace('.', '\\.')}(?!\\w|\\.\\d)`).test(text)

function v5(s: Spec): Check {
	// A spec with children is a parent, whether or not it is also a child (R413); one without is a child, or standalone.
	const kids = children(s)
	const parent = s.kind === 'standalone' || kids.length > 0
	const fam = parent ? [s, ...kids] : [s]
	const f: Finding[] = []
	const crit = s.sec('Criteria')
	if (!crit) return check('V5', [{ message: 'no Criteria section' }])
	const known = new Set(fam.flatMap((m) => ownIds(m).map((d) => d.id)))
	const dg = s.sec('Decision graph')
	const g = dg ? graph(s.doc, dg) : undefined
	const edgeIds = new Set(g?.edges.flatMap((e) => (e.id ? [e.id] : [])))
	// A criterion under a `### UCn` (or, in a parent, `### UC*`) heading of Criteria cites that use case (E25).
	// The headings a criterion sits under, nearest first: `### UC8`, or `#### UC2` under `### The plugin's use cases`.
	const under = s.doc.headings.filter((h) => h.level >= 3 && h.line > crit.from && h.line <= crit.to)
	const headingCite = (line: number) => {
		let level = Number.POSITIVE_INFINITY
		for (const h of under.filter((x) => x.line < line).reverse()) {
			if (h.level >= level) continue
			level = h.level
			const m = /^(UC(?:\d+(?:\.\d+)?|\*))(?![\w.])/.exec(unbold(h.text))
			if (m) return m[1]
		}
		return undefined
	}
	// E5: a derived criterion that no use case asks for is kept while an open question of the spec names it.
	const questions = openQuestions(s.doc)
		.map((q) => q.text)
		.join('\n')
	const asked = (it: { line: number; text: string }): boolean => {
		if (!isStatementLine(s.doc.lines[it.line - 1] as string)) return false
		const p = parseAt(s.doc, it.line - 1)
		const id = leadingId(it.text) as string
		return p.ok && p.state === 'derived' && namedIn(questions, id)
	}
	for (const it of items(s.doc, crit)) {
		if (!leadingId(it.text)) continue
		const c = citesOf(it.text)
		const inherited = headingCite(it.line)
		if (inherited && !c.uc.includes(inherited)) c.uc.push(inherited)
		if (c.uc.length === 0 && !annotationCites(s.doc, it.line).useCase && !asked(it))
			f.push({ line: it.line, message: `${leadingId(it.text)} cites no use case` })
		for (const u of c.uc) {
			if (u === 'UC*') {
				if (!parent) f.push({ line: it.line, message: `${leadingId(it.text)}: UC* is valid only in a parent` })
				else if (![...known].some((k) => k.startsWith('UC')))
					f.push({ line: it.line, message: `${leadingId(it.text)}: UC* stands for no use case: the family holds none` })
			} else if (!known.has(u))
				f.push({ line: it.line, message: `${leadingId(it.text)} cites ${u}, which does not exist` })
		}
		if (g)
			for (const e of c.edges)
				if (!edgeIds.has(e))
					f.push({ line: it.line, message: `${leadingId(it.text)} cites ${e}, which is not in the Decision graph` })
	}
	if (g) {
		const cited = new Set(
			fam.flatMap((m) => {
				const r = m.sec('Criteria')
				return r
					? items(m.doc, r).flatMap((it) => [...citesOf(it.text).edges, ...annotationCites(m.doc, it.line).edges])
					: []
			}),
		)
		const outgoing = new Set(g.edges.map((e) => e.from))
		for (const n of new Set(g.edges.map((e) => e.to))) {
			if (outgoing.has(n)) continue
			if (!g.edges.some((e) => e.to === n && e.id && cited.has(e.id)))
				f.push({ message: `outcome node ${n} is reached by no edge a criterion cites` })
		}
	}
	return check('V5', f)
}

function v6(s: Spec): Check {
	const f: Finding[] = []
	s.doc.lines.forEach((l, i) => {
		// E6: a word in backticks is an example.
		if (/\b(TBD|TODO)\b|not (yet )?built/i.test(l.replace(CODE_SPAN, ' ')))
			f.push({ line: i + 1, message: l.trim().slice(0, 80) })
	})
	return check('V6', f)
}

function v9(s: Spec, ready: boolean | undefined): Check {
	if (!ready) return other('V9', 'na', 'applies to a spec presented as ready; pass --ready')
	const f: Finding[] = []
	const kept: string[] = []
	const assumed: string[] = []
	for (const q of openQuestions(s.doc))
		if (q.kind === 'kept') kept.push(q.id ?? `line ${q.line}`)
		else if (q.kind === 'assumed') assumed.push(q.id ?? `line ${q.line}`)
		else f.push({ line: q.line, message: `open question: ${q.text.slice(0, 60)}` })
	const dg = s.sec('Decision graph')
	if (dg)
		for (const [id, label] of graph(s.doc, dg).nodes)
			if (/\bopen\b/i.test(label)) f.push({ message: `node ${id} is marked open` })
	const note = [
		...(kept.length > 0 ? [`${KEPT_OPEN}${kept.join(', ')}`] : []),
		...(assumed.length > 0 ? [`${ASSUMED}${assumed.join(', ')}`] : []),
	].join('; ')
	return check('V9', f, note || undefined)
}

/** The form of an open question for the Council (E44), which V15's failure prints. */
const QUESTION_FORM = '`Q<n>: <question> Recommend: <your answer>. Unsure: <the sign, and why>.` (references/write.md)'

/** E44: a question for the Council that this change adds or rewords gives a recommendation and why it is asked. */
function v15(s: Spec): Check {
	const oq = s.sec('Open questions')
	const squeeze = (t: string) => t.replace(/\s+/g, ' ')
	const held = squeeze(git(s.dir, 'show', `HEAD:./${basename(s.file)}`) ?? '')
	const f: Finding[] = []
	for (const it of oq ? labelled('Open questions', items(s.doc, oq)) : []) {
		if (!/^Q\d+/.test(it.text.trim()) || isKeptOpen(it.text) || isAssumed(it.text)) continue
		if (/\bRecommend:/.test(it.text) && /\bUnsure:/.test(it.text)) continue
		if (held.includes(squeeze(it.text.trim()))) continue
		const id = leadingId(it.text) ?? `line ${it.line}`
		f.push({ line: it.line, message: `${id} asks the Council with no recommendation or reason: ${QUESTION_FORM}` })
	}
	if (f.length > 0 && git(s.dir, 'rev-parse', '--git-dir') === undefined)
		return other('V15', 'manual', 'no git history says which questions the spec already held', f)
	return check('V15', f)
}

/** The form of a question that covers assumed statements (E45), which V16's failure prints. */
const ASSUMED_FORM = '`Q<n>: <question> (<ID>, <ID>)? It is assumed.`'

/** E45: each statement this change records assumed, or rewords, is named by a question that asks to confirm it. */
function v16(s: Spec): Check {
	const oq = s.sec('Open questions')
	const covering = (oq ? labelled('Open questions', items(s.doc, oq)) : [])
		.filter((it) => isAssumed(it.text))
		.map((it) => it.text)
		.join('\n')
	const squeeze = (t: string) => t.replace(/\s+/g, ' ')
	const head = git(s.dir, 'show', `HEAD:./${basename(s.file)}`) ?? ''
	const held = squeeze(head)
	const heldStates = entries(head).byId
	const covers = (id: string): boolean => namedIn(covering, id)
	const f: Finding[] = []
	let useCase: string | undefined
	s.doc.lines.forEach((line, i) => {
		if (s.doc.skip[i]) return
		const heading = /^(#{1,6})\s+\**(UC\d+)?/.exec(line)
		if (heading) useCase = heading[2]
		// A use case's state stands under its heading (statement.spec.md E24), so the heading line alone says nothing of it.
		const stateAt = heading && useCase ? headingStateAt(s.doc, i) : undefined
		if (stateAt !== undefined && s.doc.lines[stateAt]?.trim() === '(assumed)' && useCase) {
			if (heldStates.get(useCase)?.state !== 'assumed' && !covers(useCase))
				f.push({ line: i + 1, message: `${useCase} is assumed and no open question covers it: add ${ASSUMED_FORM}` })
			return
		}
		const own = /^\s*(?:[-*+]|#{3,})\s+\*{0,2}([A-Z]{1,3}\d+(?:\.\d+)?)\*{0,2}\s+\(assumed\)/.exec(line)?.[1]
		const field = /^\s*[-*+]\s+\*{0,2}[A-Z][A-Za-z ]+?\*{0,2}:?\*{0,2}\s+\(assumed\)/.test(line)
		const id = own ?? (field ? useCase : undefined)
		if (!id || held.includes(squeeze(line.trim()))) return
		if (covers(id)) return
		f.push({ line: i + 1, message: `${id} is assumed and no open question covers it: add ${ASSUMED_FORM}` })
	})
	if (f.length > 0 && git(s.dir, 'rev-parse', '--git-dir') === undefined)
		return other('V16', 'manual', 'no git history says which statements the spec already held', f)
	return check('V16', f)
}

function v10(s: Spec, since: string | undefined): Check {
	if (!since) return other('V10', 'na', 'applies to a review run without the user; pass --review-since <rev>')
	const diff = git(s.dir, 'diff', '-U0', since, '--', s.file)
	if (diff === undefined) return other('V10', 'manual', `git could not diff the spec against ${since}`)
	const f = diff
		.split('\n')
		.filter((l) => /^[-+]/.test(l) && !/^(\+\+\+|---) /.test(l))
		.filter((l) => /^(N|A|UC)\d/.test(l.slice(1).replace(/^[\s|#*`>-]+/, '')))
		.map((message) => ({ message }))
	return check('V10', f)
}

const SPLIT_FILES = [':/', ':(top,exclude,glob)**/*changes.md', ':(top,exclude,glob)**/registry.json']
/** A line a split writes: a title, an outcome (a state with no ID), an entry that names a spec, an annotation, and a group of criteria. */
const SPLIT_LINE = new RegExp(
	`^(?:# |\\((?:${WEIGHT_ORDER.join('|')})\\) |\\s+ail\\.(?:implements|imports)\\.[a-z0-9-]+: |\\s*<!-- ail\\b|### \\**UC\\**$)`,
)
function v11(s: Spec, commit: string | undefined): Check {
	if (!commit) return other('V11', 'na', 'applies to a split commit; pass --split <commit>')
	// A record file is no part of the spec (E31), and a registry is kept by the commands.
	const show = git(s.dir, 'show', '-U0', '--format=', commit, '--', ...SPLIT_FILES)
	if (show === undefined) return other('V11', 'manual', `git could not show ${commit}`)
	const counts = new Map<string, number>()
	for (const l of show.split('\n')) {
		if (!/^[-+][^-+]/.test(l)) continue
		// A moved use case takes an ID of its new spec, in its heading, its extensions, and its criteria group's heading (spec-integrity R357).
		const line = l.slice(1).replace(/^(\s*(?:[-*+]|#{1,6})\s+\**)UC\d+(?:\.\d+)?/, '$1UC')
		counts.set(line, (counts.get(line) ?? 0) + 1)
	}
	const f = [...counts]
		.filter(
			([line, n]) => n === 1 && !SPLIT_LINE.test(line) && !/\]\(\.\.\/[^)]*\)/.test(line) && !line.startsWith('|'),
		)
		.map(([message]) => ({ message }))
	return check('V11', f, "as the skill's command reads: a line whose text starts with - or + is not listed")
}

function walk(path: string): string[] {
	if (!existsSync(path)) return []
	if (!statSync(path).isDirectory()) return [path]
	return readdirSync(path).flatMap((n) => walk(join(path, n)))
}

function v12(s: Spec, tests: string[] | undefined): Check {
	if (!tests?.length) return other('V12', 'na', 'applies after Derive tests; pass --tests <file or folder>...')
	const text = tests
		.flatMap(walk)
		.map((p) => readFileSync(p, 'utf8'))
		.join('\n')
	const features = walk(s.dir)
		.filter((p) => p.endsWith('.feature'))
		.map((p) => ({ message: `a .feature file was added: ${p}` }))
	const crit = s.sec('Criteria')
	const missing = (crit ? items(s.doc, crit) : []).flatMap((it) => {
		const id = leadingId(it.text)
		return id && !new RegExp(`\\b${id}\\b`).test(text) ? [{ line: it.line, message: `${id} is named by no test` }] : []
	})
	if (features.length > 0) return check('V12', [...features, ...missing])
	if (missing.length > 0)
		return other('V12', 'manual', 'a criterion of a skill-instruction use case needs no test; judge each', missing)
	return check('V12', [])
}

function v13(s: Spec): Check {
	const names = readdirSync(s.dir, { withFileTypes: true })
		.filter((e) => e.isDirectory())
		.map((e) => e.name)
	if (s.kind === 'child') names.push(basename(s.dir))
	return check(
		'V13',
		names
			.filter((n) => DELIVERY.includes(n.toLowerCase()))
			.map((n) => ({ message: `child folder ${n} is named for a delivery or layer` })),
		'only the names the skill lists are checked',
	)
}

function v14(s: Spec, ready: boolean | undefined): Check {
	if (!ready || (s.kind === 'child' && children(s).length === 0))
		return other('V14', 'na', 'applies to a standalone or parent spec presented as ready; pass --ready')
	const refs = s.sec('References')
	const body = refs ? s.doc.lines.slice(refs.from, refs.to).filter((_, i) => !s.doc.skip[refs.from + i]) : []
	const ok =
		body.some((l) => /^\s*(?:[-*]\s*)?Research: skipped,\s*\S/.test(l)) ||
		body.some((l) => [...l.matchAll(/\[([^\]]*)\]\(([^)\s]+)/g)].some((m) => /research/i.test(`${m[1]} ${m[2]}`)))
	return check(
		'V14',
		ok ? [] : [{ message: 'References has neither a research link nor "Research: skipped, <reason>"' }],
	)
}

/** E42: what a passing spec still needs, for the command's output. */
export const NEXT_JUDGE =
	'in your return, give each question you ask the Council with its `Recommend:` and `Unsure:` as the spec holds them. Passing is not ready: readiness is the Ready call of `spec-controller`, which has a cold spec judge grade the spec, runs the independent reader where it is called for, and then `record ready`. A Write does not check it: return, and the caller sends `Ready:` once the draft is complete'

export function checkFolder(path: string, opts: Options = {}): FolderCheck {
	const file = specFile(path)
	if (!file) throw new Error(`no spec at ${path}`)
	// A code spec runs only the record check of E32, the check of its records, E36, and of its decision graph, E46, E47.
	if (basename(file).endsWith('.spec.md')) {
		const doc = read(readFileSync(file, 'utf8'))
		const v2 = check('V2', [
			...records(file),
			...recordFailures(file, doc, makeContext(packageRootOf(file))),
			// R568: a code spec's edges sit on the chart that holds their start node, and each `E` ID is on one.
			...graphFindings(doc.lines.join('\n')),
		])
		const summary: Record<Status, number> = { pass: 0, fail: 0, manual: 0, na: 0 }
		summary[v2.status]++
		return { file, kind: 'standalone', checks: [v2], summary, ok: v2.status === 'pass' }
	}
	const s = load(file, opts.kind)
	const checks: Check[] = [
		v1(s, opts.ready),
		v2(s),
		v3(s),
		v4(s),
		v5(s),
		v6(s),
		other('V7', 'manual', 'whether a criterion names an implementation or pins an encoding takes judgment'),
		other('V8', 'manual', 'whether the spec holds design, tasks, a stack choice, or alternatives takes judgment'),
		v9(s, opts.ready),
		v10(s, opts.reviewSince),
		v11(s, opts.split),
		v12(s, opts.tests),
		v13(s),
		v14(s, opts.ready),
		v15(s),
		v16(s),
	]
	const summary: Record<Status, number> = { pass: 0, fail: 0, manual: 0, na: 0 }
	for (const c of checks) summary[c.status]++
	return { file, kind: s.kind, checks, summary, ok: summary.fail === 0 }
}
