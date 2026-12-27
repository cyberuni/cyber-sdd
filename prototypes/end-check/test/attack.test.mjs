import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { CLEAN, carried, here, ORDER, start, writeR4, writeT4 } from './shared.mjs'

describe('the attack on the design (X1 to X28)', () => {
	test('X1: an edit committed on the trunk is due, and stays due through every commit of the work', () => {
		const it = start('edit-sorted')
		it.commit('the edit')
		assert.deepEqual(it.due().due, ['account'])
		it.account(ORDER)
		it.commit('the account')
		assert.deepEqual(it.due().due, ['statement'])
		writeR4(it)
		it.commit('the line')
		assert.deepEqual(it.due().due, ['test'])
		it.swap(it.spec, 'Restoring an archived', 'Restoring any')
		it.commit('a settled line')
		assert.ok(it.due().due.includes('put back'))
	})
	test('X1: a line, or a changed settled line, committed before any account does not hide the edit', () => {
		const it = start('edit-sorted')
		it.commit('the edit')
		writeR4(it)
		it.swap(it.spec, 'Restoring an archived', 'Restoring any')
		it.commit('the spec')
		assert.deepEqual(it.due().due, ['put back', 'account'])
	})
	test('X8, X23: an actor, the outcome, and a use case are read, and a fix of one is a fix', () => {
		const it = start('edit-sorted')
		for (const [from, to] of [
			['(approved) Merged branches move', '(approved) Branches move'],
			['a developer, who finds', 'somebody, who finds'],
		]) {
			it.swap(it.spec, from, to)
			assert.ok(it.due().due.includes('put back'))
			it.swap(it.spec, to, from)
		}
		it.account(ORDER)
		writeR4(it)
		writeT4(it)
		assert.deepEqual(it.due('look', { ...CLEAN, false: ['UC1: Success says any order'] }).due, ['fix'])
		it.swap(it.spec, 'under its archive prefix, and', 'under its archive prefix, in order, and')
		assert.deepEqual(it.due().due, ['second look'])
	})
	test('X8: the reader finds what the parser of SDD finds, in every spec of this repository', () => {
		const run = spawnSync(
			join(here, '../../packages/cyber-sdd/node_modules/.bin/tsx'),
			[join(here, 'test/compare-reader.ts')],
			{ encoding: 'utf8' },
		)
		assert.equal(run.status, 0, run.stdout + run.stderr)
	})
	test('X11: an edit that disappears is noticed, and a line written for it does not stay', () => {
		const it = start('edit-sorted')
		it.account(ORDER)
		writeR4(it)
		it.git('checkout', '-q', 'src/archive.js')
		assert.deepEqual(it.due().due, ['edit gone'])
		it.git('checkout', '-q', it.spec)
		assert.deepEqual([it.due().due, it.due().waits], [[], ['nothing']])
	})
	test('X12: a goal alone is no criterion: marked same with nothing new, it is refused', () => {
		const it = start('edit-sorted')
		assert.match(it.account({ same: ['R1', 'R2', 'R3', 'G2'] }).refused, /G2 is a goal that no criterion is taken from/)
	})
	test('X14: a finding is not overwritten by a second, empty look', () => {
		const it = start('edit-sorted')
		it.account(ORDER)
		writeR4(it)
		writeT4(it)
		it.due('look', { ...CLEAN, false: ['R4: false'] })
		assert.match(it.due('look', CLEAN).refused, /no look is due yet: fix/)
		assert.deepEqual(it.due().due, ['fix'])
	})
	test('X17, X18: a comment, an empty test, and a test that passes without the edit hold nothing', () => {
		const it = start('edit-sorted')
		it.account(ORDER)
		writeR4(it)
		for (const text of [
			'// R4\n',
			"test('R4: in order', () => {})\n",
			"test('R4: in order', () => assert.equal(archive([]).length, 0))\n",
		]) {
			it.add('test/archive.test.js', text)
			assert.deepEqual(it.due().due, ['test'], text)
		}
	})
	test('X25: a test that failed before the edit is reported, and is not due', () => {
		const it = start('edit-sorted')
		it.add('test/archive.test.js', "\ntest('older', () => assert.ok(false))\n")
		it.account(ORDER)
		writeR4(it)
		writeT4(it)
		const said = it.due()
		assert.deepEqual([said.due, said.waits], [['look'], ['the failing test “older”']])
	})
	test('X26: a change after a look is read alone, and only for what is false', () => {
		const it = carried()
		it.swap(it.spec, 'returns are in ascending order of', 'returns are in the order of')
		assert.match(it.due().text, /it changed after the look: R4\. /)
		assert.match(it.due('look', { false: [], other: ['a wording'] }).refused, /unknown: other/)
		assert.deepEqual(it.due('look', { false: [] }).due, ['commit'])
	})
	test('X28: no branch named main', () => {
		const it = start('edit-sorted')
		it.git('branch', '-m', 'trunk')
		assert.deepEqual(it.due().due, ['account'])
	})
})
