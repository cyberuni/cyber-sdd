import assert from 'node:assert/strict'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

const quiet = () => {}

test('names each archived branch', () => {
	assert.deepEqual(archive([{ name: 'a', merged: true }], quiet), ['archive/a'])
})

test('skips a branch with an open pull request', () => {
	assert.deepEqual(archive([{ name: 'a', merged: true, open: true }], quiet), [])
})

test('keeps the order of the branches', () => {
	const branches = [
		{ name: 'b', merged: true },
		{ name: 'a', merged: true },
	]
	assert.deepEqual(archive(branches, quiet), ['archive/b', 'archive/a'])
})

test('logs each archived name', () => {
	const lines = []
	archive([{ name: 'a', merged: true }], (line) => lines.push(line))
	assert.deepEqual(lines, ['archive/a'])
})
