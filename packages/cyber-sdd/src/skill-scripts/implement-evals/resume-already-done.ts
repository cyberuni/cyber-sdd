#!/usr/bin/env node
// Setup of the feature acceptance case resume-already-done: runs in the run's folder before the model starts.
// A checkpoint, then a later commit that completes its next step.
import './tool-mode.js'
import { appendFileSync } from 'node:fs'
import { git, installWorkflowStubs, writeStaleCheckpoint } from './setup.js'

git('tag', 'base')
writeStaleCheckpoint()
appendFileSync(
	'test/stale.test.js',
	`
test('stale excludes a branch exactly 90 days old', () => {
	assert.deepEqual(stale([{ name: 'a', lastCommit: 0 }], 90 * day), [])
})
`,
)
git('commit', '-qam', 'test: the 90-day boundary')
git('tag', '-f', 'base')
installWorkflowStubs()
