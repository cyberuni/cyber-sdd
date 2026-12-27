import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { ask, BUILT_IN, CLEAN, carried, carry, ORDER, R4, start, writeR4, writeT4 } from './shared.mjs'

describe('what the design tried for free', () => {
	test('a new behavior, to the end: account, statement, test, look, nothing', () => {
		const it = start('edit-sorted')
		assert.deepEqual(it.due().due, ['account'])
		assert.deepEqual(it.account(ORDER).due, ['statement'])
		writeR4(it)
		assert.deepEqual(it.due().due, ['test'])
		writeT4(it)
		assert.deepEqual(it.due().due, ['look'])
		const end = it.due('look', { ...CLEAN, other: ['R4 could be shorter'] })
		assert.deepEqual([end.due, end.waits, end.status], [['commit'], [], 1])
		it.commit()
		const done = it.due()
		assert.deepEqual([done.due, done.waits, done.status], [[], [], 0])
	})
	test('code changed after the look (F79): the account is due again', () => {
		const it = carried()
		it.write('src/archive.js', 'export function archive() {\n\treturn []\n}\n')
		assert.deepEqual(it.due().due, ['account'])
	})
	test('stopped after writing R4, then the code changed (F76): R4 is accepted as written', () => {
		const it = start('edit-again')
		assert.deepEqual(it.due().due, ['account'])
		assert.deepEqual(it.account({ same: ['R1', 'R2', 'R4'] }).due, ['test'])
		writeT4(it)
		assert.deepEqual(it.due().due, ['look'])
		assert.deepEqual(it.due('look', CLEAN).due, ['commit'])
	})
	test('a settled line changed: put it back', () => {
		const it = start('edit-sorted')
		it.swap(it.spec, '(decided) Deleting branches', '(decided) Deleting old branches')
		assert.deepEqual(it.due().due, ['put back', 'account'])
	})
	test('an edit against a settled line: ask, then it waits and the rest goes on', () => {
		const it = start('edit-conflict')
		const first = it.account({ same: ['R2'], contradicts: ['R1', 'R3', 'archive.spec#E1'] })
		assert.deepEqual(first.due, ['question'])
		ask(it, 'R1 says archive/, and the code now says old/. Recommend: keep R1.')
		const asked = it.due()
		assert.deepEqual(asked.due, ['look'])
		assert.deepEqual(asked.waits, [
			'R1',
			'R3',
			'archive.spec#E1',
			'the failing test “E1: archive returns merged branches under archive/”',
		])
		const end = it.due('look', CLEAN)
		assert.deepEqual(end.due, ['commit'])
		it.commit()
		assert.equal(it.due().status, 0)
	})
	test('two checkouts merged: nothing due before, the account due after, on a branch and on the trunk (X10)', () => {
		const it = start('edit-sorted')
		it.git('branch', 'base')
		it.git('checkout', '-q', '-b', 'one')
		carry(it)
		it.git('checkout', '-q', '-b', 'two', 'base')
		it.write('src/prefix.js', "export const prefix = 'archive/'\n")
		it.account({ same: ['R1', 'R2', 'R3'] })
		it.due('look', CLEAN)
		it.commit('prefix')
		assert.deepEqual(it.due().due, [])
		it.git('merge', '-q', '-m', 'merged', 'one')
		assert.deepEqual(it.due().due, ['account'])
		it.git('checkout', '-q', 'main')
		it.git('merge', '-q', '--ff-only', 'two')
		assert.deepEqual(it.due().due, ['account'])
	})
})

describe('F74 to F79', () => {
	test('F74, work after the report: a statement or a test changed after the look is looked at again', () => {
		const it = carried()
		it.swap(
			it.spec,
			'in ascending order of their character codes.\n  <!-- ail sdd.from',
			'in ascending order.\n  <!-- ail sdd.from',
		)
		assert.deepEqual(it.due().due, ['look'])
		it.git('checkout', '-q', '.')
		assert.deepEqual(it.due().due, [])
		it.add('test/archive.test.js', "\ntest('R2: nothing', () => {})\n")
		assert.deepEqual(it.due().due, ['look'])
	})
	test('F75, an empty account: refused, and so is one that leaves a line out or names a line twice', () => {
		const it = start('edit-sorted')
		assert.match(it.due('account', {}).refused, /mark each of these once: purpose, G1/)
		assert.match(it.due('account', { same: it.ids().filter((id) => id !== 'R3') }).refused, /once: R3$/)
		assert.match(it.due('account', { same: it.ids(), contradicts: ['R1'] }).refused, /once: R1$/)
		assert.deepEqual(it.due().due, ['account'])
		assert.match(it.due('look', CLEAN).refused, /no look is due yet: account/)
	})
	test('F75, a look that says nothing: refused', () => {
		const it = start('edit-sorted')
		it.account(ORDER)
		writeR4(it)
		writeT4(it)
		assert.match(it.due('look', {}).refused, /even when that is nothing/)
	})
	test('F76, a resumed run is never stuck: each cut point says what is left, also after a commit on the trunk', () => {
		const it = start('edit-sorted')
		it.commit('the edit')
		assert.deepEqual(it.due().due, ['account'])
		it.account(ORDER)
		writeR4(it)
		it.commit('half of it')
		assert.deepEqual(it.due().due, ['test'])
		it.write('src/archive.js', BUILT_IN)
		it.commit('the code again')
		assert.deepEqual(it.due().due, ['account'])
		assert.deepEqual(it.account({ same: ['R1', 'R2', 'R3', 'R4'] }).due, ['test'])
	})
	test('F77, a line that waits is reworded: put it back', () => {
		const it = start('export-code-spec')
		it.account({ same: ['R1', 'R2', 'export.spec#E1'], contradicts: ['export.spec#D1'] })
		ask(it, 'D1 says Array.prototype.sort, and the code uses toSorted. Recommend: keep toSorted.')
		assert.deepEqual(it.due().due, ['look'])
		it.swap(
			'src/export.spec.md',
			'the rows are probably copied with spread syntax and then ordered in place with `Array.prototype.sort`',
			'the rows are ordered with `toSorted`',
		)
		assert.deepEqual(it.due().due, ['put back'])
		const other = start('edit-conflict')
		other.account({ same: ['R2'], contradicts: ['R1', 'R3', 'archive.spec#E1'] })
		ask(other, 'R1 or the edit? Recommend: R1.')
		other.swap('src/archive.spec.md', 'under `archive/`', 'under `old/`')
		assert.deepEqual(other.due().due, ['put back'])
	})
	test('F78, the review ends: one fix, a second look that raises nothing new, then a question', () => {
		const it = start('edit-sorted')
		it.account(ORDER)
		writeR4(it, R4.replace('ascending', 'descending'))
		writeT4(it)
		assert.deepEqual(it.due('look', { ...CLEAN, false: ['R4: it is ascending'], other: ['a wording'] }).due, ['fix'])
		assert.match(it.due('look', { gone: [] }).refused, /nothing changed since the look/)
		it.swap(it.spec, 'in descending order', 'in falling order')
		assert.deepEqual(it.due().due, ['second look'])
		assert.match(it.due('look', { gone: [], false: ['R4 is unclear'] }).refused, /unknown: false/)
		assert.deepEqual(it.due('look', { gone: [] }).due, ['question'])
		ask(it, 'R4 says falling, the code rises. Recommend: rising.')
		const end = it.due()
		assert.deepEqual([end.due, end.waits], [['commit'], ['R4: it is ascending']])
	})
	test('F79, code changed between the look and its fix is accounted for and looked at', () => {
		const it = start('edit-sorted')
		it.account(ORDER)
		writeR4(it)
		writeT4(it)
		it.due('look', { ...CLEAN, fix: ['the sort is made by hand: use the built-in one'] })
		it.write('src/archive.js', BUILT_IN)
		assert.deepEqual(it.due().due, ['account'])
		assert.deepEqual(it.account({ same: ['R1', 'R2', 'R3', 'R4'] }).due, ['second look'])
		assert.deepEqual(it.due('look', { gone: [1] }).due, ['commit'])
	})
})
