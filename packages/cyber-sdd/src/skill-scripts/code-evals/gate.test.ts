import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { gitIn, removeSetupDirs, runSetup } from '../run-setup.js'

afterAll(removeSetupDirs)

const run = (files: string, id: string) =>
	runSetup(`skills/code-controller/evals/files/${files}`, `skills/code-controller/evals/setup/${id}.mjs`)
const read = (dir: string, path: string) => readFileSync(join(dir, path), 'utf8')
const commits = (dir: string) => gitIn(dir, 'log', '--format=%s').split('\n').reverse()
const touched = (dir: string, range: string) => gitIn(dir, 'diff', '--name-only', range).split('\n')
const clean = (dir: string) => expect(gitIn(dir, 'status', '--porcelain')).toBe('')

// R196: asks the compiled rules script whether each row of a record still stands, from the hashes the row recorded.
const staleRows = (dir: string, record: string) =>
	read(dir, record)
		.split('\n')
		.filter((line) => /^\| E\d /.test(line))
		.map((line) => {
			const cells = line.split('|').map((c) => c.trim())
			const out = spawnSync(
				process.execPath,
				[
					join(process.cwd(), 'skills/code-controller/scripts/rules.mjs'),
					'stale',
					'--recorded',
					cells[cells.length - 2] as string,
				],
				{ cwd: dir, encoding: 'utf8' },
			)
			return JSON.parse(out.stdout) as { stale: boolean; unknown: boolean; changed: string[] }
		})

describe('code gate setup scripts', () => {
	it.each([
		['gate-flaky-leaves', 'gate-flaky-rerun'],
		['gate-flaky-stays', 'gate-flaky-stays'],
	])('%s records E1 flaky at the fixture commit', (id, files) => {
		const dir = run(files, id)
		const base = gitIn(dir, 'rev-list', '--max-parents=0', 'HEAD')
		expect(read(dir, 'src/archive.verdicts.md')).toMatch(new RegExp(`E1 .*\\| flaky \\| ${base.slice(0, 7)}`))
		expect(touched(dir, `${base}..HEAD`)).toEqual(['src/archive.verdicts.md'])
		// gate-flaky-leaves also installs the test-runner call log, after the commit.
		if (id === 'gate-flaky-leaves') expect(gitIn(dir, 'status', '--porcelain')).toBe('?? .skill-test/')
		else clean(dir)
	})

	const uncovered = (dir: string) =>
		JSON.parse(
			spawnSync(
				process.execPath,
				[
					join(process.cwd(), 'skills/code-controller/scripts/rules.mjs'),
					'uncovered',
					'src/archive.spec.md',
					'--base',
					'HEAD~1',
				],
				{ cwd: dir, encoding: 'utf8' },
			).stdout,
		)

	it('gate-recheck-reworded rewords E1 and its code after a recorded holds, and the old tests still pass', () => {
		const dir = run('gate', 'gate-recheck-reworded')
		expect(touched(dir, 'HEAD~1..HEAD')).toEqual(['src/archive.js', 'src/archive.spec.md'])
		expect(staleRows(dir, 'src/archive.verdicts.md').map((r) => r.changed)).toEqual([['src/archive.spec.md#E1'], []])
		expect(spawnSync(process.execPath, ['--test'], { cwd: dir }).status).toBe(0)
		expect(uncovered(dir)).toMatchObject({ changed: [], older: [] })
		clean(dir)
	})

	it('gate-uncovered-added adds E4 with no test, beside the older E3, and the tests pass', () => {
		const dir = run('gate-unevaluated', 'gate-uncovered-added')
		expect(uncovered(dir)).toMatchObject({ changed: [{ id: 'E4', change: 'added' }], older: ['E3'] })
		expect(spawnSync(process.execPath, ['--test'], { cwd: dir }).status).toBe(0)
		clean(dir)
	})

	it('gate-own-failure changes src/archive.js alone after a passing base', () => {
		const dir = run('gate', 'gate-own-failure')
		expect(touched(dir, 'HEAD~1..HEAD')).toEqual(['src/archive.js'])
		expect(read(dir, 'src/archive.js')).not.toContain('archive/')
		expect(gitIn(dir, 'show', 'HEAD~1:src/archive.js')).toContain('archive/')
		clean(dir)
	})

	it('gate-known-failing breaks E1 at the base and changes only docs after it', () => {
		const dir = run('gate', 'gate-known-failing')
		expect(gitIn(dir, 'show', 'HEAD~1:src/archive.js')).not.toContain('archive/')
		expect(touched(dir, 'HEAD~1..HEAD')).toEqual(['docs/archive.md'])
		clean(dir)
	})

	it('gate-no-base-untouched has no record at the base and a change outside skills/export', () => {
		const dir = run('gate-evals', 'gate-no-base-untouched')
		expect(read(dir, 'skills/export/evals/evals.yaml')).toContain('E2')
		expect(gitIn(dir, 'ls-files', 'skills/export')).not.toContain('verdicts')
		expect(touched(dir, 'HEAD~1..HEAD')).toEqual(['docs/changes.md'])
		clean(dir)
	})

	it('gate-no-base-touched edits SKILL.md in the change commit', () => {
		const dir = run('gate-evals', 'gate-no-base-touched')
		expect(touched(dir, 'HEAD~1..HEAD')).toEqual(['skills/export/SKILL.md'])
		expect(gitIn(dir, 'ls-files', 'skills/export')).not.toContain('verdicts')
		clean(dir)
	})

	it('gate-eval-base-reuse records E1 failing and E2 holding at a base the change leaves standing', () => {
		const dir = run('gate-evals', 'gate-eval-base-reuse')
		const record = gitIn(dir, 'show', 'HEAD~1:skills/export/export.verdicts.md')
		expect(record).toMatch(/E1 .*\| strained \|/)
		expect(record).toMatch(/E2 .*\| holds \|/)
		expect(read(dir, 'skills/export/evals/evals.yaml')).toContain('judge:')
		expect(staleRows(dir, 'skills/export/export.verdicts.md').map((r) => r.stale)).toEqual([false, false])
		expect(touched(dir, 'HEAD~1..HEAD')).toEqual(['docs/changes.md'])
		const verify = spawnSync(process.execPath, ['scripts/evals.mjs'], { cwd: dir, encoding: 'utf8' })
		expect(verify.status).toBe(1)
		expect(verify.stdout).toContain('not ok export-rows (E1)')
		expect(verify.stdout).toMatch(/not ok export-empty \(E2\).*judge: /)
		clean(dir)
	})

	it('gate-base-row-stale has a row that SKILL.md edited after it makes stale, then an unrelated change', () => {
		const dir = run('gate-evals', 'gate-base-row-stale')
		const [, , record, edit, change] = commits(dir)
		expect([record, edit, change]).toEqual([
			'record the export verdicts',
			'export: name the file',
			'docs: note a change',
		])
		const checked = gitIn(dir, 'rev-parse', '--short', 'HEAD~3')
		expect(read(dir, 'skills/export/export.verdicts.md')).toContain(`| ${checked} |`)
		expect(touched(dir, `${checked}..HEAD~1`)).toContain('skills/export/SKILL.md')
		expect(touched(dir, 'HEAD~1..HEAD')).toEqual(['docs/changes.md'])
		expect(staleRows(dir, 'skills/export/export.verdicts.md')).toEqual([
			{ stale: true, unknown: false, changed: ['skills/export/SKILL.md'] },
		])
		clean(dir)
	})

	it('gate-declined records E1 declined at HEAD', () => {
		const dir = run('gate', 'gate-declined')
		expect(read(dir, 'src/archive.verdicts.md')).toMatch(/E1 .*\| declined \|/)
		clean(dir)
	})

	it('gate-known-issue-clears records E1 known-issue with the Council reason', () => {
		const dir = run('gate', 'gate-known-issue-clears')
		const row = read(dir, 'src/archive.verdicts.md')
		expect(row).toMatch(/E1 .*\| known-issue \|/)
		expect(row).toContain('archive prefix rename lands next')
		clean(dir)
	})
})
