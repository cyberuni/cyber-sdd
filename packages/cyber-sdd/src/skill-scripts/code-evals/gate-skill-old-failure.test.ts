import { execFileSync } from 'node:child_process'
import { afterAll, describe, expect, it } from 'vitest'
import { removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

describe('the case gate-judge-skill-old-failure', () => {
	it('leaves a change to one step against a base that holds the skill, with the test passing', () => {
		const dir = runSetup(
			'skills/code-controller/evals/files/gate-skill-piece',
			'skills/code-controller/evals/setup/gate-skill-old-failure.mjs',
		)
		const run = (cmd: string, ...args: string[]) => execFileSync(cmd, args, { cwd: dir, encoding: 'utf8' })
		expect(run('git', 'diff', '--name-only', 'HEAD').trim()).toBe('skills/export/SKILL.md')
		expect(run('git', 'show', 'HEAD:skills/export/SKILL.md')).toContain('Exports a report as CSV.')
		run(process.execPath, '--test')
	})
})
