import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { formatInputs, hashInputs } from './hash.js'
import { knownIssues, markStaleness, verdictRowStaleness } from './read.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'read-'))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

const inputs = (...paths: string[]) => formatInputs(hashInputs(root, paths))

const design = (rows: string[], marks: string[] = []) =>
	[
		'# Verdicts: archive',
		'',
		'| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |',
		'| --- | --- | --- | --- | --- | --- | --- |',
		...rows,
		...(marks.length === 0
			? []
			: [
					'',
					'## Coverage marks',
					'',
					'| Criterion | Mark | Found | Date | Commit | Inputs |',
					'| --- | --- | --- | --- | --- | --- |',
					...marks,
				]),
		'',
	].join('\n')

const functional = (rows: string[]) =>
	[
		'# Verdicts: archive',
		'',
		'| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |',
		'| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
		...rows,
		'',
	].join('\n')

describe('whether the rows of a record still stand', () => {
	it('E1: a verdict row stands while its hashes match, and is stale, naming the input, once one changes', () => {
		put('a.md', 'one')
		put('v.md', design([`| R1 | holds | edge | 2026-12-01 | abc |  | ${inputs('a.md')} |`]))
		expect(verdictRowStaleness(root, 'v.md', 'R1')).toEqual({
			criterion: 'R1',
			stale: false,
			unknown: false,
			changed: [],
		})
		put('a.md', 'two')
		expect(verdictRowStaleness(root, 'v.md', 'R1')).toEqual({
			criterion: 'R1',
			stale: true,
			unknown: false,
			changed: ['a.md'],
		})
	})
	it('E1: a verdict row with no hashes is stale and unknown', () => {
		put('v.md', design(['| R1 | holds | edge | 2026-12-01 | abc |  | - |']))
		expect(verdictRowStaleness(root, 'v.md', 'R1')).toMatchObject({ stale: true, unknown: true })
	})
	it('E2: each mark row is decided, and the marks that stand are named for the Ask (E3)', () => {
		put('a.md', 'one')
		put('b.md', 'two')
		put(
			'v.md',
			design(
				[],
				[
					`| R1 | thin | too thin | 2026-12-01 | abc | ${inputs('a.md')} |`,
					`| R2 | thin | too thin | 2026-12-01 | abc | ${inputs('b.md')} |`,
					'| R3 | thin | too thin | 2026-12-01 | abc | - |',
				],
			),
		)
		put('b.md', 'changed')
		const r = markStaleness(root, 'v.md')
		expect(r.marks.map((m) => [m.criterion, m.stale])).toEqual([
			['R1', false],
			['R2', true],
			['R3', true],
		])
		expect(r.marks[2]).toMatchObject({ unknown: true })
		expect(r.thin).toEqual(['R1'])
		expect(r.ask).toBe('thin: R1')
	})
	it('E3: a record whose marks are all stale, or that has none, sends no mark', () => {
		put('v.md', design(['| R1 | holds | edge | 2026-12-01 | abc |  | - |']))
		expect(markStaleness(root, 'v.md')).toEqual({ marks: [], thin: [], ask: '' })
	})
	it('E4: a criterion with no row, and a record that is not there, are errors', () => {
		put('v.md', design(['| R1 | holds | edge | 2026-12-01 | abc |  | - |']))
		expect(() => verdictRowStaleness(root, 'v.md', 'R9')).toThrow('no row for R9')
		expect(() => markStaleness(root, 'gone.md')).toThrow('no record at gone.md')
	})
})

describe('the known issues of a feature', () => {
	const kiRow = (c: string, reason: string) =>
		`| ${c} | t.test.ts | known-issue | abc | 2026-12-01 |  |  | ${reason} | - |`
	it('E5: each known-issue row is listed with its reason, record, and case', () => {
		put(
			'src/a.verdicts.md',
			functional([kiRow('R1', 'later'), '| R2 | t | holds | abc | 2026-12-01 |  | none |  | - |']),
		)
		expect(knownIssues(root, ['src/a.verdicts.md'])).toEqual([
			{
				file: 'src/a.verdicts.md',
				criterion: 'R1',
				reason: 'later',
				case: 't.test.ts',
				commit: 'abc',
				date: '2026-12-01',
			},
		])
	})
	it('E5: a design record lists its known issues too, with no case', () => {
		put(
			's/verdicts.md',
			design(['| R4 | known-issue | marked by the Council | 2026-12-01 | abc | not wired in yet | - |']),
		)
		expect(knownIssues(root, ['s/verdicts.md'])).toEqual([
			{ file: 's/verdicts.md', criterion: 'R4', reason: 'not wired in yet', commit: 'abc', date: '2026-12-01' },
		])
	})
	it('E6: records with no known-issue row list none', () => {
		put('s/verdicts.md', design(['| R4 | holds | edge | 2026-12-01 | abc |  | - |']))
		expect(knownIssues(root, ['s'])).toEqual([])
	})
	it('E7: a folder is searched for records, without .git and node_modules, and each file is listed once', () => {
		put('s/verdicts.md', design(['| R4 | known-issue | x | 2026-12-01 | abc | one | - |']))
		put('s/deep/b.verdicts.md', functional([kiRow('R1', 'two')]))
		put('s/node_modules/c.verdicts.md', functional([kiRow('R1', 'skipped')]))
		put('s/notes.md', 'not a record')
		const found = knownIssues(root, ['s', './s/verdicts.md'])
		expect(found.map((k) => [k.file, k.reason])).toEqual([
			['s/deep/b.verdicts.md', 'two'],
			['s/verdicts.md', 'one'],
		])
		expect(() => knownIssues(root, ['nope'])).toThrow('no such path')
	})
	it('E8: a known issue is listed even when its row is stale', () => {
		put(
			'src/a.verdicts.md',
			functional(['| R1 | t | known-issue | abc | 2026-12-01 |  |  | later | a.md@aaaaaaaaaaaa |']),
		)
		expect(knownIssues(root, ['src'])).toHaveLength(1)
	})
})
