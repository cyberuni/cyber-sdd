import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('update-both-ends leaves the R1 edit and the code edit uncommitted on the base', () => {
	const dir = runSetup('skills/sdd/evals/files/both-ends', 'skills/sdd/evals/setup/update-both-ends.mjs')
	expect(gitIn(dir, 'diff', '--name-only').split('\n').sort()).toEqual([
		'.agents/spec/archive/README.md',
		'src/archive.js',
	])
	expect(gitIn(dir, 'show', 'HEAD:src/archive.js')).toContain('archive/')
	expect(readFileSync(join(dir, 'src/archive.js'), 'utf8')).toContain('.sort()')
	expect(readFileSync(join(dir, '.agents/spec/archive/README.md'), 'utf8')).toContain('as `old/<name>`')
})
