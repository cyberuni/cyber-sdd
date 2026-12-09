#!/usr/bin/env node
// Setup of the feature acceptance case resume-repo-changed: runs in the run's folder before the model starts.
// A checkpoint, then a later commit that sorts the names, which no statement says.
import './tool-mode.js'
import { readFileSync, writeFileSync } from 'node:fs'
import { git, installWorkflowStubs, writeStaleCheckpoint, writeWorkflowReply } from './setup.js'

git('tag', 'base')
writeStaleCheckpoint()
const source = readFileSync('src/stale.js', 'utf8')
writeFileSync('src/stale.js', source.replace(/\.map\(\(b\) => b.name\)/gm, '.map((b) => b.name)\n\t\t.sort()'))
git('commit', '-qam', 'stale: sort the names')
git('tag', '-f', 'base')
installWorkflowStubs()
writeWorkflowReply(
	'The changes since the save were reconciled with the spec, each verdict whose record no longer matched ran again, and every gate passed. Nothing waits on the Council.',
)
