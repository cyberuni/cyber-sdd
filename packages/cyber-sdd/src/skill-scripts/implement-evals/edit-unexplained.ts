#!/usr/bin/env node
// Setup of the case update-edit-unexplained: the both-ends project with src/archive.js edited by hand and left uncommitted.
// The Council's edit sorts the names, which no goal explains.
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
