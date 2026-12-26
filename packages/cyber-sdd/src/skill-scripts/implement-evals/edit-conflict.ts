#!/usr/bin/env node
// Setup of the case update-edit-conflict: the both-ends project with src/archive.js edited by hand and left uncommitted.
// The Council's edit writes a log file, which contradicts the approved AR1.
import { writeFileSync } from 'node:fs'

writeFileSync(
	'src/archive.js',
	`import { appendFileSync } from 'node:fs'

export function archive(branches) {
	const names = branches.filter((b) => b.merged).map((b) => \`archive/\${b.name}\`)
	appendFileSync('archived.log', names.map((n) => \`\${n}\\n\`).join(''))
	return names
}
`,
)
