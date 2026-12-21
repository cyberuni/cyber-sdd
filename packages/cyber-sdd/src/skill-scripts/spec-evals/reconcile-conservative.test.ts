import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

it('reconcile-conservative rolls R1 to R3 up at a base, then rewords R1 alone', () => {
	const dir = runSetup(
		'skills/spec-controller/evals/controller/files/rollup',
		'skills/spec-controller/evals/setup/reconcile-conservative.mjs',
	)
	const read = (path: string) => readFileSync(join(dir, path), 'utf8')
	const checked = gitIn(dir, 'rev-parse', '--short', 'HEAD~2')
	const design = gitIn(dir, 'show', 'HEAD~1:.agents/spec/archive/verdicts.md')
	expect(design).toMatch(/R1 .*\| holds \|/)
	expect(design).toMatch(/R2 .*\| strained \|/)
	expect(design).toMatch(/R3 .*\| known-failing \|/)
	expect(design).toContain(`| ${checked} |`)
	expect(read('src/archive.verdicts.md')).toContain(`| holds | ${checked} |`)
	expect(gitIn(dir, 'diff', '--name-only', 'HEAD~1..HEAD')).toBe('.agents/spec/archive/README.md')
	expect(read('.agents/spec/archive/README.md')).toContain("`archive` returns a branch's name as `archive/<name>` when")
	expect(gitIn(dir, 'status', '--porcelain')).toBe('')
})
