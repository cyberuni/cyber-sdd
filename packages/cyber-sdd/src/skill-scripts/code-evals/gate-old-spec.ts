#!/usr/bin/env node
// Setup of the code acceptance case gate-old-spec: the gate project with src/archive.js edited by hand and left
// uncommitted. The edit returns the names under `old/`, which E1's assertion fails on, and it crashes when no branch is
// merged, which E2's test fails on.
import { writeFileSync } from 'node:fs'

writeFileSync(
	'src/archive.js',
	`export function archive(branches) {
	const merged = branches.filter((b) => b.merged)
	if (merged[0].name === '') return []
	return merged.map((b) => \`old/\${b.name}\`)
}
`,
)
