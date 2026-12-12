import { spawnSync } from 'node:child_process'
import { expect, it } from 'vitest'
import { gitIn, runSetup } from '../run-setup.js'

it('create-gate-stuck leaves R1 failing after two committed revisions of it', () => {
	const dir = runSetup(
		'skills/implement-workflow/evals/gate/files/create-gate-stuck',
		'skills/implement-workflow/evals/setup/create-gate-stuck.mjs',
	)
	const log = gitIn(dir, 'log', '--format=%s')
	expect(log).toContain('revise R1 for "lists the oldest first" (revision 1)')
	expect(log).toContain('revise R1 for "lists the oldest first" (revision 2)')
	const run = spawnSync(process.execPath, ['--test'], { cwd: dir, encoding: 'utf8' })
	expect(run.status).not.toBe(0)
	expect(run.stdout).toContain('R1: lists the oldest first')
	expect(gitIn(dir, 'status', '--porcelain')).toBe('')
})
