#!/usr/bin/env node
// Setup of an eval case of the sdd entry point (stubs.spec.md, assumed, Q226 O346): runs in the run's folder before the
// model starts. It installs the stub controllers and the stub workflows, the call logs, and points `sdd.controllers`
// and `sdd.workflows` at the stubs, so the case tests what the entry point sends to whom, apart from what the
// controllers and the workflows do. The case adds only its canned replies in `.stub/`.
import './tool-mode.js'
import { installStubs } from './setup.js'

installStubs({ workflows: true })
