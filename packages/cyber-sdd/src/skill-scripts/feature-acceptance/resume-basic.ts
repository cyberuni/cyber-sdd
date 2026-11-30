#!/usr/bin/env node
// Setup of the feature acceptance case resume-basic: runs in the run's folder before the model starts.
// A checkpoint of the stale feature at the start commit.
import { git, writeStaleCheckpoint } from './setup.js'

git('tag', 'base')
writeStaleCheckpoint()
