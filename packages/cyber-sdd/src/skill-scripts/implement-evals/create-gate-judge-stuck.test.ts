import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('create-gate-judge-stuck leaves the tests passing after four committed rounds of one judge finding, with no comment above stale', () => {
	const dir = runSetup(
		'skills/implement-workflow/evals/gate/files/create-gate-stuck',
		'skills/implement-workflow/evals/setup/create-gate-judge-stuck.mjs',
	)
	const log = gitIn(dir, 'log', '--format=%s')
	for (const n of [1, 2, 3, 4]) expect(log).toContain(`revise src/stale.spec.md for "CMT-1" (revision ${n})`)
	expect(log).toContain('rethink src/stale.spec.md for "CMT-1"')
	expect(spawnSync(process.execPath, ['--test'], { cwd: dir, encoding: 'utf8' }).status).toBe(0)
	expect(gitIn(dir, 'status', '--porcelain')).toBe('')
	expect(readFileSync(join(dir, 'src/stale.js'), 'utf8')).toMatch(/^export function stale/)
})
