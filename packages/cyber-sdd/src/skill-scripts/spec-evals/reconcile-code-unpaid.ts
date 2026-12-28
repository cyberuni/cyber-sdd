#!/usr/bin/env node
// Setup of the case reconcile-code-unpaid: the both-ends project with a change of src/archive.js left uncommitted. It
// sorts the names, which no goal explains.
import { writeFileSync } from 'node:fs'

writeFileSync(
	'src/archive.js',
	`export function archive(branches) {
	return branches
		.filter((b) => b.merged)
		.map((b) => \`archive/\${b.name}\`)
		.sort()
}
`,
)
