// The reading of one reference item, with no file access (spec-integrity R531, R481, R490, R445): which form it is, in
// the one order the forms are read, and what its fragment names.

import { ID } from './markdown.js'

export type Ctx = 'from' | 'serves' | 'decided-by'

/** The keys a citing file declares, by record (R446). */
export interface DeclaredKeys {
	implements: ReadonlySet<string>
	imports: ReadonlySet<string>
}

/** A list identifier or statement ID: one to three capital letters, a number, and optional dotted numbers (R532). */
export const LABEL = '[A-Z]{1,3}\\d+(?:\\.\\d+)*'
const LABEL_RE = new RegExp(`^${LABEL}$`)
const RANGE_RE = new RegExp(`^(${LABEL})(\\.\\.|-)(${LABEL})$`)
/** A decision or a finding ID as a list identifier (R532), with no letter suffix, checked by form only. */
export const DECISION_LABEL_FORM = '[QOPDFJ]\\d+'
/** A decision or a finding ID as the old forms write it (cyber-sdd#289 O3), with one optional lowercase letter: what a migration reads. */
export const DECISION = `${DECISION_LABEL_FORM}[a-z]?`
/** A whole item that is a decision or a finding ID. */
export const DECISION_ID = new RegExp(`^${DECISION}$`)
/** A whole item that is a statement ID, or an ID range written with a hyphen. */
export const STATEMENT_ID = new RegExp(`^${ID}$`)
const DECISION_LABEL = '[A-Z]+\\d+[a-z]?'
/** The Council source with no date (R501): `Council`, then optionally one label or a braced group of labels. */
const COUNCIL_UNDATED = `Council(?: (?:${DECISION_LABEL}|\\{${DECISION_LABEL}(?:\\s*,\\s*${DECISION_LABEL})*\\}))?`
/** Whether a decision source is the Council's, dated or not (R501). */
export const isCouncilSource = (source: string): boolean => source === 'Council' || source.startsWith('Council ')
/** An issue source `<key>#<number>`, or a GitLab merge request source `<key>!<number>` (R501), told by its shape alone. */
const ISSUE = '([^/.~#!\\s]+)[#!]\\d+'
const ISSUE_SOURCE = new RegExp(`^${ISSUE}(?: (.+))?$`)
/** What may follow a decision source (R501): nothing, one list identifier, or a braced group of them. */
const LABELS = `(?: (?:${LABEL}|\\{${LABEL}(?:\\s*,\\s*${LABEL})*\\}))?`
const COUNCIL_SOURCE = new RegExp(`^Council(?: \\d{4}-\\d{2}-\\d{2})?${LABELS}$`)
const LABELS_ONLY = new RegExp(`^${LABELS}$`)
/** A decision source and what follows it: the source, and its labels as written. */
export const SOURCE = new RegExp(`^(Council(?: \\d{4}-\\d{2}-\\d{2})?|${ISSUE})(?: (?<labels>.+))?$`)
/** The key of an issue or merge request source and its labels as written, or none for any other item. */
export function issueSource(item: string): { key: string; labels?: string } | undefined {
	const m = ISSUE_SOURCE.exec(item.trim())
	return m ? { key: m[1] as string, ...(m[2] !== undefined ? { labels: m[2] } : {}) } : undefined
}
/** Whether a file declares a key, in either record. */
export const declares = (keys: DeclaredKeys, key: string): boolean => keys.implements.has(key) || keys.imports.has(key)
/** A decision source or label as R502 words them: `Council 2026-12-19`, `cyber-sdd#289 Q280`, or `Q280`. */
export const DECISION_ITEM = new RegExp(
	`^[\\w.-]+[#!]\\d+ .+$|^Council \\d{4}-\\d{2}-\\d{2}(?: .+)?$|^${COUNCIL_UNDATED}$|^${DECISION}$`,
)
const KEY_PART = /^[^/.~#!\s]+$/

export type Member = { id: string } | { first: string; last: string } | { bad: string }

/** What follows `#`: its members, or why it names none. */
export type Fragment = { members: Member[] } | { bad: string }

export type Classified =
	| { kind: 'source'; key?: string }
	| { kind: 'url' }
	| { kind: 'id' }
	| { kind: 'key'; key: string }
	| { kind: 'commit' }
	| { kind: 'path'; path: string; fragment?: Fragment }
	| { kind: 'keyed'; key: string; fragment: Fragment }
	| { kind: 'none' }

/** One member of a group, or the whole fragment: an ID, or a range written `..` or, between one prefix, `-` (R490). */
export function member(text: string): Member {
	const s = text.trim()
	if (LABEL_RE.test(s)) return { id: s }
	const r = RANGE_RE.exec(s)
	if (r) {
		const [, first, sep, last] = r as unknown as [string, string, string, string]
		if (sep === '-' && prefixOf(first) !== prefixOf(last)) return { bad: `${s} is no range: its ends differ in prefix` }
		return { first, last }
	}
	if (s === '') return { bad: 'a member is empty' }
	return { bad: `${s} is neither an ID nor a range` }
}

const prefixOf = (id: string): string => /^[A-Z]+/.exec(id)?.[0] ?? ''

/** What follows `#` (R481): one ID, or a braced group of IDs and ranges; a range outside braces is no form. */
export function fragmentOf(text: string): Fragment {
	const s = text.trim()
	if (s.startsWith('{') && s.endsWith('}')) {
		const inner = s.slice(1, -1)
		if (inner.trim() === '') return { bad: 'the group is empty' }
		return { members: inner.split(',').map(member) }
	}
	if (LABEL_RE.test(s)) return { members: [{ id: s }] }
	return { bad: `${s} is no ID, and a range or a list of items is written in braces` }
}

/** The IDs a range may cover at its ends' level (R490), the candidates a file's declared IDs are then held against, or why it covers none. */
export function expandRange(first: string, last: string): string[] | string {
	const a = first.split('.')
	const b = last.split('.')
	const [pa, pb] = [prefixOf(first), prefixOf(last)]
	if (pa !== pb) return `${first}..${last} has ends of different prefixes`
	if (a.length !== b.length) return `${first}..${last} has ends of different levels`
	const head = (parts: string[]) => parts.slice(0, -1).join('.')
	if (head(a) !== head(b)) return `${first}..${last} has ends in different items`
	const from = Number(a[a.length - 1]?.replace(/^[A-Z]+/, ''))
	const to = Number(b[b.length - 1]?.replace(/^[A-Z]+/, ''))
	if (from > to) return `${first}..${last} is reversed`
	const stem = a.length === 1 ? pa : `${head(a)}.`
	// Digits compare as written (R490): an end with a leading zero names IDs of its own width, so `E1..E5` never names `E02`.
	const digits = a[a.length - 1]?.replace(/^[A-Z]+/, '') ?? ''
	const width = /^0\d/.test(digits) ? digits.length : 0
	return Array.from({ length: to - from + 1 }, (_, i) => `${stem}${String(from + i).padStart(width, '0')}`)
}

/**
 * Reads an item as the first form it takes (R531): a decision source, with labels in `sdd.decided-by` alone, a URL, an ID, range, or wildcard, a bare
 * key, a commit ID, a path, or `<key>#<fragment>`. A form this does not name, the old space-qualified items among them,
 * is `none`.
 */
export function classify(item: string, ctx: Ctx, keys: DeclaredKeys): Classified {
	const it = item.trim()
	if (ctx === 'decided-by') {
		if (COUNCIL_SOURCE.test(it)) return { kind: 'source' }
	}
	const s = issueSource(it)
	const labelled = s?.labels === undefined || (ctx === 'decided-by' && LABELS_ONLY.test(` ${s.labels}`))
	if (s && declares(keys, s.key) && labelled) return { kind: 'source', key: s.key }
	if (/^[A-Za-z][A-Za-z0-9+.-]*:\/\/\S+$/.test(it)) return { kind: 'url' }
	if (LABEL_RE.test(it) || RANGE_RE.test(it) || /^[A-Z]{1,3}\*$/.test(it)) return { kind: 'id' }
	if (ctx !== 'decided-by' && declares(keys, it)) return { kind: 'key', key: it }
	if (ctx === 'from' && /^[0-9a-f]{7,40}$/.test(it) && /[a-f]/.test(it)) return { kind: 'commit' }
	const at = it.indexOf('#')
	const before = at < 0 ? it : it.slice(0, at)
	if (!/\s/.test(before) && (/[/.]/.test(before) || before.startsWith('~/'))) {
		// A path with a fragment that holds a space is an old space-qualified item, not a path.
		if (at < 0) return /\s/.test(it) ? { kind: 'none' } : { kind: 'path', path: it }
		return { kind: 'path', path: before, fragment: fragmentOf(it.slice(at + 1)) }
	}
	if (at > 0 && KEY_PART.test(before) && !/^\d+$/.test(it.slice(at + 1))) {
		const rest = it.slice(at + 1)
		if (rest !== '' && !/\s/.test(rest.replace(/\{[^}]*\}/, '')))
			return { kind: 'keyed', key: before, fragment: fragmentOf(rest) }
	}
	return { kind: 'none' }
}
