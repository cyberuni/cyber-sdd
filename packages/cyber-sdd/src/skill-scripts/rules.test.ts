import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

// Temp dirs made by these tests; removed once the file's tests are done.
const tempDirs: string[] = []
const makeTemp = (prefix: string): string => {
	const dir = mkdtempSync(join(tmpdir(), prefix))
	tempDirs.push(dir)
	return dir
}
afterAll(() => {
	for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true })
})

const folderOf: Record<string, string> = {
	implement: 'implement-workflow',
	spec: 'spec-controller',
	code: 'code-controller',
}
const scriptOf = (skill: string) =>
	resolve(import.meta.dirname, `../../skills/${folderOf[skill] ?? skill}/scripts/rules.mjs`)

function project(files: Record<string, string>): string {
	const cwd = makeTemp('rules-')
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
const run = (cwd: string, ...args: string[]) => runIn('code', cwd, ...args)

describe('rules.mjs hash and stale (project-spec#R196)', () => {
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
	it('a spec command given too little names every input it takes', () => {
		const r = runIn('spec', project({}), 'create')
		expect(r.code).toBe(2)
		expect(r.err).toContain('create takes the spec file')
		expect(r.err).toContain('usage: rules.mjs create <spec file> --section <heading>')
		expect(runIn('spec', project({}), 'create', '--help').err).toContain('--state <s> --text <t>')
	})
	it('stale with nothing to read is a usage error', () => {
		expect(run(project({}), 'stale').code).toBe(2)
		expect(run(project({}), 'hash').code).toBe(2)
	})
})

// Each case spawns a node process per subcommand in series; under a loaded CI runner
// that exceeds vitest's 5s default though it takes about 1.5s alone.
describe('each skill script serves only the subcommands its skill calls (project-spec#R202)', {
	timeout: 30_000,
}, () => {
	it('code serves roll-up; implement does not, and fails with the usage error', () => {
		const cwd = project({})
		expect(JSON.parse(runIn('code', cwd, 'roll-up', 'holds', 'strained').out).verdict).toBe('strained')
		const r = runIn('implement', cwd, 'roll-up', 'holds')
		expect(r.code).toBe(2)
		expect(r.err).toContain('unknown subcommand: roll-up')
	})
	it('implement serves gate and stale, and none of the code rules', () => {
		const cwd = project({})
		expect(JSON.parse(runIn('implement', cwd, 'gate', '--spec', '.', 'holds', 'flaky').out)).toEqual({
			passes: false,
			blocking: ['flaky'],
		})
		expect(runIn('implement', cwd, 'stale', '--recorded', '-').code).toBe(0)
		for (const sub of ['hash', 'already-failing', 'flaky', 'next', 'verdict', 'config'])
			expect(runIn('implement', cwd, sub).code).toBe(2)
	})
	it('code serves check; implement serves compare, leftovers, revisions, and edits; sdd serves known-issues, changes, save-facts, and workflows', () => {
		const cwd = project({})
		expect(JSON.parse(runIn('code', cwd, 'verdict', '--kind', 'test', '--run', 'pass').out)).toEqual({
			verdict: 'holds',
			next: expect.stringContaining('gate --file'),
		})
		for (const sub of ['known-issues', 'compare', 'revisions', 'edits', 'changes', 'save-facts', 'workflows']) {
			expect(runIn('code', cwd, sub).err).toContain(`unknown subcommand: ${sub}`)
			expect(runIn('spec', cwd, sub).code).toBe(2)
		}
		for (const sub of ['compare', 'leftovers', 'revisions', 'edits']) {
			expect(runIn('implement', cwd, sub).err).not.toContain('unknown subcommand')
			expect(runIn('sdd', cwd, sub).err).toContain(`unknown subcommand: ${sub}`)
		}
		for (const sub of ['known-issues', 'changes', 'save-facts', 'workflows']) {
			expect(runIn('sdd', cwd, sub).err).not.toContain('unknown subcommand')
			expect(runIn('implement', cwd, sub).err).toContain(`unknown subcommand: ${sub}`)
		}
		expect(runIn('sdd', cwd, 'stale', '--recorded', '-').code).toBe(0)
		expect(runIn('sdd', cwd, 'gate', 'holds').code).toBe(2)
	})
	it('code serves uncovered, and no other skill does', () => {
		const cwd = project({ 'package.json': '{}' })
		const r = runIn('code', cwd, 'uncovered', 'gone.spec.md', '--base', 'none')
		expect(r.code).toBe(2)
		expect(r.err).toContain('no code spec at')
		expect(runIn('code', cwd, 'uncovered', 'gone.spec.md').err).toContain('--base is required once')
		for (const skill of ['spec', 'implement', 'sdd'])
			expect(runIn(skill, cwd, 'uncovered').err).toContain('unknown subcommand: uncovered')
	})
	it('spec serves the verdict record and the spec rules; config-sdd serves config only', () => {
		const cwd = project({ 'a.md': 'x' })
		expect(runIn('spec', cwd, 'hash', '--input', 'a.md').code).toBe(0)
		expect(runIn('spec', cwd, 'gate', 'holds').code).toBe(2)
		expect(runIn('config-sdd', cwd, 'gate', 'holds').code).toBe(2)
		for (const sub of ['lint', 'statement', 'next-id', 'repair', 'conservative', 'deprecate', 'facts']) {
			expect(runIn('code', cwd, sub).err).toContain(`unknown subcommand: ${sub}`)
			expect(runIn('implement', cwd, sub).code).toBe(2)
		}
		// code runs check for V12 after it derives tests (code-controller.spec.md E116, Q222 O335)
		expect(runIn('code', cwd, 'check').err).not.toContain('unknown subcommand')
		expect(runIn('implement', cwd, 'check').code).toBe(2)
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
	it.each(['spec', 'code'])('UC1: %s writes a code row with HEAD, the date, and the hashes filled in', (skill) => {
		const { r } = recorded(skill, 'code')
		expect(r.code).toBe(0)
		const out = JSON.parse(r.out)
		expect(out).toMatchObject({ action: 'added', row: { Criterion: 'E1', Verdict: 'holds', Unsettled: 'none' } })
		expect(out.row.Inputs).toMatch(/^a\.md@[0-9a-f]{12}$/)
		expect(out.row.Commit).toMatch(/^[0-9a-f]{7,}$/)
	})
	it('UC1: a verdict the record does not know is a usage error', () => {
		const { cwd } = recorded('code', 'code')
		const r = runIn(
			'code',
			cwd,
			'record',
			'code',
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
		const { cwd } = recorded('spec', 'code')
		const file = ['--file', '.agents/spec/archive/verdicts.md', '--criterion', 'R1']
		expect(
			JSON.parse(runIn('spec', cwd, 'record', 'thin', ...file, '--found', 'thin', '--input', 'a.md').out).action,
		).toBe('added')
		expect(JSON.parse(runIn('spec', cwd, 'record', 'thin', '--remove', ...file).out).action).toBe('removed')
	})
})

describe('rules.mjs ready, record ready, and stale --ready (ready.spec.md, record.spec.md, read.spec.md)', {
	timeout: 30_000,
}, () => {
	const SPEC = [
		'<!-- ail 1.0 -->',
		'# Archive',
		'',
		'Merged branches move out of the way.',
		'',
		'## What',
		'',
		'Branches pile up.',
		'',
		'## Goals',
		'',
		'Merged branches no longer clutter the list.',
		'',
		'## Non-goals',
		'',
		'Deleting a branch.',
		'',
		'## Actors',
		'',
		'The developer.',
		'',
		'## Use cases',
		'',
		'### **UC1** — Archive a branch (A1)',
		'',
		'- Trigger (decided) a branch merges.\n  <!-- ail -->',
		'- Entry points (assumed) the archive command (primary).\n  <!-- ail -->',
		'- Inputs (assumed) the branch.\n  <!-- ail -->',
		'- Success (decided) the branch is archived.\n  <!-- ail -->',
		'- Extensions: none yet.',
		'',
		'## Criteria',
		'',
		'### UC1',
		'',
		'- **R1** (decided) a merged branch is archived.\n  <!-- ail -->',
		'',
		'## Open questions',
		'',
		'- None open.',
		'',
		'## References',
		'',
		'Research: skipped, a small change.',
		'',
	].join('\n')
	const CHANGES = `# Changes\n\n${['UC1', 'R1'].map((i) => `## ${i}\n\nRecord: (decided)\n`).join('\n')}`
	const setup = (text = SPEC) => {
		const cwd = project({ '.agents/spec/archive/README.md': text, '.agents/spec/archive/changes.md': CHANGES })
		spawnSync('git', ['init', '-q'], { cwd })
		spawnSync('git', ['add', '-A'], { cwd })
		spawnSync('git', ['-c', 'user.email=a@b.c', '-c', 'user.name=a', 'commit', '-q', '--allow-empty', '-m', 'i'], {
			cwd,
		})
		return cwd
	}
	const record = ['--file', '.agents/spec/archive/verdicts.md', '--spec', '.agents/spec/archive']
	it('ready prints ready and exits 0, or the reasons and exits 1; spec serves it and code does not', () => {
		const cwd = setup()
		expect(JSON.parse(runIn('spec', cwd, 'ready', '.agents/spec/archive').out)).toMatchObject({ ready: true })
		const open = setup(SPEC.replace('- None open.', '- Q1: G1 conflicts with the settled R1.'))
		const r = runIn('spec', open, 'ready', '.agents/spec/archive', '--sections', 'Criteria')
		expect(r.code).toBe(1)
		expect(JSON.parse(r.out).reasons[0]).toMatchObject({ check: 'V9' })
		expect(runIn('code', cwd, 'ready', '.agents/spec/archive').err).toContain('unknown subcommand: ready')
	})
	it('record ready writes the row only for a ready spec a reader has read, and stale --ready reads it until the spec changes', () => {
		const open = setup(SPEC.replace('- None open.', '- Q1: which?'))
		const refused = runIn('spec', open, 'record', 'ready', ...record, '--judge', 'haiku')
		expect(refused.code).toBe(1)
		expect(JSON.parse(refused.out)).toMatchObject({ recorded: false, ready: false })
		const cwd = setup()
		const stale = () => JSON.parse(runIn('sdd', cwd, 'stale', '--ready', ...record).out)
		expect(stale()).toMatchObject({ recorded: false, stale: true })
		expect(runIn('spec', cwd, 'record', 'ready', ...record).code).toBe(2)
		expect(runIn('spec', cwd, 'record', 'ready', ...record, '--judge', 'self-judged').code).toBe(2)
		expect(runIn('spec', cwd, 'record', 'ready', ...record, '--self-judged').code).toBe(2)
		expect(stale()).toMatchObject({ recorded: false })
		expect(runIn('spec', cwd, 'record', 'ready', ...record, '--judge', 'haiku').err).toContain('no round')
		expect(runIn('spec', cwd, 'record', 'round', ...record, '--none', '--judge', 'haiku').code).toBe(0)
		const uncalled = runIn('spec', cwd, 'record', 'ready', ...record, '--judge', 'haiku')
		expect(uncalled.code).not.toBe(0)
		expect(uncalled.err).toContain('independent reader is called for')
		expect(runIn('spec', cwd, 'record', 'reader', ...record, '--reader', 'haiku').code).toBe(0)
		const written = JSON.parse(
			runIn('spec', cwd, 'record', 'ready', ...record, '--sections', 'Criteria', '--judge', 'haiku').out,
		)
		expect(written).toMatchObject({
			action: 'added',
			row: { Spec: 'README.md', Sections: 'Criteria', Judge: 'haiku' },
		})
		expect(stale()).toMatchObject({ recorded: true, judged: true, stale: false })
		const edit = (from: string, to: string) =>
			writeFileSync(join(cwd, '.agents/spec/archive/README.md'), SPEC.replace(from, to))
		const again = () => {
			expect(runIn('spec', cwd, 'record', 'round', ...record, '--none', '--judge', 'haiku').code).toBe(0)
			return runIn('spec', cwd, 'record', 'ready', ...record, '--judge', 'haiku')
		}
		edit('is archived', 'is archived at once')
		expect(stale()).toMatchObject({ recorded: true, stale: true })
		// a changed criterion calls for no new reader; a changed goal does
		expect(again().code).toBe(0)
		edit('no longer clutter the list', 'leave the list')
		expect(again().err).toContain('independent reader is called for')
	})
})

describe('rules.mjs spec rules (src/spec/*.spec.md)', () => {
	const spec = '<!-- ail 1.0 -->\n- **R1** (approved) one\n  <!-- ail -->\n- **R4** (derived; from R1) two\n'
	it('lint prints each malformed statement and exits 1; a clean file exits 0', () => {
		const cwd = project({ 'bad.md': spec, 'good.md': '<!-- ail 1.0 -->\n- **R1** (approved) one\n  <!-- ail -->\n' })
		const bad = runIn('spec', cwd, 'lint', 'bad.md')
		expect(bad.code).toBe(1)
		expect(JSON.parse(bad.out)).toMatchObject({
			statements: 2,
			malformed: [{ line: 4, id: 'R4', reason: 'bad-separator' }],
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
		const cwd = project({
			'a.md': '- **R1** (approved) one\n  <!-- ail -->\n',
			'b.md': '- **R1** (approved) one\n  <!-- ail -->\n- **R2** (assumed) two\n  <!-- ail -->\n',
		})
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

describe('rules.mjs verdict, gate, stale --file, known-issues, and compare', () => {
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
		const args = ['verdict', '--kind', 'test', '--run', 'fail']
		expect(JSON.parse(run(cwd, ...args, '--base', 'pass').out)).toEqual({
			verdict: 'strained',
			alreadyFailing: false,
			next: expect.stringContaining('gate --file'),
		})
		expect(JSON.parse(run(cwd, ...args, '--rerun', 'pass').out)).toEqual({
			verdict: 'flaky',
			next: expect.stringContaining('gate --file'),
		})
		expect(run(cwd, ...args).code).toBe(2)
		expect(run(cwd, 'verdict', '--kind', 'eval', '--run', 'fail', '--base', 'holds').err).toContain('reproducing run')
		expect(run(cwd, 'verdict', '--kind', 'unit', '--run', 'pass').code).toBe(2)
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
		expect(JSON.parse(run(cwd, 'gate', '--row', 'declined:strained').out)).toMatchObject({ passes: true, blocking: [] })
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
		expect(JSON.parse(runIn('sdd', cwd, 'known-issues', 's').out)).toEqual({
			count: 1,
			knownIssues: [{ file: 's/verdicts.md', criterion: 'R1', reason: 'why', commit: 'abc', date: '2026-12-01' }],
		})
		expect(runIn('sdd', cwd, 'known-issues').code).toBe(2)
		const c = JSON.parse(runIn('implement', cwd, 'compare', 'b.md', 'c.md').out)
		expect(c.changed).toEqual([{ criterion: 'R1', before: 'holds', after: 'strained', direction: 'newly-failing' }])
		expect(runIn('implement', cwd, 'compare', 'b.md').code).toBe(2)
		expect(runIn('implement', cwd, 'compare', 'b.md', 'nope.md').code).toBe(2)
	})
})

describe('rules.mjs roll-up, gate, already-failing, and flaky as commands (src/verdicts/verdicts.spec.md)', () => {
	// An empty home, so the user's own config cannot change `flaky`'s answer.
	const home = makeTemp('home-')
	const call = (cwd: string, ...args: string[]) => {
		const r = spawnSync(process.execPath, [scriptOf('code'), ...args], {
			cwd,
			encoding: 'utf8',
			env: { ...process.env, HOME: home },
		})
		return { code: r.status, out: r.stdout.trim(), err: r.stderr }
	}
	const cwd = project({})

	it('UC1: roll-up prints the verdict as one JSON line and exits 0, reading --thin as a flag with no value', () => {
		const r = call(cwd, 'roll-up', 'holds', 'strained', 'flaky')
		expect(r.code).toBe(0)
		expect(r.out.split('\n')).toHaveLength(1)
		expect(JSON.parse(r.out)).toMatchObject({ verdict: 'strained', untraced: false, thin: false })
		expect(JSON.parse(call(cwd, 'roll-up', '--thin', 'holds').out)).toMatchObject({
			verdict: 'unevaluated',
			thin: true,
		})
		expect(JSON.parse(call(cwd, 'roll-up').out)).toMatchObject({ verdict: 'unevaluated', untraced: true })
	})
	it('UC1: roll-up with a word that is no verdict is a usage error (exit 2) and prints nothing on stdout', () => {
		const r = call(cwd, 'roll-up', 'holds', 'passed')
		expect(r.code).toBe(2)
		expect(r.out).toBe('')
		expect(r.err).toContain('unknown verdict: passed')
	})
	it('UC2: gate exits 0 whether it passes or not, and prints passes and blocking', () => {
		const ok = call(cwd, 'gate', 'holds', 'known-failing', 'known-issue')
		expect(ok.code).toBe(0)
		expect(JSON.parse(ok.out)).toEqual({ passes: true, blocking: [] })
		const no = call(cwd, 'gate', 'holds', 'declined', 'unevaluated')
		expect(no.code).toBe(0)
		expect(JSON.parse(no.out)).toEqual({ passes: false, blocking: ['unevaluated'] })
		expect(JSON.parse(call(cwd, 'gate').out)).toEqual({ passes: true, blocking: [] })
	})
	it('UC2: gate reads a verdict named with its criterion', () => {
		const r = call(cwd, 'gate', 'archive#R1 holds', 'archive#R2 strained')
		expect(JSON.parse(r.out)).toEqual({ passes: false, blocking: ['strained'] })
		expect(call(cwd, 'gate', 'archive#R1 passed').err).toContain('unknown verdict: archive#R1 passed')
	})
	it('UC2: gate reads --script and repeated --row, and rejects each malformed one with exit 2', () => {
		const r = call(
			cwd,
			'gate',
			'--script',
			'pass',
			'--row',
			'declined:holds',
			'--row',
			'known-issue:strained',
			'unevaluated',
		)
		expect(r.code).toBe(0)
		expect(JSON.parse(r.out)).toMatchObject({ passes: false, blocking: ['unevaluated'] })
		expect(call(cwd, 'gate', '--script').code).toBe(2)
		expect(call(cwd, 'gate', '--script', 'maybe').err).toContain('--script is pass or fail')
		expect(call(cwd, 'gate', '--row', 'declined:holds:extra').code).toBe(2)
		expect(call(cwd, 'gate', 'bogus').err).toContain('unknown verdict: bogus')
	})
	it('UC3: already-failing prints alreadyFailing for the base and whether the change touched an input', () => {
		const run = (...a: string[]) => JSON.parse(call(cwd, 'already-failing', ...a).out)
		expect(run('--base', 'strained', '--touched', 'yes')).toEqual({ alreadyFailing: true })
		expect(run('--base', 'holds', '--touched', 'no')).toEqual({ alreadyFailing: false })
		expect(run('--base', 'none', '--touched', 'no')).toEqual({ alreadyFailing: true })
		expect(run('--base', 'none', '--touched', 'yes')).toEqual({ alreadyFailing: false })
	})
	it('UC3: already-failing without a flag, or with a word it does not know, is a usage error', () => {
		for (const args of [
			['--base', 'none'],
			['--touched', 'no'],
			['--base', 'none', '--touched', 'maybe'],
			['--base', 'passed', '--touched', 'no'],
			['--base'],
			['--base', 'none', '--base', 'holds', '--touched', 'no'],
		]) {
			const r = call(cwd, 'already-failing', ...args)
			expect(r.code, args.join(' ')).toBe(2)
			expect(r.out).toBe('')
		}
	})
	it('UC4: flaky prints passing when every needed run passed, reading flakyReruns (5 by default)', () => {
		const pass = (n: number) => Array.from({ length: n }, () => ['--result', 'pass']).flat()
		const r = call(cwd, 'flaky', ...pass(5))
		expect(r.code).toBe(0)
		expect(JSON.parse(r.out)).toEqual({ verdict: 'passing', needed: 5, ran: 5 })
		expect(JSON.parse(call(cwd, 'flaky', ...pass(3)).out)).toEqual({ verdict: 'flaky', needed: 5, ran: 3 })
		expect(JSON.parse(call(cwd, 'flaky', '--result', 'pass', '--result', 'fail').out)).toMatchObject({
			verdict: 'flaky',
			ran: 2,
		})
		expect(JSON.parse(call(cwd, 'flaky').out)).toEqual({ verdict: 'flaky', needed: 5, ran: 0 })
	})
	it("UC4: flaky takes flakyReruns from the repository's config file", () => {
		const configured = project({ '.agents/cyber-sdd/config.json': '{"flakyReruns":2}' })
		expect(JSON.parse(call(configured, 'flaky', '--result', 'pass', '--result', 'pass').out)).toEqual({
			verdict: 'passing',
			needed: 2,
			ran: 2,
		})
	})
	it('UC4: flaky with a result that is not pass or fail is a usage error', () => {
		const r = call(cwd, 'flaky', '--result', 'maybe')
		expect(r.code).toBe(2)
		expect(r.err).toContain('--result is pass or fail, got maybe')
		expect(call(cwd, 'flaky', '--result').code).toBe(2)
	})
})
