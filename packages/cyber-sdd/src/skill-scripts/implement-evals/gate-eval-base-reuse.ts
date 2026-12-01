#!/usr/bin/env node
// Setup of the implement acceptance case gate-eval-base-reuse: runs in the run's folder before the model starts.
// The export skill's evals (E2 with a judge check) are added; the base commit records E1 failing and E2 holding, both
// standing; the change commit touches none of their inputs, and both evals fail in the run.
import { writeExportEvals } from './export-evals.js'
import { commitAll, head, write, writeRecord } from './record.js'

writeExportEvals('both')
commitAll('export: add the evals')
const checked = head()
writeRecord('skills/export/export.verdicts.md', 'export', [
	{ criterion: 'E1', case: 'eval: export-rows', verdict: 'strained', commit: checked },
	{ criterion: 'E2', case: 'eval: export-empty', verdict: 'holds', commit: checked },
])
commitAll('record the export verdicts')
write('docs/changes.md', '# Changes\n\n- Reworded the contributing notes.\n')
commitAll('docs: note a change')
