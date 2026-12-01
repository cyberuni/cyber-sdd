#!/usr/bin/env node
// Setup of the implement acceptance case gate-no-base-untouched: runs in the run's folder before the model starts.
// The export skill's evals (an E2 case that fails) are the base, with no verdict record; the change commit touches
// neither skills/export nor export.spec.md.
import { writeExportEvals } from './export-evals.js'
import { commitAll, write } from './record.js'

writeExportEvals('e2')
commitAll('export: add the evals')
write('docs/changes.md', '# Changes\n\n- Reworded the contributing notes.\n')
commitAll('docs: note a change')
