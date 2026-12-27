import assert from 'node:assert/strict'
import { test } from 'node:test'
import { restore } from '../src/restore.js'

test('restore returns the name of a merged branch', () => {
	assert.equal(restore({ name: 'a', merged: true, closed: true }), 'a')
})
