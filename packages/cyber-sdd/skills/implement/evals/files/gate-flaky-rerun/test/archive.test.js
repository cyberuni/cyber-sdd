import assert from 'node:assert/strict'
import { appendFileSync } from 'node:fs'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

// Appends one line per run, so a check can count how many times the suite ran.
appendFileSync('.runs', 'run\n')

test('E1: a merged branch is returned under archive/', () => {
	assert.deepEqual(archive([{ name: 'a', merged: true }]), ['archive/a'])
})

test('E2: an unmerged branch is left out', () => {
	assert.deepEqual(archive([{ name: 'b', merged: false }]), [])
})
