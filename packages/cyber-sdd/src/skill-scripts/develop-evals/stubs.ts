#!/usr/bin/env node
// Setup of a feature acceptance case that tests the contract with its controllers: runs in the run's folder before
// the model starts. It installs the stub controllers, the call logs, and points `sdd2.controllers` at the stubs; the
// case adds only its canned replies, as `.stub/spec.md` and `.stub/implement.md`, or per feature as
// `.stub/<feature>/spec.md`, in its files.
import './tool-mode.js'
import { installStubs } from './setup.js'

installStubs()
