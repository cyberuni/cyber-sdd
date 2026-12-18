import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { migrated } from '../../spec/migrated.js'
import { gitIn, runSetup } from '../run-setup.js'

it.skipIf(!migrated)('reconcile-gone commits the approved R2, then removes it', () => {
	const dir = runSetup(
		'skills/spec-controller/evals/controller/files/reconcile-gone',
		'skills/spec-controller/evals/setup/reconcile-gone.mjs',
	)
	expect(gitIn(dir, 'show', 'HEAD~1:.agents/spec/archive/README.md')).toContain('- R2 (approved')
	expect(gitIn(dir, 'diff', '--name-only', 'HEAD~1..HEAD')).toBe('.agents/spec/archive/README.md')
	expect(readFileSync(join(dir, '.agents/spec/archive/README.md'), 'utf8')).not.toContain('R2')
	expect(gitIn(dir, 'status', '--porcelain')).toBe('')
})
