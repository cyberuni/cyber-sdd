import assert from 'node:assert/strict'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

test('archive returns merged branches under archive/', () => {
	assert.deepEqual(
		archive([
			{ name: 'a', merged: true, closed: true },
			{ name: 'b', merged: false, closed: true },
		]),
		['archive/a'],
	)
})
