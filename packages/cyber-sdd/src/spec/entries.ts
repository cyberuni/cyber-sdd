// The keyed records a spec file carries at the top of its front matter (spec-integrity R446): `implements:`, `imports:`,
// and `sources:`, each a map from a key to a reference. Reading judges nothing; the problems it returns are for the check.
import { parse } from 'yaml'

const RECORDS = ['implements', 'imports', 'sources'] as const
type RecordName = (typeof RECORDS)[number]

type Problem =
	| { kind: 'bad-key'; record: RecordName; key: string }
	| { kind: 'bad-entry'; record: RecordName; key: string }
	| { kind: 'key-twice'; key: string; records: RecordName[] }
	| { kind: 'file-twice'; reference: string; keys: string[] }

export interface Entries {
	implements: ReadonlyMap<string, string>
	imports: ReadonlyMap<string, string>
	sources: ReadonlyMap<string, string>
	problems: Problem[]
}

/** The Agent Skills name rule (R446): 1 to 64 lowercase letters, digits, and `-`, not beginning or ending in `-`, no `--`. */
export const isKey = (key: string): boolean => /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/.test(key) && !key.includes('--')

const normalize = (ref: string): string =>
	/^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(ref) ? ref : ref.replace(/^(?:\.\/)+/, '')

/**
 * The three records of a citing file's front matter. A record written as a list (`- ../x.md`), the form before the keyed
 * one, holds no key; so does a front matter that is absent or does not parse.
 */
export function readEntries(front: string | undefined): Entries {
	const maps = {
		implements: new Map<string, string>(),
		imports: new Map<string, string>(),
		sources: new Map<string, string>(),
	}
	const problems: Problem[] = []
	let data: unknown
	try {
		data = front === undefined ? undefined : parse(front)
	} catch {
		data = undefined
	}
	const seen = new Map<string, RecordName[]>()
	for (const record of RECORDS) {
		const value = (data as { [k: string]: unknown } | null | undefined)?.[record]
		if (typeof value !== 'object' || value === null || Array.isArray(value)) continue
		for (const [key, ref] of Object.entries(value)) {
			if (!isKey(key)) problems.push({ kind: 'bad-key', record, key })
			else if (typeof ref !== 'string' || ref.trim() === '') problems.push({ kind: 'bad-entry', record, key })
			else {
				maps[record].set(key, ref.trim())
				seen.set(key, [...(seen.get(key) ?? []), record])
			}
		}
	}
	for (const [key, records] of seen) if (records.length > 1) problems.push({ kind: 'key-twice', key, records })
	const byFile = new Map<string, string[]>()
	// R504, UC24.13: a file is declared once across `implements:` and `imports:`; `sources:` is not counted.
	for (const record of ['implements', 'imports'] as const)
		for (const [key, ref] of maps[record]) byFile.set(normalize(ref), [...(byFile.get(normalize(ref)) ?? []), key])
	for (const [reference, keys] of byFile) if (keys.length > 1) problems.push({ kind: 'file-twice', reference, keys })
	return { ...maps, problems }
}

/** The reason a file is marked to be removed in its front matter (R494), or none. */
export function removalMark(front: string | undefined): string | undefined {
	if (front === undefined) return undefined
	try {
		const mark = (parse(front) as { metadata?: { sdd?: { removing?: unknown } } } | null)?.metadata?.sdd?.removing
		return mark === undefined || mark === null ? undefined : String(mark)
	} catch {
		return undefined
	}
}
