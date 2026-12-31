// The independent reader's runs (record.spec.md): which model read a spec's purpose, goals, and non-goals, and a hash of
// what it read, so readiness knows whether the reader is still called for (spec-controller E165, parent K14).
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadRecord, namesJudge, saveRecord, specFrom, stampOf, upsert } from './record.js'
import type { Target } from './rounds.js'

/** The sections the reader is given as they stand, beside the outcome sentence above the first of them. */
const READ = /^## (What|Goals)\s*$/
/** What an earlier version hashed, the Non-goals among them. */
const READ_BEFORE = /^## (What|Goals|Non-goals)\s*$/
const STATES = /\((approved|decided|accepted|tentative|derived|borrowed|assumed)\)/g

/** The text with each comment left out, an unclosed one to the end. */
const withoutComments = (text: string): string =>
	text
		.split('<!--')
		.map((part, i) => (i === 0 ? part : part.includes('-->') ? part.slice(part.indexOf('-->') + 3) : ''))
		.join('')

/** The lines of the spec's outcome sentence and of each section `read` matches, comments left out. */
function linesOf(text: string, read: RegExp, outcome: boolean): string[] {
	const kept: string[] = []
	let inside = outcome
	for (const line of withoutComments(text.replace(/^---\n[\s\S]*?\n---\n/, '')).split('\n')) {
		if (line.startsWith('## ')) inside = read.test(line)
		if (inside) kept.push(line.replace(STATES, ''))
	}
	return kept
}

/** A hash of those lines, with annotations, states, and spacing left out. */
const hashOf = (lines: string[]): string =>
	createHash('sha256').update(lines.join(' ').replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 12)

/** Each non-goal the spec holds, by its ID, or by its words when it has none. */
function excludedIn(text: string): string[] {
	return linesOf(text, /^## Non-goals\s*$/, false)
		.filter((line) => /^\s*[-*] /.test(line))
		.map((line) => {
			const words = line.replace(/^\s*[-*] /, '')
			const id = /^\*\*([^*]+)\*\*/.exec(words)?.[1]
			// A `;` parts one non-goal from the next in the cell, and a `|` ends it.
			return id ?? words.replace(/[;|]/g, ',').replace(/\s+/g, ' ').trim()
		})
}

function open(target: Target) {
	const path = resolve(target.root, target.file)
	const home = resolve(path, '..')
	const text = readFileSync(resolve(target.root, target.spec), 'utf8')
	return {
		record: loadRecord(target.root, target.file, 'project', 'reader'),
		key: specFrom(target.root, home, target.spec),
		intent: hashOf(linesOf(text, READ, true)),
		before: hashOf(linesOf(text, READ_BEFORE, true)),
		excluded: excludedIn(text),
	}
}

export function recordReader(target: Target, model: string): { recorded: true; spec: string; reader: string } {
	const reader = model.trim()
	if (!namesJudge(reader)) throw new Error("--reader is the model of the independent reader's subagent")
	const { record, key, intent, excluded } = open(target)
	const row = { Spec: key, Reader: reader, Intent: intent, Excluded: excluded.join('; '), ...stampOf(target.root) }
	upsert(record.reader, row, 'Spec')
	saveRecord(record)
	return { recorded: true, spec: key, reader }
}

/**
 * Whether the reader is called for (record.spec.md E46): none is recorded for this purpose and these goals, or a
 * non-goal it was given is gone. A non-goal added since only takes gaps away, so it calls for no new run.
 */
export function readerDue(target: Target): boolean {
	const { record, key, intent, before, excluded } = open(target)
	const held = new Set(excluded)
	return !record.reader.some((row) => {
		if (row.Spec !== key) return false
		if (!row.Excluded && row.Intent === before) return true
		return row.Intent === intent && (row.Excluded ?? '').split('; ').every((item) => item === '' || held.has(item))
	})
}

/** Refuses a readiness row when the reader is called for. */
export function requireReader(target: Target): void {
	if (!readerDue(target)) return
	throw new Error(
		'the independent reader is called for: none is recorded for this purpose and these goals, or a non-goal it was given is gone. Run it, then `record reader`; nothing was written',
	)
}
