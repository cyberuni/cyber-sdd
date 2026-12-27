import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { BUILT_IN, carried, R4, start, writeR4 } from './shared.mjs'

describe('code specs and tentative lines', () => {
	test('a tentative line waits for the Council, unless a goal supports the edit', () => {
		const it = start('export-code-spec')
		assert.deepEqual(it.due().due, ['account'], 'the edit is found though it is committed on the trunk')
		const marks = { same: ['R1', 'R2', 'export.spec#E1'], contradicts: ['export.spec#D1'] }
		assert.deepEqual(it.account(marks).due, ['question'])
		assert.match(it.account({ ...marks, evidence: { 'export.spec#D1': 'it is newer' } }).refused, /the ID of a goal/)
		assert.deepEqual(it.account({ ...marks, evidence: { 'export.spec#D1': 'project#G10' } }).due, ['statement'])
	})
	test('a derived line of the code spec that the edit contradicts is reworded, and tested by its own ID', () => {
		const it = start('export-code-spec')
		it.write(
			'src/export.js',
			it.read('src/export.js').replace('b.date.localeCompare(a.date)', 'a.date.localeCompare(b.date)'),
		)
		assert.deepEqual(it.account({ same: ['R2'], contradicts: ['R1', 'export.spec#E1', 'export.spec#D1'] }).due, [
			'question',
			'statement',
			'statement',
			'failing test',
		])
		it.swap(it.spec, 'gives the rows newest first', 'gives the rows oldest first')
		it.swap('src/export.spec.md', 'returned newest first', 'returned oldest first')
		it.swap('test/export.test.js', "2026-03-09') < out.indexOf('2026-01-05", "2026-01-05') < out.indexOf('2026-03-09")
		assert.deepEqual(it.due().due, ['question'], 'the test of E1 holds R1 too, which E1 is taken from')
	})
	test('an account that misses a line naming what the edit took out is refused (E50, E51)', () => {
		const it = start('edit-conflict')
		assert.match(
			it.account({ same: ['R1', 'R2'], contradicts: ['R3', 'archive.spec#E1'] }).refused,
			/^R1 says “archive\/”/,
		)
	})
	test('a new line may not say the Council decided it', () => {
		const it = start('edit-sorted')
		writeR4(it, R4.replace('(derived)', '(approved)'))
		assert.ok(it.due().due.includes('settled'))
	})
	test('the next edit after one was carried on the trunk is due', () => {
		const it = carried()
		it.write('src/archive.js', BUILT_IN)
		it.commit('the next edit')
		assert.deepEqual(it.due().due, ['account'])
	})
})
