// The pass to the use cases of the implementation specs (migrate.spec.md E44 to E53, parent R306, R305, R199, R286): each plain
// heading `### UC<n> — <title> (<actors>)` becomes the statement `### **UC<n>** (<state>) — …` with its annotation under it,
// the items of its `- **serves:**` bullet move into `sdd.serves` through the keys the spec declares, and the old forms go
// to the use case's record entry. It writes through the write step, as the bold pass does (R320, R345), and a use case
// already in the bold form is not touched, so a second run changes nothing.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, relative, resolve, sep } from 'node:path'
import { type Entries, readEntries } from './entries.js'
import { type Doc, isAnnotationComment, isDesignName, read } from './markdown.js'
import { withParagraph } from './paragraph.js'
import { type Reading, readProject } from './reading.js'
import { recordFileOf } from './record.js'
import { expandRange, fragmentOf, type Member } from './reference.js'
import { prepareReferences } from './refwrite.js'
import {
	FIELDS,
	indentOf,
	isState,
	lowestWeight,
	optedIn,
	parseAt,
	readAnnotation,
	splitItems,
	writeAnnotation,
} from './statement.js'
import { plainHeadings } from './use-case-form.js'
import { type Edit, WriteFailure, writeEdits } from './write.js'

export interface UseCaseOptions {
	/** Writes nothing, and tells what would be written (E53). */
	dryRun?: boolean
	/** The day of the run, `YYYY-MM-DD`, which opens each record paragraph (E52). */
	date?: string
	/** For a test of a failure partway: write files through this, which may throw. */
	write?: (path: string, text: string) => void
}

export interface UseCaseMigration {
	root: string
	/** Whether files were written: never on a dry run, and never while an item is refused. */
	written: boolean
	/** The files that were, or on a dry run would be, written, relative to the root. */
	changed: string[]
	files: number
	/** The use case headings written as statements. */
	useCases: number
	/** The state-first field bullets written in the field-bullet form (E48). */
	normalized: number
	/** The `- **serves:**` bullets removed. */
	bullets: number
	/** The items of those bullets, moved to `sdd.serves`. */
	items: number
	/** The items whose ID another file than the one they named held (E51). */
	rekeyed: number
	/** The `imports:` entries added (E51). */
	entries: number
	/** What the pass refuses, each with its file, its line, and why (E51): nothing was written then. */
	refused: { file: string; line?: number; reason: string }[]
}

const STATE_FIRST = new RegExp(`^(\\s*)- \\((\\w+)\\) \\*\\*(${FIELDS.join('|')}):\\*\\*\\s*(.*)$`)
const HOUSE = new RegExp(`^- (${FIELDS.join('|')}) \\((\\w+)\\)`)
const SERVES = /^- \*\*serves:\*\*\s*(.*)$/
const HEADING = /^(###\s+)(UC\d+)(\s+—\s.*)$/
const CODE = /^(?:\.(?:ts|tsx|js|mjs|cjs))$/

interface Bullet {
	at: number
	/** The index after the bullet's own lines: its wrapped lines, its annotation, and what is nested under it. */
	end: number
}

/** The bullet at line `i`: the lines after it up to a blank line or a line that is not indented. */
function spanOf(doc: Doc, i: number): Bullet {
	let end = i + 1
	while (
		end < doc.lines.length &&
		!doc.skip[end] &&
		(doc.lines[end] as string).trim() !== '' &&
		indentOf(doc.lines[end] as string) > 0
	)
		end++
	return { at: i, end }
}

/** The index of the annotation line of a bullet: its last line, when that is an indented `ail` comment. */
function annotationOf(doc: Doc, b: Bullet): number | undefined {
	const last = b.end - 1
	return last > b.at && isAnnotationComment(doc.lines[last] as string) ? last : undefined
}

interface Plan {
	id: string
	heading: number
	title: string
	end: number
	edits: { at: number; end: number; lines: string[] }[]
	states: string[]
	decidedBy: string[]
	serves: string[]
	servesBullet?: { text: string; line: number }
	normalized: { head: string; now: string }[]
	problems: { line: number; reason: string }[]
	/** The IDs of the actors of the heading. */
	actors: string[]
}

/** The use cases of a document whose heading is plain: each with its bullets read (E45 to E50). */
function plans(doc: Doc): Plan[] {
	const out: Plan[] = []
	const plain = new Map(plainHeadings(doc).map((p) => [p.line - 1, p.id]))
	const headings: number[] = []
	doc.lines.forEach((l, i) => {
		if (!doc.skip[i] && /^#{1,3}\s/.test(l)) headings.push(i)
	})
	for (const h of headings) {
		const line = doc.lines[h] as string
		const id = plain.get(h)
		if (id === undefined) continue
		const next = headings.find((x) => x > h)
		const end = next ?? doc.lines.length
		const m = HEADING.exec(line)
		const plan: Plan = {
			id,
			heading: h,
			title: line,
			end,
			edits: [],
			states: [],
			decidedBy: [],
			serves: [],
			normalized: [],
			problems: [],
			actors:
				/\(([^)]*)\)\s*$/
					.exec(line)?.[1]
					?.split(',')
					.map((a) => a.trim()) ?? [],
		}
		if (!m)
			plan.problems.push({
				line: h + 1,
				reason: `${id}: the heading is not "### ${id} — <title> (<actor IDs>)": ${line}`,
			})
		for (let i = h + 1; i < end; i++) {
			if (doc.skip[i] || indentOf(doc.lines[i] as string) !== 0) continue
			const text = doc.lines[i] as string
			const first = STATE_FIRST.exec(text)
			const house = HOUSE.exec(text)
			const serves = SERVES.exec(text)
			if (!first && !house && !serves) continue
			const b = spanOf(doc, i)
			if (serves) {
				const wrapped = [serves[1] as string, ...doc.lines.slice(i + 1, b.end).map((l) => l.trim())]
				const joined = wrapped.join(' ').trim()
				plan.servesBullet = { text: `- **serves:** ${joined}`, line: i + 1 }
				plan.serves.push(...splitItems(joined))
				plan.edits.push({ at: i, end: b.end, lines: [] })
				continue
			}
			const state = (first ? first[2] : house?.[2]) as string
			const field = (first ? first[3] : house?.[1]) as string
			if (!isState(state)) {
				plan.problems.push({ line: i + 1, reason: `${id}: the ${field} bullet opens with ${state}, which is no state` })
				continue
			}
			plan.states.push(state)
			const at = annotationOf(doc, b)
			if (at !== undefined) {
				const read = readAnnotation(doc.lines[at] as string)
				if (read.ok) for (const d of read.annotation.decidedBy) mergeDecision(plan.decidedBy, d)
			}
			if (first) {
				const rest = first[4] as string
				plan.normalized.push({ head: `- (${state}) **${field}:**`, now: `- ${field} (${state})` })
				plan.edits.push({
					at: i,
					end: i + 1,
					lines: [`${first[1] as string}- ${field} (${state})${rest === '' ? '' : ` ${rest}`}`],
				})
				if (at === undefined) plan.edits.push({ at: b.end, end: b.end, lines: ['  <!-- ail -->'] })
			}
		}
		out.push(plan)
	}
	return out
}

/** Adds a decision item to the list, merging it into the item of the same source so that each ID is named once (E50). */
function mergeDecision(list: string[], item: string): void {
	const split = /^(.*?) \{(.*)\}$/.exec(item)
	if (!split) {
		if (!list.includes(item)) list.push(item)
		return
	}
	const [, source, body] = split as unknown as [string, string, string]
	const ids = body.split(',').map((s) => s.trim())
	const at = list.findIndex((x) => x.startsWith(`${source} {`) && x.endsWith('}'))
	if (at < 0) {
		list.push(`${source} {${[...new Set(ids)].join(', ')}}`)
		return
	}
	const have = (list[at] as string)
		.slice(source.length + 2, -1)
		.split(',')
		.map((s) => s.trim())
	list[at] = `${source} {${[...new Set([...have, ...ids])].join(', ')}}`
}

/** The bare key of an `sdd.from` item that a record of the file declares, or undefined. */
const bareKey = (item: string, declared: ReadonlySet<string>): string | undefined =>
	/^[a-z0-9][a-z0-9-]*$/.test(item) && declared.has(item) ? item : undefined

/**
 * The source E49 gives a use case: the key its actors or extensions hold, else the key of the entry for the code or skill
 * the spec specifies, else that file by its path, which the reference writer gives an entry when it exists beside the spec, else the spec's sole `imports:` entry.
 */
function sourceOf(
	doc: Doc,
	file: string,
	plan: Plan,
	entries: Entries,
): { key: string } | { path: string } | undefined {
	const declared = new Set([...entries.implements.keys(), ...entries.imports.keys()])
	const held: string[] = []
	const take = (i: number) => {
		const p = parseAt(doc, i)
		if (p.ok) for (const f of p.from) held.push(f)
	}
	for (const a of plan.actors)
		doc.lines.forEach((l, i) => {
			if (!doc.skip[i] && new RegExp(`^\\s*[-*+]\\s+\\*\\*${a}\\*\\*`).test(l)) take(i)
		})
	for (let i = plan.heading + 1; i < plan.end; i++)
		if (!doc.skip[i] && /^\s*[-*+]\s+\*\*UC\d+\.\d+\*\*/.test(doc.lines[i] as string)) take(i)
	for (const item of held) {
		const key = bareKey(item, declared)
		if (key !== undefined) return { key }
	}
	const name = basename(file).replace(/\.spec\.md$/, '')
	const here = dirname(file)
	const specifies = (base: string): boolean =>
		base === 'SKILL.md' || (base.startsWith(`${name}.`) && CODE.test(base.slice(name.length)))
	for (const record of [entries.imports, entries.implements])
		for (const [key, ref] of record) {
			if (/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(ref)) continue
			const target = resolve(here, ref)
			if (dirname(target) === here && specifies(basename(target))) return { key }
		}
	for (const base of ['.ts', '.tsx', '.js', '.mjs', '.cjs'].map((e) => `${name}${e}`).concat('SKILL.md'))
		if (existsSync(resolve(here, base))) return { path: `./${base}` }
	// no such file beside the spec: its sole `imports:` entry is the source
	if (entries.imports.size === 1) return { key: [...entries.imports.keys()][0] as string }
	return undefined
}

/** `./x` or `../x`, the path of `to` from the folder `dir`. */
const pathFrom = (dir: string, to: string): string => {
	const rel = relative(dir, to).split(sep).join('/')
	return rel.startsWith('..') ? rel : `./${rel}`
}

const ids = (m: Member): string[] => ('id' in m ? [m.id] : 'first' in m ? [m.first, m.last] : [])
const written = (m: Member): string => ('id' in m ? m.id : 'first' in m ? `${m.first}..${m.last}` : m.bad)

interface Resolved {
	/** The items to hand to the reference writer, each as a path from the spec, or as given when no file can be read. */
	items: string[]
	/** Each item that was re-keyed: the item as written, and the file and member it names now. */
	rekeyed: { item: string; file: string; member: string }[]
	problems: string[]
}

/** Reads each item of a serves bullet to the file that holds its ID (E47, E51). */
function resolveItems(reading: Reading, spec: string, entries: Entries, items: string[]): Resolved {
	const out: Resolved = { items: [], rekeyed: [], problems: [] }
	const dir = dirname(spec)
	const defined = (f: string): ReadonlySet<string> | undefined => reading.defined.get(reading.shown(f))
	const holds = (f: string, want: string[]): boolean => {
		const d = defined(f)
		return d !== undefined && want.every((x) => d.has(x))
	}
	const declaredFiles = (): string[] => {
		const found: string[] = []
		for (const record of [entries.implements, entries.imports])
			for (const ref of record.values()) {
				const f = reading.ctx.resolver.fileOf(ref, spec)
				if (f !== undefined && !found.includes(resolve(f))) found.push(resolve(f))
			}
		return found
	}
	const seen = new Set<string>()
	for (const item of items) {
		const m = /^([^#\s]+)#(\S.*)$/.exec(item)
		if (!m) {
			out.problems.push(`${item} is no <key or path>#<ID>`)
			continue
		}
		const q = m[1] as string
		const fragment = fragmentOf(m[2] as string)
		if ('bad' in fragment || fragment.members.some((x) => 'bad' in x)) {
			out.problems.push(
				`${item}: ${'bad' in fragment ? fragment.bad : 'its fragment is no ID, braced group, or range'}`,
			)
			continue
		}
		const isPath = /[/.~]/.test(q)
		const ref = isPath ? q : (entries.implements.get(q) ?? entries.imports.get(q))
		const named = ref === undefined ? undefined : reading.ctx.resolver.fileOf(ref, spec)
		// A key whose entry is a URL names no file this pass reads: the item is kept as written.
		if (ref !== undefined && named === undefined && /^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(ref)) {
			if (!seen.has(item)) out.items.push(item)
			seen.add(item)
			continue
		}
		let moved = false
		for (const member of fragment.members) {
			const want = ids(member).flatMap((x) => (x.includes('..') ? [] : [x]))
			if (want.length > 0 && 'first' in member) {
				const range = expandRange(member.first, member.last)
				if (typeof range === 'string') {
					out.problems.push(`${item}: ${range}`)
					continue
				}
			}
			let file = named === undefined ? undefined : resolve(named)
			if (file === undefined || !holds(file, want)) {
				moved = true
				const declared = declaredFiles().filter((f) => holds(f, want))
				const designs = reading.files.filter(
					(f) => isDesignName(basename(f)) && resolve(f) !== resolve(spec) && holds(f, want),
				)
				const found = declared.length > 0 ? declared : designs
				if (found.length === 0) {
					out.problems.push(`${item}: no file holds ${want.join(', ')}, so no key names it`)
					continue
				}
				if (found.length > 1) {
					out.problems.push(
						`${item}: ${want.join(', ')} is held by ${found.map((f) => reading.shown(f)).join(' and ')}, so no key is told from the others`,
					)
					continue
				}
				file = found[0] as string
			}
			const next = `${pathFrom(dir, file)}#${written(member)}`
			if (!seen.has(next)) out.items.push(next)
			seen.add(next)
			if (moved) out.rekeyed.push({ item, file, member: written(member) })
		}
	}
	return out
}

export function migrateUseCases(rootPath: string, opts: UseCaseOptions = {}): UseCaseMigration {
	const root = resolve(rootPath)
	const result: UseCaseMigration = {
		root,
		written: false,
		changed: [],
		files: 0,
		useCases: 0,
		normalized: 0,
		bullets: 0,
		items: 0,
		rekeyed: 0,
		entries: 0,
		refused: [],
	}
	if (!existsSync(root) || !statSync(root).isDirectory()) return result
	const date = opts.date ?? new Date().toISOString().slice(0, 10)
	const reading = readProject(root)
	const edits: Edit[] = []
	for (const file of reading.files.filter((f) => f.endsWith('.spec.md'))) {
		const before = reading.text(file)
		const doc = reading.doc(file)
		if (!optedIn(doc)) continue
		const found = plans(doc)
		if (found.length === 0) continue
		const shown = reading.shown(file)
		const refuse = (line: number, reason: string) => result.refused.push({ file: shown, line, reason })
		let text = before
		const entries = readEntries(doc.front)
		const paragraphs = new Map<string, string[]>()
		const finals: { plan: Plan; from: string[]; serves: string[]; decidedBy: string[]; state: string }[] = []
		for (const plan of found) {
			for (const p of plan.problems) refuse(p.line, p.reason)
			const state = lowestWeight(plan.states) ?? 'induced'
			const source = sourceOf(doc, file, plan, entries)
			if (state === 'induced' && source === undefined)
				refuse(
					plan.heading + 1,
					`${plan.id} comes out induced and has no source: no key its actors or extensions hold in sdd.from, and no imports: entry for the code or skill this spec specifies (parent K5, R305)`,
				)
			const resolved = resolveItems(reading, file, entries, plan.serves)
			const at = plan.servesBullet?.line ?? plan.heading + 1
			for (const reason of resolved.problems) refuse(at, `${plan.id}: ${reason}`)
			const prepared = prepareReferences({
				file,
				text,
				root,
				lists: {
					from: source !== undefined && 'path' in source ? [source.path] : [],
					serves: resolved.items,
					decidedBy: plan.decidedBy,
				},
			})
			if (!prepared.ok) {
				refuse(at, `${plan.id}: ${prepared.message}`)
				continue
			}
			text = prepared.text
			result.entries += prepared.added.length
			result.useCases++
			result.normalized += plan.normalized.length
			result.items += plan.serves.length
			result.rekeyed += new Set(resolved.rekeyed.map((r) => r.item)).size
			if (plan.servesBullet) result.bullets++
			finals.push({
				plan,
				from: source !== undefined && 'key' in source ? [source.key] : prepared.lists.from,
				serves: prepared.lists.serves,
				decidedBy: prepared.lists.decidedBy,
				state,
			})
			const keyOf = (f: string): string | undefined => {
				const now = readEntries(read(prepared.text).front)
				for (const record of [now.implements, now.imports, now.sources])
					for (const [k, ref] of record)
						if (!/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(ref) && resolve(dirname(file), ref) === resolve(f)) return k
				return undefined
			}
			const lines: string[] = [
				`Record before ${date}: the heading \`${plan.title.trimEnd()}\`, now \`${plan.title.replace(HEADING, '$1**$2** (' + state + ')$3').trimEnd()}\`.`,
				...plan.normalized.map((n) => `Record before ${date}: the field bullet \`${n.head}\`, now \`${n.now}\`.`),
			]
			if (plan.servesBullet) {
				const moves = resolved.rekeyed.map(
					(r) => `${r.item} re-keyed to ${keyOf(r.file) ?? pathFrom(dirname(file), r.file)}#${r.member}`,
				)
				lines.push(
					`Record before ${date}: the bullet \`${plan.servesBullet.text}\`, whose items moved to sdd.serves${moves.length > 0 ? ` (${moves.join(', ')})` : ''}.`,
				)
			}
			paragraphs.set(plan.id, lines)
		}
		if (finals.length === 0) continue
		const offset = text.split('\n').length - before.split('\n').length
		const lines = text.split('\n')
		const all: { at: number; end: number; lines: string[] }[] = []
		for (const f of finals) {
			const { plan } = f
			const heading = HEADING.exec(plan.title)
			if (!heading) continue
			all.push({
				at: plan.heading + offset,
				end: plan.heading + offset + 1,
				lines: [
					`${heading[1]}**${heading[2]}** (${f.state})${heading[3]}`,
					writeAnnotation({ from: f.from, decidedBy: f.decidedBy, serves: f.serves }),
				],
			})
			for (const e of plan.edits) all.push({ at: e.at + offset, end: e.end + offset, lines: e.lines })
		}
		for (const e of all.sort((a, b) => b.at - a.at || b.end - a.end)) lines.splice(e.at, e.end - e.at, ...e.lines)
		edits.push({ path: file, before, after: lines.join('\n') })
		const rf = recordFileOf(file)
		if (rf !== undefined) {
			const existing = existsSync(rf) ? readFileSync(rf, 'utf8') : undefined
			let record = existing
			for (const [id, ps] of paragraphs) for (const p of ps) record = withParagraph(record, file, id, p)
			edits.push({ path: rf, before: existing, after: record as string })
		}
	}
	result.changed = edits.map((e) => relative(root, e.path).split(sep).join('/'))
	result.files = edits.filter((e) => e.path.endsWith('.spec.md')).length
	if (opts.dryRun || result.refused.length > 0 || edits.length === 0) return result
	try {
		const done = writeEdits(root, edits, { ...(opts.write ? { write: opts.write } : {}), restore: true })
		if (!done.written) {
			for (const p of done.problems)
				result.refused.push({ file: p.file, ...(p.line ? { line: p.line } : {}), reason: p.message })
			if (done.problems.length === 0) result.refused.push({ file: basename(root), reason: done.message })
			return result
		}
	} catch (e) {
		if (!(e instanceof WriteFailure)) throw e
		throw new Error(
			e.stuck.length === 0
				? `the pass failed partway, and every file is restored: ${e.failed}`
				: `the pass failed partway (${e.failed}), and these files could not be restored: ${e.stuck.join('; ')}`,
		)
	}
	result.written = true
	return result
}
