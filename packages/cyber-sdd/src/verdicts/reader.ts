// The independent reader's runs (record.spec.md): which model read a spec's purpose, goals, and non-goals, and a hash of
// what it read, so readiness knows whether the reader is still called for (spec-controller E165, parent K14).
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import { openRun } from '../carry/run.js'
import { specFile } from '../spec/markdown.js'
import { loadRecord, namesJudge, saveRecord, specFrom, stampOf, upsert } from './record.js'
import type { Target } from './rounds.js'

/** The sections the reader is given, beside the outcome sentence above the first of them. */
const READ = /^## (What|Goals|Non-goals)\s*$/

/** The text with each comment left out, an unclosed one to the end. */
const withoutComments = (text: string): string =>
	text
		.split('<!--')
		.map((part, i) => (i === 0 ? part : part.includes('-->') ? part.slice(part.indexOf('-->') + 3) : ''))
		.join('')

/** A hash of the purpose, goals, and non-goals, with annotations, states, and spacing left out. */
function intentHash(text: string): string {
	const kept: string[] = []
	let inside = true
	for (const line of withoutComments(text.replace(/^---\n[\s\S]*?\n---\n/, '')).split('\n')) {
		if (line.startsWith('## ')) inside = READ.test(line)
		if (inside) kept.push(line.replace(/\((approved|decided|accepted|tentative|derived|borrowed|assumed)\)/g, ''))
	}
	return createHash('sha256').update(kept.join(' ').replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 12)
}

function open(target: Target) {
	const path = resolve(target.root, target.file)
	const home = resolve(path, '..')
	return {
		record: loadRecord(target.root, target.file, 'project', 'reader'),
		key: specFrom(target.root, home, target.spec),
		intent: intentHash(readFileSync(resolve(target.root, target.spec), 'utf8')),
	}
}

export function recordReader(target: Target, model: string): { recorded: true; spec: string; reader: string } {
	const reader = model.trim()
	if (!namesJudge(reader)) throw new Error("--reader is the model of the independent reader's subagent")
	const { record, key, intent } = open(target)
	upsert(record.reader, { Spec: key, Reader: reader, Intent: intent, ...stampOf(target.root) }, 'Spec')
	saveRecord(record)
	return { recorded: true, spec: key, reader }
}

/** Whether the open run carries an edit of the code for this spec and left its purpose, goals, and non-goals as committed. */
function editLeft(target: Target, intent: string): boolean {
	try {
		const file = specFile(resolve(target.root, target.spec)) ?? resolve(target.root, target.spec)
		const path = relative(resolve(target.root), file).split(sep).join('/')
		const committed = openRun(target.root)?.committed[path]
		return Boolean(committed) && intentHash(committed as string) === intent
	} catch {
		return false
	}
}

/** Whether the reader is called for: none read this purpose, goals, and non-goals, and no run carries an edit that left them alone. */
export function readerDue(target: Target): boolean {
	const { record, key, intent } = open(target)
	return !record.reader.some((row) => row.Spec === key && row.Intent === intent) && !editLeft(target, intent)
}

/** Refuses a readiness row when no reader has read the spec's purpose, goals, and non-goals as they now stand. */
export function requireReader(target: Target): void {
	if (!readerDue(target)) return
	throw new Error(
		'the independent reader is called for: none is recorded for this purpose, goals, and non-goals. Run it, then `record reader`; nothing was written',
	)
}
