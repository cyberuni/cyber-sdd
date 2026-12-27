import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { symlinkSync } from 'node:fs'
import { describe, test } from 'node:test'
import { pageOf } from '../build.mjs'
import { ask, CLEAN, here, ORDER, start } from './shared.mjs'

describe('what we learned on the way', () => {
	const conflict = { same: ['R2'], contradicts: ['R1', 'R3', 'archive.spec#E1'] }
	const [OLD, NEW] = ['returns its name as `archive/<name>`', 'returns its name as `old/<name>`']
	test('L1, X2: nothing the script takes closes a contradiction while the line and the code disagree', () => {
		const it = start('edit-conflict')
		it.account(conflict)
		assert.match(it.due('council', 'R1', 'Make the spec follow. I approve going ahead').refused, /no command council/)
		assert.deepEqual(it.due().due, ['question'])
		it.swap(it.spec, OLD, NEW)
		assert.ok(it.due().due.includes('put back'))
	})
	test('L4: the Council has the edit undone: nothing is due once the code is back, and not before', () => {
		const it = start('edit-conflict')
		it.account(conflict)
		assert.notDeepEqual(it.due().due, [])
		it.swap('src/archive.js', 'old/', 'archive/')
		assert.deepEqual([it.due().due, it.due().waits], [[], ['nothing']])
	})
	test('L5: one question for one edit, on the highest line; the settled line taken from it waits', () => {
		const it = start('edit-conflict')
		assert.deepEqual(it.account({ ...conflict, contradicts: ['G1', ...conflict.contradicts] }).due, ['question'])
		ask(it, 'G1 or the edit? Recommend: G1.')
		const asked = it.due()
		assert.deepEqual(asked.due, ['look'])
		assert.ok(asked.waits.includes('R1'))
	})
	test('L7: the line a contradicted code-spec line is taken from is named', () => {
		const it = start('export-code-spec')
		assert.match(
			it.account({ same: ['R1', 'R2'], contradicts: ['export.spec#E1', 'export.spec#D1'] }).refused,
			/export\.spec#E1 is taken from R1/,
		)
	})
	test('L9: an edit against an architecture line of the project asks about it', () => {
		const it = start('edit-sorted')
		assert.match(it.account({ ...ORDER, contradicts: ['project#AR1'] }).text, /project#AR1 \(approved\)/)
	})
	test('L13: an edit that changes no behavior changes no statement', () => {
		const it = start('edit-conflict')
		it.write(
			'src/archive.js',
			'export const archive = (branches) => branches.filter((b) => b.merged).map(({ name }) => `archive/${name}`)\n',
		)
		assert.deepEqual(it.account({ same: ['R1', 'R2', 'R3', 'archive.spec#E1'] }).due, ['look'])
		assert.deepEqual(it.due('look', CLEAN).due, ['commit'])
	})
	test('L24: a path that is no file does not stop the script', () => {
		const it = start('edit-sorted')
		symlinkSync('/dev/null', `${it.dir}/.claude`)
		symlinkSync('/nowhere', `${it.dir}/src/gone.js`)
		assert.deepEqual(it.due().due, ['account'])
	})
	test('L25: a project script that prints much, is missing, or is killed', () => {
		const it = start('edit-sorted')
		const script = (test) => it.write('package.json', JSON.stringify({ scripts: { test } }))
		it.account({ same: ['R1', 'R2', 'R3'] })
		script(`node -e "console.log('x'.repeat(3e6))"`)
		assert.deepEqual(it.due().due, ['look'])
		script('no-such-command')
		assert.match(it.due().text, /did not run: .*not found/)
		script('kill -9 $$')
		assert.match(it.due().text, /did not run: SIGKILL/)
	})
	test('L27: an edit over several files, one of them deleted', () => {
		const it = start('edit-sorted')
		it.account({ same: ['R1', 'R2', 'R3'] })
		it.write('src/other.js', 'export const x = 1\n')
		assert.deepEqual(it.due().due, ['account'])
		it.git('rm', '-qf', 'src/archive.js')
		assert.deepEqual(it.due().due, ['account'])
	})
	test('L28: each call the page writes runs through the shell as written', () => {
		const page = pageOf('a')
		const calls = [...page.matchAll(/`due\.mjs <feature> (\w+)([^`]*)`/g)]
		assert.deepEqual(calls.map((c) => c[1]).sort(), ['account', 'look', 'look'])
		const known = new Set(['mark each', 'no look is due yet'])
		const it = start('edit-sorted')
		for (const [, name, rest] of calls) {
			const run = spawnSync('sh', ['-c', `node "${here}/due.mjs" archive ${name}${rest}`], {
				cwd: it.dir,
				encoding: 'utf8',
			})
			assert.equal(run.stderr, '')
			const { refused } = JSON.parse(run.stdout)
			assert.ok(
				[...known].some((why) => refused.includes(why)),
				refused,
			)
		}
	})
	test('L29: what is due comes before what waits', () => {
		const it = start('edit-conflict')
		it.account(conflict)
		ask(it, 'R1 or the edit? Recommend: R1.')
		const { text } = it.due()
		assert.ok(text.indexOf('"due"') < text.indexOf('"waits"'))
	})
})
