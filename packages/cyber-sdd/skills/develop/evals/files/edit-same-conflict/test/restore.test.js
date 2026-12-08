import assert from 'node:assert/strict'
import { test } from 'node:test'
import { restore } from '../src/restore.js'

test('restore returns the original name', () => {
	assert.equal(restore('archive/a'), 'a')
})
