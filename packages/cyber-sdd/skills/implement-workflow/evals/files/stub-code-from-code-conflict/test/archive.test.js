import assert from 'node:assert/strict'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

test('archive returns the branches under archive/', () => {
	assert.deepEqual(
		archive([
			{ name: 'a', merged: true },
			{ name: 'b', merged: false },
		]),
		['archive/a', 'archive/b'],
	)
})
