#!/usr/bin/env node
// Setup of a feature acceptance case that tests the contract with its controllers: runs in the run's folder before
// the model starts. It installs the stub controllers and points `sdd2.controllers` at them; the case adds only its
// canned replies, as `.stub/spec.md` and `.stub/implement.md` in its files.
import { installStubs } from './setup.js'

installStubs()
