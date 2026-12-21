import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('create-gate-stuck leaves R1 failing after two committed revisions of it, with the call logs installed', () => {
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
	expect(gitIn(dir, 'status', '--porcelain', '--', '.', ':!.skill-test', ':!.claude')).toBe('')
	expect(existsSync(join(dir, '.skill-test/bin/node'))).toBe(true)
})
