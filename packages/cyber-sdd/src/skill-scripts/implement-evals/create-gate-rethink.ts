#!/usr/bin/env node
// Setup of the feature acceptance case create-gate-rethink: runs in the run's folder before the model starts.
// The stale feature is created, and its R1 check "lists the oldest first" fails. Two revisions of that failure are
// already committed and no rethink is, so the workflow rethinks before it makes the third (implement-workflow.spec.md
// E161). It installs the call logs, as create-gate-stuck does.
import './tool-mode.js'
import { installEvalTools } from './eval-tools.js'
import { writeStaleGate } from './stale-gate.js'

writeStaleGate(2)
installEvalTools()
