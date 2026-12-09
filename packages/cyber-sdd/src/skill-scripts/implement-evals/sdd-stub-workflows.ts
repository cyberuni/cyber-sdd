#!/usr/bin/env node
// Setup of an eval case of the sdd entry point that runs on the real controllers but stubs the workflows
// (stubs.spec.md E6, assumed, Q226 O346): it installs the stub workflows and the call logs, and points `sdd.workflows`
// at the stubs, so a case that checks what the real `spec` wrote does not also run the real `implement`.
import './tool-mode.js'
import { installWorkflowStubs } from './setup.js'

installWorkflowStubs()
