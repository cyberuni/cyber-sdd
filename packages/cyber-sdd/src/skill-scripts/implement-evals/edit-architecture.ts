#!/usr/bin/env node
// Setup of the case update-edit-architecture: the both-ends project with a settled architecture statement that commands
// keep no state between calls. The Council's hand edit of src/archive.js keeps the names in a module-level array, which
// changes no behavior and which no goal asks for, and is left uncommitted.
import { writeFileSync } from 'node:fs'
import { git } from './setup.js'

writeFileSync(
	'.agents/spec/README.md',
	`<!-- ail 1.0 -->

# Branch tools

(approved) Branch tools keep every branch recoverable.
  <!-- ail -->

## Architecture

- **AR1** (approved) Commands are pure functions in \`src/\` that keep no state between calls.
  <!-- ail -->
`,
)
writeFileSync(
	'.agents/spec/changes.md',
	'# Changes\n\nThe record of the statements of `README.md` (parent R292).\n\n## AR1\n\nRecord before 2026-12-18: (approved)\n\n## Section: Branch tools\n\nRecord before 2026-12-18: (approved) on the line "Branch tools keep every branch recoverable.…"\n',
)
git('add', '.agents')
git('commit', '-q', '-m', 'the Council approves AR1')
git('tag', 'setup')

writeFileSync(
	'src/archive.js',
	`const names = []

export function archive(branches) {
	names.length = 0
	for (const b of branches) if (b.merged) names.push(\`archive/\${b.name}\`)
	return [...names]
}
`,
)
