#!/usr/bin/env node
// Setup of the case update-edit-explained: the both-ends project with src/archive.js edited by hand and left uncommitted.
// The Council's edit leaves out a branch already under `archive/`, which goal G1 explains.
import { writeFileSync } from 'node:fs'

writeFileSync(
	'src/archive.js',
	`export function archive(branches) {
	return branches.filter((b) => b.merged && !b.name.startsWith('archive/')).map((b) => \`archive/\${b.name}\`)
}
`,
)
