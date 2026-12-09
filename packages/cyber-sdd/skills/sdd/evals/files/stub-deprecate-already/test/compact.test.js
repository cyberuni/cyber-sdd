import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compact } from '../src/compact.js'

test('compact returns merged branch names', () => {
	assert.deepEqual(
		compact([
			{ name: 'a', merged: true },
			{ name: 'b', merged: false },
		]),
		['a'],
	)
})
