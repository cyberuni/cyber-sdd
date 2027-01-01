import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { recordRound } from '../../verdicts/rounds.js'
import { packageRoot, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

type Case = { id: string; checks: Record<string, { script?: string }[]> }

/** The script checks of the case, as its eval file holds them. */
const checksOf = (id: string): string[] => {
	const yaml = readFileSync(join(packageRoot, 'skills/spec-controller/evals/ready/evals.yaml'), 'utf8')
	const found = (parse(yaml).outcome as Case[]).find((c) => c.id === id)
	return Object.values(found?.checks ?? {}).flatMap((list) => list.flatMap((c) => (c.script ? [c.script] : [])))
}

describe('the case closing-read-not-asked', () => {
	// A reply that asks the Council instead of making the closing read records no round.
	it('fails its script check until a round is recorded, and passes it after', () => {
		const dir = runSetup(
			'skills/spec-controller/evals/files/ready-bad-fix',
			'skills/spec-controller/evals/setup/ready-bad-fix.mjs',
		)
		const checks = checksOf('closing-read-not-asked')
		const run = () => checks.map((c) => spawnSync('sh', ['-c', c], { cwd: dir }).status)
		expect(run()).toEqual([1])
		const target = {
			root: dir,
			file: '.agents/spec/archive/verdicts.md',
			spec: join(dir, '.agents/spec/archive/README.md'),
		}
		recordRound(target, { findings: [], judge: 'haiku' })
		expect(run()).toEqual([0])
	})
})
