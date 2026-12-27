#!/usr/bin/env node
// Setup of the stubbed update cases that say "I edited" the code or a test. Their files hold the edit, so this commits
// the code of before it, with the spec, and then brings the edit back uncommitted, as the Council left it: a run opens
// only for code that changed since its spec.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { git } from './setup.js'

/** For each edited file, the edit and what stood there before it. */
const EDITS: [path: string, edit: string, before: string][] = [
	[
		'src/log.js',
		'(names, date) {\n\treturn names.map((n) => `archived ${n} on ${date}`)',
		'(names) {\n\treturn names.map((n) => `archived ${n}`)',
	],
	['src/archive.js', 'return branches.map(', 'return branches.filter((b) => b.merged).map('],
	['src/archive.js', '\n\t\t.sort()', ''],
	[
		'src/archive.js',
		'branches.filter(isMerged).map(archived)',
		'branches.filter((b) => isMerged(b)).map((b) => archived(b))',
	],
	['src/branches.js', 'branch.merged && branch.closed', 'branch.merged'],
	['test/archive.test.js', "['old/a']", "['archive/a']"],
]

const held = EDITS.filter(([path, edit]) => existsSync(path) && readFileSync(path, 'utf8').includes(edit))
if (held.length !== 1) throw new Error(`the files hold ${held.length} of the known edits, not one`)
const [path, edit, before] = held[0] as (typeof EDITS)[number]
const edited = readFileSync(path, 'utf8')
writeFileSync(
	path,
	edited.replace(edit, () => before),
)
// The last commit of each spec must hold the code of before, and the spec as the files have it.
const specs = ['archive', 'restore'].map((n) => `.agents/spec/${n}/README.md`).filter((p) => existsSync(p))
const texts = specs.map((p) => readFileSync(p, 'utf8'))
for (const p of specs) appendFileSync(p, '\n')
git('commit', '-qam', 'the archive feature before the edit')
for (const [i, p] of specs.entries()) writeFileSync(p, texts[i] as string)
git('commit', '-qam', 'drop a blank line')
git('tag', 'setup')
writeFileSync(path, edited)
