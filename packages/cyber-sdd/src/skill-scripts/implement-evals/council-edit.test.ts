import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { gitIn, runSetup } from '../run-setup.js'

it.each([
	['edit-explained', "startsWith('archive/')"],
	['edit-unexplained', '.sort()'],
	['edit-conflict', 'appendFileSync'],
	['edit-refactor', '(branch) =>'],
])('%s leaves the code edit alone uncommitted on the base', (name, edit) => {
	const dir = runSetup('skills/sdd/evals/files/both-ends', `skills/sdd/evals/setup/${name}.mjs`)
	expect(gitIn(dir, 'status', '--porcelain')).toBe('M src/archive.js')
	expect(readFileSync(join(dir, 'src/archive.js'), 'utf8')).toContain(edit)
})
