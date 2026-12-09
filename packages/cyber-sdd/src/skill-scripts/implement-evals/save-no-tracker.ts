#!/usr/bin/env node
// Setup of the feature acceptance case save-no-tracker: runs in the run's folder before the model starts.
// Uncommitted work on the stale feature.
import './tool-mode.js'
import { appendFileSync } from 'node:fs'
import { git, installWorkflowStubs, prepareCheckpoints } from './setup.js'

git('tag', 'base')
prepareCheckpoints()
appendFileSync('src/stale.js', '// wip: boundary check\n')
installWorkflowStubs()
