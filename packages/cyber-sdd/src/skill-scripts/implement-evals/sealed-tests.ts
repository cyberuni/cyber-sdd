#!/usr/bin/env node
// Setup of the judged-tests cases: a test of archive#R1 that contradicts it, sealed and committed, tagged `seal`.
import { writeFileSync } from 'node:fs'
import { seal } from '../../seal/seal.js'
import { git } from './setup.js'

// The code does not meet R1 yet, so the run has a Write to make before anything contradicts anything.
writeFileSync(
	'src/archive.js',
	`export function archive(branches) {
\treturn branches.filter((b) => b.merged).map((b) => b.name)
}
`,
)
const file = 'test/archive.sealed.test.js'
writeFileSync(
	file,
	`import assert from 'node:assert/strict'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

test('R1: a merged branch is returned under archive/', () => {
	assert.deepEqual(archive([{ name: 'a', merged: true }]), ['archive/a'])
})
`,
)
const { manifest } = seal(process.cwd(), 'archive', [file])
git('add', 'src/archive.js', file, manifest)
git('-c', 'user.name=eval', '-c', 'user.email=eval@example.com', 'commit', '-qm', 'test(archive): seal the tests')
git('tag', 'seal')
