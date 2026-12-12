#!/usr/bin/env node
// Setup of the feature acceptance case create-gate-stuck: runs in the run's folder before the model starts.
// The stale feature is created, and its R1 check "lists the oldest first" fails. Two revisions of that failure are
// already committed, each named for R1, the check, and its number, and both leave the same failing lines, so the
// workflow has no third revision to make (implement-workflow.spec.md E29, E30).
import { writeStaleGate } from './stale-gate.js'

writeStaleGate(2)
