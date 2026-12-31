#!/usr/bin/env node
// Setup of the case build-once-ready: runs in the run's folder before the model starts.
// A build-along left its code in its own worktree, waiting for the spec.
import { makeBuild } from './build-worktrees.js'

makeBuild()
