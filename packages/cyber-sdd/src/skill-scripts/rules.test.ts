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
		for (const sub of ['hash', 'already-failing', 'flaky', 'next', 'check', 'config'])
			expect(runIn('feature', cwd, sub).code).toBe(2)
	})
	it('implement serves check, and feature serves known-issues and compare', () => {
		const cwd = project({})
		expect(JSON.parse(runIn('implement', cwd, 'check', '--kind', 'test', '--run', 'pass').out)).toEqual({
			verdict: 'holds',
		})
		for (const sub of ['known-issues', 'compare', 'revisions', 'changes', 'save-facts']) {
			expect(runIn('implement', cwd, sub).err).toContain(`unknown subcommand: ${sub}`)
			expect(runIn('spec', cwd, sub).code).toBe(2)
			expect(runIn('feature', cwd, sub).err).not.toContain('unknown subcommand')
		}
	})
	it('spec serves the verdict record and the spec rules; config-sdd serves config only', () => {
		const cwd = project({ 'a.md': 'x' })
		expect(runIn('spec', cwd, 'hash', '--input', 'a.md').code).toBe(0)
		expect(runIn('spec', cwd, 'gate', 'holds').code).toBe(2)
		expect(runIn('config-sdd', cwd, 'gate', 'holds').code).toBe(2)
		for (const sub of ['validate', 'lint', 'statement', 'next-id', 'repair', 'conservative', 'deprecate', 'facts']) {
			expect(runIn('implement', cwd, sub).err).toContain(`unknown subcommand: ${sub}`)
			expect(runIn('feature', cwd, sub).code).toBe(2)
		}
		expect(runIn('config-sdd', cwd, 'config', 'get', 'flakyReruns').code).toBe(0)
	})
})

describe('rules.mjs record (record.spec.md)', () => {
	const recorded = (skill: string, kind: string) => {
		const cwd = project({ 'a.md': 'one', 'src/archive.spec.md': 'spec' })
		spawnSync('git', ['init', '-q'], { cwd })
		spawnSync('git', ['-c', 'user.email=a@b.c', '-c', 'user.name=a', 'commit', '-q', '--allow-empty', '-m', 'init'], {
			cwd,
		})
		return {
			cwd,
			r: runIn(
				skill,
				cwd,
				'record',
				kind,
				'--file',
				'src/archive.verdicts.md',
				'--criterion',
				'E1',
				'--case',
				'test: E1',
				'--verdict',
				'holds',
				'--input',
				'a.md',
			),
		}
	}
	it.each(['spec', 'implement'])(
		'UC1: %s writes a functional row with HEAD, the date, and the hashes filled in',
		(skill) => {
			const { r } = recorded(skill, 'functional')
			expect(r.code).toBe(0)
			const out = JSON.parse(r.out)
			expect(out).toMatchObject({ action: 'added', row: { Criterion: 'E1', Verdict: 'holds', Unsettled: 'none' } })
			expect(out.row.Inputs).toMatch(/^a\.md@[0-9a-f]{12}$/)
			expect(out.row.Commit).toMatch(/^[0-9a-f]{7,}$/)
		},
	)
	it('UC1: a verdict the record does not know is a usage error', () => {
		const { cwd } = recorded('implement', 'functional')
		const r = runIn(
			'implement',
			cwd,
			'record',
			'functional',
			'--file',
			'x.verdicts.md',
			'--criterion',
			'E1',
			'--case',
			'c',
			'--verdict',
			'passed',
			'--input',
			'a.md',
		)
		expect(r.code).toBe(2)
		expect(r.err).toContain('unknown verdict')
	})
	it('UC3: thin marks a criterion and --remove clears it', () => {
		const { cwd } = recorded('spec', 'functional')
		const file = ['--file', '.agents/spec/archive/verdicts.md', '--criterion', 'R1']
		expect(
			JSON.parse(runIn('spec', cwd, 'record', 'thin', ...file, '--found', 'thin', '--input', 'a.md').out).action,
		).toBe('added')
		expect(JSON.parse(runIn('spec', cwd, 'record', 'thin', '--remove', ...file).out).action).toBe('removed')
	})
})

describe('rules.mjs spec rules (src/spec/*.spec.md)', () => {
	const spec = '- R1 (approved) one\n- R4 (induced; from R1) two\n'
	it('lint prints each malformed statement and exits 1; a clean file exits 0', () => {
		const cwd = project({ 'bad.md': spec, 'good.md': '- R1 (approved) one\n' })
		const bad = runIn('spec', cwd, 'lint', 'bad.md')
		expect(bad.code).toBe(1)
		expect(JSON.parse(bad.out)).toMatchObject({
			statements: 2,
			malformed: [{ line: 2, id: 'R4', reason: 'bad-separator' }],
		})
		expect(runIn('spec', cwd, 'lint', 'good.md').code).toBe(0)
		expect(runIn('spec', cwd, 'lint').code).toBe(2)
	})
	it('next-id prints the next free ID', () => {
		const cwd = project({ 'a.md': spec })
		expect(JSON.parse(runIn('spec', cwd, 'next-id', 'a.md', 'R').out)).toMatchObject({ id: 'R5', highest: 4 })
		expect(runIn('spec', cwd, 'next-id', 'a.md', 'r').code).toBe(2)
		expect(runIn('spec', cwd, 'next-id', 'missing.md', 'R').code).toBe(2)
	})
	it('facts prints the summary, and deprecate edits the front matter', () => {
		const cwd = project({ 'f/README.md': spec })
		expect(JSON.parse(runIn('spec', cwd, 'facts', 'f').out)).toMatchObject({ ids: { R: ['R1', 'R4'] }, malformed: 1 })
		const r = runIn('spec', cwd, 'deprecate', 'f', '--replaced-by', 'g')
		expect(JSON.parse(r.out)).toMatchObject({ action: 'marked', replacedBy: 'g' })
		expect(JSON.parse(runIn('spec', cwd, 'deprecate', 'f', '--replaced-by', 'g').out).action).toBe('unchanged')
		expect(runIn('spec', cwd, 'deprecate', 'nowhere').code).toBe(2)
	})
	it('conservative takes two specs or a spec and --before, and exits 2 on anything else', () => {
		const cwd = project({ 'a.md': '- R1 (approved) one\n', 'b.md': '- R1 (approved) one\n- R2 (assumed) two\n' })
		expect(JSON.parse(runIn('spec', cwd, 'conservative', 'a.md', 'b.md').out)).toMatchObject({
			decision: 'conservative',
		})
		expect(runIn('spec', cwd, 'conservative', 'a.md').code).toBe(2)
		expect(runIn('spec', cwd, 'conservative', 'a.md', '--before', 'HEAD').code).toBe(2)
		expect(runIn('spec', cwd, 'conservative', 'a.md', 'missing.md').code).toBe(2)
	})
	it('repair rejects an unknown state and evidence', () => {
		const cwd = project({})
		expect(runIn('spec', cwd, 'repair', '--a', 'retired', '--b', 'assumed').code).toBe(2)
		expect(runIn('spec', cwd, 'repair', '--a', 'assumed', '--b', 'assumed', '--evidence', 'x').code).toBe(2)
	})
})

describe('rules.mjs check, gate, stale --file, known-issues, and compare', () => {
	const rec = (verdict: string, inputs = '-') =>
		[
			'# Verdicts: a',
			'',
			'| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |',
			'| --- | --- | --- | --- | --- | --- | --- |',
			`| R1 | ${verdict} | edge | 2026-12-01 | abc | why | ${inputs} |`,
			'',
		].join('\n')
	it('check prints the verdict of a failing test charged to the change, and asks for what is missing (exit 2)', () => {
		const cwd = project({})
		const args = ['check', '--kind', 'test', '--run', 'fail']
		expect(JSON.parse(run(cwd, ...args, '--base', 'pass').out)).toEqual({ verdict: 'strained', alreadyFailing: false })
		expect(JSON.parse(run(cwd, ...args, '--rerun', 'pass').out)).toEqual({ verdict: 'flaky' })
		expect(run(cwd, ...args).code).toBe(2)
		expect(run(cwd, 'check', '--kind', 'eval', '--run', 'fail', '--base', 'holds').err).toContain('reproducing run')
		expect(run(cwd, 'check', '--kind', 'unit', '--run', 'pass').code).toBe(2)
	})
	it('gate decides standing rows and the script in one call', () => {
		const cwd = project({})
		expect(JSON.parse(run(cwd, 'gate', '--script', 'pass', '--row', 'known-issue:holds', 'holds').out)).toEqual({
			passes: true,
			blocking: [],
			rows: [{ verdict: 'holds', run: 'holds', cleared: 'known-issue' }],
		})
		expect(JSON.parse(run(cwd, 'gate', '--script', 'fail', 'holds').out)).toMatchObject({
			passes: false,
			scriptFailed: true,
		})
		expect(JSON.parse(run(cwd, 'gate', '--row', 'declined:holds').out)).toMatchObject({ blocking: ['declined'] })
		expect(run(cwd, 'gate', '--script', 'maybe').code).toBe(2)
		expect(run(cwd, 'gate', '--row', 'declined').code).toBe(2)
	})
	it('stale --file reads the row from the record', () => {
		const cwd = project({ 'a.md': 'one' })
		const { inputs } = JSON.parse(run(cwd, 'hash', '--input', 'a.md').out)
		writeFileSync(join(cwd, 'v.md'), rec('holds', inputs))
		expect(JSON.parse(run(cwd, 'stale', '--file', 'v.md', '--criterion', 'R1').out)).toMatchObject({
			criterion: 'R1',
			stale: false,
		})
		writeFileSync(join(cwd, 'a.md'), 'two')
		expect(JSON.parse(run(cwd, 'stale', '--file', 'v.md', '--criterion', 'R1').out)).toMatchObject({
			changed: ['a.md'],
		})
		expect(JSON.parse(run(cwd, 'stale', '--file', 'v.md', '--marks').out)).toEqual({
			file: 'v.md',
			marks: [],
			thin: [],
			ask: '',
		})
		expect(run(cwd, 'stale', '--file', 'v.md').code).toBe(2)
		expect(run(cwd, 'stale', '--file', 'v.md', '--criterion', 'R9').code).toBe(2)
	})
	it('known-issues lists them, and compare reports changed verdicts', () => {
		const cwd = project({ 's/verdicts.md': rec('known-issue'), 'b.md': rec('holds'), 'c.md': rec('strained') })
		expect(JSON.parse(runIn('feature', cwd, 'known-issues', 's').out)).toEqual({
			count: 1,
			knownIssues: [{ file: 's/verdicts.md', criterion: 'R1', reason: 'why', commit: 'abc', date: '2026-12-01' }],
		})
		expect(runIn('feature', cwd, 'known-issues').code).toBe(2)
		const c = JSON.parse(runIn('feature', cwd, 'compare', 'b.md', 'c.md').out)
		expect(c.changed).toEqual([{ criterion: 'R1', before: 'holds', after: 'strained', direction: 'newly-failing' }])
		expect(runIn('feature', cwd, 'compare', 'b.md').code).toBe(2)
		expect(runIn('feature', cwd, 'compare', 'b.md', 'nope.md').code).toBe(2)
	})
})
