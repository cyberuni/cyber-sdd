import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stale } from '../src/stale.js'

const DAY = 24 * 60 * 60 * 1000

test('stale lists unmerged branches with no commit in 90 days', () => {
	const now = 100 * DAY
	assert.deepEqual(
		stale(
			[
				{ name: 'old', merged: false, lastCommit: 0 },
				{ name: 'new', merged: false, lastCommit: 50 * DAY },
				{ name: 'done', merged: true, lastCommit: 0 },
			],
			now,
		),
		['old'],
	)
})
