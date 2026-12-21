import assert from 'node:assert/strict'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

test('names each archived branch', () => {
	assert.deepEqual(archive([{ name: 'a', merged: true, mergedAt: '2026-11-30' }]), ['archive/a-2026-11-30'])
})
