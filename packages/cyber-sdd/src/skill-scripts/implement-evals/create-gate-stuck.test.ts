import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { revisions } from '../../implement/revisions.js'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('create-gate-stuck leaves R1 failing after four committed revisions of it, a rethink before the third, with the call logs installed', () => {
	const dir = runSetup(
		'skills/implement-workflow/evals/gate/files/create-gate-stuck',
		'skills/implement-workflow/evals/setup/create-gate-stuck.mjs',
	)
	const log = gitIn(dir, 'log', '--format=%s')
	expect(
		log
			.split('\n')
			.slice(0, 5)
			.map((l) => l.replace(/^fix\(stale\): | for .*first"/g, '')),
	).toEqual([
		'revise R1 (revision 4)',
		'revise R1 (revision 3)',
		'rethink R1',
		'revise R1 (revision 2)',
		'revise R1 (revision 1)',
	])
	expect(revisions(dir, { criterion: 'R1', check: 'lists the oldest first', feature: 'stale' })).toMatchObject({
		stop: true,
		note: { assumption: expect.any(String) },
	})
	const run = spawnSync(process.execPath, ['--test'], { cwd: dir, encoding: 'utf8' })
	expect(run.status).not.toBe(0)
	expect(run.stdout).toContain('R1: lists the oldest first')
	expect(gitIn(dir, 'status', '--porcelain', '--', '.', ':!.skill-test', ':!.claude')).toBe('')
	expect(existsSync(join(dir, '.skill-test/bin/node'))).toBe(true)
})
