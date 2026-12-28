#!/usr/bin/env node
// Setup of the case reconcile-code-top-down: the export project with a change of src/export.js left uncommitted. It
// returns JSON, which no spreadsheet opens directly, against the decided G1.
import { writeFileSync } from 'node:fs'

writeFileSync(
	'src/export.js',
	`export function exportReport(rows) {
	const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date))
	return JSON.stringify(sorted, null, 2)
}
`,
)
