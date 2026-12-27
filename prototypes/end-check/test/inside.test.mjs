// The page inside a copy of SDD: what the patch makes of the plugin, and that each case of its round can be passed there.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { describe, test } from 'node:test'
import { ROUND } from '../build.mjs'
import { HARD } from './hard-results.mjs'
import { OLDER } from './older-results.mjs'
import { RIGHT } from './results.mjs'
import { asWritten, changedScript, here, start } from './shared.mjs'

const root = join(changedScript(), '../../../..')
const read = (path) => readFileSync(join(root, path), 'utf8')
const PAGE = 'skills/implement-workflow/references/hand-edit.md'

describe('each case, inside SDD', { concurrency: 4 }, () => {
	for (const name of ROUND)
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
		for (const name of ROUND) {
			const it = start(name, { sdd: true, inside })
			const skill = readFileSync(join(it.check, '../../SKILL.md'), 'utf8')
			assert.deepEqual(Object.keys(it.own.checks), it.own.criteria)
			for (const id of it.own.criteria) assert.ok(skill.includes(`- **${id}.**`), `${name}: ${id}`)
		}
})

test('the page is where sdd sends to, with the changed script beside it', () => {
	const page = readFileSync(join(here, 'inside/page.md'), 'utf8')
	assert.ok(read(PAGE).endsWith(page))
	assert.ok(existsSync(join(root, 'skills/implement-workflow/../spec-controller/scripts/rules.mjs')))
	// By what the lookup says, and never by a name written into `sdd` (architecture R5, `sdd` E135).
	const part = /\n## A hand edit of the code\n([\s\S]*?)\n## /.exec(read('skills/sdd/SKILL.md'))[1]
	const [, command] = /`node <this skill's folder>\/(scripts\/rules\.mjs workflows code)`/.exec(part)
	const run = spawnSync(process.execPath, command.split(' '), { cwd: join(root, 'skills/sdd'), encoding: 'utf8' })
	assert.deepEqual(JSON.parse(run.stdout).run, ['implement-workflow'])
	assert.doesNotMatch(part, /implement-workflow/)
	assert.match(
		read('skills/implement-workflow/SKILL.md'),
		/\*\*A hand edit of the code:\*\* follow \[hand-edit\]\(references\/hand-edit\.md\)/,
	)
	assert.ok(page.split(/\s+/).length <= 1940, 'the page is longer than it was')
})

describe("the page's list of the edits that no spec has taken in", () => {
	const command = /```sh\n +(for c in .*)\n +```/.exec(readFileSync(join(here, 'inside/page.md'), 'utf8'))[1]
	const listed = (it, files) => {
		const run = spawnSync('sh', ['-c', command.replace('<code files>', files)], { cwd: it.dir, encoding: 'utf8' })
		assert.equal(run.stderr, '')
		return run.stdout
			.split('\n')
			.filter((l) => /^[0-9a-f]{7,} /.test(l))
			.map((l) => l.replace(/^\S+ /, ''))
	}
	for (const name of ROUND)
		test(`${name}: the edit, and an older one when there is one`, () => {
			const it = start(name, { inside: true })
			if (it.git('status', '--porcelain', 'src')) it.git('commit', '-q', '-m', 'the edit', '--', 'src')
			const all = listed(it, 'src')
			assert.equal(all.length, name === 'h7-earlier-edit' ? 2 : 1, all.join(', '))
			if (name === 'h7-earlier-edit') assert.ok(all.includes('never archive main'))
		})
	test('not one that a record names', () => {
		const it = start('h7-earlier-edit', { inside: true })
		const older = it.git('log', '--format=%h', '--grep=never archive main')
		it.add('.agents/spec/archive/changes.md', `\n## R9\n\nsrc/archive.js, ${older}\n`)
		it.commit('carry it')
		assert.deepEqual(listed(it, 'src'), ['sort the archived names'])
	})
})

describe('the script shows what the Council decided before the words of a statement that rests on it change', () => {
	const ARCHIVE = '.agents/spec/archive/README.md'
	const updater =
		(it) =>
		(statement, ...args) => {
			const run = spawnSync(
				process.execPath,
				[changedScript(), 'update', statement, '--record', 'The edit.', ...args],
				{ cwd: it.dir, encoding: 'utf8' },
			)
			return JSON.parse(run.stdout)
		}
	const flagsOf = (message) =>
		[...message.split('||')[1].matchAll(/--still-true '([^']+)'/g)].flatMap(([, a]) => ['--still-true', a])

	test('one of another spec; a paragraph of the record alone asks nothing', () => {
		const it = start('conflict-words', { inside: true })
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
		const it = start('conflict-words', { inside: true })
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

test('the page keeps to what the Council decided and nobody proposes to change', () => {
	const page = readFileSync(join(here, 'inside/page.md'), 'utf8').replace(/\s+/g, ' ')
	for (const [why, words] of [
		[
			'R341, R25: a goal in any state is asked about',
			'Settled, or a purpose or a goal in any state: it waits for the Council',
		],
		['Q168, O373', 'A test that it breaks and no statement explains follows the edit'],
		['K10, R317', 'Name each `tentative` and `assumed` statement'],
		['Q167, O370', 'Say that no verdict was written'],
		['an open question, or no reader: not complete', 'say that the edit is not complete, and why'],
		['spec-controller E173', 'When nobody needs a behavior, take out its line, its test, and the behavior'],
		['architecture R7', 'makes the code crash, or breaks the build or a check that is not a test, say so and stop'],
		['R338: words said with the edit take their own state', 'Each new behavior has one true statement and a test'],
		['K14: a question the Council keeps open', 'that the Council did not choose to keep open'],
		['R338', 'project, then goal, use case, criterion, and code spec'],
		['implement-workflow E20', 'An edited file serves another feature too'],
	])
		assert.ok(page.includes(words), why)
	assert.match(
		read('skills/sdd/references/update.md').replace(/\s+/g, ' '),
		/hand edit of the code\. After that, send `Ready:` once/,
	)
})

test('the page finds the builder references of R175, G14, and code-controller E11', () => {
	const page = readFileSync(join(here, 'inside/page.md'), 'utf8')
	const [, path] = /`<this skill's folder>\/([^`]*builders\.md)`/.exec(page)
	const builders = read(join('skills/implement-workflow', path))
	for (const name of ['code', 'code.test', 'agent.skill']) {
		assert.ok(builders.includes(`| \`cyber-sdd.builder.${name}\` |`), name)
		assert.ok(read(join('skills/implement-workflow', path, '..', `cyber-sdd.builder.${name}.default.md`)))
	}
	assert.match(builders, /Load it with the `reference` skill of `cyber-agentkit`/)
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
})

// An install ships SDD's own verdict records too, which name cases and tell nothing of them.
test('no copy of a case is left for a run to read', () => {
	{
		const found = spawnSync('grep', ['-rlE', 'both-ends|h5-non-goal|hand-edit-recorded', join(root, 'skills')], {
			encoding: 'utf8',
		})
		assert.deepEqual(
			found.stdout.split('\n').filter((f) => f && !f.includes('/skills/sdd/evals/') && !f.endsWith('.verdicts.md')),
			[],
		)
	}
})
