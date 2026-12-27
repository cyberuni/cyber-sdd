#!/usr/bin/env node
// Setup of the case update-edit-again: a run for the Council's hand edit, which sorts the names as goal G2 asks, stopped
// at `ready` with R4 placed. The Council then changed src/archive.js again, with the same behavior.
import { writeFileSync } from 'node:fs'
import { done, start } from '../../carry/carry.js'
import { createStatement } from '../../spec/create.js'
import { closeOldGap } from './close-old-gap.js'
import { replaceIn } from './replace-in.js'
import { git } from './setup.js'

const root = process.cwd()
const spec = '.agents/spec/archive/README.md'
const record = '.agents/spec/archive/changes.md'
const text = 'the names `archive` returns are in ascending order of their character codes.'
closeOldGap()
replaceIn(
	spec,
	'\n## Non-goals',
	'- **G2** (approved) The archived names are listed in ascending order of their character codes, so a developer finds one quickly.\n  <!-- ail -->\n\n## Non-goals',
)
replaceIn(record, '\n## N1\n', '\n## G2\n\nRecord before 2026-12-18: (approved)\n\n## N1\n')
git('add', spec, record)
git('commit', '-q', '-m', 'the Council approves archive G2')
git('tag', 'setup')

const edit = (body: string) => writeFileSync('src/archive.js', `export function archive(branches) {\n${body}}\n`)
edit(
	'\tconst names = branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)\n\tnames.sort()\n\treturn names\n',
)
start(root, ['archive'])
let at = done(root, 'derive', { statements: [{ text, source: 'src/archive.js', relation: 'new' }] })
createStatement(
	root,
	{
		spec,
		section: 'Criteria',
		prefix: 'R',
		state: 'derived',
		text,
		from: ['G2', 'UC1'],
		record: 'Derived from src/archive.js.',
	},
	{},
)
at = done(root, 'place')
if (at.step !== 'ready') throw new Error(`the run stands at ${at.step}, not at ready`)
edit('\treturn branches\n\t\t.filter((b) => b.merged)\n\t\t.map((b) => `archive/${b.name}`)\n\t\t.sort()\n')
