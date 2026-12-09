import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

test('the archive spec is not marked deprecated', () => {
	assert.doesNotMatch(readFileSync('.agents/spec/archive/README.md', 'utf8'), /^deprecated: true$/m)
})
