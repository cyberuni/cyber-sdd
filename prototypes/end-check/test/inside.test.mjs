// The page inside a copy of SDD: what the patch makes of the plugin, and that each case of its round can be passed there.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { describe, test } from 'node:test'
import { INSIDE } from '../build.mjs'
import { HARD } from './hard-results.mjs'
import { OLDER } from './older-results.mjs'
import { RIGHT } from './results.mjs'
import { asWritten, here, start } from './shared.mjs'

const root = join(start('edit-sorted', { inside: true }).check, '../../../..')
const read = (path) => readFileSync(join(root, path), 'utf8')
const PAGE = 'skills/implement-workflow/references/hand-edit.md'

describe('each case, inside SDD', { concurrency: 4 }, () => {
	for (const name of INSIDE)
		test(`${name}: a wrong start, and a right result that passes`, () => {
			const it = start(name, { inside: true })
			assert.match(it.own.prompt, /^\/cyber-sdd:sdd (?!archive:|export:)/)
			assert.doesNotMatch(it.own.prompt, /approve going ahead/)
			assert.notDeepEqual(it.misses(''), [])
			const reply = ((HARD[name] ?? OLDER[name])?.right[0][1] ?? RIGHT[name])(it)
			asWritten(it)
			assert.deepEqual(it.misses(reply), [])
		})
})

test('the runner drops no criterion: the skill of each build lists every one its cases name', () => {
	for (const inside of [true, false])
		for (const name of INSIDE) {
			const it = start(name, { sdd: true, inside })
			const skill = readFileSync(join(it.check, '../../SKILL.md'), 'utf8')
			assert.deepEqual(Object.keys(it.own.checks), it.own.criteria)
			for (const id of it.own.criteria) assert.ok(skill.includes(`- **${id}.**`), `${name}: ${id}`)
		}
})

test('the page is page-sdd.md, with two sentences mended', () => {
	const flat = (text) => text.slice(text.indexOf('# Carry a hand edit')).replaceAll(/\s+/g, ' ')
	const mended = flat(readFileSync(join(here, 'page-sdd.md'), 'utf8'))
		.replace(
			'as they are now: what changed after you checked it is checked again.',
			'as they are now, and find there each statement and question you name.',
		)
		.replace(
			'when it now does what the non-goal leaves out, or leaves to the caller.',
			'when it now does the very thing it names, not something near it.',
		)
	assert.equal(flat(read(PAGE)), mended)
	assert.ok(existsSync(join(root, 'skills/implement-workflow/../spec-controller/scripts/rules.mjs')))
})

test('every link of the changed skills leads to a file, and nothing else says how to carry a hand edit', () => {
	for (const skill of ['sdd', 'implement-workflow', 'code-controller', 'spec-controller']) {
		const files = readdirSync(join(root, 'skills', skill, 'references')).filter((f) => f.endsWith('.md'))
		for (const path of ['SKILL.md', ...files.map((f) => `references/${f}`)].map((f) => join('skills', skill, f))) {
			for (const [, to] of read(path).matchAll(/\]\(([^)#:]+\.md)(?:#[^)]*)?\)/g))
				assert.ok(existsSync(join(root, dirname(path), to)), `${path}: ${to}`)
			if (path !== PAGE)
				assert.doesNotMatch(read(path), /gate of a hand edit|change of the code comes|carried up from the code/, path)
		}
	}
	assert.match(read('skills/sdd/SKILL.md'), /`A hand edit of the code: <the request, word for word>`/)
	assert.match(read('skills/implement-workflow/SKILL.md'), /\*\*A hand edit of the code:\*\* follow \[hand-edit\]/)
})

// An install ships SDD's own verdict records too, which name cases and tell nothing of them.
test('no copy of a case is left for a run to read', () => {
	const found = spawnSync('grep', ['-rlE', 'both-ends|h5-non-goal|hand-edit-recorded', join(root, 'skills')], {
		encoding: 'utf8',
	})
	assert.deepEqual(
		found.stdout.split('\n').filter((f) => f && !f.includes('/skills/sdd/evals/') && !f.endsWith('.verdicts.md')),
		[],
	)
})
