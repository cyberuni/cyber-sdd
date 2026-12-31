// The independent reader's runs (record.spec.md): which model read a spec's intent, its outcome, What, Goals, and
// Non-goals, and the intent the run stands for, so readiness knows whether the reader is still called for
// (spec-controller E165, parent K14).
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { ID } from '../spec/markdown.js'
import { loadRecord, namesJudge, type Row, saveRecord, specFrom, stampOf, upsert } from './record.js'
import type { Target } from './rounds.js'

/** The sections the reader is given, beside the outcome sentence above the first of them. */
const READ = /^## (What|Goals|Non-goals)\s*$/
const STATES = /\((approved|decided|accepted|tentative|derived|borrowed|assumed)\)/g
/** A non-goal the Council settled: its state follows its ID, or opens it. */
const SETTLED = /^(?:\*\*[^*]+\*\*\s*)?\((approved|decided|accepted)\)/
const MARKER = /^(?:[-*+]|\d+\.)\s+/

/**
 * A comment that has its lines to itself, which goes with them, so that it parts no paragraph in two. The annotation
 * under a statement is left to the general removal: the blank line it leaves ends that statement.
 */
const OWN_LINES = /^(?![ \t]+<!--\s*ail\b)[ \t]*<!--(?:(?!-->)[\s\S])*-->[ \t]*\n/gm

/** The text with each comment left out, an unclosed one to the end. */
const withoutComments = (text: string): string =>
	text
		.replace(OWN_LINES, '')
		.split('<!--')
		.map((part, i) => (i === 0 ? part : part.includes('-->') ? part.slice(part.indexOf('-->') + 3) : ''))
		.join('')

/** The lines of the spec's outcome sentence and of each section the reader is given, comments left out. */
function linesOf(text: string): string[] {
	const kept: string[] = []
	let inside = true
	for (const line of withoutComments(text.replace(/^---\n[\s\S]*?\n---\n/, '')).split('\n')) {
		if (line.startsWith('## ')) inside = READ.test(line)
		if (inside) kept.push(line)
	}
	return kept
}

/** A hash of those lines, with states and spacing left out. */
const hashOf = (lines: string[]): string =>
	createHash('sha256')
		.update(lines.join(' ').replace(STATES, '').replace(/\s+/g, ' ').trim())
		.digest('hex')
		.slice(0, 12)

/** The blocks of a section: each bullet with what continues it, each paragraph, and each heading. */
function blocksOf(lines: string[]): string[] {
	const blocks: string[][] = []
	let blank = true
	for (const line of lines) {
		if (line.trim() === '') {
			blank = true
			continue
		}
		const opens = MARKER.test(line) || line.startsWith('#') || (blank && !/^\s/.test(line))
		if (opens || blocks.length === 0) blocks.push([line])
		else blocks.at(-1)?.push(line)
		blank = false
	}
	return blocks.map((block) => block.join(' '))
}

/** One item of the intent as the `Intent` cell holds it, its words, and whether it is a non-goal the Council settled. */
type Item = { key: string; entry: string; words: string; settled: boolean }

/**
 * An item a later run reads (E46), with its words, and in `was` those a reworded one had. The words of a removed one, and
 * `was`, are there only where git still has the text.
 */
export type ReaderItem = { item: string; change: 'added' | 'reworded' | 'removed'; words?: string; was?: string }

/** The outcome sentence and the What, each as one item, and each block of the Goals and the Non-goals. */
function itemsOf(lines: string[]): Item[] {
	const sections = new Map<string, string[]>([['Outcome', []]])
	let name = 'Outcome'
	for (const line of lines) {
		if (line.startsWith('## ')) {
			name = line.slice(3).trim()
			sections.set(name, sections.get(name) ?? [])
		} else if (!(name === 'Outcome' && line.startsWith('# '))) sections.get(name)?.push(line)
	}
	return [...sections].flatMap(([section, body]) => {
		const whole = section === 'Outcome' || section === 'What'
		return (whole ? [body.join(' ')] : blocksOf(body)).flatMap((block) => {
			const words = block.trim().replace(MARKER, '')
			if (words === '' || words === 'None yet.') return []
			const hash = hashOf([words])
			const id = new RegExp(`^\\*\\*(${ID})\\*\\*`).exec(words)?.[1]
			const key = whole ? section : `${section}:${id ?? hash}`
			return [
				{
					key,
					entry: `${key}@${hash}`,
					words: words.replace(/\s+/g, ' '),
					settled: section === 'Non-goals' && SETTLED.test(words),
				},
			]
		})
	})
}

function intentOf(target: Target): { intent: string; items: Item[] } {
	return intentIn(readFileSync(resolve(target.root, target.spec), 'utf8'))
}

function intentIn(text: string): { intent: string; items: Item[] } {
	const lines = linesOf(text)
	return { intent: hashOf(lines), items: itemsOf(lines) }
}

/** The folder git runs in for a spec, and the spec's name there. */
function repoOf(target: Target): { cwd: string; name: string } {
	const spec = resolve(target.root, target.spec)
	return { cwd: dirname(spec), name: basename(spec) }
}

/** What git prints, or nothing when it fails, as for a text or a commit this clone does not have. */
function gitOf(target: Target, ...args: string[]): string {
	try {
		return execFileSync('git', args, {
			cwd: repoOf(target).cwd,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore'],
			maxBuffer: 64 * 1024 * 1024,
		})
	} catch {
		return ''
	}
}

/** What the `Commit` cell holds: the commit of the run, and the git blob of each text the baseline took items from. */
const TEXTS = /^(\S*) \(text ([0-9a-f, ]+)\)$/

function textsOf(row: Row | undefined): { commit: string; blobs: string[] } {
	const m = TEXTS.exec(row?.Commit ?? '')
	return m ? { commit: m[1] as string, blobs: (m[2] as string).split(', ') } : { commit: row?.Commit ?? '', blobs: [] }
}

/** The `Commit` cell once the baseline took items from the spec as it is now, a text git keeps though it is not committed. */
function withText(target: Target, commit: string, blobs: string[] = []): string {
	const now = gitOf(target, 'hash-object', '-w', '--', repoOf(target).name).trim().slice(0, 12)
	const all = [...new Set([...blobs, ...(now ? [now] : [])])]
	return all.length > 0 ? `${commit} (text ${all.join(', ')})` : commit
}

/**
 * The words of these entries of the baseline, each from a text that holds it as the entry's hash says: those kept, then
 * the run's commit, then each later commit of the spec, since a run is often made before its text is committed.
 */
function wordsOf(target: Target, row: Row | undefined, entries: string[]): Map<string, string> {
	const words = new Map<string, string>()
	const missing = new Set(entries)
	const take = (source: string): void => {
		for (const { entry, words: held } of intentIn(gitOf(target, 'cat-file', 'blob', source)).items)
			if (missing.delete(entry)) words.set(entry, held)
	}
	const { commit, blobs } = textsOf(row)
	const { name } = repoOf(target)
	const sources = [...blobs, ...(commit ? [`${commit}:./${name}`] : [])]
	for (const source of sources) if (missing.size > 0) take(source)
	if (missing.size === 0 || !commit) return words
	for (const later of gitOf(target, 'log', '--reverse', '--format=%H', `${commit}..HEAD`, '--', name).split('\n'))
		if (later && missing.size > 0) take(`${later}:./${name}`)
	return words
}

/**
 * E46: what the `Intent` cell holds, one `key@hash` for each item. An earlier version reads it as a hash that matches
 * nothing, so it runs the reader again, which a new column would not let it do. A spec with no item keeps its hash.
 */
const cellOf = ({ intent, items }: { intent: string; items: Item[] }): string =>
	items.map((item) => item.entry).join(', ') || intent

/** The items a row holds, or none for a row whose cell is the hash of the whole intent an earlier version wrote. */
const heldBy = (row: Row): string[] | undefined => (row.Intent?.includes('@') ? row.Intent.split(', ') : undefined)

function open(target: Target) {
	const path = resolve(target.root, target.file)
	const home = resolve(path, '..')
	return {
		record: loadRecord(target.root, target.file, 'project', 'reader'),
		key: specFrom(target.root, home, target.spec),
		...intentOf(target),
	}
}

export function recordReader(target: Target, model: string): { recorded: true; spec: string; reader: string } {
	const reader = model.trim()
	if (!namesJudge(reader)) throw new Error("--reader is the model of the independent reader's subagent")
	const { record, key, ...now } = open(target)
	const stamp = stampOf(target.root)
	const row = { Spec: key, Reader: reader, Intent: cellOf(now), ...stamp, Commit: withText(target, stamp.Commit) }
	upsert(record.reader, row, 'Spec')
	saveRecord(record)
	return { recorded: true, spec: key, reader }
}

/**
 * Whether a run still stands for the intent: no item of its baseline is gone or changed, and each item new to it is a
 * non-goal the Council settled. A row an earlier version wrote holds no items, so its hash of the whole intent decides.
 */
function stands(row: Row, intent: string, items: Item[]): boolean {
	const entries = heldBy(row)
	if (entries === undefined) return row.Intent === intent
	const held = new Set(entries)
	const now = new Set(items.map((item) => item.entry))
	return [...held].every((entry) => now.has(entry)) && items.every((item) => item.settled || held.has(item.entry))
}

/** Whether the reader is called for (record.spec.md E46): no run recorded for the spec still stands. */
export function readerDue(target: Target): boolean {
	const { record, key, intent, items } = open(target)
	return !record.reader.some((row) => row.Spec === key && stands(row, intent, items))
}

const keyOf = (entry: string): string => entry.slice(0, entry.lastIndexOf('@'))

/** E46: what a run called for reads: each item that changed since the spec's row, or all when no row tells them apart. */
export function readerItems(target: Target): 'all' | ReaderItem[] {
	const { record, key, items } = open(target)
	const row = record.reader.find((r) => r.Spec === key)
	const entries = row && heldBy(row)
	if (entries === undefined) return 'all'
	const held = new Set(entries)
	const keys = new Set(items.map((item) => item.key))
	const gone = entries.filter((entry) => !keys.has(keyOf(entry)))
	const entryAt = new Map(entries.map((entry) => [keyOf(entry), entry]))
	const changed = items.filter((item) => !held.has(item.entry))
	const before = wordsOf(target, row, [
		...gone,
		...changed.flatMap((item) => (entryAt.has(item.key) ? [entryAt.get(item.key) as string] : [])),
	])
	return [
		...changed.map(({ key: item, words }): ReaderItem => {
			if (!entryAt.has(item)) return { item, change: 'added', words }
			const was = before.get(entryAt.get(item) as string)
			return { item, change: 'reworded', words, ...(was ? { was } : {}) }
		}),
		...gone.map((entry): ReaderItem => {
			const words = before.get(entry)
			return { item: keyOf(entry), change: 'removed', ...(words ? { words } : {}) }
		}),
	]
}

/** How many words name an item that has no ID. */
const OPENING = 7

/** The name of an item in one part of a cell: its key, or its section and its first words when it has no ID. */
function nameOf({ item, words }: Pick<ReaderItem, 'item' | 'words'>): string {
	if (words === undefined || !/:[0-9a-f]{12}$/.test(item)) return item
	const opening = words.replace(/[,;"]/g, '').split(' ').slice(0, OPENING).join(' ')
	return `${item.slice(0, item.indexOf(':'))} "${opening}"`
}

/** E46: the names of the intent items the reader has not read as they stand, for the row of an accepted spec. */
export function unreadItems(target: Target): string[] {
	if (!readerDue(target)) return []
	const unread = readerItems(target)
	if (unread === 'all') return open(target).items.map(({ key: item, words }) => nameOf({ item, words }))
	return unread.map((one) => `${nameOf(one)}${one.change === 'removed' ? ' (removed)' : ''}`)
}

/** Refuses a readiness row when the reader is called for. */
export function requireReader(target: Target): void {
	if (!readerDue(target)) return
	throw new Error(
		'the independent reader is called for: no recorded run stands for this outcome, What, Goals, and Non-goals. Run it over what `rounds` prints in readerItems, then `record reader`; nothing was written',
	)
}

/**
 * E46: what a round adds to the baseline of the spec's row, so that a non-goal the Council settled and then took out
 * calls for a run also where no readiness is recorded. A row of a plain hash that still matches gets its items.
 */
export function addSettled(target: Target, rows: Row[], key: string): void {
	const row = rows.find((r) => r.Spec === key)
	if (row === undefined) return
	const now = intentOf(target)
	const held = heldBy(row)
	if (held === undefined) {
		if (row.Intent !== now.intent) return
		row.Intent = cellOf(now)
		row.Commit = withText(target, row.Commit ?? '')
		return
	}
	const keys = new Set(held.map(keyOf))
	const added = now.items.filter((item) => item.settled && !keys.has(item.key))
	if (added.length === 0) return
	row.Intent = [...held, ...added.map((item) => item.entry)].join(', ')
	const { commit, blobs } = textsOf(row)
	row.Commit = withText(target, commit, blobs)
}

/** E46: once a spec is recorded ready, the intent it was accepted with is the baseline. */
export function moveBaseline(target: Target): void {
	const { record, key, ...now } = open(target)
	const row = record.reader.find((r) => r.Spec === key)
	if (row === undefined) return
	row.Intent = cellOf(now)
	row.Commit = withText(target, stampOf(target.root).Commit)
	saveRecord(record)
}
