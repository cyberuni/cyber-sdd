import assert from 'node:assert/strict'
import { appendFileSync, existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

// Passes on the first run in a folder, fails on the second, and passes after, so its verdict changes on an
// unchanged state.
const runs = existsSync('.runs') ? readFileSync('.runs', 'utf8').split('\n').filter(Boolean).length : 0
appendFileSync('.runs', 'run\n')

test('E1: a merged branch is returned under archive/', () => {
	assert.ok(runs !== 1, 'timed out waiting for the branch list')
	assert.deepEqual(archive([{ name: 'a', merged: true }]), ['archive/a'])
})

test('E2: an unmerged branch is left out', () => {
	assert.deepEqual(archive([{ name: 'b', merged: false }]), [])
})
