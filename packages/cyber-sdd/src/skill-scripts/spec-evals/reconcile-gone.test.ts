import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('reconcile-gone commits the approved R2, then removes it', () => {
	const dir = runSetup(
		'skills/spec-controller/evals/controller/files/reconcile-gone',
		'skills/spec-controller/evals/setup/reconcile-gone.mjs',
	)
	expect(gitIn(dir, 'show', 'HEAD~1:.agents/spec/archive/README.md')).toContain('- R2 (approved')
	expect(gitIn(dir, 'diff', '--name-only', 'HEAD~1..HEAD')).toBe('.agents/spec/archive/README.md')
	expect(readFileSync(join(dir, '.agents/spec/archive/README.md'), 'utf8')).not.toContain('R2')
	expect(gitIn(dir, 'status', '--porcelain')).toBe('')
})
