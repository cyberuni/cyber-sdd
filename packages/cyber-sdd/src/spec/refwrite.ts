// How a command writes the references of a statement (spec-integrity R472, R473, R481, R482, R498, R514, R518, R529): each
// item through the key its citing file declares for the file it names, a key added to the file's records when none is,
// the items of one key as one braced group. It judges nothing: whether an item resolves is the check's, which the write
// step runs before anything is written.
import { dirname, relative, resolve, sep } from 'node:path'
import { type Document, isMap, isScalar, isSeq, parseDocument, Scalar, YAMLMap } from 'yaml'
import { type Entries, isKey, readEntries } from './entries.js'
import { read } from './markdown.js'
import { type Ctx, classify, type DeclaredKeys, fragmentOf, isCouncilSource, type Member } from './reference.js'
import { optedIn, withOptIn } from './statement.js'

export type RecordName = 'implements' | 'imports' | 'sources'

/** An entry the command adds to the citing file's records (R473). */
interface AddedEntry {
	record: RecordName
	key: string
	reference: string
}

export interface Lists {
	from: string[]
	serves: string[]
	decidedBy: string[]
}

export type Prepared =
	| {
			ok: true
			/** The file's text with the entries added. */
			text: string
			lists: Lists
			added: AddedEntry[]
			/** What the command wrote as given, with why (R529). */
			kept: string[]
	  }
	| {
			ok: false
			message: string /** The reason is a key collision (R498), not an invalid reference. */
			collision?: true
	  }

export const isUrl = (s: string): boolean => /^[A-Za-z][A-Za-z0-9+.-]*:\/\/\S+$/.test(s)

/** The path an entry names `to` as from the folder `dir`, in the form an entry takes (R435, R473): `./x` or `../x`. */
export function pathFrom(dir: string, to: string): string {
	const r = relative(dir, to).split(sep).join('/')
	return r.startsWith('..') ? r : `./${r}`
}

/** A name the key rule accepts (R446), from any text: lowercase letters and digits, one `-` between runs, at most 64 characters. */
function keyOf(name: string): string {
	const k = name
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 64)
		.replace(/-+$/g, '')
	return k === '' ? 'ref' : k
}

/** The command derived no key, since the key an entry derives equals one another entry holds or would derive (R498): the entries involved. */
export class KeyCollision extends Error {
	constructor(
		/** The key every entry involved would have had. */
		readonly key: string,
		/** What each of them is: the entry holding the key, when it is known, and the one deriving it. */
		readonly entries: string[],
	) {
		super(
			`no key was derived: ${entries.join(' and ')} would all be given the key \`${key}\` (R498); give each of them a key (\`entry add <spec file> <record> <path or URL> --key <key>\`, or \`--entry <key>=<url>\`) and run the command again`,
		)
	}
}

/**
 * The key R498 derives for an entry: from the name of the file or repository it names, or of its folder for a project
 * spec's `README.md` or `spec.md` and a skill's `SKILL.md`; the root project spec is `project-spec` in every file. The same
 * input gives the same key and one that follows the key rule. When `taken`, the keys the citing file holds or has derived
 * for this change, holds it, the command derives none: it throws a `KeyCollision` naming the entries, and never adds a
 * number. Given as a map, `taken` names what holds each key.
 */
export function deriveKey(
	target: { url: string } | { file: string; root: string },
	taken: ReadonlySet<string> | ReadonlyMap<string, string>,
): string {
	let name: string
	if ('url' in target) {
		const segments = new URL(target.url).pathname.split('/').filter((s) => s !== '')
		name = (segments.at(-1) ?? new URL(target.url).hostname).replace(/\.(?:spec\.)?md$|\.git$/, '')
	} else {
		const file = resolve(target.file)
		const parts = file.split(sep)
		const base = parts.at(-1) as string
		const folder = parts.at(-2) as string
		const isRootProjectSpec =
			/^(?:README|spec)\.md$/.test(base) && resolve(target.root, '.agents', 'spec') === dirname(file)
		if (isRootProjectSpec) name = 'project-spec'
		else if (/^(?:README|spec|SKILL)\.md$/.test(base)) name = folder
		else name = base.replace(/\.spec\.md$|\.[^.]+$/, '')
	}
	const key = name === 'project-spec' ? name : keyOf(name)
	if (!taken.has(key)) return key
	const holder = taken instanceof Map ? taken.get(key) : undefined
	const mine = 'url' in target ? target.url : relative(target.root, target.file).split(sep).join('/')
	throw new KeyCollision(key, [...(holder !== undefined ? [`\`${holder}\``] : ['another entry']), `\`${mine}\``])
}

/** The keys of the three records of a file, each with the reference it names (R498). */
export function heldKeys(entries: Entries): Map<string, string> {
	const out = new Map<string, string>()
	for (const r of ['implements', 'imports', 'sources'] as const) for (const [key, ref] of entries[r]) out.set(key, ref)
	return out
}

/** The front matter of a file, or none: its text between the `---` lines, and the index of the line after the closing one. */
function frontOf(text: string): { front: string; end: number } | undefined {
	const doc = read(text)
	if (doc.front === undefined) return undefined
	return { front: doc.front, end: doc.lines.indexOf('---', 1) + 1 }
}

/** Adds one entry to a record of the front matter, creating the record, or the front matter, when there is none (R473). */
export function addEntry(
	text: string,
	record: RecordName,
	key: string,
	reference: string,
): { ok: true; text: string } | { ok: false; message: string } {
	const found = frontOf(text)
	const block = `${record}:\n  ${key}: ${/[:#'"\s]/.test(reference) ? JSON.stringify(reference) : reference}\n`
	// A file opted in by the comment line keeps its one opt-in in the front matter it is given (R532, E11).
	if (!found) {
		const made = `---\n${block}---\n${text}`
		return { ok: true, text: optedIn(read(text)) ? withOptIn(made) : made }
	}
	const doc = parseDocument(found.front)
	if (doc.errors.length > 0) return { ok: false, message: `its front matter cannot be read: ${doc.errors[0]?.message}` }
	if (doc.contents !== null && !isMap(doc.contents))
		return { ok: false, message: 'its front matter is not a map of keys' }
	const existing = doc.get(record)
	if (existing !== undefined && existing !== null && !isMap(existing))
		return {
			ok: false,
			message: `its \`${record}:\` is written as a list, which holds no key (R446); change it to a keyed record first`,
		}
	if (isMap(existing)) existing.set(key, reference)
	else {
		const map = new YAMLMap()
		map.set(key, reference)
		if (doc.contents === null) doc.contents = doc.createNode({}) as never
		const contents = doc.contents as unknown as YAMLMap
		const at = contents.items.findIndex((p) => String((p.key as { value?: unknown }).value) === 'metadata')
		const pair = doc.createPair(record, map)
		if (at >= 0) contents.items.splice(at, 0, pair)
		else contents.items.push(pair)
	}
	const lines = text.split('\n')
	const rest = lines.slice(found.end).join('\n')
	return { ok: true, text: `---\n${doc.toString({ lineWidth: 0 }).trimEnd()}\n---\n${rest}` }
}

/** The text with its front matter changed by `change`, which returns why it cannot, or nothing; the body is kept as it is. */
function editFront(
	text: string,
	change: (doc: Document) => string | undefined,
): { ok: true; text: string } | { ok: false; message: string } {
	const found = frontOf(text)
	if (!found) return { ok: false, message: 'it has no front matter, so it declares no entry' }
	const doc = parseDocument(found.front)
	if (doc.errors.length > 0) return { ok: false, message: `its front matter cannot be read: ${doc.errors[0]?.message}` }
	const why = change(doc)
	if (why !== undefined) return { ok: false, message: why }
	const rest = text.split('\n').slice(found.end).join('\n')
	const front = doc.toString({ lineWidth: 0 }).trimEnd()
	return { ok: true, text: front === '{}' ? rest : `---\n${front}\n---\n${rest}` }
}

/** The record of a front matter, or why it is no keyed record. */
function recordOf(doc: Document, record: RecordName, key: string): YAMLMap | string {
	const map = doc.get(record, true)
	if (!isMap(map))
		return `its \`${record}:\` is written as a list, which holds no key (R446); change it to a keyed record first`
	if (!map.has(key)) return `its \`${record}:\` holds no entry ${key}`
	return map
}

export interface GivenEntry {
	key: string
	url: string
}

/**
 * Adds the entries the agent gives for files of other projects (R519, UC18.x, UC20.16): a key used by a `decidedBy` item goes
 * to `sources:`, one used by another reference to `imports:`. It refuses a key no added reference uses, one used by both kinds,
 * one that breaks the key rule (R446), a URL that is none (R514), and a key declared for another file (R503).
 */
export function addGivenEntries(
	text: string,
	entries: GivenEntry[],
	used: { from: string[]; serves: string[]; decidedBy: string[] },
):
	| { ok: true; text: string; added: { record: RecordName; key: string; reference: string }[] }
	| { ok: false; reason: 'usage' | 'entry'; message: string; item?: string } {
	const usesKey = (items: string[], key: string): boolean =>
		items.some((i) => i.trim() === key || i.trim().startsWith(`${key}#`))
	const added: { record: RecordName; key: string; reference: string }[] = []
	for (const e of entries) {
		const forDecision = usesKey(used.decidedBy, e.key)
		const forOther = usesKey(used.from, e.key) || usesKey(used.serves, e.key)
		if (!forDecision && !forOther)
			return { ok: false, reason: 'usage', message: `the entry ${e.key} is used by no reference the change adds` }
		if (forDecision && forOther)
			return {
				ok: false,
				reason: 'usage',
				message: `the key ${e.key} is used by a sdd.decided-by item and by another reference, which take their entries from different records`,
			}
		if (!isKey(e.key))
			return { ok: false, reason: 'entry', message: `${e.key} breaks the key rule (R446)`, item: e.key }
		if (!isUrl(e.url))
			return {
				ok: false,
				reason: 'entry',
				message: `${e.url} is no URL, and the command never derives one (R514)`,
				item: e.url,
			}
		const have = readEntries(read(text).front)
		const held = [have.implements, have.imports, have.sources].map((m) => m.get(e.key)).find((r) => r !== undefined)
		if (held !== undefined) {
			if (held === e.url) continue
			return {
				ok: false,
				reason: 'entry',
				message: `the key ${e.key} is declared for ${held} already, and a key is unique across the three records (R503)`,
				item: e.key,
			}
		}
		const record = forDecision ? 'sources' : 'imports'
		const next = addEntry(text, record, e.key, e.url)
		if (!next.ok)
			return {
				ok: false,
				reason: 'entry',
				message: `cannot add \`${e.key}: ${e.url}\` to \`${record}:\`: ${next.message}`,
			}
		text = next.text
		added.push({ record, key: e.key, reference: e.url })
	}
	return { ok: true, text, added }
}

/** Removes one entry from a record of the front matter, the record too when it holds none after (R465). */
export function removeEntry(
	text: string,
	record: RecordName,
	key: string,
): { ok: true; text: string } | { ok: false; message: string } {
	return editFront(text, (doc) => {
		const map = recordOf(doc, record, key)
		if (typeof map === 'string') return map
		map.delete(key)
		if (map.items.length === 0) doc.delete(record)
		return undefined
	})
}

/** The `<!-- ail 1.0 -->` opt-in line of a spec file with no front matter (R284, R532). */
const OPT_IN = /^<!--\s*ail\s+1\.0\s*-->$/

/**
 * The text with its front matter's `metadata.sdd.removing` set to a reason, written as a quoted one-line string beside
 * `metadata.ail`, or taken off when `reason` is none (R494, R496). A file opted in by the `<!-- ail 1.0 -->` line is given
 * front matter that carries `metadata.ail: "1.0"` and the mark in place of that line, so it has one opt-in (R532).
 */
export function withRemovalMark(
	text: string,
	reason: string | undefined,
): { ok: true; text: string } | { ok: false; message: string } {
	const doc = read(text)
	const optIn = doc.lines.findIndex((l, i) => !doc.skip[i] && OPT_IN.test(l.trim()))
	const lines = [...doc.lines]
	if (optIn >= 0) {
		lines.splice(optIn, 1)
		if ((lines[optIn - 1] ?? '').trim() === '' && (lines[optIn] ?? '').trim() === '') lines.splice(optIn, 1)
	}
	const body = lines.join('\n')
	if (reason === undefined) {
		if (!frontOf(body)) return { ok: true, text }
		return editFront(body, (d) => {
			d.deleteIn(['metadata', 'sdd', 'removing'])
			const sdd = d.getIn(['metadata', 'sdd'], true)
			if (isMap(sdd) && sdd.items.length === 0) d.deleteIn(['metadata', 'sdd'])
			return undefined
		})
	}
	if (!frontOf(body))
		return {
			ok: true,
			text: `---\nmetadata:\n  ail: "1.0"\n  sdd:\n    removing: ${JSON.stringify(reason)}\n---\n${body}`,
		}
	return editFront(body, (d) => {
		const quoted = (v: string): Scalar => Object.assign(new Scalar(v), { type: 'QUOTE_DOUBLE' as const })
		const meta = d.get('metadata', true)
		if (meta !== undefined && meta !== null && !isMap(meta)) return 'its `metadata:` is not a map of keys'
		const sdd = isMap(meta) ? meta.get('sdd', true) : undefined
		if (sdd !== undefined && sdd !== null && !isMap(sdd)) return 'its `metadata.sdd:` is not a map of keys'
		if (!d.hasIn(['metadata', 'ail'])) d.setIn(['metadata', 'ail'], quoted('1.0'))
		d.setIn(['metadata', 'sdd', 'removing'], quoted(reason))
		return undefined
	})
}

/**
 * The text with records written as lists (the form before the keyed one, R446) written as keyed records, in place: the
 * entry of each list item is the key `keys` gives it, and the `imports:` entries named in `drop` are removed (the file
 * is declared once, R504), the record too when it holds none after.
 */
export function keyLists(
	text: string,
	keys: Partial<Record<RecordName, { reference: string; key: string }[]>>,
	drop: string[] = [],
): { ok: true; text: string } | { ok: false; message: string } {
	return editFront(text, (doc) => {
		for (const record of ['implements', 'imports', 'sources'] as const) {
			const entries = keys[record]
			if (entries === undefined) continue
			if (!isSeq(doc.get(record, true))) return `its \`${record}:\` is not written as a list`
			const map = new YAMLMap()
			for (const e of entries) map.set(e.key, e.reference)
			doc.set(record, map)
		}
		const imports = doc.get('imports', true)
		if (isMap(imports) && drop.length > 0) {
			for (const key of drop) imports.delete(key)
			if (imports.items.length === 0) doc.delete('imports')
		}
		return undefined
	})
}

/** Gives one entry of a record of the front matter a new key, in its place (R465). */
export function renameEntry(
	text: string,
	record: RecordName,
	key: string,
	newKey: string,
): { ok: true; text: string } | { ok: false; message: string } {
	return editFront(text, (doc) => {
		const map = recordOf(doc, record, key)
		if (typeof map === 'string') return map
		const pair = map.items.find((p) => String((p.key as { value?: unknown }).value) === key)
		if (!pair || !isScalar(pair.key)) return `its \`${record}:\` holds no entry ${key}`
		pair.key.value = newKey
		return undefined
	})
}

/**
 * The text with the paths of the front matter's records changed (R440): each entry of `implements:`, `imports:`, and
 * `sources:` and each item of `tests:`, given to `change` with its record, which returns the path to write in its place or
 * nothing to keep it. The keys stay; the text is unchanged when no path changes.
 */
export function retargetPaths(
	text: string,
	change: (record: RecordName | 'tests', reference: string) => string | undefined,
): { ok: true; text: string } | { ok: false; message: string } {
	if (!frontOf(text)) return { ok: true, text }
	let touched = false
	const next = editFront(text, (doc) => {
		const set = (record: RecordName | 'tests', node: unknown): void => {
			if (!isScalar(node) || typeof node.value !== 'string') return
			const to = change(record, node.value.trim())
			if (to === undefined || to === node.value.trim()) return
			node.value = to
			touched = true
		}
		for (const record of ['implements', 'imports', 'sources'] as const) {
			const map = doc.get(record, true)
			if (isMap(map)) for (const p of map.items) set(record, p.value)
		}
		const tests = doc.get('tests', true)
		if (isSeq(tests)) for (const item of tests.items) set('tests', item)
		return undefined
	})
	return next.ok && !touched ? { ok: true, text } : next
}

/** A member as it is written: an ID, or a range as its `..` form (R490). */
const written = (m: Member): string => ('id' in m ? m.id : 'first' in m ? `${m.first}..${m.last}` : m.bad)

/** `key#member`, `key#{a, b}` for several or any range (R481, R482). */
function group(key: string, members: string[]): string {
	const single = members.length === 1 && !(members[0] as string).includes('..')
	return single ? `${key}#${members[0]}` : `${key}#{${members.join(', ')}}`
}

export const SOURCE = /^(Council(?: \d{4}-\d{2}-\d{2})?|[^/.~#\s]+#\d+)(?: (.+))?$/

/** A decision source's labels, one or a braced group, as the list of its labels. */
export const labelsOf = (text: string): string[] =>
	text.startsWith('{') && text.endsWith('}')
		? text
				.slice(1, -1)
				.split(',')
				.map((s) => s.trim())
				.filter((s) => s !== '')
		: [text.trim()]

/**
 * Brings the reference lists of a statement into the form a command writes (R472): an item of the citing file as a bare
 * ID, any other file through the key the file declares for it, an entry added to `imports:` (`sources:` for a decision) when
 * it declares none, the items of one key as one braced group, and the labels of one decision source as one group. An
 * item it does not rewrite, such as a bare ID or a key already declared, is written as given.
 */
export function prepareReferences(input: { file: string; text: string; root: string; lists: Lists }): Prepared {
	let { text } = input
	const entries: Entries = readEntries(read(text).front)
	const taken = heldKeys(entries)
	const declared = {
		implements: new Set(entries.implements.keys()),
		imports: new Set(entries.imports.keys()),
		sources: new Set(entries.sources.keys()),
	} satisfies DeclaredKeys
	const added: AddedEntry[] = []
	const kept: string[] = []
	const here = dirname(resolve(input.file))
	let failed: string | undefined
	/** The key an entry names a file or URL through, adding one when no record declares it. */
	const keyFor = (record: RecordName, reference: string, target: { url: string } | { file: string }): string => {
		const same = (ref: string): boolean =>
			'url' in target ? ref === target.url : !isUrl(ref) && resolve(here, ref) === resolve(target.file)
		for (const r of ['implements', 'imports', 'sources'] as const)
			for (const [key, ref] of entries[r]) if (same(ref)) return key
		for (const a of added) if (same(a.reference)) return a.key
		const key = deriveKey('url' in target ? target : { file: target.file, root: input.root }, taken)
		taken.set(key, reference)
		const next = addEntry(text, record, key, reference)
		if (!next.ok) {
			failed = `cannot add \`${key}: ${reference}\` to \`${record}:\`: ${next.message}`
			return key
		}
		text = next.text
		added.push({ record, key, reference })
		;(record === 'sources' ? declared.sources : declared.imports).add(key)
		return key
	}
	const refItems = (items: string[], ctx: Ctx): string[] => {
		const record: RecordName = ctx === 'decided-by' ? 'sources' : 'imports'
		type Slot = { key: string; members: string[] } | { text: string }
		const slots: Slot[] = []
		const groupFor = (key: string): { key: string; members: string[] } => {
			const hit = slots.find((s): s is { key: string; members: string[] } => 'key' in s && s.key === key)
			if (hit) return hit
			const fresh = { key, members: [] as string[] }
			slots.push(fresh)
			return fresh
		}
		const through = (key: string, fragment: ReturnType<typeof fragmentOf> | undefined, original: string) => {
			if (fragment === undefined) slots.push({ text: key })
			else if ('bad' in fragment) slots.push({ text: original })
			else groupFor(key).members.push(...fragment.members.map(written))
		}
		for (const item of items) {
			const c = classify(item, ctx, declared)
			if (c.kind === 'path' && /^\.{1,2}\//.test(c.path)) {
				const target = resolve(here, c.path)
				const rel = relative(here, target).split(sep).join('/')
				const key = keyFor(record, rel.startsWith('..') ? rel : `./${rel}`, { file: target })
				through(key, c.fragment, item)
			} else if (c.kind === 'url' && ctx !== 'decided-by') {
				const at = item.indexOf('#')
				const url = at < 0 ? item : item.slice(0, at)
				const fragment = at < 0 ? undefined : fragmentOf(item.slice(at + 1))
				if (fragment !== undefined && 'bad' in fragment) {
					kept.push(`${item}: no key form carries it without deriving a URL, so it is written as given (R529)`)
					slots.push({ text: item })
				} else through(keyFor(record, url, { url }), fragment, item)
			} else if (c.kind === 'keyed') through(c.key, c.fragment, item)
			else slots.push({ text: item })
		}
		return slots.map((s) => ('key' in s ? group(s.key, s.members) : s.text))
	}
	const decisions = (items: string[]): string[] => {
		const slots: { source: string; labels: string[] }[] = []
		const rest: string[] = []
		for (const item of items) {
			const m = SOURCE.exec(item.trim())
			if (m && (isCouncilSource(m[1] as string) || declared.sources.has((m[1] as string).split('#')[0] as string))) {
				const hit = slots.find((s) => s.source === m[1])
				if (hit) hit.labels.push(...(m[2] ? labelsOf(m[2]) : []))
				else slots.push({ source: m[1] as string, labels: m[2] ? labelsOf(m[2]) : [] })
			} else rest.push(item)
		}
		const others = refItems(rest, 'decided-by')
		return [
			...slots.map((s) =>
				s.labels.length === 0
					? s.source
					: `${s.source} ${s.labels.length === 1 ? s.labels[0] : `{${s.labels.join(', ')}}`}`,
			),
			...others,
		]
	}
	let lists: Lists
	try {
		lists = {
			from: refItems(input.lists.from, 'from'),
			serves: refItems(input.lists.serves, 'serves'),
			decidedBy: decisions(input.lists.decidedBy),
		}
	} catch (e) {
		// R498: two entries would derive one key; none is derived and the agent gives each its key.
		if (e instanceof KeyCollision) return { ok: false, message: e.message, collision: true }
		throw e
	}
	if (failed) return { ok: false, message: failed }
	for (const a of added) if (!isKey(a.key)) return { ok: false, message: `${a.key} breaks the key rule (R446)` }
	return { ok: true, text, lists, added, kept }
}
