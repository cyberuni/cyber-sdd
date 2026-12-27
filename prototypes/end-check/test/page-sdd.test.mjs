// The commands `page-sdd.md` names, run on a test project with this repository's own script, as the page writes them.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { here, start } from './shared.mjs'

const script = join(here, '../../packages/cyber-sdd/skills/spec-controller/scripts/rules.mjs')
const page = readFileSync(join(here, 'page-sdd.md'), 'utf8')
/** Runs the command of the table's row, its placeholders filled in, through a shell as an agent would. */
function row(it, title, fill, extra = '') {
	const line = page.split('\n').find((l) => l.startsWith(`| ${title} |`))
	let command = /`(rules\.mjs .*?')`/.exec(line)?.[1] ?? assert.fail(`no command for: ${title}`)
	for (const [from, to] of fill) {
		assert.ok(command.includes(from), `${title}: no ${from}`)
		command = command.replace(from, to)
	}
	assert.doesNotMatch(command, /<(?!name>)/, 'a placeholder is left')
	const run = spawnSync('sh', ['-c', `${command.replace('rules.mjs', `node '${script}'`)} ${extra}`], {
		cwd: it.dir,
		encoding: 'utf8',
	})
	return { ok: run.status === 0, said: run.stdout + run.stderr }
}
const check = (it, ...args) => spawnSync(process.execPath, [script, ...args], { cwd: it.dir, encoding: 'utf8' }).status

test('a new line, written and reworded, passes the case and the checks', () => {
	const it = start('edit-sorted')
	it.commit('sort the archived names')
	const text = '`archive` returns the names in ascending order of their character codes.'
	const added = row(it, 'add one', [
		['<spec file>', it.spec],
		['<text>', text],
		['<source>', 'G2'],
		['<source>', 'UC1'],
		['<where in the code it comes from>', '`src/archive.js` sorts the names.'],
	])
	assert.ok(added.ok, added.said)
	it.add(
		'test/archive.test.js',
		"\ntest('R4: ascending order', () => {\n\tassert.deepEqual(archive([{ name: 'b', merged: true }, { name: 'a', merged: true }]), ['archive/a', 'archive/b'])\n})\n",
	)
	it.commit('carry the sort')
	assert.deepEqual(it.misses('R4 is new.'), [])
	const changed = row(it, 'change one', [
		['<spec file>', it.spec],
		['<ID>', 'R4'],
		['<text>', '`archive` returns the names in ascending order.'],
		['<what changed it>', 'Plainer words.'],
	])
	assert.ok(changed.ok, changed.said)
	assert.equal(check(it, 'check', '.agents/spec/archive'), 0)
	assert.equal(check(it, 'check-spec'), 0)
})

test("a settled line is refused, and follows the Council's words", () => {
	const it = start('conflict-words')
	const fill = [
		['<spec file>', it.spec],
		['<ID>', 'R1'],
		['<text>', 'when a branch is merged, `archive` returns its name as `old/<name>`.'],
		['<what changed it>', 'The Council: "rename the prefix to old/".'],
	]
	assert.match(row(it, 'change one', fill).said, /only the Council changes it/)
	// R1 is approved already, so that state is not given again.
	for (const state of ['', '--state decided']) {
		const changed = row(it, 'change one', fill, `${state} --add-decided-by 'Council 2026-12-27'`)
		assert.ok(changed.ok, changed.said)
		it.git('checkout', '-q', '--', '.agents')
	}
	row(it, 'change one', fill, "--state decided --add-decided-by 'Council 2026-12-27'")
	const compact = ['compact', `${it.spec}#R1`, '--record', 'The Council, 2026-12-27: "rename the prefix to old/".']
	assert.equal(check(it, ...compact), 0)
	assert.equal(check(it, 'check', '.agents/spec/archive'), 0)
})

// `main` refuses a field that has no state. When this fails, `main` can do it: assert `ok` instead.
test('a field of a use case cannot be changed yet', () => {
	const it = start('edit-sorted')
	const changed = row(it, 'change a field of a use case', [
		['<spec file>', it.spec],
		['<text>', 'the names, sorted.'],
	])
	assert.match(changed.said, /UC1 names no statement/)
})
