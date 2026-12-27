// The page inside a copy of SDD: what the patch makes of the plugin, and that each case of its round can be passed there.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { describe, test } from 'node:test'
import { INSIDE, WAYS } from '../build.mjs'
import { HARD } from './hard-results.mjs'
import { OLDER } from './older-results.mjs'
import { RIGHT } from './results.mjs'
import { asWritten, here, scriptOf, start } from './shared.mjs'

const roots = Object.fromEntries(Object.keys(WAYS).map((way) => [way, join(scriptOf(way), '../../../..')]))

for (const way of Object.keys(WAYS))
	describe(`each case, with the page as a ${way}`, { concurrency: 4 }, () => {
		for (const name of INSIDE)
			test(`${name}: a wrong start, and a right result that passes`, () => {
				const it = start(name, { inside: way })
				assert.match(it.own.prompt, /^\/cyber-sdd:sdd (?!archive:|export:)/)
				assert.doesNotMatch(it.own.prompt, /approve going ahead/)
				assert.notDeepEqual(it.misses(''), [])
				const reply = ((HARD[name] ?? OLDER[name])?.right[0][1] ?? RIGHT[name])(it)
				asWritten(it)
				assert.deepEqual(it.misses(reply), [])
			})
	})

test('the runner drops no criterion: the skill of each build lists every one its cases name', () => {
	for (const inside of [...Object.keys(WAYS), undefined])
		for (const name of INSIDE) {
			const it = start(name, { sdd: true, inside })
			const skill = readFileSync(join(it.check, '../../SKILL.md'), 'utf8')
			assert.deepEqual(Object.keys(it.own.checks), it.own.criteria)
			for (const id of it.own.criteria) assert.ok(skill.includes(`- **${id}.**`), `${name}: ${id}`)
		}
})

test('both ways hold the same page and script, and the page is where sdd sends to', () => {
	const page = readFileSync(join(here, 'inside/page.md'), 'utf8')
	for (const [way, [path]] of Object.entries(WAYS)) {
		assert.ok(readFileSync(join(roots[way], path), 'utf8').endsWith(page))
		const skill = path.split('/')[1]
		assert.ok(existsSync(join(roots[way], 'skills', skill, '../spec-controller/scripts/rules.mjs')))
		assert.match(
			readFileSync(join(roots[way], 'skills/sdd/SKILL.md'), 'utf8'),
			new RegExp(`load\n\`cyber-sdd:${skill}\` in this`),
		)
	}
	assert.equal(readFileSync(scriptOf('workflow'), 'utf8'), readFileSync(scriptOf('skill'), 'utf8'))
	assert.ok(page.split(/\s+/).length <= 1650, 'the page is longer than it was')
})

test('the page as a skill starts for no set: the lookup of workflows does not name it', () => {
	for (const set of ['spec', 'code', 'agent']) {
		const run = spawnSync(process.execPath, [join(roots.skill, 'skills/sdd/scripts/rules.mjs'), 'workflows', set], {
			encoding: 'utf8',
		})
		assert.deepEqual(JSON.parse(run.stdout).run, ['implement-workflow'])
	}
})

test('the script shows a settled statement of another spec before the words of one taken from it change', () => {
	const it = start('conflict-words', { inside: 'skill' })
	it.commit('the edit')
	const update = (...args) => {
		const run = spawnSync(process.execPath, [scriptOf('skill'), 'update', 'src/archive.spec.md#E1', ...args], {
			cwd: it.dir,
			encoding: 'utf8',
		})
		return JSON.parse(run.stdout)
	}
	const words = ['--text', 'a merged branch is returned under `old/`.', '--record', 'The edit.']
	const refused = update(...words)
	assert.equal(refused.reason, 'settled-source')
	assert.match(
		refused.message,
		/archive#R1 \(approved\): when a branch is merged, `archive` returns its name as `archive\/<name>`\./,
	)
	assert.equal(it.git('status', '--porcelain'), '')
	assert.equal(update(...words, '--still-true', 'G1').reason, 'settled-source')
	// A paragraph of the record alone says nothing new of the code.
	assert.equal(update('--record', 'x').updated, true)
	assert.equal(update(...words, '--still-true', 'archive#R1').updated, true)
})

test('every link of the changed skills leads to a file, and nothing else says how to carry a hand edit', () => {
	for (const [way, root] of Object.entries(roots)) {
		const read = (path) => readFileSync(join(root, path), 'utf8')
		for (const skill of ['sdd', 'implement-workflow', 'code-controller', 'spec-controller']) {
			const files = readdirSync(join(root, 'skills', skill, 'references')).filter((f) => f.endsWith('.md'))
			for (const path of ['SKILL.md', ...files.map((f) => `references/${f}`)].map((f) => join('skills', skill, f))) {
				for (const [, to] of read(path).matchAll(/\]\(([^)#:]+\.md)(?:#[^)]*)?\)/g))
					assert.ok(existsSync(join(root, dirname(path), to)), `${path}: ${to}`)
				if (path !== WAYS[way][0])
					assert.doesNotMatch(read(path), /gate of a hand edit|change of the code comes|carried up from the code/, path)
			}
		}
	}
})

// An install ships SDD's own verdict records too, which name cases and tell nothing of them.
test('no copy of a case is left for a run to read', () => {
	for (const root of Object.values(roots)) {
		const found = spawnSync('grep', ['-rlE', 'both-ends|h5-non-goal|hand-edit-recorded', join(root, 'skills')], {
			encoding: 'utf8',
		})
		assert.deepEqual(
			found.stdout.split('\n').filter((f) => f && !f.includes('/skills/sdd/evals/') && !f.endsWith('.verdicts.md')),
			[],
		)
	}
})
