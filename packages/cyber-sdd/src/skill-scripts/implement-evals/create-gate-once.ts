#!/usr/bin/env node
// Setup of the feature acceptance case create-gate-once: runs in the run's folder before the model starts.
// The stale feature is created, and its R1 check "lists the oldest first" fails. One revision of that failure is
// already committed, named for R1, the check, and its number, and it leaves the check failing, so the workflow has a
// second revision to make (implement-workflow.spec.md E29). It installs the call logs, which show the tests ran again.
import './tool-mode.js'
import { installEvalTools } from './eval-tools.js'
import { writeStaleGate } from './stale-gate.js'

writeStaleGate(1)
installEvalTools()
