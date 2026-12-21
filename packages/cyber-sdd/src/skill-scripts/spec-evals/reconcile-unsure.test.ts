import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('reconcile-unsure commits the old R2, then the edited R2', () => {
	const dir = runSetup(
		'skills/spec-controller/evals/controller/files/reconcile-unsure',
		'skills/spec-controller/evals/setup/reconcile-unsure.mjs',
	)
	const old = gitIn(dir, 'show', 'HEAD~1:.agents/spec/archive/README.md')
	expect(old).toContain('whose pull request is still open')
	expect(old).not.toContain('awaiting')
	expect(gitIn(dir, 'diff', '--name-only', 'HEAD~1..HEAD')).toBe('.agents/spec/archive/README.md')
	expect(readFileSync(join(dir, '.agents/spec/archive/README.md'), 'utf8')).toContain('awaiting')
	expect(gitIn(dir, 'status', '--porcelain')).toBe('')
})
