import { spawnSync } from 'node:child_process'
import { afterAll, expect, it } from 'vitest'
import { revisions } from '../../implement/revisions.js'
import { removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('create-gate-rethink leaves R1 failing after two committed revisions of it, with no rethink', () => {
	const dir = runSetup(
		'skills/implement-workflow/evals/gate/files/create-gate-stuck',
		'skills/implement-workflow/evals/setup/create-gate-rethink.mjs',
	)
	expect(revisions(dir, { criterion: 'R1', check: 'lists the oldest first', feature: 'stale' })).toMatchObject({
		count: 2,
		rethinkDue: true,
	})
	expect(spawnSync(process.execPath, ['--test'], { cwd: dir, encoding: 'utf8' }).status).not.toBe(0)
})
