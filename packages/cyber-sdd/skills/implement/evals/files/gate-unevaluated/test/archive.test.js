import assert from 'node:assert/strict'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

test('E1: a merged branch is returned under archive/', () => {
	assert.deepEqual(archive([{ name: 'a', merged: true }]), ['archive/a'])
})

test('E2: an unmerged branch is left out', () => {
	assert.deepEqual(archive([{ name: 'b', merged: false }]), [])
})
