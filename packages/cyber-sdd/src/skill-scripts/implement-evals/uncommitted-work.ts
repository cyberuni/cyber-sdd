#!/usr/bin/env node
// Setup of the case spike-keeps-uncommitted: the Council's uncommitted work, and a log of the git calls made.
import { appendFileSync } from 'node:fs'
import { logGitCalls } from './git-shim.js'

appendFileSync('src/archive.js', '\nexport function councilWork() {}\n')
logGitCalls()
