#!/usr/bin/env node
// Setup of the feature acceptance case thin-stands-as-mark: runs in the run's folder before the model starts.
// The archive feature whose R1 collaboration the Oracle found thin, which `spec` recorded as a coverage mark row in
// the project spec's verdicts.md, as of the current commit, with the hashes of its inputs.
import './tool-mode.js'
import { recordThinMark } from './thin-mark.js'

recordThinMark({ reworded: false })
