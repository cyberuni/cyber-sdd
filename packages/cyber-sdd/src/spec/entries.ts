// The keyed records a spec file carries in its front matter (spec-integrity R446): `implements:` and `imports:`, each one
// line under `metadata` for each entry, `ail.implements.<key>: <ref>` or `ail.imports.<key>: <ref>`, the instruction
// language's own keys. Reading judges nothing; the problems it returns are for the check.
import { isMap, isScalar, parse, parseDocument, type YAMLMap } from 'yaml'
import { parsedOnce } from './memo.js'

export const RECORDS = ['implements', 'imports'] as const
export type RecordName = (typeof RECORDS)[number]
/** The records of the form before this one, each at the top level of the front matter. They are reported, and hold no entry. */
const OLD_RECORDS = ['implements', 'imports', 'sources'] as const
type OldRecord = (typeof OLD_RECORDS)[number]

type Problem =
	| { kind: 'bad-key'; record: RecordName; key: string }
	| { kind: 'bad-entry'; record: RecordName; key: string }
	/** One record named twice in `records` declares the key twice itself. */
	| { kind: 'key-twice'; key: string; records: RecordName[] }
	| { kind: 'file-twice'; reference: string; keys: string[] }
	| { kind: 'old-form'; record: OldRecord }

export interface Entries {
	implements: ReadonlyMap<string, string>
	imports: ReadonlyMap<string, string>
	problems: Problem[]
}

/** The key rule (R446): 1 to 64 lowercase letters, digits, and `-`, beginning with a letter, not ending in `-`, no `--`. */
export const isKey = (key: string): boolean => /^[a-z](?:[a-z0-9-]{0,62}[a-z0-9])?$/.test(key) && !key.includes('--')

/** The front matter key that declares an entry, under `metadata`. */
export const entryName = (record: RecordName, key: string): string => `ail.${record}.${key}`

/** The record and key a front matter key under `metadata` declares, or none for any other key. */
export function entryOf(name: string): { record: RecordName; key: string } | undefined {
	const m = /^ail\.(implements|imports)\.(.*)$/s.exec(name)
	return m ? { record: m[1] as RecordName, key: m[2] as string } : undefined
}

/**
 * How every reader of a front matter parses it: a key written twice is an error of the YAML, but for the key of an entry,
 * since the error would hide every other entry; that one is read, and reported as a problem of the record (UC24.13).
 */
export const FRONT_YAML = {
	uniqueKeys: (a: unknown, b: unknown): boolean =>
		isScalar(a) && isScalar(b) && a.value === b.value && entryOf(String(a.value)) === undefined,
}

/** A reference as two of one file or repository are compared: a path without the `./` it may open with. */
const normalize = (ref: string): string =>
	/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(ref) ? ref : ref.replace(/^(?:\.\/)+/, '')

/** The pairs of a map with their keys as text; a key written twice is two pairs. */
const pairsOf = (map: YAMLMap): { name: string; value: unknown }[] =>
	map.items.map((p) => ({
		name: String(isScalar(p.key) ? p.key.value : p.key),
		value: isScalar(p.value) ? p.value.value : p.value,
	}))

/** The 1-based line of a file's front matter that declares an entry, the last one when it is declared twice; 1 when none does. */
export function entryLine(lines: readonly string[], key: string, record?: RecordName): number {
	const close = lines.indexOf('---', 1)
	const names = (record === undefined ? RECORDS : [record]).map((r) => entryName(r, key))
	const at = lines.findLastIndex((l, i) => i < close && names.includes(/^\s+(["']?)(.*?)\1\s*:/.exec(l)?.[2] ?? ''))
	return at < 0 ? 1 : at + 1
}

/** The two records of a citing file's front matter; one that is absent or does not parse holds no entry. */
export function readEntries(front: string | undefined): Entries {
	return front === undefined ? parseEntries(front) : parsedEntries('', front)
}

// A record holds its entries whichever file it is in, so the front matter alone keys it.
const parsedEntries = parsedOnce((_path, front): Entries => parseEntries(front))

function parseEntries(front: string | undefined): Entries {
	const maps = { implements: new Map<string, string>(), imports: new Map<string, string>() }
	const problems: Problem[] = []
	const doc = front === undefined ? undefined : parseDocument(front, FRONT_YAML)
	if (doc === undefined || doc.errors.length > 0 || !isMap(doc.contents)) return { ...maps, problems }
	const top = pairsOf(doc.contents)
	for (const record of OLD_RECORDS) if (top.some((p) => p.name === record)) problems.push({ kind: 'old-form', record })
	const seen = new Map<string, RecordName[]>()
	const metadata = doc.get('metadata', true)
	for (const { name, value } of isMap(metadata) ? pairsOf(metadata) : []) {
		const at = entryOf(name)
		if (at === undefined) continue
		const { record, key } = at
		if (!isKey(key)) problems.push({ kind: 'bad-key', record, key })
		else if (typeof value !== 'string' || value.trim() === '') problems.push({ kind: 'bad-entry', record, key })
		else {
			if (!maps[record].has(key)) maps[record].set(key, value.trim())
			seen.set(key, [...(seen.get(key) ?? []), record])
		}
	}
	for (const [key, records] of seen) if (records.length > 1) problems.push({ kind: 'key-twice', key, records })
	// R504, UC24.13: a file or a repository is declared once across the two records.
	const byFile = new Map<string, string[]>()
	for (const record of RECORDS)
		for (const [key, ref] of maps[record]) byFile.set(normalize(ref), [...(byFile.get(normalize(ref)) ?? []), key])
	for (const [reference, keys] of byFile)
		if (new Set(keys).size > 1) problems.push({ kind: 'file-twice', reference, keys })
	return { ...maps, problems }
}

/** The reason a file is marked to be removed in its front matter (R494), or none. */
export function removalMark(front: string | undefined): string | undefined {
	if (front === undefined) return undefined
	try {
		const mark = (parse(front, FRONT_YAML) as { metadata?: { sdd?: { removing?: unknown } } } | null)?.metadata?.sdd
			?.removing
		return mark === undefined || mark === null ? undefined : String(mark)
	} catch {
		return undefined
	}
}
