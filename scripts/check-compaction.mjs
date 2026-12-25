#!/usr/bin/env node
// Checks the compaction of spec record entries (cyber-sdd#345): for every entry that changed since a revision to one
// paragraph, each quotation it keeps is word for word in the old entry. Lists the quotations it dropped.
// Usage: node scripts/check-compaction.mjs <revision before the compaction> [--summary]
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const [rev, flag] = process.argv.slice(2)
if (!rev) {
	console.error('usage: node scripts/check-compaction.mjs <revision before the compaction> [--summary]')
	process.exit(2)
}
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })

const entries = (text) => {
	const out = new Map()
	let body
	for (const line of text.split('\n')) {
		const heading = /^## (.*)$/.exec(line)
		if (heading) {
			body = []
			out.set(heading[1].trim(), body)
		} else body?.push(line)
	}
	return new Map([...out].map(([h, b]) => [h, b.join('\n').trim()]))
}
const quotes = (text) => [...new Set([...text.matchAll(/"([^"\n]+)"|“([^”\n]+)”/g)].map((m) => m[1] ?? m[2]))]

let compacted = 0
let kept = 0
let dropped = 0
const failures = []
for (const file of git('diff', '--name-only', rev, '--', 'packages/cyber-sdd/**changes.md')
	.split('\n')
	.filter(Boolean)) {
	const before = entries(git('show', `${rev}:${file}`))
	for (const [heading, body] of entries(readFileSync(file, 'utf8'))) {
		const old = before.get(heading)
		if (old === undefined || old === body || !/\n\s*\n/.test(old) || /\n\s*\n/.test(body)) continue
		compacted++
		for (const q of quotes(body)) {
			kept++
			if (!old.includes(q)) failures.push(`${file} ## ${heading}: "${q}"`)
		}
		for (const q of quotes(old))
			if (!body.includes(q)) {
				dropped++
				if (flag !== '--summary') process.stdout.write(`${`dropped ${file} ## ${heading}: "${q}"`}\n`)
			}
	}
}
for (const f of failures) process.stdout.write(`${`NOT VERBATIM ${f}`}\n`)
process.stdout.write(
	`${compacted} entries compacted, ${kept} quotations kept, ${failures.length} not word for word, ${dropped} dropped\n`,
)
process.exit(failures.length > 0 ? 1 : 0)
