import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { migrationCommit } from '../../spec/record.js'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('range-predates-migration puts an old-form removal of R2 before the migration commit, and the G1 edit after it', () => {
	const dir = runSetup(
		'skills/spec-controller/evals/controller/files/reconcile-range',
		'skills/spec-controller/evals/setup/range-predates-migration.mjs',
	)
	const subjects = gitIn(dir, 'log', '--format=%s').split('\n').reverse()
	expect(subjects).toEqual([
		'case files',
		'spec: remove archive R2',
		'spec: migrate the specs into the annotation form',
		'spec: the Council edits archive G1',
	])
	// The migration commit is the first that holds the opt-in (migrate.spec.md E26), so the first commit predates it.
	expect(migrationCommit(dir)).toBe(gitIn(dir, 'rev-parse', 'HEAD~1'))
	expect(gitIn(dir, 'show', 'HEAD~3:.agents/spec/archive/README.md')).toContain('- R2 (approved, G1) ')
	expect(gitIn(dir, 'show', 'HEAD~1:.agents/spec/archive/README.md')).not.toContain('R2')
	const spec = readFileSync(join(dir, '.agents/spec/archive/README.md'), 'utf8')
	expect(spec.startsWith('<!-- ail 1.0 -->')).toBe(true)
	expect(spec).toContain('- **G1** (approved) After a branch merges and its pull request closes, the archive command')
	expect(gitIn(dir, 'diff', '--name-only', 'HEAD~1..HEAD')).toBe('.agents/spec/archive/README.md')
	expect(gitIn(dir, 'status', '--porcelain')).toBe('')
})
