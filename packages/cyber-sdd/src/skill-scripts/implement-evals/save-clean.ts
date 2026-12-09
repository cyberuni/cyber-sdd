#!/usr/bin/env node
// Setup of the feature acceptance case save-clean: runs in the run's folder before the model starts.
// The stale feature with everything committed: nothing is uncommitted.
import './tool-mode.js'
import { git, installWorkflowStubs, prepareCheckpoints } from './setup.js'

git('tag', 'base')
prepareCheckpoints()
installWorkflowStubs()
