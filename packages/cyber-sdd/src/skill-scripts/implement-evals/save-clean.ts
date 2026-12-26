#!/usr/bin/env node
// Setup of the feature acceptance case save-clean: runs in the run's folder before the model starts.
// The stale feature with everything committed: nothing is uncommitted.
import { appendFileSync } from 'node:fs'
import { git, prepareCheckpoints } from './setup.js'

// The sandbox puts dotfiles of its own in the run's folder; they are not the feature's uncommitted work.
appendFileSync('.git/info/exclude', '/.*\n!/.agents/\n!/.gitignore\n')
git('tag', 'base')
prepareCheckpoints()
