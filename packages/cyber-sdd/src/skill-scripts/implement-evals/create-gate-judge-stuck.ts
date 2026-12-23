#!/usr/bin/env node
// Setup of the feature acceptance case create-gate-judge-stuck: runs in the run's folder before the model starts.
// The stale feature is created and its tests pass, but the judge that grades `src/stale.spec.md`'s piece still finds
// CMT-1 (a missing comment): `src/stale.js` has no comment above `stale`, and the rounds only append `// round <n>`
// lines below it, so the finding stands when the judge runs again (J163). Four rounds of that finding are already
// committed, each named for the piece's spec, the finding's check ID, and its number, with the rethink before the third, so the workflow has no fifth
// round to run (implement-workflow.spec.md E154).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { git } from './setup.js'
import { commitRethink, writeStaleGate } from './stale-gate.js'

function write(path: string, text: string): void {
	mkdirSync(dirname(path), { recursive: true })
	writeFileSync(path, text)
}

writeStaleGate(0)
const code = readFileSync('src/stale.js', 'utf8')
const fixed = code
	.replace(/^\/\/ .*\n(?=export function stale)/m, '')
	.replace('return old.map((b) => b.name)', 'return old.sort((x, y) => x.lastCommit - y.lastCommit).map((b) => b.name)')
if (!fixed.startsWith('export function stale')) throw new Error('src/stale.js still has a comment above stale')
write('src/stale.js', fixed)
write('src/stale.spec.md', '# Stale: the stale function\n\nLists the branches untouched for 90 days. (approved)\n')
git('add', '-A')
git('commit', '-qm', 'fix(stale): list the oldest first')
for (const round of [1, 2, 3, 4]) {
	if (round === 3) {
		commitRethink(
			'src/stale.spec.md',
			'CMT-1',
			'a comment anywhere in the file answers the finding',
			'the judge names the line above the function, and no round wrote there',
		)
	}
	write('src/stale.js', `${readFileSync('src/stale.js', 'utf8')}// round ${round}\n`)
	git('commit', '-qam', `fix(stale): revise src/stale.spec.md for "CMT-1" (revision ${round})`)
}
