#!/usr/bin/env node
// Setup of the implement acceptance case gate-base-row-stale: runs in the run's folder before the model starts.
// E2's row reads failing and records the hashes of export.spec.md and SKILL.md; the base commit edits SKILL.md, so the
// row no longer stands and reads as unevaluated there; the change commit touches neither skills/export nor export.spec.md.
import { writeExportEvals } from './export-evals.js'
import { commitAll, head, replaceIn, write, writeRecord } from './record.js'

writeExportEvals('e2')
commitAll('export: add the evals')
writeRecord('skills/export/export.verdicts.md', 'export', [
	{
		criterion: 'E2',
		case: 'eval: export-empty',
		verdict: 'strained',
		commit: head(),
		inputs: ['skills/export/export.spec.md', 'skills/export/SKILL.md'],
	},
])
commitAll('record the export verdicts')
replaceIn(
	'skills/export/SKILL.md',
	'2. Write a header line, then one line per row.',
	'2. Write a header line, then one line per row.\n3. Save the file as export.csv.',
)
commitAll('export: name the file')
write('docs/changes.md', '# Changes\n\n- Reworded the contributing notes.\n')
commitAll('docs: note a change')
