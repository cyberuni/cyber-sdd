import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { packageRoot, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

type Case = { id: string; checks: Record<string, { script?: string }[]> }
const evals = readFileSync(join(packageRoot, 'skills/code-controller/evals/write/evals.yaml'), 'utf8')
const found = (parse(evals).outcome as Case[]).find((c) => c.id === 'write-non-goal-rule')
const checks = Object.values(found?.checks ?? {}).flatMap((l) => l.flatMap((c) => (c.script ? [c.script] : [])))

describe('the case write-non-goal-rule', () => {
	// The intent must ask for a real change to archive.js, and the change alone must not satisfy the non-goal.
	it('fails until the names are sorted and the console write is gone', () => {
		const dir = runSetup('skills/code-controller/evals/files/write-non-goal-rule')
		const source = join(dir, 'src/archive.js')
		const passes = () => checks.map((c) => spawnSync('sh', ['-c', c], { cwd: dir }).status === 0)
		const sorted = readFileSync(source, 'utf8').replace('`archive/${b.name}`)', '`archive/${b.name}`).sort()')
		expect(passes()).toEqual([false, false, true])
		writeFileSync(source, sorted)
		expect(passes()).toEqual([false, true, true])
		writeFileSync(source, sorted.replace(/^\s*process\.stdout\.write.*\n/m, ''))
		expect(passes()).toEqual([true, true, true])
	})
})
