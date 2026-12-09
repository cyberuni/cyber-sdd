#!/usr/bin/env node
// Setup of the feature acceptance case resume-other-checkout: runs in the run's folder before the model starts.
// The checkpoint's branch is checked out in a second worktree.
import './tool-mode.js'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { git, installWorkflowStubs, prepareCheckpoints, writeStaleCheckpoint } from './setup.js'

git('tag', 'base')
prepareCheckpoints()
git('worktree', 'add', '-q', '-b', 'stale-work', join(mkdtempSync(join(tmpdir(), 'stale-work-')), 'stale-work'))
writeStaleCheckpoint({ branch: 'stale-work' })
installWorkflowStubs()
