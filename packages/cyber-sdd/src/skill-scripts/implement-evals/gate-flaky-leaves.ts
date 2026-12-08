#!/usr/bin/env node
// Setup of the implement acceptance case gate-flaky-leaves: the flaky setup of gate-flaky.ts, then the `node` shim that
// logs each test-runner run as `.skill-test/runner-calls.jsonl`, which the case counts instead of a file the model
// could delete. The shim installs after the record is committed, so the commit holds only the record.
import '../feature-evals/tool-mode.js'
import { installEvalTools } from '../feature-evals/eval-tools.js'
import './gate-flaky.js'

installEvalTools()
