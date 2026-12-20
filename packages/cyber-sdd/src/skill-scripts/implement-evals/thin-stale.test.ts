import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { afterAll, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

const rules = resolve(import.meta.dirname, '../../../skills/implement-workflow/scripts/rules.mjs')

/** Whether the script reports the mark row of R1 in the run folder as stale. */
function markIsStale(dir: string): boolean {
	const row = gitIn(dir, 'show', 'HEAD:.agents/spec/archive/verdicts.md')
		.split('\n')
		.find((line) => line.startsWith('| R1 | thin'))
	const recorded = row?.split('|').at(-2)?.trim() ?? ''
	const run = spawnSync(process.execPath, [rules, 'stale', '--recorded', recorded], { cwd: dir, encoding: 'utf8' })
	return JSON.parse(run.stdout).stale
}

it('thin-marked leaves a mark row that is not stale', () => {
	const dir = runSetup(
		'skills/implement-workflow/evals/files/stub-thin-stands-as-mark',
		'skills/implement-workflow/evals/setup/thin-marked.mjs',
	)
	expect(markIsStale(dir)).toBe(false)
})

it('thin-stale leaves a mark row that is stale, because R1 was reworded after it', () => {
	const dir = runSetup(
		'skills/implement-workflow/evals/files/stub-thin-stale',
		'skills/implement-workflow/evals/setup/thin-stale.mjs',
	)
	expect(gitIn(dir, 'log', '--format=%s', '-1')).toBe('reword archive R1')
	expect(markIsStale(dir)).toBe(true)
	expect(gitIn(dir, 'status', '--porcelain', '--', '.', ':!.skill-test', ':!.claude')).toBe('')
	expect(existsSync(join(dir, '.skill-test/bin/node'))).toBe(true)
})
