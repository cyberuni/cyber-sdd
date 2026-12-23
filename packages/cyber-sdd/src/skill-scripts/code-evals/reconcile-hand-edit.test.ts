import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('reconcile-hand-edit leaves the hand edit uncommitted: E3 removed and E5 added, the record untouched', () => {
	const dir = runSetup(
		'skills/code-controller/evals/files/write-record-removal',
		'skills/code-controller/evals/setup/reconcile-hand-edit.mjs',
	)
	const spec = readFileSync(join(dir, 'src/archive.spec.md'), 'utf8')
	expect(spec).not.toMatch(/^- \*\*E3\*\* /m)
	expect(spec).not.toContain('E3: it is archived')
	expect(spec).toMatch(/^- \*\*E5\*\* \(approved\) /m)
	expect(spec).toContain('sdd.from: archive#R4, E3')
	expect(gitIn(dir, 'status', '--porcelain')).toBe('M src/archive.spec.md')
	expect(gitIn(dir, 'show', 'HEAD:src/archive.spec.md')).toMatch(/^- \*\*E3\*\* \(directed\) /m)
	// The edit is not yet recorded, so the record check fails until the Reconcile records it.
	const validate = spawnSync(
		process.execPath,
		[join(process.cwd(), 'skills/code-controller/scripts/rules.mjs'), 'validate', 'src/archive.spec.md'],
		{ cwd: dir, encoding: 'utf8' },
	)
	expect(validate.status).toBe(1)
	expect(validate.stdout).toContain('E5 has no entry')
})
