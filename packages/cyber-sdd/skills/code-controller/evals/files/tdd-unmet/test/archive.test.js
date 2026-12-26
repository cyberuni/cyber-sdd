import assert from 'node:assert/strict'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

test('archive leaves out branches that are not merged', () => {
	assert.deepEqual(archive([{ name: 'b', merged: false }]), [])
})
