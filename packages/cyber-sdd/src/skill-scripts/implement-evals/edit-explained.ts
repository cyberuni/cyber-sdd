#!/usr/bin/env node
// Setup of the case update-edit-explained: the both-ends project with src/archive.js edited by hand and left uncommitted.
// The Council's edit leaves out a branch already under `archive/`, which goal G2, committed first, explains.
import { writeFileSync } from 'node:fs'
import { replaceIn } from './replace-in.js'
import { git } from './setup.js'

const spec = '.agents/spec/archive/README.md'
const record = '.agents/spec/archive/changes.md'
replaceIn(
	spec,
	'\n## Non-goals',
	'- **G2** (approved) A branch that is already archived is left alone when the archive command runs again, so its name never gets the prefix twice.\n  <!-- ail -->\n\n## Non-goals',
)
replaceIn(record, '\n## N1\n', '\n## G2\n\nRecord before 2026-12-18: (approved)\n\n## N1\n')
git('add', spec, record)
git('commit', '-q', '-m', 'the Council approves archive G2')
git('tag', 'setup')

writeFileSync(
	'src/archive.js',
	`export function archive(branches) {
	return branches.filter((b) => b.merged && !b.name.startsWith('archive/')).map((b) => \`archive/\${b.name}\`)
}
`,
)
