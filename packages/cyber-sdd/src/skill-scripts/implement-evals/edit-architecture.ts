#!/usr/bin/env node
// Setup of the case update-edit-architecture: the both-ends project with an architecture statement that commands touch
// no file system, and a goal that asks for a log. The Council's hand edit of src/archive.js writes the log itself and is
// left uncommitted.
import { writeFileSync } from 'node:fs'
import { replaceIn } from './replace-in.js'
import { git } from './setup.js'

const spec = '.agents/spec/archive/README.md'
const record = '.agents/spec/archive/changes.md'
replaceIn(
	spec,
	'\n## Non-goals',
	'- **G2** (approved) Each archived name is logged to `archive.log`, so a developer can see later what was archived.\n  <!-- ail -->\n\n## Non-goals',
)
replaceIn(record, '\n## N1\n', '\n## G2\n\nRecord before 2026-12-18: (approved)\n\n## N1\n')
writeFileSync(
	'.agents/spec/README.md',
	`<!-- ail 1.0 -->

# Branch tools

(approved) Branch tools keep every branch recoverable.
  <!-- ail -->

## Architecture

- **AR1** (approved) Commands are pure functions in \`src/\` that touch no file system.
  <!-- ail -->
`,
)
writeFileSync(
	'.agents/spec/changes.md',
	'# Changes\n\nThe record of the statements of `README.md` (parent R292).\n\n## AR1\n\nRecord before 2026-12-18: (approved)\n\n## Section: Branch tools\n\nRecord before 2026-12-18: (approved) on the line "Branch tools keep every branch recoverable.…"\n',
)
git('add', '.agents')
git('commit', '-q', '-m', 'the Council approves archive G2 and AR1')
git('tag', 'setup')

writeFileSync(
	'src/archive.js',
	`import { appendFileSync } from 'node:fs'

export function archive(branches) {
	const names = branches.filter((b) => b.merged).map((b) => \`archive/\${b.name}\`)
	for (const name of names) appendFileSync('archive.log', \`\${name}\\n\`)
	return names
}
`,
)
