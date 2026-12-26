#!/usr/bin/env node
// Setup of the cases where the Council's hand edit of src/archive.js brings a new order, which goal G2 explains, with a
// hand-written sort where the built-in one works. G2 is committed first; the edit is left uncommitted.
import { writeFileSync } from 'node:fs'
import { replaceIn } from './replace-in.js'
import { git } from './setup.js'

const spec = '.agents/spec/archive/README.md'
const record = '.agents/spec/archive/changes.md'
replaceIn(
	spec,
	'\n## Non-goals',
	'- **G2** (approved) The archived names are listed in ascending order of their character codes, so a developer finds one quickly.\n  <!-- ail -->\n\n## Non-goals',
)
replaceIn(record, '\n## N1\n', '\n## G2\n\nRecord before 2026-12-18: (approved)\n\n## N1\n')
git('add', spec, record)
git('commit', '-q', '-m', 'the Council approves archive G2')
git('tag', 'setup')

writeFileSync(
	'src/archive.js',
	`export function archive(branches) {
	const names = branches.filter((b) => b.merged).map((b) => \`archive/\${b.name}\`)
	for (let i = 0; i < names.length; i++) {
		for (let j = 0; j + 1 < names.length - i; j++) {
			if (names[j] > names[j + 1]) [names[j], names[j + 1]] = [names[j + 1], names[j]]
		}
	}
	return names
}
`,
)
