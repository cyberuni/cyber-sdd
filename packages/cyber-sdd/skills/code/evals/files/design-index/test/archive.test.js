import assert from 'node:assert/strict'
import { test } from 'node:test'
import { archive } from '../src/archive/archive.js'

test('names each archived branch', () => {
	assert.deepEqual(archive([{ name: 'a', merged: true }]), ['archive/a'])
})

test('skips a branch with an open pull request', () => {
	assert.deepEqual(archive([{ name: 'a', merged: true, open: true }]), [])
})

test('logs each archived name', () => {
	assert.ok(false, 'archive does not log yet')
})
