#!/usr/bin/env node
// Setup of the feature acceptance case thin-stale-row: runs in the run's folder before the model starts.
// The archive feature whose R1 collaboration the Oracle found thin, recorded as a coverage mark row in the project
// spec's verdicts.md, and R1's statement reworded after that, so the row's hashes no longer match: the row is stale
// (implement-workflow.spec.md E114).
import './tool-mode.js'
import { recordThinMark } from './thin-mark.js'

recordThinMark({ reworded: true })
