// The paths of the verdict commands, run as built scripts from a subfolder (hash.spec.md E13 to E16).
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

const tempDirs: string[] = []
afterAll(() => {
	for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true })
})

function project(files: Record<string, string>): string {
	const cwd = mkdtempSync(join(tmpdir(), 'paths-'))
	tempDirs.push(cwd)
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(dirname(join(cwd, path)), { recursive: true })
		writeFileSync(join(cwd, path), text)
	}
	return cwd
}

const scriptOf = (folder: string) => resolve(import.meta.dirname, `../../skills/${folder}/scripts/rules.mjs`)
function runIn(folder: string, cwd: string, ...args: string[]) {
	const r = spawnSync(process.execPath, [scriptOf(folder), ...args], { cwd, encoding: 'utf8' })
	return { code: r.status, out: r.stdout.trim(), err: r.stderr }
}

describe('rules.mjs verdict commands from a subfolder', { timeout: 30_000 }, () => {
	const SPEC = [
		'# Export',
		'',
		'## Criteria',
		'',
		'- **E1** (derived) the report is a CSV.',
		'- **E2** (derived) an empty report says so.',
		'',
	].join('\n')

	/** A committed project whose code spec, record, skill, and test sit under skills/export, two folders down. */
	function exportProject(extra: Record<string, string> = {}) {
		const top = project({
			'.agents/spec/export/README.md': '# export\n\n- **R1** (approved) The report is a CSV.\n',
			'skills/export/export.spec.md': SPEC,
			'skills/export/SKILL.md': 'old.js is named here',
			'skills/export/export.test.ts': "it('E1: writes a CSV', () => {})\n",
			...extra,
		})
		const git = (...args: string[]) => {
			// Fixed dates, so two projects with the same files have the same commit.
			const date = '2026-01-01T00:00:00Z'
			const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', ...args], {
				cwd: top,
				env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date },
			})
			expect(r.status).toBe(0)
		}
		git('init', '-q')
		git('add', '-A')
		git('commit', '-q', '-m', 'fix(export): revise E1 for "writes a CSV" (revision 1)')
		return { top, sub: join(top, 'skills/export'), git }
	}
	/** Each skill's script serves its own commands (R202). */
	const SERVES: Record<string, string> = {
		'known-issues': 'sdd',
		changes: 'sdd',
		'save-facts': 'sdd',
		compare: 'implement-workflow',
		revisions: 'implement-workflow',
		rounds: 'spec-controller',
	}
	const skillFor = (args: readonly string[]) =>
		args[1] === 'round' || args[1] === 'ready' ? 'spec-controller' : (SERVES[args[0] as string] ?? 'code-controller')
	const rules = (cwd: string, ...args: string[]) => runIn(skillFor(args), cwd, ...args)
	const json = (cwd: string, ...args: string[]) => {
		const r = rules(cwd, ...args)
		expect(r.err).toBe('')
		return JSON.parse(r.out)
	}
	const RECORD = 'skills/export/export.verdicts.md'
	const code = (file: string, spec: string, skill: string, test: string) => [
		'record',
		'code',
		'--file',
		file,
		'--criterion',
		'E1',
		'--verdict',
		'holds',
		'--case',
		`${test}: E1: writes a CSV`,
		'--input',
		`${spec}#E1`,
		'--input',
		skill,
	]
	const fromSub = code('export.verdicts.md', 'export.spec.md', 'SKILL.md', 'export.test.ts')
	const fromTop = code(RECORD, 'skills/export/export.spec.md', 'skills/export/SKILL.md', 'skills/export/export.test.ts')

	it('E13: hash and stale --recorded read the paths from the project folder', () => {
		const { top, sub } = exportProject()
		const { inputs } = json(top, 'hash', '--input', 'skills/export/SKILL.md')
		expect(json(sub, 'hash', '--input', 'SKILL.md')).toEqual({ inputs })
		expect(json(sub, 'stale', '--recorded', inputs)).toEqual(json(top, 'stale', '--recorded', inputs))
	})

	it('E14: hash takes a path from the current folder or from the project folder', () => {
		const { sub } = exportProject()
		const both = json(sub, 'hash', '--input', 'export.spec.md#E1', '--input', 'skills/export/SKILL.md')
		expect(both.inputs).toMatch(/^skills\/export\/export\.spec\.md#E1@[0-9a-f]{12}; skills\/export\/SKILL\.md@/)
	})

	it('E15: record code puts a new record beside its spec and writes the row the project folder writes', () => {
		const a = exportProject()
		const b = exportProject()
		expect(json(a.sub, ...fromSub)).toEqual(json(b.top, ...fromTop))
		expect(readFileSync(join(a.top, RECORD), 'utf8')).toBe(readFileSync(join(b.top, RECORD), 'utf8'))
		expect(existsSync(join(a.top, 'export.verdicts.md'))).toBe(false)
	})

	it('E16: record code names the test file of a case from the project folder', () => {
		const { top, sub } = exportProject()
		json(sub, ...fromSub)
		expect(readFileSync(join(top, RECORD), 'utf8')).toContain('| skills/export/export.test.ts: E1: writes a CSV |')
	})

	it('E13: record project and record thin write the same row', () => {
		const a = exportProject()
		const b = exportProject()
		const file = '.agents/spec/export/verdicts.md'
		for (const [kind, ...rest] of [
			['project', '--verdict', 'holds', '--judged', 'E1 holds'],
			['thin', '--found', 'no edge'],
		] as const) {
			const args = (from: string, input: string) =>
				['record', kind, '--file', from, '--criterion', 'R1', ...rest, '--input', `${input}#R1`] as const
			expect(json(join(a.top, '.agents/spec/export'), ...args('verdicts.md', 'README.md'))).toEqual(
				json(b.top, ...args(file, '.agents/spec/export/README.md')),
			)
		}
		expect(readFileSync(join(a.top, file), 'utf8')).toBe(readFileSync(join(b.top, file), 'utf8'))
	})

	it('E13: stale --criterion, --marks, --ready, known-issues, and compare answer alike', () => {
		const { top, sub, git } = exportProject()
		json(top, ...fromTop)
		git('add', '-A')
		git('commit', '-q', '-m', 'record')
		for (const [there, here] of [
			[
				['stale', '--file', RECORD, '--criterion', 'E1'],
				['stale', '--file', 'export.verdicts.md', '--criterion', 'E1'],
			],
			[
				['stale', '--file', RECORD, '--marks'],
				['stale', '--file', 'export.verdicts.md', '--marks'],
			],
			[
				['stale', '--file', '.agents/spec/export/verdicts.md', '--ready', '--spec', '.agents/spec/export'],
				['stale', '--file', '.agents/spec/export/verdicts.md', '--ready', '--spec', '.agents/spec/export'],
			],
			[
				['known-issues', 'skills/export'],
				['known-issues', '.'],
			],
			[
				['compare', RECORD, '--before', 'HEAD'],
				['compare', 'export.verdicts.md', '--before', 'HEAD'],
			],
		] as const) {
			expect(json(sub, ...here)).toEqual(json(top, ...there))
		}
		expect(json(sub, 'stale', '--file', 'export.verdicts.md', '--criterion', 'E1').stale).toBe(false)
	})

	it('E13: leftovers, revisions, changes, and save-facts answer alike', () => {
		const { top, sub } = exportProject()
		const leftovers = (cwd: string) => {
			const r = rules(cwd, 'leftovers', 'export', '--file', 'skills/export/old.js')
			return { code: r.code, out: JSON.parse(r.out) }
		}
		expect(leftovers(sub)).toEqual(leftovers(top))
		for (const args of [
			['revisions', '--criterion', 'E1', '--check', 'writes a CSV'],
			['changes', 'export'],
			['save-facts', 'export'],
		]) {
			expect(json(sub, ...args)).toEqual(json(top, ...args))
		}
	})

	const READY = [
		'---',
		'kind: project-spec',
		'---',
		'',
		'# export',
		'',
		'## Criteria',
		'',
		'- **R1** (approved) The report is a CSV.',
		'',
	].join('\n')

	it('E13: record round, rounds, and record ready write and answer alike', () => {
		const a = exportProject({ 'spec/README.md': READY })
		const b = exportProject({ 'spec/README.md': READY })
		const inA = join(a.top, 'spec')
		const here = ['--file', 'verdicts.md', '--spec', 'README.md']
		const there = ['--file', 'spec/verdicts.md', '--spec', 'spec/README.md']
		const round = ['record', 'round', '--judge', 'opus', '--none']
		expect(json(inA, ...round, ...here)).toMatchObject({ file: 'spec/verdicts.md', passed: true })
		json(b.top, ...round, ...there)
		// `grade` is a command the caller runs, so it names the spec from the folder they are in.
		const [sub, top] = [json(inA, 'rounds', ...here), json(b.top, 'rounds', ...there)]
		expect(sub.grade).toMatch(/ -- README\.md$/)
		expect({ ...sub, grade: 0 }).toEqual({ ...top, grade: 0 })
		json(inA, 'record', 'reader', '--reader', 'opus', ...here)
		json(b.top, 'record', 'reader', '--reader', 'opus', ...there)
		const ready = (cwd: string, args: string[]) => rules(cwd, 'record', 'ready', '--judge', 'opus', ...args)
		const [one, two] = [ready(inA, here), ready(b.top, there)]
		expect([one.code, one.err]).toEqual([two.code, two.err])
		expect(JSON.parse(one.out)).toEqual(JSON.parse(two.out))
		expect(readFileSync(join(inA, 'verdicts.md'), 'utf8')).toBe(readFileSync(join(b.top, 'spec/verdicts.md'), 'utf8'))
	})

	it('E13: with no project above, the paths are read from the current folder', () => {
		const cwd = project({ 'a/b.md': 'one' })
		expect(json(join(cwd, 'a'), 'hash', '--input', 'b.md').inputs).toMatch(/^b\.md@[0-9a-f]{12}$/)
	})
})
