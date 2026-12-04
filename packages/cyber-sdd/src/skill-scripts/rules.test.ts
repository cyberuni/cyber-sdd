import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const scriptOf = (skill: string) => resolve(import.meta.dirname, `../../skills/${skill}/scripts/rules.mjs`)

function project(files: Record<string, string>): string {
	const cwd = mkdtempSync(join(tmpdir(), 'rules-'))
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(dirname(join(cwd, path)), { recursive: true })
		writeFileSync(join(cwd, path), text)
	}
	return cwd
}

const runIn = (skill: string, cwd: string, ...args: string[]) => {
	const r = spawnSync(process.execPath, [scriptOf(skill), ...args], { cwd, encoding: 'utf8' })
	return { code: r.status, out: r.stdout.trim(), err: r.stderr }
}
const run = (cwd: string, ...args: string[]) => runIn('implement', cwd, ...args)

describe('rules.mjs hash and stale (R196)', () => {
	it('E1: hash prints the Inputs cell for each input', () => {
		const cwd = project({ 'a.md': 'one', 'src/b.ts': 'two' })
		const r = run(cwd, 'hash', '--input', 'a.md', '--input', 'src/b.ts', '--input', 'gone.md')
		expect(r.code).toBe(0)
		expect(JSON.parse(r.out).inputs).toMatch(/^a\.md@[0-9a-f]{12}; src\/b\.ts@[0-9a-f]{12}; gone\.md@missing$/)
	})
	it('E4: stale reports a row standing while its recorded hashes match', () => {
		const cwd = project({ 'a.md': 'one' })
		const { inputs } = JSON.parse(run(cwd, 'hash', '--input', 'a.md').out)
		expect(JSON.parse(run(cwd, 'stale', '--recorded', inputs).out)).toEqual({
			stale: false,
			unknown: false,
			changed: [],
		})
	})
	it('E6: stale names the input that changed since the row was recorded', () => {
		const cwd = project({ 'a.md': 'one', 'b.md': 'two' })
		const { inputs } = JSON.parse(run(cwd, 'hash', '--input', 'a.md', '--input', 'b.md').out)
		writeFileSync(join(cwd, 'b.md'), 'changed')
		expect(JSON.parse(run(cwd, 'stale', '--recorded', inputs).out)).toEqual({
			stale: true,
			unknown: false,
			changed: ['b.md'],
		})
	})
	it('E5: a row with no hashes, or only the commit an older row recorded, is stale and unknown', () => {
		const cwd = project({})
		const unknown = { stale: true, unknown: true, changed: [] }
		expect(JSON.parse(run(cwd, 'stale', '--recorded', '-').out)).toEqual(unknown)
		expect(JSON.parse(run(cwd, 'stale', '--recorded', 'none').out)).toEqual(unknown)
		expect(JSON.parse(run(cwd, 'stale', '--commit', 'abc1234').out)).toEqual(unknown)
	})
	it('E7: a malformed Inputs cell fails (exit 1) instead of reading as a standing row', () => {
		const r = run(project({}), 'stale', '--recorded', 'a.md@zz')
		expect(r.code).toBe(1)
		expect(r.err).toContain('malformed input hash')
	})
	it('stale with nothing to read is a usage error', () => {
		expect(run(project({}), 'stale').code).toBe(2)
		expect(run(project({}), 'hash').code).toBe(2)
	})
})

describe('each skill script serves only the subcommands its skill calls (R202)', () => {
	it('implement serves roll-up; feature does not, and fails with the usage error', () => {
		const cwd = project({})
		expect(JSON.parse(runIn('implement', cwd, 'roll-up', 'holds', 'strained').out).verdict).toBe('strained')
		const r = runIn('feature', cwd, 'roll-up', 'holds')
		expect(r.code).toBe(2)
		expect(r.err).toContain('unknown subcommand: roll-up')
	})
	it('feature serves gate and stale only', () => {
		const cwd = project({})
		expect(JSON.parse(runIn('feature', cwd, 'gate', 'holds', 'flaky').out)).toEqual({
			passes: false,
			blocking: ['flaky'],
		})
		expect(runIn('feature', cwd, 'stale', '--recorded', '-').code).toBe(0)
		for (const sub of ['hash', 'already-failing', 'flaky', 'next', 'config'])
			expect(runIn('feature', cwd, sub).code).toBe(2)
	})
	it('spec serves hash and stale only; config-sdd serves config only', () => {
		const cwd = project({ 'a.md': 'x' })
		expect(runIn('spec', cwd, 'hash', '--input', 'a.md').code).toBe(0)
		expect(runIn('spec', cwd, 'gate', 'holds').code).toBe(2)
		expect(runIn('config-sdd', cwd, 'gate', 'holds').code).toBe(2)
		expect(runIn('config-sdd', cwd, 'config', 'get', 'flakyReruns').code).toBe(0)
	})
})
