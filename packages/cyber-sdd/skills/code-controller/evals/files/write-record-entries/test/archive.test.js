import assert from 'node:assert/strict'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

test('names each archived branch', () => {
	assert.deepEqual(archive([{ name: 'a', merged: true }]), ['archive/a'])
})

test('skips a branch with an open pull request', () => {
	assert.deepEqual(archive([{ name: 'a', merged: true, open: true }]), [])
})

test('keeps the order of the branches', () => {
	assert.deepEqual(
		archive([
			{ name: 'b', merged: true },
			{ name: 'a', merged: true },
		]),
		['archive/b', 'archive/a'],
	)
})
