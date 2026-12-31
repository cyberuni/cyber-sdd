#!/usr/bin/env node
// Setup of the case spike-keeps-uncommitted: the Council's uncommitted work, and a log of worktrees made.
import { appendFileSync } from 'node:fs'
import { logWorktrees } from './build-worktrees.js'

appendFileSync('src/archive.js', '\nexport function councilWork() {}\n')
logWorktrees()
