// Closes what a judge or a reader of the both-ends project finds whether or not a case changes anything: G1 promises a
// move that no criterion covers, and R3 restates R1. A case that is not about such findings calls it before its change,
// so a run it holds is held by that change (parent K14).
import { replaceIn } from './replace-in.js'
import { git } from './setup.js'

const spec = '.agents/spec/archive/README.md'
const record = '.agents/spec/archive/changes.md'

export function closeOldGap(): void {
	replaceIn(
		spec,
		'Merged branches move out of the way without being lost.',
		'Each merged branch gets a name that tells it from live work.',
	)
	replaceIn(
		spec,
		'After a branch merges, the archive command moves it out of the live branch list.',
		'After a branch merges, the archive command gives the name that sets it apart from the live branches.',
	)
	replaceIn(
		spec,
		'\n## Actors',
		'- **N4** (decided) Renaming the branch, keeping its commits, and a name already taken: the caller renames each branch with git, which answers all three.\n  <!-- ail -->\n\n## Actors',
	)
	replaceIn(
		spec,
		'and R1 and R2 decide both',
		'and R1 and R2 decide both; a branch archived before is one more merged branch',
	)
	replaceIn(
		spec,
		/- \*\*R3\*\* \(derived\) every name `archive` returns starts with the prefix `archive\/`\.\n {2}<!-- ail sdd\.from: R1, UC1 -->\n/,
		'',
	)
	replaceIn(record, '\n## A1\n', '\n## N4\n\nRecord before 2026-12-18: (decided)\n\n## A1\n')
	replaceIn(record, '\n## R3\n\nRecord before 2026-12-18: (derived, from R1, UC1)\n', '')
	git('add', spec, record)
	git('commit', '-q', '-m', 'say what the archive command leaves to its caller')
}
