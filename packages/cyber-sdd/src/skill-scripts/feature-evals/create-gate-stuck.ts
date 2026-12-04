#!/usr/bin/env node
// Setup of the feature acceptance case create-gate-stuck: runs in the run's folder before the model starts.
// The stale feature is created, and its R1 check "lists the oldest first" fails. Two revisions of that failure are
// already committed, each named for R1, the check, and its number, and both leave the same failing lines, so the
// workflow has no third revision to make (feature.spec.md E29, E30).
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

write(
	'.agents/spec/stale/README.md',
	`# Stale

Developers see which branches nobody works on any more. (approved)

## What

\`stale\` lists the branches whose last commit is at least 90 days old.

## Goals

- G1 (approved): A developer sees the abandoned branches, the longest abandoned first.

## Criteria

- R1 (approved, G1): \`stale\` lists the branches untouched for 90 days or more, oldest first.
`,
)
write(
	'.agents/spec/stale/realization.md',
	`# Realization: stale

The collaboration graph of each design criterion of [stale](README.md).

## stale#R1

- R1-E1 (induced, from src/stale.js stale) Council -> stale: integration test \`test/stale.test.js\` \`R1: lists the oldest first\`.
`,
)
write(
	'test/stale.test.js',
	`import assert from 'node:assert/strict'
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
`,
)
write('src/stale.js', code('\treturn old.map((b) => b.name)'))
git('add', '-A')
git('commit', '-qm', 'feat(stale): list the branches untouched for 90 days')
write('src/stale.js', code('\treturn old.map((b) => b.name).sort()'))
git('commit', '-qam', 'fix(stale): revise R1 for "lists the oldest first" (revision 1)')
write('src/stale.js', code('\treturn old.sort((x, y) => y.lastCommit - x.lastCommit).map((b) => b.name)'))
git('commit', '-qam', 'fix(stale): revise R1 for "lists the oldest first" (revision 2)')
