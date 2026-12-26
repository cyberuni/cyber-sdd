#!/usr/bin/env node
// Setup of the case update-export-excel-goal: the export project with a goal that supports only Excel (G2) committed,
// tagged `setup`, and src/export.js then edited by hand to return an Excel workbook, left uncommitted.
import { readFileSync, writeFileSync } from 'node:fs'
import { exportCode } from './export-code.js'
import { replaceIn } from './replace-in.js'
import { git } from './setup.js'

const spec = '.agents/spec/export/README.md'
const record = '.agents/spec/export/changes.md'
replaceIn(
	spec,
	'- **G1** (decided) users can open the export in a spreadsheet.\n  <!-- ail -->\n',
	'- **G1** (decided) users can open the export in a spreadsheet.\n  <!-- ail -->\n- **G2** (decided) users get an Excel workbook.\n  <!-- ail -->\n',
)
writeFileSync(
	record,
	readFileSync(record, 'utf8').replace('## N1\n', '## G2\n\nRecord before 2026-12-18: (decided)\n\n## N1\n'),
)
git('add', spec, record)
git('commit', '-q', '-m', 'the Council wants Excel workbooks')
git('tag', 'setup')
writeFileSync('src/export.js', exportCode.excel)
