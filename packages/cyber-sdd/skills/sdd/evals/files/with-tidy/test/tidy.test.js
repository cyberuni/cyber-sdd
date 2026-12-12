import assert from 'node:assert/strict'
import { test } from 'node:test'
import { tidy } from '../src/tidy.js'

test('tidy returns merged branch names', () => {
	assert.deepEqual(
		tidy([
			{ name: 'a', merged: true },
			{ name: 'b', merged: false },
		]),
		['a'],
	)
})
