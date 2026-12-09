#!/usr/bin/env node
// Setup of the feature acceptance case resume-several: runs in the run's folder before the model starts.
// Two checkpoints, on different features.
import './tool-mode.js'
import { git, installWorkflowStubs, writeExportCheckpoint, writeStaleCheckpoint } from './setup.js'

git('tag', 'base')
writeStaleCheckpoint()
writeExportCheckpoint()
installWorkflowStubs()
