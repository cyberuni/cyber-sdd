import { afterAll, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('ready-known-value commits R2 with the prefix, and leaves R10 naming it as the change', () => {
	const dir = runSetup(
		'skills/spec-controller/evals/files/ready-loose-goal',
		'skills/spec-controller/evals/setup/ready-known-value.mjs',
	)
	expect(gitIn(dir, 'show', 'HEAD:.agents/spec/archive/README.md')).toMatch(/\*\*R2\*\*.*`archive\/<name>`/)
	const diff = gitIn(dir, 'diff', '-U0')
		.split('\n')
		.filter((l) => /^\+[^+]/.test(l))
	expect(diff).toEqual([expect.stringMatching(/\*\*R10\*\*.*`archive\/<name>`/)])
})
