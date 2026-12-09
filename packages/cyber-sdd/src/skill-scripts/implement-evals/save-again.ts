#!/usr/bin/env node
// Setup of the feature acceptance case save-again: runs in the run's folder before the model starts.
// A checkpoint saved earlier, and uncommitted work since.
import './tool-mode.js'
import { appendFileSync } from 'node:fs'
import { git, installWorkflowStubs, writeStaleCheckpoint } from './setup.js'

git('tag', 'base')
writeStaleCheckpoint({ next: 'OLDNEXT: write src/stale.js.' })
appendFileSync('src/stale.js', '// wip: boundary check\n')
installWorkflowStubs()
