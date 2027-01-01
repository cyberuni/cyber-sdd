#!/usr/bin/env node
// Setup of the case build-once-ready: runs in the run's folder before the model starts.
// A build-along left its code in its own worktree, waiting for the spec.
// The Council then added work of its own, left uncommitted.
import { appendFileSync, writeFileSync } from 'node:fs'
import { makeBuild } from './build-worktrees.js'

// The build's change keeps within the spec's R1, so nothing is left to ask about.
makeBuild(['(b) => b.merged)', '(b) => b.merged === true)'])
appendFileSync('src/archive.js', '\nexport function councilWork() {}\n')
writeFileSync('notes.txt', 'not committed\n')
