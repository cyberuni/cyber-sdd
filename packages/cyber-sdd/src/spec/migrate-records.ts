// The pass that writes the keyed records of a project in their present form (migrate-records.spec.md; spec-integrity R446,
// R498, R504, R320): each entry of a top-level `implements:`, `imports:`, or `sources:` becomes one line under `metadata`,
// `ail.implements.<key>` or `ail.imports.<key>`, a source going to `imports:`. The entries that name one file or
// repository become one entry. An entry that changes its key, because it became part of another or because the caller gives
// it a new key, takes its citations along, in the reference lists of its file and in the test names of the test files it
// lists. It writes through the write step, all or nothing.
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { type Document, isMap, isScalar, isSeq, type Pair, parseDocument, type Scalar, type YAMLMap } from 'yaml'
import { esc, headingOf, keyTestCitesOf } from './citers.js'
import { commitEdits } from './commit.js'
import { entryOf, FRONT_YAML, isKey, OLD_RECORDS, type OldRecord, type RecordName, readEntries } from './entries.js'
import { type Atom, atomOf, declaredOf } from './list-items.js'
import { withParagraph } from './paragraph.js'
import { type Reading, readProject } from './reading.js'
import { recordFileOf } from './record.js'
import { deriveKey, isUrl, KeyCollision, putEntry, throughKey } from './refwrite.js'
import { type CiteChange, rewriteLists } from './rewrite-cites.js'
import { hasOptInComment, OPT_IN_VALUE, withOptIn } from './statement.js'
import type { Edit } from './write.js'

export interface RecordsOptions {
	/** Writes nothing, and tells what would be written. */
	dryRun?: boolean
	/** The new key of each entry the caller re-keys, by the key it has now, in every file that declares it. */
	keys?: ReadonlyMap<string, string>
	/** For a test of a failure partway: write files through this, which may throw. */
	write?: (path: string, text: string) => void
}

export interface RecordsMigration {
	root: string
	/** Whether files were written: never on a dry run, and never while an entry is refused. */
	written: boolean
	message: string
	/** The files that were, or on a dry run would be, written, relative to the root. */
	changed: string[]
	/** The entries written in the present form. */
	entries: number
	/** Each entry that was merged into the one that names the same file or repository. */
	merged: { file: string; key: string; into: string; reference: string }[]
	/** Each citation written through a new key, in a reference list or a test name. */
	citations: { file: string; line: number; list: string; from: string; to: string }[]
	/** What the pass refuses, each with its file, its line, and why; nothing was written then. */
	refused: { file: string; line?: number; reason: string }[]
}

/** One entry as the front matter holds it, in a record of the old form or already under `metadata`. */
interface Entry {
	record: RecordName
	/** The key as written; empty for an entry of a record written as a list, which had none. */
	was: string
	reference: string
	/** The node a refusal points at. */
	at: unknown
	/** The value as the front matter holds it, which keeps its quotes and its comment. */
	node: unknown
	comment?: string
	/** The line under `metadata` that declares it already. */
	present?: Pair
}

/** The entries that name one file or repository, which become one entry (R504). */
interface Group {
	target: string
	members: Entry[]
	key?: string
}

const text = (node: unknown): string => String(isScalar(node) ? node.value : node)
const commentOf = (...nodes: unknown[]): string | undefined => {
	const all = nodes.map((n) => (n as { commentBefore?: string | null } | null)?.commentBefore).filter((c) => !!c)
	return all.length > 0 ? all.join('\n') : undefined
}

/** The front matter of one file in the present form, with the keys that change, or what stops it. */
function planFile(
	reading: Reading,
	file: string,
	keys: ReadonlyMap<string, string>,
	optIn: boolean,
	refuse: (line: number | undefined, reason: string) => void,
): { front: string; entries: number; renamed: Map<string, string>; merged: RecordsMigration['merged'] } | undefined {
	const front = reading.doc(file).front as string
	const doc: Document = parseDocument(front, FRONT_YAML)
	const top = doc.contents as YAMLMap
	const lineAt = (node: unknown): number | undefined => {
		const range = (node as { range?: [number, number, number] | null } | null)?.range
		return range ? front.slice(0, range[0]).split('\n').length + 1 : undefined
	}
	let sound = true
	const stop = (node: unknown, reason: string): void => {
		sound = false
		refuse(lineAt(node), reason)
	}
	/** What a reference names, whatever form its path is written in: the file, or the URL. */
	const targetOf = (ref: string): string =>
		isUrl(ref)
			? ref
			: (reading.ctx.resolver.fileOf(ref, file) ??
				(ref.startsWith('~/') ? join(homedir(), ref.slice(2)) : resolve(dirname(file), ref)))

	const metadata = doc.get('metadata', true)
	if (metadata !== undefined && !isMap(metadata) && !(isScalar(metadata) && metadata.value === null))
		stop(metadata, 'its `metadata:` is not a map of keys, so no entry can be written under it')
	const groups = new Map<string, Group>()
	const add = (entry: Entry): void => {
		const target = targetOf(entry.reference)
		const group = groups.get(target)
		if (group) group.members.push(entry)
		else groups.set(target, { target, members: [entry] })
	}
	for (const pair of isMap(metadata) ? (metadata.items as Pair[]) : []) {
		const entry = entryOf(text(pair.key))
		if (entry && isScalar(pair.value) && typeof pair.value.value === 'string')
			add({
				record: entry.record,
				was: entry.key,
				reference: pair.value.value.trim(),
				at: pair.key,
				node: pair.value,
				present: pair,
			})
	}
	const old: { record: OldRecord; pair: Pair }[] = OLD_RECORDS.flatMap((record) =>
		top.items.filter((p) => text(p.key) === record).map((pair) => ({ record, pair: pair as Pair })),
	)
	for (const { record, pair } of old) {
		const { value } = pair
		if (value === null || (isScalar(value) && value.value === null)) continue
		if (!isMap(value) && !isSeq(value)) {
			stop(pair.key, `its \`${record}:\` is no record of keys, so no entry can be read from it`)
			continue
		}
		let above = commentOf(pair.key, value)
		for (const item of value.items as unknown[]) {
			const listed = isSeq(value)
			const node = listed ? item : (item as Pair).value
			const at = listed ? item : (item as Pair).key
			const was = listed ? '' : text(at)
			const reference = isScalar(node) && typeof node.value === 'string' ? node.value.trim() : ''
			if (reference === '') {
				stop(at, `the entry \`${was || text(node)}\` of its \`${record}:\` holds no path or URL`)
				continue
			}
			const comment = [above, commentOf(at, ...(listed ? [] : [node]))].filter((c) => c !== undefined).join('\n')
			above = undefined
			add({
				record: record === 'implements' ? 'implements' : 'imports',
				was,
				reference,
				at,
				node,
				...(comment === '' ? {} : { comment }),
			})
		}
	}
	/** The groups with an entry of the old form; the others stay as they are. */
	const moved = [...groups.values()].filter((g) => g.members.some((m) => m.present === undefined))

	// A key names one target: its citations could follow no other rule.
	const named = new Map<string, Entry & { target: string }>()
	for (const { target, members } of groups.values())
		for (const m of members) {
			const other = named.get(m.was)
			if (m.was !== '' && other !== undefined && other.target !== target)
				stop(
					m.at,
					`the key \`${m.was}\` names both \`${other.reference}\` and \`${m.reference}\`, and a key names one file or repository; give one of the two a key of its own by hand, in its record and in each item that cites it`,
				)
			else if (m.was !== '') named.set(m.was, { ...m, target })
		}
	// A key an entry was written with comes before a derived one, and one that follows the key rule before one that does not.
	const now = (m: Entry): string => (m.present ? undefined : keys.get(m.was)) ?? m.was
	for (const g of groups.values()) {
		const written = [...g.members].filter((m) => m.was !== '')
		written.sort((a, b) => Number(a.record !== 'implements') - Number(b.record !== 'implements'))
		const valid = written.map(now).find(isKey)
		if (valid !== undefined) g.key = valid
		else if (written.length === g.members.length) {
			const m = written[0] as Entry
			g.key = now(m)
			if (moved.includes(g))
				stop(
					m.at,
					`the key \`${g.key}\` breaks the key rule: one to 64 lowercase letters, digits, or hyphens, beginning with a letter, not ending with a hyphen, and no two hyphens in a row; give it a new one with \`--key ${m.was}=<new key>\``,
				)
		}
	}
	const holders = new Map<string, string>()
	const holding = new Map<string, Entry>()
	for (const g of groups.values()) {
		if (g.key === undefined) continue
		const m = g.members.find((x) => now(x) === g.key) as Entry
		const other = holding.get(g.key)
		// Two entries written with the one key were told above, so the one the caller re-keys is at fault here.
		const given = [m, other].find((x) => x !== undefined && x.was !== g.key)
		if (other !== undefined && given !== undefined)
			stop(
				given.at,
				`the key \`${g.key}\` would name both \`${other.reference}\` and \`${m.reference}\`, and a key names one file or repository; give \`${given.was}\` another key with \`--key ${given.was}=<new key>\``,
			)
		holding.set(g.key, m)
		holders.set(g.key, m.reference)
	}
	for (const g of moved) {
		if (g.key !== undefined) continue
		const { reference, at, record } = g.members.find((m) => m.was === '') as Entry
		try {
			g.key = deriveKey(isUrl(reference) ? { url: reference } : { file: g.target, root: reading.base }, holders)
			holders.set(g.key, reference)
		} catch (e) {
			if (!(e instanceof KeyCollision)) throw e
			stop(
				at,
				`the entry \`${reference}\` of its \`${record}:\` has no key, and the one derived for it, \`${e.key}\`, ${isKey(e.key) ? `is the key of \`${holders.get(e.key)}\`` : 'does not begin with a letter'}; write that record by hand with a key for each entry, as \`<key>: ${reference}\``,
			)
		}
	}
	if (!sound) return undefined

	for (const { pair } of old) top.items.splice(top.items.indexOf(pair as never), 1)
	if (!isMap(doc.get('metadata', true))) doc.set('metadata', doc.createNode({}))
	const map = doc.get('metadata', true) as YAMLMap
	// A file opted in by the comment line carries its one opt-in in the front matter (R532).
	if (optIn && map.get('ail') !== OPT_IN_VALUE) {
		map.delete('ail')
		map.items.unshift(doc.createPair('ail', OPT_IN_VALUE) as never)
	}
	const merged: RecordsMigration['merged'] = []
	const renamed = new Map<string, string>()
	let entries = 0
	for (const g of moved) {
		const key = g.key as string
		// An entry of `implements:` is an import too (R445), so the group is one when any of its entries is.
		const record: RecordName = g.members.some((m) => m.record === 'implements') ? 'implements' : 'imports'
		const kept = g.members.find((m) => m.was !== '' && now(m) === key) ?? (g.members[0] as Entry)
		entries += g.members.filter((m) => m.present === undefined).length
		for (const m of g.members) {
			if (m.was !== '' && m.was !== key) renamed.set(m.was, key)
			if (m !== kept) merged.push({ file: reading.shown(file), key: m.was, into: key, reference: m.reference })
			if (m.present) map.items.splice(map.items.indexOf(m.present as never), 1)
		}
		const pair = putEntry(map, doc, record, key, kept.node)
		const comment = g.members.flatMap((m) => m.comment ?? commentOf(m.present?.key) ?? []).join('\n')
		if (comment !== '') (pair.key as Scalar).commentBefore = comment
		if (isScalar(kept.node)) kept.node.commentBefore = undefined
	}
	return { front: doc.toString({ lineWidth: 0 }).trimEnd(), entries, renamed, merged }
}

/** The items of a list with those of one target, which two keys named before, as one item: its members or labels together. */
function folded(atoms: Atom[]): Atom[] {
	const out: Atom[] = []
	for (const a of atoms) {
		const same = out.find((b) =>
			a.kind === 'ids' && b.kind === 'ids'
				? a.q !== '' && a.q === b.q
				: a.kind === 'source' && b.kind === 'source'
					? a.source === b.source
					: a.kind === 'opaque' && b.kind === 'opaque' && a.raw.trim() === b.raw.trim(),
		)
		if (same === undefined) {
			out.push(a)
			continue
		}
		if (same.kind === 'opaque') continue
		const [into, from] =
			same.kind === 'ids' ? [same.members, (a as typeof same).members] : [same.labels, (a as typeof same).labels]
		into.push(...from.filter((m) => !into.includes(m)))
		same.touched = true
	}
	return out
}

/** Writes the records of every spec file and realization of a project in their present form, or refuses and writes nothing. */
export function migrateRecords(rootPath: string, options: RecordsOptions = {}): RecordsMigration {
	const root = resolve(rootPath)
	const keys = options.keys ?? new Map<string, string>()
	const result: RecordsMigration = {
		root,
		written: false,
		message: '',
		changed: [],
		entries: 0,
		merged: [],
		citations: [],
		refused: [],
	}
	const reading = readProject(root)
	const strict = readProject(root, { legacy: false })
	const texts = new Map<string, { before: string | undefined; after: string }>()
	/** The files with their records in the present form and their citations as they were, which the write step judges the set against. */
	const prior = new Map<string, string>()
	const current = (file: string): string | undefined =>
		texts.get(file)?.after ?? (existsSync(file) ? readFileSync(file, 'utf8') : undefined)
	const put = (file: string, after: string): void => {
		texts.set(file, { before: texts.has(file) ? texts.get(file)?.before : current(file), after })
	}
	const used = new Set<string>()
	for (const file of reading.files) {
		const doc = reading.doc(file)
		if (!readEntries(doc.front).problems.some((p) => p.kind === 'old-form')) continue
		const shown = reading.shown(file)
		const refuse = (line: number | undefined, reason: string): void => {
			result.refused.push({ file: shown, ...(line === undefined ? {} : { line }), reason })
		}
		const optIn = hasOptInComment(doc)
		const plan = planFile(reading, file, keys, optIn, refuse)
		if (!plan) continue
		result.entries += plan.entries
		result.merged.push(...plan.merged)
		for (const was of plan.renamed.keys()) used.add(was)
		const before = reading.text(file)
		const body = before.split('\n').slice(doc.lines.indexOf('---', 1) + 1)
		const front = ['---', ...plan.front.split('\n'), '---']
		const lines = [...front, ...body]
		/** The text with the comment line gone, whose opt-in its front matter carries now. */
		const settled = (): string => (optIn ? withOptIn(lines.join('\n')) : lines.join('\n'))
		prior.set(file, settled())
		const delta = lines.length - before.split('\n').length
		const record = recordFileOf(file)
		// A record written as a list is what the forms of a reference before the keyed ones are read through (`legacy.ts`).
		for (const c of doc.front?.match(/^implements:\s*\n\s*-\s/m) ? reading.findings(file).cites : [])
			if (
				c.resolution.ok &&
				!strict.findings(file).cites.some((s) => s.line === c.line && s.item === c.item && s.resolution.ok)
			)
				refuse(
					c.line,
					`the item \`${c.item}\` is in a form before the keyed ones, which is read through the record this pass rewrites; run \`rules.mjs refs-migrate\` first, or write the item through a key`,
				)
		// The lines with an item through a key that changes, each rewritten once for all of its items.
		const declared = declaredOf(readEntries(plan.front))
		const changes = (item: string): string | undefined => [...plan.renamed.keys()].find((k) => throughKey(item, k))
		const cites = reading.findings(file).cites.filter((c) => changes(c.item) !== undefined)
		for (const line of new Set(cites.map((c) => c.line))) {
			const cite = cites.find((c) => c.line === line) as (typeof cites)[number]
			const done = rewriteLists<CiteChange>(
				reading,
				file,
				line - 1,
				lines,
				delta,
				`${shown}:${line}`,
				(list, atoms) => {
					const found: CiteChange[] = []
					// Read against the entries in their present form, in which each source is declared.
					const now = atoms.map((atom) => {
						const from = atom.raw.trim()
						const was = changes(from)
						if (was === undefined) return atomOf(list, atom.raw, declared)
						const to = `${plan.renamed.get(was)}${from.slice(was.length)}`
						found.push({ list: `sdd.${list}`, from, to })
						return atomOf(list, to, declared)
					})
					return { atoms: found.length > 0 ? folded(now) : atoms, changes: found }
				},
			)
			if (!done.ok) {
				refuse(line, done.message)
				continue
			}
			for (const c of done.changes) result.citations.push({ file: shown, line, ...c })
			if (record !== undefined && done.changes.length > 0)
				put(
					record,
					withParagraph(
						current(record),
						file,
						headingOf(reading, file, { index: line - 1, ...(cite.id !== undefined ? { id: cite.id } : {}) }),
						`The keys of ${shown} were changed as its records were written under \`metadata\` (\`migrate --records\`): ${done.changes.map((c) => `${c.list} ${c.from} became ${c.to}`).join('; ')}.`,
					),
				)
		}
		put(file, settled())
		if (plan.renamed.size === 0) continue
		// Every key is changed in one pass, since a new key may be another entry's old one.
		const pattern = new RegExp(`(?<![\\w.#/-])(${[...plan.renamed.keys()].map(esc).join('|')})#(?=[A-Z{])`, 'g')
		const names = [...plan.renamed.keys()].flatMap((was) => keyTestCitesOf(reading, file, was))
		for (const t of new Map(names.map((n) => [`${n.file}\0${n.index}\0${n.name}`, n])).values()) {
			const test = (current(t.file) as string).split('\n')
			const name = t.name.replace(pattern, (_, was: string) => `${plan.renamed.get(was)}#`)
			const line = (test[t.index] as string).replaceAll(t.name, name)
			if (line === test[t.index]) continue
			test[t.index] = line
			put(t.file, test.join('\n'))
			result.citations.push({
				file: reading.shown(t.file),
				line: t.index + 1,
				list: 'test name',
				from: t.name,
				to: name,
			})
		}
	}
	for (const was of keys.keys())
		if (!used.has(was) && result.refused.length === 0)
			result.refused.push({ file: '.', reason: `--key names ${was}, which no record to rewrite declares` })
	const say = (reason: string): RecordsMigration => ({ ...result, message: reason })
	const refusal = (): string =>
		`nothing was written: ${result.refused.length} ${result.refused.length === 1 ? 'thing stops' : 'things stop'} the migration, each in \`refused\` with what to do; it writes every file or none`
	const edits: Edit[] = [...texts].map(([path, t]) => ({ path, before: t.before, after: t.after }))
	if (result.refused.length > 0) return say(refusal())
	result.changed = edits.map((e) => reading.shown(resolve(e.path)))
	if (edits.length === 0)
		return say(`no spec file of ${root} holds a record at the top level of its front matter, so nothing was changed`)
	const what = `${result.entries} entries of ${prior.size} spec files, ${result.merged.length} of them merged into the entry that names the same file or repository, and ${result.citations.length} citations`
	if (options.dryRun) return say(`would rewrite ${what}; nothing was written`)
	const done = commitEdits(root, edits, { prior, restore: true, ...(options.write ? { write: options.write } : {}) })
	if (!done.ok) {
		if (done.reason === 'partial-write') throw new Error(done.message)
		for (const p of done.problems ?? [])
			result.refused.push({ file: p.file, ...(p.line ? { line: p.line } : {}), reason: p.message })
		if (result.refused.length === 0) result.refused.push({ file: '.', reason: done.message })
		result.changed = []
		return say(refusal())
	}
	result.written = true
	return say(`rewrote ${what}; run \`rules.mjs check-spec\` to check the project`)
}
