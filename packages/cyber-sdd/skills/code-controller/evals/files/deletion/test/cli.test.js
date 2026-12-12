import assert from 'node:assert/strict'
import { test } from 'node:test'
import { run } from '../src/cli.js'

test('run calls archive by name', () => {
	assert.deepEqual(run('archive', [{ name: 'a', merged: true }]), ['archive/a'])
})

test('run calls restore by name', () => {
	assert.equal(run('restore', { name: 'a', merged: true }), 'a')
})
