import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { compareFiles, compareRecords } from './compare.js'

const functional = (...rows: [string, string][]) =>
	[
		'# Verdicts: archive',
		'',
		'| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |',
		'| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
		...rows.map(([c, v]) => `| ${c} | t | ${v} | abc1234 | 2026-12-01 |  |  |  | a@missing |`),
		'',
	].join('\n')

describe('the verdicts of a record compared with the record before', () => {
	it('E1: a criterion with the same verdict is unchanged', () => {
		const r = compareRecords(
			functional(['R1', 'holds'], ['R2', 'known-issue']),
			functional(['R1', 'holds'], ['R2', 'known-issue']),
		)
		expect(r.unchanged).toEqual([
			{ criterion: 'R1', verdict: 'holds' },
			{ criterion: 'R2', verdict: 'known-issue' },
		])
		expect(r.changed).toEqual([])
	})
	it('E2: a criterion with another verdict has changed, with both words', () => {
		const r = compareRecords(functional(['R1', 'holds']), functional(['R1', 'strained']))
		expect(r.changed).toEqual([{ criterion: 'R1', before: 'holds', after: 'strained', direction: 'newly-failing' }])
		expect(r.unchanged).toEqual([])
	})
	it('E3: newly failing passed the gate before and no longer does; newly holding holds now and did not; else other', () => {
		const r = compareRecords(
			functional(
				['R1', 'holds'],
				['R2', 'strained'],
				['R3', 'known-issue'],
				['R4', 'known-failing'],
				['R5', 'strained'],
				['R6', 'holds'],
			),
			functional(
				['R1', 'flaky'],
				['R2', 'holds'],
				['R3', 'holds'],
				['R4', 'unevaluated'],
				['R5', 'unevaluated'],
				['R6', 'known-issue'],
			),
		)
		const dir = Object.fromEntries(r.changed.map((c) => [c.criterion, c.direction]))
		expect(dir).toEqual({
			R1: 'newly-failing',
			R2: 'newly-holding',
			R3: 'newly-holding',
			R4: 'newly-failing',
			R5: 'other',
			R6: 'other',
		})
	})
	it('E4: a criterion only after is added, and one only before is removed', () => {
		const r = compareRecords(functional(['R1', 'holds'], ['R2', 'holds']), functional(['R2', 'holds'], ['R3', 'flaky']))
		expect(r.added).toEqual([{ criterion: 'R3', after: 'flaky' }])
		expect(r.removed).toEqual([{ criterion: 'R1', before: 'holds' }])
		expect(r.same).toBe(false)
	})
	it('E5: a missing file, no version at the revision, and an unknown verdict word are errors', () => {
		const root = mkdtempSync(join(tmpdir(), 'compare-'))
		try {
			const git = (...a: string[]) => execFileSync('git', a, { cwd: root, encoding: 'utf8' })
			git('init', '-q')
			git('config', 'user.email', 'a@b.c')
			git('config', 'user.name', 'a')
			const file = join(root, 'a.verdicts.md')
			expect(() => compareFiles({ before: join(root, 'no.md'), after: file })).toThrow('no record at')
			writeFileSync(file, functional(['R1', 'holds']))
			expect(() => compareFiles({ after: file, rev: 'HEAD' })).toThrow('no version at HEAD')
			git('add', '-A')
			git('commit', '-q', '-m', 'one')
			writeFileSync(file, functional(['R1', 'strained']))
			expect(compareFiles({ after: file, rev: 'HEAD' }).changed).toMatchObject([
				{ criterion: 'R1', before: 'holds', after: 'strained' },
			])
			writeFileSync(file, functional(['R1', 'passed']))
			expect(() => compareFiles({ after: file, rev: 'HEAD' })).toThrow('unknown verdict: passed')
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	})
	it('E6: the records are the same only when nothing changed, was added, or was removed', () => {
		expect(compareRecords(functional(['R1', 'holds']), functional(['R1', 'holds'])).same).toBe(true)
		expect(compareRecords(functional(['R1', 'holds']), functional(['R1', 'holds'], ['R2', 'holds'])).same).toBe(false)
		expect(compareRecords(functional(), functional()).same).toBe(true)
	})
	it('E7: a row under its spec path and one under the bare ID are the same criterion', () => {
		const root = mkdtempSync(join(tmpdir(), 'compare-'))
		try {
			const file = join(root, 'a.verdicts.md')
			const before = join(root, 'before.md')
			writeFileSync(join(root, 'a.spec.md'), '- **E1** (approved) one\n')
			writeFileSync(before, functional(['a.spec.md#E1', 'holds'], ['a.spec.md#E2', 'holds']))
			writeFileSync(file, functional(['E1', 'holds'], ['E2', 'strained']))
			const r = compareFiles({ before, after: file })
			expect(r).toMatchObject({ added: [], removed: [], unchanged: [{ criterion: 'E1' }] })
			expect(r.changed).toMatchObject([{ criterion: 'E2', before: 'holds', after: 'strained' }])
		} finally {
			rmSync(root, { recursive: true, force: true })
		}
	})
})
