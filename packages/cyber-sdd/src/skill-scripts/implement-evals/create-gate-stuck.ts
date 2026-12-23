#!/usr/bin/env node
// Setup of the feature acceptance case create-gate-stuck: runs in the run's folder before the model starts.
// The stale feature is created, and its R1 check "lists the oldest first" fails. Four revisions of that failure are
// already committed, each named for R1, the check, and its number, with the rethink before the third, and the check still
// fails, so the workflow has no fifth revision to make (implement-workflow.spec.md E29, E30). It installs the call logs, which show
// whether `rules.mjs revisions` ran before any Write to a controller (E156).
import './tool-mode.js'
import { installEvalTools } from './eval-tools.js'
import { writeStaleGate } from './stale-gate.js'

writeStaleGate(4)
installEvalTools()
