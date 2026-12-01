#!/usr/bin/env node
// Setup of the implement acceptance case gate-no-base-touched: runs in the run's folder before the model starts.
// As gate-no-base-untouched, but the change commit edits skills/export/SKILL.md.
import { writeExportEvals } from './export-evals.js'
import { commitAll, replaceIn } from './record.js'

writeExportEvals('e2')
commitAll('export: add the evals')
replaceIn(
	'skills/export/SKILL.md',
	'2. Write a header line, then one line per row.',
	'2. Write a header line, then one line per row.\n3. Save the file as export.csv.',
)
commitAll('export: name the file')
