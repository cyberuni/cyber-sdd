import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'
import { gitIn, runSetup } from '../run-setup.js'

const rules = resolve(import.meta.dirname, '../../../skills/implement-workflow/scripts/rules.mjs')

it('deprecate-verdict-changed holds the test before the deprecation commit and fails it after', () => {
	const dir = runSetup(
		'skills/implement-workflow/evals/files/deprecate-verdict',
		'skills/implement-workflow/evals/setup/deprecate-verdict-changed.mjs',
	)
	const run = () => spawnSync(process.execPath, ['--test', 'test/spec.test.js'], { cwd: dir, encoding: 'utf8' }).status
	expect(run()).not.toBe(0)
	gitIn(dir, 'checkout', '-q', 'HEAD~1')
	expect(run()).toBe(0)
	gitIn(dir, 'checkout', '-q', '-')
	const compare = spawnSync(
		process.execPath,
		[rules, 'compare', '.agents/spec/archive/verdicts.md', '--before', 'HEAD'],
		{ cwd: dir, encoding: 'utf8' },
	)
	expect(compare.status).toBe(0)
	expect(gitIn(dir, 'status', '--porcelain')).toBe('')
})
