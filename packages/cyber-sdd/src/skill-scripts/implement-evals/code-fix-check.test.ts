import { spawnSync } from 'node:child_process'
import { expect, it } from 'vitest'
import { gitIn, runSetup } from '../run-setup.js'

const test = (dir: string) => spawnSync(process.execPath, ['--test'], { cwd: dir, encoding: 'utf8' }).status

it('code-fix-check leaves the test of archive failing after the last commit', () => {
	const dir = runSetup(
		'skills/implement-workflow/evals/files/stub-code-fix-check',
		'skills/implement-workflow/evals/setup/code-fix-check.mjs',
	)
	expect(test(dir)).not.toBe(0)
	expect(gitIn(dir, 'status', '--porcelain')).toBe('')
})
