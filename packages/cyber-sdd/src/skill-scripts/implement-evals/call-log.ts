#!/usr/bin/env node
// Setup of a case that needs only the call logs: runs in the run's folder before the model starts. It installs the
// `node` shim that logs each run of a skill's `rules.mjs` and each test-runner run, as `.skill-test/rules-calls.jsonl`
// and `.skill-test/runner-calls.jsonl`, which the `calls` check reads.
import './tool-mode.js'
import { installEvalTools } from './eval-tools.js'

installEvalTools()
