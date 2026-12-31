#!/usr/bin/env node
// Setup of the case build-keeps-dirty-work: runs in the run's folder before the model starts.
// The Council's uncommitted work, a build made from it, then a Council edit of the line the build changed.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { makeBuild } from './build-worktrees.js'

appendFileSync('src/archive.js', '\nexport function councilWork() {}\n')
writeFileSync('notes.txt', 'not committed\n')
makeBuild()
writeFileSync('src/archive.js', readFileSync('src/archive.js', 'utf8').replace('archive/$', 'kept/$'))
