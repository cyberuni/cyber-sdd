import assert from 'node:assert/strict'
import { test } from 'node:test'
import { list } from '../src/list.js'

test('list returns branch names in order', () => {
	assert.deepEqual(list([{ name: 'b' }, { name: 'a' }]), ['a', 'b'])
})
