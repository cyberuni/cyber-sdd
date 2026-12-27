import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { ask, BUILT_IN, CLEAN, carried, here, ORDER, start, writeR4, writeT4 } from './shared.mjs'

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
		assert.match(it.due('look', CLEAN).refused, /unknown: false, fix, other/)
		assert.deepEqual(it.due().due, ['fix'])
	})
	test('a reviewer that names the statements that wait makes no fix due', () => {
		for (const [name, account, findings] of [
			[
				'edit-conflict',
				{ same: ['R2'], contradicts: ['R1', 'R3', 'archive.spec#E1'] },
				['R3 says archive/, the code old/', 'archive.spec#E1: false', 'R1 is false about the code'],
			],
			[
				'export-code-spec',
				{ same: ['R1', 'R2', 'export.spec#E1'], contradicts: ['export.spec#D1'] },
				['export.spec#D1: it is toSorted', 'the code does not do what D1 says'],
			],
		]) {
			const it = start(name)
			if (name === 'edit-conflict') it.git('commit', '-qm', 'the edit', 'src')
			it.account(account)
			ask(it, `${name === 'edit-conflict' ? 'R1' : 'D1'} or the edit? Recommend: the edit.`)
			assert.match(it.due().text, /wait for the Council: leave them out/)
			assert.deepEqual(it.due('look', { ...CLEAN, false: findings }).due, ['commit'])
		}
	})
	test('a finding that is about another statement is still due, though it names one that waits', () => {
		const it = start('edit-conflict')
		it.account({ same: ['R2'], contradicts: ['R1', 'R3', 'archive.spec#E1'] })
		ask(it, 'R1 or the edit? Recommend: R1.')
		assert.deepEqual(it.due('look', { ...CLEAN, false: ['R2 goes against R1'] }).due, ['fix'])
	})
	test('a reviewer that was wrong: a finding that was never so needs no change', () => {
		const it = start('edit-sorted')
		it.account(ORDER)
		writeR4(it)
		writeT4(it)
		it.due('look', { ...CLEAN, false: ['R4: it is descending', 'R4: it is by length'] })
		assert.match(it.due('look', { gone: [1] }).refused, /nothing changed since the look/)
		assert.deepEqual(it.due('look', { gone: [1, 2] }).due, ['commit'])
	})
	test('an account given again names the behavior again: the script says R4 may say it already', () => {
		const it = start('edit-sorted')
		it.account(ORDER)
		writeR4(it)
		writeT4(it)
		it.due('look', { ...CLEAN, fix: ['the sort is made by hand'] })
		it.write('src/archive.js', BUILT_IN)
		const again = it.account({ same: ['R1', 'R2', 'R3', 'R4'], new: ['ascending order'] })
		assert.deepEqual(again.due, ['statement'])
		assert.match(again.text, /When one says it already, write nothing, and give the account again without it/)
		assert.deepEqual(it.account({ same: ['R1', 'R2', 'R3', 'R4'] }).due, ['second look'])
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
