import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('hand-edit-recorded commits G1 before the edit and the approved R2, then leaves the hand edit uncommitted', () => {
	const dir = runSetup(
		'skills/spec-controller/evals/files/reconcile-down',
		'skills/spec-controller/evals/setup/hand-edit-recorded.mjs',
	)
	const read = (path: string) => readFileSync(join(dir, path), 'utf8')
	const base = gitIn(dir, 'show', 'HEAD:.agents/spec/archive/README.md')
	expect(base).toContain('- **G1** (approved) After a branch merges, the archive command moves it under')
	expect(base).toMatch(/^- \*\*R2\*\* \(approved\) /m)
	expect(gitIn(dir, 'show', 'HEAD:.agents/spec/archive/changes.md')).toMatch(/^## R2$/m)
	const spec = read('.agents/spec/archive/README.md')
	expect(spec).toContain('After a branch merges and its pull request closes, the archive command moves')
	expect(spec).not.toMatch(/^- \*\*R2\*\* /m)
	expect(spec).toContain('<!-- ail sdd.from: G1, R2 -->')
	expect(read('.agents/spec/archive/changes.md')).toMatch(/^## R2$/m)
	expect(gitIn(dir, 'status', '--porcelain')).toBe('M .agents/spec/archive/README.md')
})
