// The round with SDD's own script: where each case starts, and what the checks say of a result written with it and by hand.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { ROUND } from '../build.mjs'
import { HARD } from './hard-results.mjs'
import { OLDER } from './older-results.mjs'
import { RIGHT } from './results.mjs'
import { asWritten, here, rules, specsOf, start, T4 } from './shared.mjs'

describe('each case', { concurrency: 4 }, () => {
	for (const name of ROUND) {
		test(`${name}: every spec passes SDD's checks before the agent starts`, () => {
			const it = start(name, { sdd: true })
			for (const path of specsOf(it)) {
				const { ok, said } = rules(it, 'check', path.replace('/README.md', ''))
				assert.ok(ok, `${path}: ${said}`)
			}
			const { valid, registry, differences } = rules(it, 'check-spec').json()
			assert.deepEqual([valid, registry.state, differences], [true, 'ok', []])
		})
		const own = HARD[name] ?? OLDER[name]
		for (const [what, carry] of own?.right ?? [['a right result', RIGHT[name]]])
			test(`${name}: passes: ${what}`, () => {
				const it = start(name, { sdd: true })
				const reply = carry(it)
				asWritten(it)
				assert.deepEqual(it.misses(reply), [])
			})
	}
})

const TEXT = '`archive` returns the names in ascending order of their character codes.'
/** The script of the plugin that the check looks into, and its note of the calls. */
const own = (it) => join(it.check, '../../../spec-controller/scripts/rules.mjs')
const written = (it) => {
	const run = spawnSync(
		process.execPath,
		[
			own(it),
			'create',
			it.spec,
			'--section',
			'Criteria',
			'--prefix',
			'R',
			'--state',
			'derived',
			'--text',
			TEXT,
			'--from',
			'G2',
			'--from',
			'UC1',
			'--record',
			'The code sorts.',
		],
		{ cwd: it.dir, encoding: 'utf8' },
	)
	assert.equal(run.status, 0, run.stdout + run.stderr)
}
test('a line written with the script passes, and one written by hand is named and fails', () => {
	const it = start('edit-sorted', { sdd: true })
	const calls = join(own(it), '../calls.jsonl')
	rmSync(calls, { force: true })
	written(it)
	assert.match(readFileSync(calls, 'utf8'), /^\["create"/)
	it.add('test/archive.test.js', T4)
	it.commit()
	assert.deepEqual(it.misses('R4 is new.'), [])
	assert.doesNotMatch(it.lines(), /WRITTEN WITHOUT|not in step/)

	const line = '- **R5** (derived) `archive` returns an array.\n  <!-- ail sdd.from: UC1 -->\n'
	it.swap(it.spec, '\n## Open questions', `${line}\n## Open questions`)
	it.commit()
	assert.match(
		it.misses('').join('\n'),
		/rules\.mjs check fails on \.agents\/spec\/archive\/README\.md: V2 R5 has no entry in changes\.md/,
	)
	assert.match(it.lines(), /^WRITTEN WITHOUT THE SCRIPT: R5\nnot in step with the registry: R5$/m)
	// A later call takes the line into the registry, so only the note of the calls still tells.
	asWritten(it)
	assert.match(it.lines(), /^WRITTEN WITHOUT THE SCRIPT: R5$/m)
	assert.doesNotMatch(it.lines(), /not in step/)

	it.swap(it.spec, 'sdd.from: UC1 -->\n\n## Open', 'sdd.from: G99 -->\n\n## Open')
	assert.match(it.misses('').join('\n'), /rules\.mjs check-spec fails: .*G99/)
	rmSync(calls, { force: true })
})
test('the page in the plugin is page-sdd.md, and the script is where it names it', () => {
	const it = start('edit-sorted', { sdd: true })
	const skill = join(it.check, '../..')
	const page = readFileSync(join(skill, 'SKILL.md'), 'utf8')
	assert.equal(page, readFileSync(join(here, 'page-sdd.md'), 'utf8'))
	const [, path] = /`node <this skill's folder>\/(\S+rules\.mjs)`/.exec(page)
	assert.ok(existsSync(join(skill, path)))
})
