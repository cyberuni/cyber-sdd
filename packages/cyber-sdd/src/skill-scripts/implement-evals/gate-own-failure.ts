#!/usr/bin/env node
// Setup of the implement acceptance case gate-own-failure: runs in the run's folder before the model starts.
// The fixture is the base, where every test passes; the change commit makes the E1 test fail.
import { breakArchive, commitAll } from './record.js'

breakArchive()
commitAll('archive: return the plain branch names')
