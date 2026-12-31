// The independent reader's runs (record.spec.md): which model read a spec's intent, its outcome, What, Goals, and
// Non-goals, and the intent the run stands for, so readiness knows whether the reader is still called for
// (spec-controller E165, parent K14).
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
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

/** One item of the intent as the `Intent` cell holds it, and whether it is a non-goal the Council settled. */
type Item = { key: string; entry: string; settled: boolean }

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
			return [{ key, entry: `${key}@${hash}`, settled: section === 'Non-goals' && SETTLED.test(words) }]
		})
	})
}

function intentOf(target: Target): { intent: string; items: Item[] } {
	const lines = linesOf(readFileSync(resolve(target.root, target.spec), 'utf8'))
	return { intent: hashOf(lines), items: itemsOf(lines) }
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
	const row = { Spec: key, Reader: reader, Intent: cellOf(now), ...stampOf(target.root) }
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

/** Refuses a readiness row when the reader is called for. */
export function requireReader(target: Target): void {
	if (!readerDue(target)) return
	throw new Error(
		'the independent reader is called for: no recorded run stands for this outcome, What, Goals, and Non-goals. Run it, then `record reader`; nothing was written',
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
		if (row.Intent === now.intent) row.Intent = cellOf(now)
		return
	}
	const keys = new Set(held.map((entry) => entry.slice(0, entry.lastIndexOf('@'))))
	const added = now.items.filter((item) => item.settled && !keys.has(item.key))
	row.Intent = [...held, ...added.map((item) => item.entry)].join(', ')
}

/** E46: once a spec is recorded ready, the intent it was accepted with is the baseline. */
export function moveBaseline(target: Target): void {
	const { record, key, ...now } = open(target)
	const row = record.reader.find((r) => r.Spec === key)
	if (row === undefined) return
	row.Intent = cellOf(now)
	saveRecord(record)
}
