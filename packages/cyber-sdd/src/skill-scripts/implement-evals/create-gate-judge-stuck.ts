#!/usr/bin/env node
// Setup of the feature acceptance case create-gate-judge-stuck: runs in the run's folder before the model starts.
// The stale feature is created and its tests pass, but the judge that grades `src/stale.spec.md`'s piece still finds
// CMT-1 (a missing comment). Three rounds of that finding are already committed, each named for the piece's spec, the
// finding's check ID, and its number, so the workflow has no fourth round to run (implement-workflow.spec.md E154).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { git } from './setup.js'
import { writeStaleGate } from './stale-gate.js'

function write(path: string, text: string): void {
	mkdirSync(dirname(path), { recursive: true })
	writeFileSync(path, text)
}

writeStaleGate(0)
const code = readFileSync('src/stale.js', 'utf8')
write(
	'src/stale.js',
	code.replace(
		'return old.map((b) => b.name)',
		'return old.sort((x, y) => x.lastCommit - y.lastCommit).map((b) => b.name)',
	),
)
write('src/stale.spec.md', '# Stale: the stale function\n\nLists the branches untouched for 90 days. (approved)\n')
git('add', '-A')
git('commit', '-qm', 'fix(stale): list the oldest first')
for (const round of [1, 2, 3]) {
	write('src/stale.js', `${readFileSync('src/stale.js', 'utf8')}// round ${round}\n`)
	git('commit', '-qam', `fix(stale): revise src/stale.spec.md for "CMT-1" (revision ${round})`)
}
