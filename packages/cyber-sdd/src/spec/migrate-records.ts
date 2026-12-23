// The pass that writes the keyed records of a project in their present form (migrate-records.spec.md; spec-integrity R446,
// R498, R504, R320): each entry of a top-level `implements:`, `imports:`, or `sources:` becomes one line under `metadata`,
// `ail.implements.<key>` or `ail.imports.<key>`, a source going to `imports:`. An entry that changes its key, because it
// names what another entry names or because the caller gives it a new key, takes its citations along, in the reference
// lists of its file and in the test names of the test files it lists. It writes through the write step, all or nothing.
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { type Document, isMap, isScalar, isSeq, type Pair, parseDocument, type Scalar, type YAMLMap } from 'yaml'
import { esc, headingOf, keyTestCitesOf } from './citers.js'
import { commitEdits } from './commit.js'
import { FRONT_YAML, isKey, OLD_RECORDS, type OldRecord, type RecordName, readEntries } from './entries.js'
import { withParagraph } from './paragraph.js'
import { type Reading, readProject } from './reading.js'
import { recordFileOf } from './record.js'
import { deriveKey, isUrl, KeyCollision, putEntry, throughKey } from './refwrite.js'
import { rewriteCite } from './rewrite-cites.js'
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

interface Entry {
	record: RecordName
	/** The key as written; empty for an entry of a record written as a list, which had none. */
	was: string
	key: string
	reference: string
	/** The value as the front matter holds it, which keeps its quotes and its comment. */
	node: unknown
	comment?: string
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
	const targetOf = (ref: string): string =>
		isUrl(ref) ? ref : ref.startsWith('~/') ? join(homedir(), ref.slice(2)) : resolve(dirname(file), ref)

	const present = readEntries(front)
	const entries: Entry[] = []
	const taken = new Map<string, string>([...present.implements, ...present.imports])
	const metadata = doc.get('metadata', true)
	if (metadata !== undefined && !isMap(metadata) && !(isScalar(metadata) && metadata.value === null))
		stop(metadata, 'its `metadata:` is not a map of keys, so no entry can be written under it')
	const old: { record: OldRecord; pair: Pair }[] = OLD_RECORDS.flatMap((record) =>
		top.items.filter((p) => text(p.key) === record).map((pair) => ({ record, pair: pair as Pair })),
	)
	// The keys a list's entries derive must not meet the keys the other records hold.
	for (const { pair } of old)
		if (isMap(pair.value)) for (const p of pair.value.items) taken.set(text(p.key), text(p.value))

	const merged: RecordsMigration['merged'] = []
	const renamed = new Map<string, string>()
	/** The entry a source is merged into: the one that names the same file or repository. */
	const nameSame = (reference: string): { key: string; entry?: Entry } | undefined => {
		const target = targetOf(reference)
		const entry = entries.find((e) => targetOf(e.reference) === target)
		if (entry) return { key: entry.key, entry }
		const held = [...present.implements, ...present.imports].find(([, ref]) => targetOf(ref) === target)
		return held && { key: held[0] }
	}
	for (const { record, pair } of old) {
		const into: RecordName = record === 'implements' ? 'implements' : 'imports'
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
			const same = record === 'sources' ? nameSame(reference) : undefined
			if (same) {
				// The one key of both follows the key rule when either does.
				if (same.entry && !isKey(same.key) && isKey(keys.get(was) ?? was)) {
					renamed.set(same.entry.was, keys.get(was) ?? was)
					same.entry.key = keys.get(was) ?? was
				}
				const key = same.entry?.key ?? same.key
				if (was !== '' && was !== key) renamed.set(was, key)
				merged.push({ file: reading.shown(file), key: was, into: key, reference })
				continue
			}
			let key: string
			if (listed) {
				try {
					key = deriveKey(
						isUrl(reference) ? { url: reference } : { file: targetOf(reference), root: reading.base },
						taken,
					)
				} catch (e) {
					if (!(e instanceof KeyCollision)) throw e
					stop(
						item,
						`the entry \`${reference}\` of its \`${record}:\` has no key, and the one derived for it, \`${e.key}\`, ${isKey(e.key) ? 'is another entry’s' : 'does not begin with a letter'}; write it by hand as \`<key>: ${reference}\` under \`${record}:\``,
					)
					continue
				}
				taken.set(key, reference)
			} else key = keys.get(was) ?? was
			if (was !== '' && was !== key) renamed.set(was, key)
			entries.push({ record: into, was, key, reference, node, ...(comment === '' ? {} : { comment }) })
		}
	}
	// The rule is held once the sources are read, since one may give its key to the entry it is merged into.
	for (const e of entries)
		if (!isKey(e.key))
			stop(
				e.node,
				`the key \`${e.key}\` breaks the key rule: one to 64 lowercase letters, digits, or hyphens, beginning with a letter, not ending with a hyphen, and no two hyphens in a row; give it a new one with \`--key ${e.was}=<new key>\``,
			)
	const holders = new Map<string, string>([...present.implements, ...present.imports])
	for (const e of entries) {
		const other = holders.get(e.key)
		if (other !== undefined)
			stop(
				e.node,
				`the key \`${e.key}\` would name both \`${other}\` and \`${e.reference}\`, and a key names one file or repository; ${
					e.was === e.key
						? 'give one of the two a key of its own by hand, in its record and in each item that cites it'
						: `give \`${e.was}\` another key with \`--key ${e.was}=<new key>\``
				}`,
			)
		holders.set(e.key, e.reference)
	}
	if (!sound) return undefined

	for (const { pair } of old) top.items.splice(top.items.indexOf(pair as never), 1)
	if (!isMap(doc.get('metadata', true))) doc.set('metadata', doc.createNode({}))
	const map = doc.get('metadata', true) as YAMLMap
	for (const e of entries) {
		const pair = putEntry(map, doc, e.record, e.key, e.node)
		if (e.comment !== undefined) (pair.key as Scalar).commentBefore = e.comment
		if (isScalar(e.node)) e.node.commentBefore = undefined
	}
	return { front: doc.toString({ lineWidth: 0 }).trimEnd(), entries: entries.length + merged.length, renamed, merged }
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
		const plan = planFile(reading, file, keys, refuse)
		if (!plan) continue
		result.entries += plan.entries
		result.merged.push(...plan.merged)
		for (const was of plan.renamed.keys()) used.add(was)
		const before = reading.text(file)
		const body = before.split('\n').slice(doc.lines.indexOf('---', 1) + 1)
		const front = ['---', ...plan.front.split('\n'), '---']
		const lines = [...front, ...body]
		prior.set(file, lines.join('\n'))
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
		const changes = (item: string): string | undefined => [...plan.renamed.keys()].find((k) => throughKey(item, k))
		const cites = reading.findings(file).cites.filter((c) => changes(c.item) !== undefined)
		for (const line of new Set(cites.map((c) => c.line))) {
			const cite = cites.find((c) => c.line === line) as (typeof cites)[number]
			const done = rewriteCite(reading, file, line - 1, lines, delta, `${shown}:${line}`, (_, atom) => {
				const was = changes(atom.raw)
				if (was === undefined) return false
				const now = plan.renamed.get(was) as string
				if (atom.kind === 'ids') atom.q = now
				else if (atom.kind === 'opaque') atom.raw = `${now}${atom.raw.trim().slice(was.length)}`
				return true
			})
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
		put(file, lines.join('\n'))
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
