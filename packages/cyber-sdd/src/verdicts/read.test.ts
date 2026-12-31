import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { formatInputs, hashInputs } from './hash.js'
import { knownIssues, markStaleness, readinessStaleness, verdictRowStaleness } from './read.js'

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
	const spec =
		'# Spec\n\n- **E1** (approved) a branch is returned under archive/.\n- **E2** (assumed) an unmerged branch is left out.\n'
	const council = (verdict: string, ...paths: string[]) => {
		put('s.spec.md', spec)
		put('code.js', 'one')
		put(
			's.verdicts.md',
			functional([`| E1 | case | ${verdict} | abc | 2026-12-01 |  | none | why | ${inputs(...paths)} |`]),
		)
	}
	it('E9: a declined or known-issue row ignores a change to its code, its check, and its other statements', () => {
		for (const verdict of ['declined', 'known-issue']) {
			council(verdict, 's.spec.md#E1', 'code.js', 's.spec.md#E2')
			put('code.js', 'two')
			put('s.spec.md', spec.replace('an unmerged branch is left out', 'an unmerged branch is skipped'))
			expect(verdictRowStaleness(root, 's.verdicts.md', 'E1')).toMatchObject({ stale: false, changed: [] })
		}
	})
	it('E10: a declined or known-issue row stands while its statement hashes as recorded, and says so', () => {
		council('declined', 's.spec.md#E1', 'code.js')
		expect(verdictRowStaleness(root, 's.verdicts.md', 'E1')).toEqual({
			criterion: 'E1',
			verdict: 'declined',
			stale: false,
			unknown: false,
			changed: [],
			stands: true,
			next: 'the row stands',
		})
	})
	it('E11: a reworded statement ends the row, names the statement, and sends the caller back to the Council', () => {
		council('known-issue', 's.spec.md#E1', 'code.js')
		put('s.spec.md', spec.replace('under archive/', 'under old/'))
		expect(verdictRowStaleness(root, 's.verdicts.md', 'E1')).toMatchObject({
			verdict: 'known-issue',
			stale: true,
			unknown: false,
			changed: ['s.spec.md#E1'],
			stands: false,
			next: expect.stringContaining('ask the Council again'),
		})
	})
	it('E12: a row that hashed the whole spec file counts a change to it, and a row with no statement does not stand', () => {
		council('declined', 's.spec.md', 'code.js')
		expect(verdictRowStaleness(root, 's.verdicts.md', 'E1')).toMatchObject({ stale: false, stands: true })
		put('code.js', 'two')
		expect(verdictRowStaleness(root, 's.verdicts.md', 'E1')).toMatchObject({ stale: false, stands: true })
		put('s.spec.md', spec.replace('is left out', 'is skipped'))
		expect(verdictRowStaleness(root, 's.verdicts.md', 'E1')).toMatchObject({
			stale: true,
			changed: ['s.spec.md'],
			stands: false,
		})
		council('declined', 'code.js')
		expect(verdictRowStaleness(root, 's.verdicts.md', 'E1')).toMatchObject({
			stale: true,
			unknown: true,
			stands: false,
		})
		put('s.verdicts.md', functional(['| E1 | case | known-issue | abc | 2026-12-01 |  | none | why | - |']))
		expect(verdictRowStaleness(root, 's.verdicts.md', 'E1')).toMatchObject({
			stale: true,
			unknown: true,
			stands: false,
		})
	})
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
	const marked = () => {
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
	}
	it('E2: each mark row is decided by its hashes, as a verdict row is', () => {
		marked()
		put('b.md', 'changed')
		const r = markStaleness(root, 'v.md')
		expect(r.marks).toEqual([
			{ criterion: 'R1', stale: false, unknown: false, changed: [] },
			{ criterion: 'R2', stale: true, unknown: false, changed: ['b.md'] },
			{ criterion: 'R3', stale: true, unknown: true, changed: [] },
		])
	})
	it('E3: only the marks that stand are named for the Ask; a stale mark and a mark with no hashes are left out', () => {
		marked()
		put('b.md', 'changed')
		const r = markStaleness(root, 'v.md')
		expect(r.thin).toEqual(['R1'])
		expect(r.ask).toBe('thin: R1')
	})
	it('E3: a record whose marks are all stale, or have no hashes, sends no mark', () => {
		marked()
		put('a.md', 'changed')
		put('b.md', 'changed')
		const r = markStaleness(root, 'v.md')
		expect(r.marks.every((m) => m.stale)).toBe(true)
		expect(r).toMatchObject({ thin: [], ask: '' })
	})
	it('E3: a record with no mark rows sends no mark', () => {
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
	it('E5: a project record lists its known issues too, with no case', () => {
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

describe('a spec readiness row (read.spec.md UC3)', () => {
	const spec = '.agents/spec/archive/README.md'
	/** The Inputs cell of a row, hashed from the record's own folder (E17). */
	const homeInputs = (input = 'statements:README.md') =>
		formatInputs(hashInputs(join(root, '.agents/spec/archive'), [input]))
	/** A spec the readiness script passes. */
	const ready = [
		'<!-- ail 0.1 -->',
		'# Archive',
		'',
		'A writer can restore a note they deleted.',
		'',
		'## What',
		'',
		'Writers lose notes. The archive keeps them.',
		'',
		'## Goals',
		'',
		'- **G1** (decided) The writer gets a deleted note back.',
		'  <!-- ail sdd.serves: A1 -->',
		'',
		'## Non-goals',
		'',
		'Not a backup tool.',
		'',
		'## Actors',
		'',
		'- **A1** (decided) the writer.',
		'  <!-- ail -->',
		'',
		'## Use cases',
		'',
		'### **UC1** — Restore a note (A1)',
		'',
		'<!-- ail -->',
		'',
		'(decided)',
		'',
		'- Trigger (decided) the writer asks for a note back.',
		'  <!-- ail -->',
		'- Entry points (assumed) the restore command (primary).',
		'  <!-- ail -->',
		'- Inputs (assumed) the note name.',
		'  <!-- ail -->',
		'- Success (decided) the note is back.',
		'  <!-- ail -->',
		'- Extensions: none yet.',
		'',
		'## Criteria',
		'',
		'### UC1',
		'',
		'- **R1** (decided) when the note exists it is restored.',
		'  <!-- ail sdd.from: UC1 -->',
		'',
		'## Open questions',
		'',
		'- None open.',
		'',
		'## References',
		'',
		'- Research: skipped, the flow is one call.',
		'',
	].join('\n')
	const changes = `# Changes\n\n${['G1', 'A1', 'UC1', 'R1'].map((i) => `## ${i}\n\nRecord: (decided)\n`).join('\n')}`
	const putReady = (text = ready) => {
		put(spec, text)
		put('.agents/spec/archive/changes.md', changes)
	}
	const stale = () => readinessStaleness(root, '.agents/spec/archive/verdicts.md', spec)
	const record = (cell: string, judge = 'haiku') =>
		[
			'# Verdicts: archive',
			'',
			'| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |',
			'| --- | --- | --- | --- | --- | --- | --- |',
			'',
			'## Readiness',
			'',
			'| Spec | Sections | Judge | Date | Commit | Inputs |',
			'| --- | --- | --- | --- | --- | --- |',
			`| README.md | Criteria | ${judge} | 2026-12-09 | abc1234 | ${cell} |`,
			'',
		].join('\n')
	it('E13: the row stands while the spec hashes as recorded, whatever else changed', () => {
		putReady()
		put('.agents/spec/archive/verdicts.md', record(homeInputs()))
		put('src/a.ts', 'changed')
		expect(readinessStaleness(root, '.agents/spec/archive/verdicts.md', spec)).toMatchObject({
			recorded: true,
			stale: false,
			sections: 'Criteria',
			next: 'the spec is ready',
		})
	})
	it('E13: a change of form alone leaves the row standing', () => {
		putReady()
		put('.agents/spec/archive/verdicts.md', record(homeInputs()))
		putReady(`---\nmetadata:\n  ail: "0.1"\n---\n${ready.replaceAll('\n  <!-- ail -->\n', '\n\n  <!-- ail -->\n')}`)
		expect(stale()).toMatchObject({ stale: false, next: 'the spec is ready' })
	})
	it('E1: a row an older version wrote over the whole file stands until the file changes, its form too', () => {
		putReady()
		put('.agents/spec/archive/verdicts.md', record(homeInputs('README.md')))
		expect(stale()).toMatchObject({ stale: false })
		putReady(`${ready}\n`)
		expect(stale()).toMatchObject({ stale: true, changed: ['README.md'] })
	})
	it('E21: a matching row is stale when the readiness script no longer passes', () => {
		putReady()
		put('.agents/spec/archive/verdicts.md', record(homeInputs(), 'haiku').replace('| Criteria |', '| all |'))
		putReady(ready.replace('<!-- ail sdd.serves: A1 -->', '<!-- ail sdd.serves: A1; sdd.from: nokey#R1 -->'))
		expect(stale()).toMatchObject({
			stale: true,
			changed: [],
			reasons: [expect.objectContaining({ check: 'V2' })],
			next: expect.stringMatching(/no longer passes/),
		})
	})
	it('E21: a fault outside the sections a row covers does not count, and a section the spec lacks does', () => {
		putReady()
		put('.agents/spec/archive/verdicts.md', record(homeInputs()))
		putReady(ready.replace('<!-- ail sdd.serves: A1 -->', '<!-- ail sdd.serves: A1; sdd.from: nokey#R1 -->'))
		expect(stale()).toMatchObject({ stale: false })
		put('.agents/spec/archive/verdicts.md', record(homeInputs()).replace('| Criteria |', '| Nope |'))
		expect(stale()).toMatchObject({ stale: true, reasons: [expect.objectContaining({ check: 'ready' })] })
	})
	it('E14: no record, or no readiness row, is no standing record: stale, not an error', () => {
		putReady()
		expect(readinessStaleness(root, '.agents/spec/archive/verdicts.md', spec)).toMatchObject({
			recorded: false,
			stale: true,
		})
		put('.agents/spec/archive/verdicts.md', design([]))
		expect(readinessStaleness(root, '.agents/spec/archive/verdicts.md', `./${spec}`)).toMatchObject({
			recorded: false,
			stale: true,
		})
	})
	it('E20: with no record, the reply sends a create that overlaps a feature to the Council first', () => {
		putReady()
		const { next } = readinessStaleness(root, '.agents/spec/archive/verdicts.md', spec)
		expect(next).toMatch(/check readiness.*overlaps.*ask the Council first: update that feature, or create a new one/)
		put('.agents/spec/archive/verdicts.md', record(homeInputs()))
		expect(readinessStaleness(root, '.agents/spec/archive/verdicts.md', spec).next).not.toMatch(/overlaps/)
	})
	it('E15: the row is stale once the spec statements hash differently', () => {
		putReady()
		put('.agents/spec/archive/verdicts.md', record(homeInputs()))
		putReady(ready.replace('it is restored', 'it is returned'))
		const r = readinessStaleness(root, '.agents/spec/archive/verdicts.md', spec)
		expect(r).toMatchObject({ recorded: true, stale: true, changed: ['statements:README.md'] })
		expect(r.next).toMatch(/check readiness/)
	})
	it('E18: a row the Council accepted stands, and says so, naming the findings left', () => {
		putReady()
		put(
			'.agents/spec/archive/verdicts.md',
			record(homeInputs(), 'haiku; findings left: Q5, Q6; accepted by the Council: #9 Q50'),
		)
		expect(readinessStaleness(root, '.agents/spec/archive/verdicts.md', spec)).toMatchObject({
			stale: false,
			accepted: { left: ['Q5', 'Q6'], by: '#9 Q50' },
			next: "the spec is ready on the Council's word, with findings left: Q5, Q6",
		})
		put('.agents/spec/archive/verdicts.md', record(homeInputs()))
		expect(readinessStaleness(root, '.agents/spec/archive/verdicts.md', spec)).not.toHaveProperty('accepted')
	})
	it('E18: a row the Council accepted is stale once a statement is edited, as any other row', () => {
		putReady()
		put(
			'.agents/spec/archive/verdicts.md',
			record(homeInputs(), 'haiku; findings left: Q5; accepted by the Council: #9 Q50'),
		)
		putReady(ready.replace('it is restored', 'it is returned'))
		const found = stale()
		expect(found).toMatchObject({ stale: true, changed: ['statements:README.md'] })
		expect(found.next).not.toMatch(/the spec is ready/)
	})
	it("E18: a row accepted with nothing left stands on the Council's word, and lists no question", () => {
		putReady()
		const judge = 'haiku; intent the reader has not read: Goals:G1; accepted by the Council: #9 Q50'
		put('.agents/spec/archive/verdicts.md', record(homeInputs(), judge))
		expect(readinessStaleness(root, '.agents/spec/archive/verdicts.md', spec)).toMatchObject({
			stale: false,
			accepted: { left: [], by: '#9 Q50' },
			next: "the spec is ready on the Council's word",
		})
	})
	it('E16: a row that records no spec judge pass, or a self-judged one, does not stand', () => {
		putReady()
		put('.agents/spec/archive/verdicts.md', record(homeInputs(), ''))
		expect(readinessStaleness(root, '.agents/spec/archive/verdicts.md', spec)).toMatchObject({
			recorded: true,
			judged: false,
			stale: true,
			next: expect.stringMatching(/judged/),
		})
		put('.agents/spec/archive/verdicts.md', record(homeInputs(), 'self-judged'))
		expect(readinessStaleness(root, '.agents/spec/archive/verdicts.md', spec)).toMatchObject({
			recorded: true,
			judged: false,
			judge: 'self-judged',
			stale: true,
			next: expect.stringMatching(/judged/),
		})
	})
	it('E17: the spec and the row are read from the record folder, whatever folder the command runs in', () => {
		putReady()
		put('.agents/spec/archive/verdicts.md', record(homeInputs()))
		expect(readinessStaleness(join(root, 'src'), '../.agents/spec/archive/verdicts.md', `../${spec}`)).toMatchObject({
			recorded: true,
			stale: false,
			spec: 'README.md',
		})
	})
})

describe('a criterion named with the path of its spec', () => {
	it('E19: a row in either form is found by either name, and listed under its ID', () => {
		mkdirSync(join(root, 'src'))
		writeFileSync(join(root, 'src/archive.spec.md'), '- **E1** (approved) one\n- **E2** (approved) two\n')
		const row = (c: string, v: string, id: string) =>
			`| ${c} | t | ${v} | abc | 2026-12-01 |  | none | why | ${inputs(`src/archive.spec.md#${id}`)} |`
		const file = 'src/archive.verdicts.md'
		writeFileSync(
			join(root, file),
			[
				'# Verdicts: archive',
				'',
				'| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |',
				'| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
				row('src/archive.spec.md#E1', 'known-issue', 'E1'),
				row('E2', 'holds', 'E2'),
				'',
			].join('\n'),
		)
		for (const id of ['E1', 'E2'])
			for (const name of [id, `src/archive.spec.md#${id}`])
				expect(verdictRowStaleness(root, file, name)).toMatchObject({ criterion: id, stale: false, unknown: false })
		expect(knownIssues(root, [file]).map((k) => k.criterion)).toEqual(['E1'])
	})
})
