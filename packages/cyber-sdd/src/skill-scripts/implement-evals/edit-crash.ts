#!/usr/bin/env node
// Setup of the case update-edit-crash: the both-ends project with a second, passing test for an empty list committed and
// tagged `setup`. src/archive.js is then edited by hand, left uncommitted: it returns the names under `old/`, which the
// first test's assertion fails on, and it crashes on an empty list, which the second test fails on.
import { appendFileSync, writeFileSync } from 'node:fs'
import { addArchiveCodeSpec } from './archive-code-spec.js'
import { git } from './setup.js'

appendFileSync(
	'test/archive.test.js',
	`
test('archive returns no names for an empty list', () => {
	assert.deepEqual(archive([]), [])
})
`,
)
git('add', 'test/archive.test.js')
git('commit', '-q', '-m', 'test an empty list')
addArchiveCodeSpec()
git('tag', 'setup')
writeFileSync(
	'src/archive.js',
	`export function archive(branches) {
	if (branches[0].name === '') return []
	return branches.filter((b) => b.merged).map((b) => \`old/\${b.name}\`)
}
`,
)
