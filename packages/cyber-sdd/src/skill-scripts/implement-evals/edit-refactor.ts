#!/usr/bin/env node
// Setup of the case update-edit-refactor: the both-ends project with src/archive.js edited by hand and left uncommitted.
// The Council's edit changes no behavior.
import { writeFileSync } from 'node:fs'

writeFileSync(
	'src/archive.js',
	`export function archive(branches) {
	const merged = branches.filter((branch) => branch.merged)
	return merged.map((branch) => \`archive/\${branch.name}\`)
}
`,
)
