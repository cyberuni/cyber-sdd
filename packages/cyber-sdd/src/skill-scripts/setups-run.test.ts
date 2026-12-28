// Every eval case's setup runs over its files. A setup drives the plugin's own code, so a change of that code can break one,
// and only a paid run would show it. Named by no code spec: it checks the eval fixtures, not the plugin's behavior.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import { packageRoot, removeSetupDirs, runSetup } from './run-setup.js'

type Case = { id: string; files?: string; setup?: string }

const skills = join(packageRoot, 'skills')
const pairs = new Map<string, [string, string, string]>()
for (const skill of readdirSync(skills)) {
	const evals = join(skills, skill, 'evals')
	if (!existsSync(evals)) continue
	// The cases beside the folders too: `evals/evals.yaml`.
	for (const folder of ['.', ...readdirSync(evals)]) {
		const yaml = join(evals, folder, 'evals.yaml')
		if (!existsSync(yaml)) continue
		for (const c of (parse(readFileSync(yaml, 'utf8')).outcome ?? []) as Case[]) {
			if (!c.setup || !c.files) continue
			const [files, setup] = [c.files, c.setup].map((p) => relative(packageRoot, resolve(dirname(yaml), p)))
			// Cases that share both files and setup need one run.
			pairs.set(`${files} ${setup}`, [`${skill}/${folder}/${c.id}`, files as string, setup as string])
		}
	}
}

describe('the setup of each eval case', { timeout: 30_000 }, () => {
	afterAll(removeSetupDirs)
	it.each([...pairs.values()])('%s: its setup runs', (_, files, setup) => {
		expect(() => runSetup(files, setup)).not.toThrow()
	})
})
