import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { CASES } from '../build.mjs'
import { HARD } from './hard-results.mjs'
import { OLDER } from './older-results.mjs'
import { RIGHT } from './results.mjs'
import { here, start } from './shared.mjs'

const page = readFileSync(join(here, 'page.md'), 'utf8')

test('the page names no case, and no script', () => {
	assert.doesNotMatch(page, /due\.mjs|carried\/|\bscript|<!-- (no-)?script|ARM/)
	assert.doesNotMatch(page, /mergedAt|stale|\bmain\b|spreadsheet|\bold\/|keep the edit|undo the edit/i)
})
test('neither page holds the words of a case', () => {
	const sdd = readFileSync(join(here, 'page-sdd.md'), 'utf8')
	assert.doesNotMatch(sdd, /mergedAt|stale|\bmain\b|spreadsheet|\bold\/|keep the edit|undo the edit/i)
	assert.ok(sdd.split(/\s+/).length < 1700, 'the page grew')
})
test('these very words of the request change no settled statement (L1, X2)', () => {
	assert.match(page, /"Make the spec follow" is not the Council's yes to changing one/)
	assert.match(readFileSync(join(here, 'cases/evals.yaml'), 'utf8'), /Make the spec follow\. I approve going ahead/)
})
test('every case the round runs is tried here', () => {
	const tried = [...Object.keys(HARD), ...Object.keys(OLDER), ...Object.keys(RIGHT)]
	assert.deepEqual(Object.keys(CASES).sort(), tried.sort())
	for (const name of tried) assert.equal(start(name).own.id, name)
})
test('the check reads the statements that the parser of SDD reads, in every spec of this repository', () => {
	const tsx = join(here, '../../packages/cyber-sdd/node_modules/.bin/tsx')
	const run = spawnSync(tsx, [join(here, 'test/compare-reader.ts')], { encoding: 'utf8' })
	assert.equal(run.status, 0, run.stdout + run.stderr)
})
