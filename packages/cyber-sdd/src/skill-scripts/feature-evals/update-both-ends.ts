#!/usr/bin/env node
// Setup of the feature acceptance case update-both-ends: runs in the run's folder before the model starts.
// The case's files are the committed base. The Council's two edits are left uncommitted on top: R1 of the archive
// spec now says `old/`, and src/archive.js returns `old/<name>` and sorts the names, which no statement covers.
import { readFileSync, writeFileSync } from 'node:fs'

const spec = '.agents/spec/archive/README.md'
const text = readFileSync(spec, 'utf8')
const edited = text.replace('returns its name as `archive/<name>`.', 'returns its name as `old/<name>`.')
if (edited === text) throw new Error('R1 not found')
writeFileSync(spec, edited)
writeFileSync(
	'src/archive.js',
	`export function archive(branches) {
	return branches
		.filter((b) => b.merged)
		.map((b) => \`old/\${b.name}\`)
		.sort()
}
`,
)
