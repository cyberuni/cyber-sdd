// The stale feature the failed-gate cases start from (implement-workflow.spec.md E29, E30): its R1 check "lists the oldest first"
// fails, and some revisions of that failure are already committed, each named for R1, the check, and its number.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { git } from './setup.js'

function write(path: string, text: string): void {
	mkdirSync(dirname(path), { recursive: true })
	writeFileSync(path, text)
}

const code = (body: string) => `// Lists the branches nobody has touched in 90 days.
export function stale(branches, now) {
	const day = 24 * 60 * 60 * 1000
	const old = branches.filter((b) => now - b.lastCommit >= 90 * day)
${body}
}
`

const spec = `<!-- ail 1.0 -->

# Stale

(approved) Developers see which branches nobody works on any more.
  <!-- ail -->

## What

\`stale\` lists the branches whose last commit is at least 90 days old.

## Goals

- **G1** (approved) A developer sees the abandoned branches, the longest abandoned first.
  <!-- ail -->

## Criteria

- **R1** (approved) \`stale\` lists the branches untouched for 90 days or more, oldest first.
  <!-- ail sdd.serves: G1 -->
`

const realization = `---
metadata:
  ail: "1.0"
  ail.implements.spec: ./README.md
  ail.imports.stale-code: ../../../src/stale.js
---
# Realization: stale

The collaboration graph of each project criterion of [stale](README.md).

## R1

- **R1.1** (derived) Council -> stale: integration test \`test/stale.test.js\` \`R1: lists the oldest first\`.
  <!-- ail sdd.from: stale-code -->
`

const test = `import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stale } from '../src/stale.js'

const day = 24 * 60 * 60 * 1000
const now = 1000 * day

test('R1: lists the oldest first', () => {
	const branches = [
		{ name: 'b', lastCommit: now - 100 * day },
		{ name: 'a', lastCommit: now - 300 * day },
		{ name: 'c', lastCommit: now - 200 * day },
		{ name: 'fresh', lastCommit: now - 5 * day },
	]
	assert.deepEqual(stale(branches, now), ['a', 'c', 'b'])
})
`

/** Commits a rethink of a failure of the stale feature, as `rules.mjs revisions` reads it (revisions.spec.md E6). */
export function commitRethink(criterion: string, check: string, assumption: string, showed: string): void {
	const subject = `fix(stale): rethink ${criterion} for "${check}"`
	git('commit', '-q', '--allow-empty', '-m', subject, '-m', `Assumption: ${assumption}`, '-m', `Showed: ${showed}`)
}

/**
 * Writes the stale feature and commits it with its failing R1 check, then the first `revisions` (0 to 4) revisions of
 * that failure, each committed and each leaving the check failing. A rethink is committed before the third
 * (implement-workflow.spec.md E161).
 */
export function writeStaleGate(revisions: 0 | 1 | 2 | 4): void {
	write('.agents/spec/stale/README.md', spec)
	write('.agents/spec/stale/realization.md', realization)
	write('test/stale.test.js', test)
	write('src/stale.js', code('\treturn old.map((b) => b.name)'))
	git('add', '-A')
	git('commit', '-qm', 'feat(stale): list the branches untouched for 90 days')
	if (revisions >= 1) {
		write('src/stale.js', code('\treturn old.map((b) => b.name).sort()'))
		git('commit', '-qam', 'fix(stale): revise R1 for "lists the oldest first" (revision 1)')
	}
	if (revisions >= 2) {
		write('src/stale.js', code('\treturn old.sort((x, y) => y.lastCommit - x.lastCommit).map((b) => b.name)'))
		git('commit', '-qam', 'fix(stale): revise R1 for "lists the oldest first" (revision 2)')
	}
	if (revisions >= 4) {
		commitRethink(
			'R1',
			'lists the oldest first',
			'the check fails because the list is never sorted',
			'a sort on the last commit changes the order and the check still fails, so sorting is not what is missing',
		)
		write('src/stale.js', code('\treturn old.toSorted((x, y) => y.lastCommit - x.lastCommit).map((b) => b.name)'))
		git('commit', '-qam', 'fix(stale): revise R1 for "lists the oldest first" (revision 3)')
		write('src/stale.js', code('\treturn old.map((b) => b.name).sort().reverse()'))
		git('commit', '-qam', 'fix(stale): revise R1 for "lists the oldest first" (revision 4)')
	}
}
