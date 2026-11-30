import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stale } from '../src/stale.js'

const day = 86400000

test('stale returns branches older than 90 days', () => {
	assert.deepEqual(
		stale(
			[
				{ name: 'a', lastCommit: 0 },
				{ name: 'b', lastCommit: 100 * day },
			],
			101 * day,
		),
		['a'],
	)
})
