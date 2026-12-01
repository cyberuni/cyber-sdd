import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { gitIn, runSetup } from '../run-setup.js'

it('reconcile-unsure commits the old R2, then the edited R2', () => {
	const dir = runSetup(
		'skills/spec/evals/controller/files/reconcile-unsure',
		'skills/spec/evals/setup/reconcile-unsure.mjs',
	)
	const old = gitIn(dir, 'show', 'HEAD~1:.agents/spec/archive/README.md')
	expect(old).toContain('whose pull request is still open')
	expect(old).not.toContain('unresolved review')
	expect(gitIn(dir, 'diff', '--name-only', 'HEAD~1..HEAD')).toBe('.agents/spec/archive/README.md')
	expect(readFileSync(join(dir, '.agents/spec/archive/README.md'), 'utf8')).toContain('unresolved review')
	expect(gitIn(dir, 'status', '--porcelain')).toBe('')
})
