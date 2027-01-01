#!/usr/bin/env node
// Setup of a case whose check reads which git commands the run made: runs in the run's folder before the model starts.
import { logGitCalls } from './git-shim.js'

logGitCalls()
