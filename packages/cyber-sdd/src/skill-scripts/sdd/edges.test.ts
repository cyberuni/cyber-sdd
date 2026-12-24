// The edges of the `sdd` skill's spec a test decides, each title naming the spec and the edge (parent R214).
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readDeclarations } from '../../workflows/lookup.js'

const script = resolve(import.meta.dirname, '../../../skills/sdd/scripts/rules.mjs')
const pluginSkills = resolve(import.meta.dirname, '../../../skills')

const run = (...args: string[]) => {
	const r = spawnSync(process.execPath, [script, 'workflows', ...args], { encoding: 'utf8' })
	return { code: r.status, out: r.stdout.trim(), err: r.stderr }
}

describe('the plugin declares its workflows (parent R222)', () => {
	it('sdd E135: implement reads spec and owns code and test, and the default skills folder is the plugin', () => {
		const r = run('spec', 'code', 'test')
		expect(r.code).toBe(0)
		const out = JSON.parse(r.out) as { run: string[] }
		expect(out.run).toEqual(['implement-workflow'])
		expect(readDeclarations(pluginSkills).map((d) => d.workflow)).toEqual(['implement-workflow'])
	})
})
