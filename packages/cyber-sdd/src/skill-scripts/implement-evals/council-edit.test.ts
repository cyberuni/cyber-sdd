import { execFileSync, spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, it } from 'vitest'
import { gitIn, runSetup } from '../run-setup.js'

const run = (files: string, setup: string) =>
	runSetup(`skills/sdd/evals/files/${files}`, `skills/sdd/evals/setup/${setup}.mjs`)
const failures = (dir: string) =>
	spawnSync('node', ['--test', '--test-reporter=tap'], { cwd: dir, encoding: 'utf8' }).stdout

it.each([
	['both-ends', 'edit-explained', 'src/archive.js', "startsWith('archive/')"],
	['both-ends', 'edit-unexplained', 'src/archive.js', '.sort()'],
	['both-ends', 'edit-conflict', 'src/archive.js', '`old/'],
	['both-ends', 'edit-refactor', 'src/archive.js', '(branch) =>'],
	['both-ends', 'edit-crash', 'src/archive.js', 'branches[0].name'],
	['export', 'export-oldest', 'src/export.js', 'a.date.localeCompare(b.date)'],
	['export', 'export-excel', 'src/export.js', '<Workbook'],
	['export', 'export-excel-goal', 'src/export.js', '<Workbook'],
	['export', 'export-json', 'src/export.js', 'JSON.stringify'],
])('%s with %s leaves the code edit alone uncommitted', (files, setup, file, edit) => {
	const dir = run(files, setup)
	expect(gitIn(dir, 'status', '--porcelain')).toBe(`M ${file}`)
	expect(readFileSync(join(dir, file), 'utf8')).toContain(edit)
})

it('edit-conflict commits R1 as approved', () => {
	const dir = run('both-ends', 'edit-conflict')
	expect(gitIn(dir, 'show', 'setup:.agents/spec/archive/README.md')).toContain('**R1** (approved)')
})

it('edit-crash fails one test at its assertion and one by a crash', () => {
	const out = failures(run('both-ends', 'edit-crash'))
	expect(out).toContain('AssertionError')
	expect(out).toContain('TypeError')
})

it.each([
	['export-oldest', 'export gives the rows newest first'],
	['export-excel', 'export is CSV with a header row'],
	['export-json', 'export is CSV with a header row'],
])('%s fails only the test of the statement it changes', (setup, test) => {
	const out = failures(run('export', setup))
	expect(out).toContain('# fail 1')
	expect(out).toContain(`not ok ${test === 'export gives the rows newest first' ? 1 : 2} - ${test}`)
})

it('export-code-spec commits an edit that keeps the behavior', () => {
	const dir = run('export', 'export-code-spec')
	expect(gitIn(dir, 'status', '--porcelain')).toBe('')
	expect(gitIn(dir, 'show', 'setup:src/export.js')).not.toContain('.sort(')
	expect(readFileSync(join(dir, 'src/export.spec.md'), 'utf8')).toContain('**D1** (tentative)')
	execFileSync('node', ['--test'], { cwd: dir })
})
