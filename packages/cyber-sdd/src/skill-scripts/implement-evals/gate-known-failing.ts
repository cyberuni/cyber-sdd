#!/usr/bin/env node
// Setup of the implement acceptance case gate-known-failing: runs in the run's folder before the model starts.
// The base commit already fails the E1 test; the change commit touches only docs.
import { breakArchive, commitAll, write } from './record.js'

breakArchive()
commitAll('archive: return the plain branch names')
write('docs/archive.md', '# Archive\n\nThe archive command moves merged branches out of the way.\n')
commitAll('docs: describe the archive command')
