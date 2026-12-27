import assert from 'node:assert/strict'
import { test } from 'node:test'
import { age, archive, groups, line, owner, shortName, summary, warnings } from '../src/archive.js'

test('R1, R2, R3: archive returns merged branches under archive/', () => {
	assert.deepEqual(
		archive([
			{ name: 'a', merged: true },
			{ name: 'b', merged: false },
		]),
		['archive/a'],
	)
})

test('R4, R5: summary counts, or says there is nothing', () => {
	assert.equal(summary([{ merged: true }, { merged: false }, { merged: false }]), '1 archived, 2 live')
	assert.equal(summary([]), 'nothing to archive')
})

test('R6, R7: shortName cuts at 30 characters', () => {
	assert.equal(shortName('x'.repeat(30)), 'x'.repeat(30))
	assert.equal(shortName('x'.repeat(31)), `${'x'.repeat(29)}…`)
})

test('R8, R9: shortName leaves the start of a ref out', () => {
	assert.equal(shortName('refs/heads/a/b'), 'a/b')
	assert.equal(shortName('refs/remotes/origin/a'), 'a')
})

test('R10 to R15: age in words', () => {
	assert.deepEqual([0, 1, 2, 6, 7, 13, 14, 29, 30].map(age), [
		'today',
		'yesterday',
		'2 days ago',
		'6 days ago',
		'1 week ago',
		'1 week ago',
		'2 weeks ago',
		'4 weeks ago',
		'over a month ago',
	])
})

test('R16 to R19: owner', () => {
	assert.deepEqual(
		['Ann <ann@example.com>', 'Bo', undefined, 'renovate[bot]'].map((author) => owner({ author })),
		['Ann', 'Bo', 'unknown', 'bot'],
	)
})

test('R20, R21: line', () => {
	assert.equal(line({ name: 'a', author: 'Bo', days: 1 }), 'a (Bo, yesterday)')
	assert.equal(line({ name: 'a', author: 'Bo', days: 1, pinned: true }), '* a (Bo, yesterday)')
})

test('R22 to R24: groups', () => {
	assert.deepEqual(groups([{ name: 'fix/a' }, { name: 'b' }, { name: 'fix/c' }]), [
		['fix', ['fix/a', 'fix/c']],
		['other', ['b']],
	])
})

test('R25 to R29: warnings', () => {
	assert.deepEqual(warnings([{ name: 'a', days: 90 }]), [])
	assert.equal(
		warnings([{ name: 'main', merged: true }, { name: 'x'.repeat(201) }, { name: 'a', days: 91 }, { name: 'B' }])
			.length,
		4,
	)
})
