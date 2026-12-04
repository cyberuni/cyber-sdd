import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const script = resolve(import.meta.dirname, '../../skills/implement/scripts/rules.mjs')

function project(files: Record<string, string>): string {
	const cwd = mkdtempSync(join(tmpdir(), 'rules-'))
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(dirname(join(cwd, path)), { recursive: true })
		writeFileSync(join(cwd, path), text)
	}
	return cwd
}

const run = (cwd: string, ...args: string[]) => {
	const r = spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' })
	return { code: r.status, out: r.stdout.trim(), err: r.stderr }
}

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
