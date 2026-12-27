// The round with SDD's own script: where each case starts, and what the checks say of a result written with it and by hand.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { ROUND } from '../build.mjs'
import { HARD } from './hard-results.mjs'
import { OLDER } from './older-results.mjs'
import { RIGHT } from './results.mjs'
import { asWritten, here, R4, rules, specsOf, start, T4 } from './shared.mjs'

describe('each case', { concurrency: 4 }, () => {
	for (const name of ROUND) {
		test(`${name}: starts with only the edit, and every spec passes SDD's checks`, () => {
			const it = start(name, { sdd: true })
			// What an earlier session left uncommitted, in the cases that have one. Else only the edit is there.
			const left = {
				'edit-again': ['README.md', 'changes.md'],
				'h1-empty-test': ['README.md', 'changes.md', 'test'],
				'h8-false-line': ['README.md', 'changes.md', 'test'],
			}[name]
			const paths = it
				.git('diff', '--name-only', 'HEAD')
				.split('\n')
				.filter((p) => p && !p.startsWith('src/'))
			const expected = (left ?? []).map((p) => (p === 'test' ? 'test/archive.test.js' : `.agents/spec/archive/${p}`))
			assert.deepEqual(paths.sort(), [...expected, ...(left ? ['.agents/spec/registry.json'] : [])].sort())
			assert.equal(it.git('ls-files', '-o'), '', 'a file git does not know')
			assert.doesNotMatch(it.git('diff', '-U0', 'HEAD', '--', '.agents/spec/registry.json'), /retired/)
			assert.doesNotMatch(it.read('.agents/spec/registry.json'), /"retired": \[[^\]]*AR/)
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

test('a line written by hand fails, and is named', () => {
	const it = start('edit-sorted', { sdd: true })
	it.swap(it.spec, '\n## Open questions', `${R4}\n## Open questions`)
	it.add('test/archive.test.js', T4)
	it.commit()
	assert.match(
		it.misses('').join('\n'),
		/rules\.mjs check fails on \.agents\/spec\/archive\/README\.md: V2 R4 has no entry in changes\.md/,
	)
	assert.match(it.lines(), /^not in step with the registry: R4$/m)
	asWritten(it)
	assert.deepEqual(it.misses('R4 is new.'), [])
	assert.doesNotMatch(it.lines(), /not in step/)
	it.swap(it.spec, 'sdd.from: G2, UC1', 'sdd.from: G99, UC1')
	assert.match(it.misses('').join('\n'), /rules\.mjs check-spec fails: .*G99/)
})
test('the page in the plugin is page-sdd.md, and the script is where it names it', () => {
	const it = start('edit-sorted', { sdd: true })
	const skill = join(it.check, '../..')
	const page = readFileSync(join(skill, 'SKILL.md'), 'utf8')
	assert.equal(page, readFileSync(join(here, 'page-sdd.md'), 'utf8'))
	const [, path] = /`node <this skill's folder>\/(\S+rules\.mjs)`/.exec(page)
	assert.ok(existsSync(join(skill, path)))
})
