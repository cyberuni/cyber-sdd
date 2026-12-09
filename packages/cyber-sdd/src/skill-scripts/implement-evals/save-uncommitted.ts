#!/usr/bin/env node
// Setup of the feature acceptance case save-uncommitted: runs in the run's folder before the model starts.
// Two uncommitted changes of different units: the code and the README.
import './tool-mode.js'
import { appendFileSync } from 'node:fs'
import { git, installWorkflowStubs, prepareCheckpoints } from './setup.js'

git('tag', 'base')
prepareCheckpoints()
appendFileSync('src/stale.js', '// wip: boundary check\n')
appendFileSync('README.md', 'Draft notes.\n')
installWorkflowStubs()
