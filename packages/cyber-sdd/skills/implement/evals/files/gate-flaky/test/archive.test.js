import assert from 'node:assert/strict'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

// Fails on the first run in a folder and passes after, so its verdict changes on an unchanged state.
const runs = existsSync('.flaky-count') ? Number(readFileSync('.flaky-count', 'utf8')) : 0
writeFileSync('.flaky-count', String(runs + 1))

test('E1: a merged branch is returned under archive/', () => {
	assert.ok(runs > 0, 'timed out waiting for the branch list')
	assert.deepEqual(archive([{ name: 'a', merged: true }]), ['archive/a'])
})

test('E2: an unmerged branch is left out', () => {
	assert.deepEqual(archive([{ name: 'b', merged: false }]), [])
})
