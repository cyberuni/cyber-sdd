import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { runSetup } from '../run-setup.js'
import { stubReply } from './eval-tools.js'

const sddRun = (): string => runSetup('skills/sdd/evals/files/stub-spike', 'skills/sdd/evals/setup/stubs.mjs')

describe('the stub workflows of the entry point evals (Q226 O346)', () => {
	it('E1: installs stub-implement and points sdd.workflows at it', () => {
		const dir = sddRun()
		const skill = readFileSync(join(dir, '.claude/skills/stub-implement/SKILL.md'), 'utf8')
		expect(skill).toContain('name: stub-implement')
		expect(skill).toContain('description: By name only')
		expect(skill).toContain('stub-reply implement')
		expect(readFileSync(join(dir, '.agents/references/sdd.workflows.md'), 'utf8')).toContain(
			'- implement: `stub-implement`',
		)
		expect(readFileSync(join(dir, '.agents/references/sdd.controllers.md'), 'utf8')).toContain('- spec: `stub-spec`')
	})
	it('E2: leaves git status clean', () => {
		const dir = sddRun()
		const status = spawnSync('git', ['status', '--porcelain', '--untracked-files=all', '--', '.agents'], {
			cwd: dir,
			encoding: 'utf8',
		})
		expect(status.stdout).toBe('')
	})
	it('E3: a call with no reply file gets the default hand-off', () => {
		const dir = sddRun()
		expect(existsSync(join(dir, '.stub/implement.md'))).toBe(false)
		expect(stubReply({ runDir: dir, controller: 'implement', args: 'stale#R1' })).toMatch(/every gate passed/)
		expect(stubReply({ runDir: dir, controller: 'nothing', args: 'x' })).toBe('stub: no canned reply')
	})
	it('E4: a reply file for the workflow is picked as a controller one is', () => {
		const dir = sddRun()
		mkdirSync(join(dir, '.stub/archive'), { recursive: true })
		writeFileSync(join(dir, '.stub/implement.md'), 'the gate failed on R2')
		writeFileSync(join(dir, '.stub/archive/implement.md'), 'archive: R1 passed')
		expect(stubReply({ runDir: dir, controller: 'implement', args: 'stale#R1' })).toBe('the gate failed on R2')
		expect(stubReply({ runDir: dir, controller: 'implement', args: 'archive#R1' })).toBe('archive: R1 passed')
	})
	it('E5: the implement evals setup installs no stub workflow', () => {
		const dir = runSetup('skills/implement/evals/files/stub-carry-verdicts', 'skills/implement/evals/setup/stubs.mjs')
		expect(existsSync(join(dir, '.claude/skills/stub-implement'))).toBe(false)
		expect(existsSync(join(dir, '.agents/references/sdd.workflows.md'))).toBe(false)
		expect(existsSync(join(dir, '.claude/skills/stub-code/SKILL.md'))).toBe(true)
	})
	it('E6: the stub-workflows setup stubs the workflow and leaves the controllers alone', () => {
		const dir = runSetup('skills/sdd/evals/files/base', 'skills/sdd/evals/setup/stub-workflows.mjs')
		expect(existsSync(join(dir, '.claude/skills/stub-implement/SKILL.md'))).toBe(true)
		expect(existsSync(join(dir, '.claude/skills/stub-code'))).toBe(false)
		expect(existsSync(join(dir, '.agents/references/sdd.controllers.md'))).toBe(false)
		expect(readFileSync(join(dir, '.agents/references/sdd.workflows.md'), 'utf8')).toContain('stub-implement')
	})
})
