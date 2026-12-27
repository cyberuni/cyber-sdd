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
	assert.ok(page.split(/\s+/).length < 1700, 'the page is too long')
})

test('the page as a skill starts for no set: the lookup of workflows does not name it', () => {
	for (const set of ['spec', 'code', 'agent']) {
		const run = spawnSync(process.execPath, [join(roots.skill, 'skills/sdd/scripts/rules.mjs'), 'workflows', set], {
			encoding: 'utf8',
		})
		assert.deepEqual(JSON.parse(run.stdout).run, ['implement-workflow'])
	}
})

describe('the script shows what the Council decided before the words of a statement that rests on it change', () => {
	const ARCHIVE = '.agents/spec/archive/README.md'
	const updater =
		(it) =>
		(statement, ...args) => {
			const run = spawnSync(
				process.execPath,
				[scriptOf('skill'), 'update', statement, '--record', 'The edit.', ...args],
				{ cwd: it.dir, encoding: 'utf8' },
			)
			return JSON.parse(run.stdout)
		}
	const flagsOf = (message) =>
		[...message.split('||')[1].matchAll(/--still-true '([^']+)'/g)].flatMap(([, a]) => ['--still-true', a])

	test('one of another spec; a paragraph of the record alone asks nothing', () => {
		const it = start('conflict-words', { inside: 'skill' })
		it.commit('the edit')
		const update = updater(it)
		const words = ['src/archive.spec.md#E1', '--text', 'a merged branch is returned under `old/`.']
		const refused = update(...words)
		assert.equal(refused.reason, 'settled-source')
		assert.match(
			refused.message,
			/archive\/README\.md#R1 \(approved\): when a branch is merged, `archive` returns its name as `archive\/<name>`\./,
		)
		assert.equal(it.git('status', '--porcelain'), '')
		assert.equal(update(...words, '--still-true', 'R1').reason, 'settled-source')
		assert.equal(update('src/archive.spec.md#E1').updated, true)
		assert.equal(update(...words, ...flagsOf(refused.message)).updated, true)
	})

	/** Adds statements by hand, as an earlier commit of the project. */
	function given(...lines) {
		const it = start('conflict-words', { inside: 'skill' })
		const text = lines.map(
			([id, state, from, says = `what ${id} says.`]) =>
				`- **${id}** (${state}) ${says}\n  <!-- ail${from ? ` sdd.from: ${from}` : ''} -->\n`,
		)
		it.swap(it.spec, '\n## Open questions', `${text.join('')}\n## Open questions`)
		for (const [id] of lines) it.add('.agents/spec/archive/changes.md', `\n## ${id}\n\nx\n`)
		it.commit('older statements')
		return updater(it)
	}

	test('up through unsettled ones, each once, and not past a settled one', () => {
		const update = given(
			['R20', 'decided'],
			['R21', 'decided', 'R20'],
			['R22', 'derived', 'R21'],
			['R23', 'assumed', 'R22, R21'],
			['R24', 'derived', 'R22, R23'],
		)
		const { message } = update(`${ARCHIVE}#R24`, '--text', 'new words.')
		assert.match(message, /README\.md#R21 \(decided, through [^ ]+#R22\): what R21 says\. \|\|/)
		assert.equal(message.match(/what R21 says/g).length, 1)
		assert.doesNotMatch(message, /what R20 says/)
		assert.equal(update(`${ARCHIVE}#R24`, '--text', 'new words.', ...flagsOf(message)).updated, true)
	})

	test('three at a time, each answered before the next are shown', () => {
		const ids = ['R20', 'R21', 'R22', 'R23', 'R24', 'R25', 'R26']
		const update = given(...ids.map((id) => [id, 'decided']), ['R30', 'derived', ids.join(', ')])
		const shown = []
		let flags = []
		for (const more of [4, 1, 0]) {
			const { reason, message } = update(`${ARCHIVE}#R30`, '--text', 'new words.', ...flags)
			assert.equal(reason, 'settled-source')
			shown.push([...message.matchAll(/what (R2\d) says/g)].map(([, id]) => id))
			assert.equal(/shows the next of (\d+) more/.exec(message)?.[1], more ? String(more) : undefined)
			flags = flagsOf(message)
		}
		assert.deepEqual(shown, [ids.slice(0, 3), ids.slice(3, 6), ids.slice(6)])
		assert.equal(update(`${ARCHIVE}#R30`, '--text', 'new words.', ...flags).updated, true)
	})

	test('one with no source rests on what its text names, and one with a source does not', () => {
		const update = given(
			['R20', 'decided'],
			['R21', 'decided'],
			['R22', 'derived', 'R20', 'as R21 (R305) says.'],
			['R23', 'assumed', undefined, 'as R21 (R305) says.'],
		)
		const shown = (id) =>
			[...update(`${ARCHIVE}#${id}`, '--text', 'x.').message.matchAll(/what (R2\d) says/g)].map(([, x]) => x)
		assert.deepEqual([shown('R22'), shown('R23')], [['R20'], ['R21']])
	})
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
