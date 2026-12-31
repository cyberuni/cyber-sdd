import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Failed, main, UsageError } from '../skill-scripts/cli.js'
import { commands } from '../skill-scripts/rules.js'
import { readerDue, recordReader } from './reader.js'
import { cells, columns, parseRecord, recordName, writeRow } from './record.js'
import { judgeCell, recordRound } from './rounds.js'
import { recordRow } from './settle.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const read = (path: string) => readFileSync(join(root, path), 'utf8')
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'record-'))
	git('init', '-q')
	put('src/archive.spec.md', 'spec')
	put(
		'.agents/spec/archive/README.md',
		'- **R1** (approved) one\n  <!-- ail -->\n- **R2** (approved) two\n  <!-- ail -->\n',
	)
	put('.agents/spec/archive/realization.md', '## R1\nedges\n')
	git('add', '-A')
	git('commit', '-q', '-m', 'init')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

/** Its record file (E32): an entry per statement and per use case with a field bullet. */
const READY_CHANGES = `# Changes\n\n${['G1', 'A1', 'UC1', 'R1'].map((i) => `## ${i}\n\nRecord: (decided)\n`).join('\n')}`
/** A spec every check of `readiness` passes (the one src/spec/ready.test.ts uses). */
const READY_SPEC = `<!-- ail 0.1 -->
# Archive

A writer can restore a note they deleted.

## What

Writers lose notes. The archive keeps them.

## Goals

- **G1** (decided) The writer gets a deleted note back.
  <!-- ail sdd.serves: A1 -->

## Non-goals

Not a backup tool.

## Actors

- **A1** (decided) the writer.
  <!-- ail -->

## Use cases

### **UC1** — Restore a note (A1)

- Trigger (decided) the writer asks for a note back.
  <!-- ail -->
- Entry points (assumed) the restore command (primary).
  <!-- ail -->
- Inputs (assumed) the note's name.
  <!-- ail -->
- Success (decided) the note is back.
  <!-- ail -->
- Extensions: none yet.

## Criteria

### UC1

- **R1** (decided) when the note exists it is restored.
  <!-- ail -->

## Open questions

- None open.

## References

Research: skipped, a small change.
`

const FN = 'src/archive.verdicts.md'
const DS = '.agents/spec/archive/verdicts.md'
const fn = (over = {}) => ({
	file: FN,
	kind: 'code' as const,
	criterion: 'E1',
	case: 'test: E1',
	verdict: 'holds',
	inputs: ['src/archive.spec.md'],
	root,
	...over,
})
const design = (over = {}) => ({
	file: DS,
	kind: 'project' as const,
	criterion: 'R1',
	verdict: 'holds',
	judged: 'edge R1.1',
	inputs: ['.agents/spec/archive/README.md#R1'],
	root,
	...over,
})
const thin = (over = {}) => ({
	file: DS,
	kind: 'thin' as const,
	criterion: 'R1',
	found: 'too thin',
	inputs: ['.agents/spec/archive/README.md#R1', '.agents/spec/archive/realization.md#R1'],
	root,
	...over,
})
const rows = (path: string) => parseRecord(read(path))

describe('verdict record rows', () => {
	it('E21: a table whose separator row has fewer than three dashes, or aligns a column, is read', () => {
		for (const separator of ['| -- | -- |', '|:-:|-|']) {
			const read = parseRecord(`| Criterion | Verdict |\n${separator}\n| R1 | holds |\n`)
			expect(read.verdicts).toEqual([{ Criterion: 'R1', Verdict: 'holds' }])
		}
	})
	it('E1: a code row has the columns in order, with Inputs last', () => {
		writeRow(fn({ judge: 'sonnet' }))
		const text = read(FN)
		expect(text).toContain('| Criterion | Case | Verdict | Commit | Date | Judge | Unsettled | Reason | Inputs |')
		const row = rows(FN).verdicts[0] as Record<string, string>
		expect(row).toMatchObject({ Criterion: 'E1', Case: 'test: E1', Verdict: 'holds', Judge: 'sonnet' })
		expect(
			text
				.split('\n')
				.find((l) => l.startsWith('| E1'))
				?.endsWith(`${row.Inputs} |`),
		).toBe(true)
	})
	it('E2: Judge is empty when no model decided the verdict', () => {
		writeRow(fn())
		expect(rows(FN).verdicts[0]?.Judge).toBe('')
	})
	it('E3: a project row has the columns in order', () => {
		writeRow(design())
		expect(read(DS)).toContain('| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |')
		expect(rows(DS).verdicts[0]).toMatchObject({ Criterion: 'R1', Verdict: 'holds', Judged: 'edge R1.1' })
	})
	it('E4: a thin mark is a row of the Coverage marks section below the verdict table, the mark always thin', () => {
		writeRow(thin())
		const text = read(DS)
		expect(text.indexOf('| Criterion | Verdict |')).toBeLessThan(text.indexOf('## Coverage marks'))
		expect(text).toContain('| Criterion | Mark | Found | Date | Commit | Inputs |')
		expect(rows(DS).marks[0]).toMatchObject({ Criterion: 'R1', Mark: 'thin', Found: 'too thin' })
	})
	it('E5: every kind ends with Inputs', () => {
		for (const k of ['code', 'project', 'thin'] as const) expect(columns[k].at(-1)).toBe('Inputs')
	})
	it('E6: a record starts with its title, and a project record keeps an empty verdict table beside a mark', () => {
		writeRow(thin())
		expect(read(DS)).toBe(
			`# Verdicts: archive\n\n| ${columns.project.join(' | ')} |\n| ${columns.project.map(() => '---').join(' | ')} |\n\n## Coverage marks\n\n| ${columns.thin.join(' | ')} |\n| ${columns.thin.map(() => '---').join(' | ')} |\n${read(
				DS,
			)
				.split('\n')
				.find((l) => l.startsWith('| R1'))}\n`,
		)
	})
	it('E7: a row for a criterion with a row replaces it in place and touches no other row', () => {
		writeRow(fn({ criterion: 'E1' }))
		writeRow(fn({ criterion: 'E2', case: 'test: E2' }))
		const result = writeRow(fn({ criterion: 'E1', verdict: 'strained' }))
		expect(result.action).toBe('replaced')
		const list = rows(FN).verdicts
		expect(list.map((r) => [r.Criterion, r.Verdict])).toEqual([
			['E1', 'strained'],
			['E2', 'holds'],
		])
		writeRow(thin())
		writeRow(thin({ found: 'still thin' }))
		expect(rows(DS).marks).toHaveLength(1)
		expect(rows(DS).marks[0]?.Found).toBe('still thin')
	})
	it('E8: a write changes no spec and no realization file', () => {
		writeRow(thin())
		writeRow(design())
		expect(
			git('status', '--porcelain', '--', '.agents/spec/archive/README.md', '.agents/spec/archive/realization.md'),
		).toBe('')
	})
	it('E9: a new criterion is appended after the last row', () => {
		writeRow(fn({ criterion: 'E2', case: 'b' }))
		const result = writeRow(fn({ criterion: 'E1' }))
		expect(result.action).toBe('added')
		expect(rows(FN).verdicts.map((r) => r.Criterion)).toEqual(['E2', 'E1'])
	})
	it('E10: the commit is HEAD and the date is today, unless the library caller passes both', () => {
		writeRow(fn())
		const row = rows(FN).verdicts[0] as Record<string, string>
		expect(row.Commit).toBe(git('rev-parse', '--short', 'HEAD'))
		const d = new Date()
		expect(row.Date).toBe(
			`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
		)
		writeRow(fn({ criterion: 'E2', commit: 'abc1234', date: '2026-11-30' }))
		expect(rows(FN).verdicts[1]).toMatchObject({ Commit: 'abc1234', Date: '2026-11-30' })
	})
	it('E11: the Inputs cell is the hashes of the input paths as hash.spec.md formats them', () => {
		writeRow(design({ inputs: ['.agents/spec/archive/README.md#R1', '.agents/spec/archive/realization.md#R1'] }))
		expect(rows(DS).verdicts[0]?.Inputs).toMatch(
			/^\.agents\/spec\/archive\/README\.md#R1@[0-9a-f]{12}; \.agents\/spec\/archive\/realization\.md#R1@[0-9a-f]{12}$/,
		)
	})
	it('E12: a row with no input is refused and nothing is written', () => {
		expect(() => writeRow(fn({ inputs: [] }))).toThrow(/input/)
		expect(() => read(FN)).toThrow()
	})
	it('E13: a verdict that is not one of the seven is refused', () => {
		for (const v of ['holds', 'strained', 'flaky', 'known-failing', 'known-issue', 'unevaluated', 'declined']) {
			expect(() => writeRow(fn({ criterion: v, verdict: v, reason: 'because' }))).not.toThrow()
		}
		expect(() => writeRow(fn({ verdict: 'passed' }))).toThrow(/unknown verdict/)
	})
	it('E14: a code row with no case is refused', () => {
		expect(() => writeRow(fn({ case: '' }))).toThrow(/case/)
	})
	it('E15: known-issue and known-failing need a reason, and carry it', () => {
		expect(() => writeRow(fn({ verdict: 'known-issue' }))).toThrow(/reason/)
		expect(() => writeRow(design({ verdict: 'known-failing' }))).toThrow(/reason/)
		writeRow(design({ verdict: 'known-issue', reason: 'rename lands next' }))
		expect(rows(DS).verdicts[0]?.Reason).toBe('rename lands next')
	})
	it('E16: a mark row needs what the Oracle found and carries the date, the commit, and the hashes', () => {
		expect(() => writeRow(thin({ found: '' }))).toThrow(/found/)
		writeRow(thin())
		const row = rows(DS).marks[0] as Record<string, string>
		expect(row.Commit).toBe(git('rev-parse', '--short', 'HEAD'))
		expect(row.Inputs).toContain('realization.md#R1@')
	})
	it('E17: removing a mark removes its row alone, and says so when there is none', () => {
		writeRow(design())
		writeRow(thin())
		writeRow(thin({ criterion: 'R2', inputs: ['.agents/spec/archive/README.md#R2'] }))
		expect(writeRow({ file: DS, kind: 'thin', criterion: 'R1', remove: true, root }).action).toBe('removed')
		expect(rows(DS).marks.map((r) => r.Criterion)).toEqual(['R2'])
		expect(rows(DS).verdicts.map((r) => r.Criterion)).toEqual(['R1'])
		expect(writeRow({ file: DS, kind: 'thin', criterion: 'R1', remove: true, root }).action).toBe('unchanged')
	})
	it('E18: the Coverage marks section is added to a record that has none', () => {
		writeRow(design())
		expect(read(DS)).not.toContain('## Coverage marks')
		writeRow(thin())
		expect(read(DS)).toContain('## Coverage marks')
	})
	it('E19: a holds row reads none for its unsettled statements, and another verdict leaves it empty', () => {
		writeRow(fn())
		writeRow(fn({ criterion: 'E2', verdict: 'strained' }))
		writeRow(fn({ criterion: 'E3', unsettled: 'R5 (assumed)' }))
		expect(rows(FN).verdicts.map((r) => r.Unsettled)).toEqual(['none', '', 'R5 (assumed)'])
	})
	it('E20: the section goes when the last mark goes, and a cell stays one line with | escaped', () => {
		writeRow(thin())
		writeRow({ file: DS, kind: 'thin', criterion: 'R1', remove: true, root })
		expect(read(DS)).not.toContain('## Coverage marks')
		writeRow(fn({ reason: 'a | b\nc', verdict: 'declined' }))
		expect(
			read(FN)
				.split('\n')
				.filter((l) => l.startsWith('| E1')),
		).toHaveLength(1)
		expect(rows(FN).verdicts[0]?.Reason).toBe('a | b c')
	})
	it('E21: a record is read by column names: a missing column reads empty, an unknown one is an error', () => {
		put(
			DS,
			'# Verdicts: archive\n\n| Criterion | Verdict | Judged | Date | Commit | Inputs |\n| --- | --- | --- | --- | --- | --- |\n| R2 | holds | edge | 2026-11-30 | 0000000 | x@1 |\n',
		)
		writeRow(design())
		expect(read(DS)).toContain('| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |')
		expect(rows(DS).verdicts[0]).toMatchObject({ Criterion: 'R2', Reason: '' })
		put(
			DS,
			'# Verdicts: archive\n\n| Criterion | Verdict | Judged | Date | Commit | Rolled up | Inputs |\n| --- | --- | --- | --- | --- | --- | --- |\n| R2 | holds | edge | 2026-11-30 | 0000000 | x | x@1 |\n',
		)
		const before = read(DS)
		expect(() => writeRow(design())).toThrow(/Rolled up/)
		expect(read(DS)).toBe(before)
	})
	it('E22: a code row in a project record, or the reverse, is an error', () => {
		writeRow(design())
		expect(() => writeRow(fn({ file: DS }))).toThrow(/project record/)
		writeRow(fn())
		expect(() => writeRow(design({ file: FN }))).toThrow(/code record/)
		expect(() => writeRow(thin({ file: FN }))).toThrow(/code record/)
	})
	it('E23: the command line cannot set the commit or the date, and prints the row it wrote, or the action taken, as JSON', () => {
		const cwd = process.cwd()
		const printed: string[] = []
		const write = vi.spyOn(process.stdout, 'write').mockImplementation((chunk) => {
			printed.push(String(chunk))
			return true
		})
		const cli = (...args: string[]) => {
			printed.length = 0
			main(() => commands.record(args))
			return JSON.parse(printed.join(''))
		}
		process.chdir(root)
		try {
			const added = cli(
				'code',
				'--file',
				FN,
				'--criterion',
				'E1',
				'--case',
				'test: E1',
				'--verdict',
				'holds',
				'--input',
				'src/archive.spec.md',
				'--commit',
				'deadbee',
				'--date',
				'1999-01-01',
			)
			expect(added).toMatchObject({
				file: FN,
				kind: 'code',
				action: 'added',
				row: { Criterion: 'E1', Commit: git('rev-parse', '--short', 'HEAD') },
			})
			expect(added.row.Date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
			expect(added.row.Date).not.toBe('1999-01-01')
			expect(rows(FN).verdicts[0]).toMatchObject({ Commit: added.row.Commit, Date: added.row.Date })
			expect(cli('thin', '--remove', '--file', DS, '--criterion', 'R1')).toEqual({
				file: DS,
				kind: 'thin',
				action: 'unchanged',
			})
		} finally {
			process.chdir(cwd)
			write.mockRestore()
		}
		expect(process.exitCode ?? 0).toBe(0)
	})
	it('E24: a new record is named for its feature folder, or for its file without .verdicts.md', () => {
		expect(recordName('.agents/spec/archive/verdicts.md')).toBe('archive')
		expect(recordName('src/archive.verdicts.md')).toBe('archive')
		writeRow(fn())
		expect(read(FN).startsWith('# Verdicts: archive\n')).toBe(true)
	})
	it('E25: a declined row carries the run beside it in its reason', () => {
		writeRow(fn({ verdict: 'declined', reason: 'declined by the Council; run: holds' }))
		expect(rows(FN).verdicts[0]).toMatchObject({ Verdict: 'declined', Reason: 'declined by the Council; run: holds' })
	})
	it('E26: a readiness row sits in the Readiness section, keyed by the spec, naming its judge, hashing what the spec file says alone', () => {
		writeRow(design())
		const spec = '.agents/spec/archive/README.md'
		const first = writeRow({
			file: DS,
			kind: 'ready',
			spec,
			sections: ['Criteria'],
			judge: 'haiku',
			root,
			date: '2026-12-09',
		})
		expect(first.action).toBe('added')
		expect(first.row).toMatchObject({ Spec: 'README.md', Sections: 'Criteria', Judge: 'haiku', Date: '2026-12-09' })
		expect(first.row?.Inputs).toMatch(/^statements:README\.md@[0-9a-f]{12}$/)
		const text = read(DS)
		expect(text).toContain('## Readiness\n\n| Spec | Sections | Statements | Judge | Date | Commit | Inputs |')
		expect(text.indexOf('## Readiness')).toBeGreaterThan(text.indexOf('| R1 |'))
		expect(rows(DS).verdicts).toHaveLength(1)
		const again = writeRow({ file: DS, kind: 'ready', spec, judge: 'sonnet', root })
		expect(again.action).toBe('replaced')
		expect(rows(DS).ready).toEqual([expect.objectContaining({ Spec: 'README.md', Sections: 'all', Judge: 'sonnet' })])
		expect(() => writeRow({ file: DS, kind: 'ready', judge: 'haiku', root })).toThrow(/names the spec/)
		writeRow(fn())
		expect(() => writeRow({ file: FN, kind: 'ready', spec, judge: 'haiku', root })).toThrow(/code record/)
	})
	it('E37: a readiness row ends the review of its spec, and keeps the review of another', () => {
		put('.agents/spec/archive/README.md', READY_SPEC)
		const target = { root, file: DS, spec: join(root, '.agents/spec/archive/README.md') }
		const other = { ...target, spec: join(root, '.agents/spec/archive/child/README.md') }
		put('.agents/spec/archive/child/README.md', READY_SPEC)
		recordRound(target, { findings: [], judge: 'haiku' })
		recordRound(other, { findings: [{ text: 'none: C1', label: 'case' }], judge: 'haiku' })
		writeRow({ file: DS, kind: 'ready', spec: '.agents/spec/archive/README.md', judge: 'haiku', root })
		expect(rows(DS).review.map((r) => r.Spec)).toEqual(['child/README.md'])
	})
	it('E36: the review row sits in its own section, after the readiness one', () => {
		put('.agents/spec/archive/README.md', READY_SPEC)
		const target = { root, file: DS, spec: join(root, '.agents/spec/archive/README.md') }
		writeRow({ file: DS, kind: 'ready', spec: '.agents/spec/archive/README.md', judge: 'haiku', root })
		recordRound(target, { findings: [{ text: 'none: C1', label: 'case' }], judge: 'haiku' })
		const text = read(DS)
		expect(text).toContain(
			'## Review rounds\n\n| Spec | Findings | Left | Judge | Assumption | Showed | Found | Limit | Closing | Council | Graded | Date | Commit |\n',
		)
		expect(text.indexOf('## Review rounds')).toBeGreaterThan(text.indexOf('## Readiness'))
	})
	it('E36: the column an earlier version wrote is read and dropped, and any other unknown one is an error', () => {
		const old = (column: string) =>
			`# Verdicts: archive\n\n## Review rounds\n\n| Spec | Findings | ${column} | Date |\n| --- | --- | --- | --- |\n| README.md | 2 | outcome | 2026-12-22 |\n`
		expect(parseRecord(old('Sorted')).review).toEqual([{ Spec: 'README.md', Findings: '2', Date: '2026-12-22' }])
		expect(() => parseRecord(old('Other'))).toThrow(/does not name: Other/)
	})
	it('E30: a readiness row names the spec judge by its model; none, or self-judged, writes nothing', () => {
		const spec = '.agents/spec/archive/README.md'
		expect(() => writeRow({ file: DS, kind: 'ready', spec, root })).toThrow(/names the judge/)
		expect(() => writeRow({ file: DS, kind: 'ready', spec, judge: '', root })).toThrow(/names the judge/)
		expect(() => writeRow({ file: DS, kind: 'ready', spec, judge: 'self-judged', root })).toThrow(/names the judge/)
		put(spec, READY_SPEC)
		put('.agents/spec/archive/changes.md', READY_CHANGES)
		const cwd = process.cwd()
		process.chdir(root)
		try {
			for (const judge of [[], ['--judge', 'self-judged']]) {
				expect(() => commands.record(['ready', '--file', DS, '--spec', spec, ...judge])).toThrow(UsageError)
			}
		} finally {
			process.chdir(cwd)
		}
		expect(() => read(DS)).toThrow()
	})
	it('E46: a readiness row needs a reader run recorded for the purpose, goals, and non-goals as they stand', () => {
		put('.agents/spec/archive/README.md', READY_SPEC)
		put('.agents/spec/archive/changes.md', READY_CHANGES)
		const at = ['--file', DS, '--spec', '.agents/spec/archive']
		git('add', '-A')
		git('commit', '-q', '-m', 'held')
		const cwd = process.cwd()
		process.chdir(root)
		try {
			const ready = () => commands.record(['ready', ...at, '--judge', 'haiku', '--kind', 'standalone'])
			commands.record(['round', ...at, '--none', '--judge', 'haiku'])
			expect(ready).toThrow('independent reader is called for')
			commands.record(['reader', ...at, '--reader', 'haiku'])
			expect(readFileSync(join(root, DS), 'utf8')).toContain(
				'## Reader runs\n\n| Spec | Reader | Intent | Date | Commit |',
			)
			expect(ready()).toMatchObject({ row: { Spec: 'README.md' } })
		} finally {
			process.chdir(cwd)
		}
	})
	const SPEC_README = '.agents/spec/archive/README.md'
	const fork = '- **N1** (decided) a fork\n  <!-- ail -->'
	const excluding = (...nonGoals: string[]) =>
		put(SPEC_README, READY_SPEC.replace('Not a backup tool.', nonGoals.join('\n')))
	const reader = () => ({ root, file: DS, spec: join(root, SPEC_README) })
	/** A reader run over a spec whose non-goals are these. */
	const ran = (...nonGoals: string[]) => {
		excluding(...nonGoals)
		recordReader(reader(), 'haiku')
	}

	it.each([
		['derived', '- **N2** (derived) a mirror'],
		['with no state', '- **N2** a mirror'],
	])('E46: a new non-goal %s calls for a run, and a round does not add it', (_, nonGoal) => {
		ran(fork)
		const held = rows(DS).reader[0]?.Intent
		excluding(fork, nonGoal)
		expect(readerDue(reader())).toBe(true)
		recordRound(reader(), { findings: [], judge: 'haiku' })
		expect(rows(DS).reader[0]?.Intent).toBe(held)
		expect(readerDue(reader())).toBe(true)
	})
	it.each([
		['a parenthesis that is no state', (s: string) => s.replace('a fork', 'a fork (nor a mirror)')],
		['the second paragraph of the What', (s: string) => s.replace('They must get them back.', 'They want them back.')],
		['a goal taken out', (s: string) => s.replace(/- \*\*G1\*\*.*\n.*\n/, '')],
	])('E46: after a run, %s edited calls for one', (_, change) => {
		put(
			SPEC_README,
			READY_SPEC.replace('Not a backup tool.', fork).replace('keeps them.', 'keeps them.\n\nThey must get them back.'),
		)
		recordReader(reader(), 'haiku')
		const held = read(SPEC_README)
		expect(change(held)).not.toBe(held)
		put(SPEC_README, change(held))
		expect(readerDue(reader())).toBe(true)
	})
	it("E37: a child spec's round and readiness leave the parent's review and readiness rows as they were", () => {
		const child = '.agents/spec/archive/child/README.md'
		const parent = reader()
		const at = { root, file: DS, spec: join(root, child) }
		put(child, READY_SPEC)
		writeRow({ root, file: DS, kind: 'ready', spec: SPEC_README, judge: 'haiku' })
		recordRound(parent, { findings: [{ text: 'none: C1', label: 'case' }], judge: 'haiku' })
		const own = () => ({
			ready: rows(DS).ready.find((r) => r.Spec === 'README.md'),
			review: rows(DS).review.find((r) => r.Spec === 'README.md'),
		})
		const held = own()
		expect(held.ready).toBeDefined()
		expect(held.review).toBeDefined()
		recordRound(at, { findings: [], judge: 'haiku' })
		expect(own()).toEqual(held)
		writeRow({ root, file: DS, kind: 'ready', spec: child, judge: 'haiku' })
		expect(own()).toEqual(held)
		expect(rows(DS).review.map((r) => r.Spec)).toEqual(['README.md'])
	})
	it('E46: a run keeps one item of the intent with its hash, and leaves out an empty section', () => {
		excluding(fork, 'Not a mirror,\nnor a sync.')
		recordReader(reader(), 'haiku')
		const [row] = rows(DS).reader
		expect(row?.Intent?.split(', ').map((item) => item.split('@')[0])).toEqual([
			'Outcome',
			'What',
			'Goals:G1',
			'Non-goals:N1',
			expect.stringMatching(/^Non-goals:[0-9a-f]{12}$/),
		])
		excluding('None yet.')
		recordReader(reader(), 'haiku')
		expect(rows(DS).reader[0]?.Intent).not.toContain('Non-goals')
	})
	it.each([
		['state, annotation, and spacing', [fork.replace('(decided)', '(approved)').replace('a fork', 'a    fork')], false],
		['a criterion or an actor added', [fork, 'IGNORED'], false],
		['a settled non-goal added', [fork, '- **N2** (accepted) a mirror'], false],
		['an unsettled non-goal added', [fork, '- **N2** (assumed) a mirror'], true],
		['a prose non-goal added', [fork, '', 'Not a mirror.'], true],
		['a settled non-goal reworded', [fork.replace('a fork', 'a fork or a mirror')], true],
		['a non-goal taken out', ['None yet.'], true],
	])('E46: after a run, %s calls for one as it should', (name, nonGoals, due) => {
		ran(fork)
		if (name === 'a criterion or an actor added')
			put(SPEC_README, `${READY_SPEC.replace('Not a backup tool.', fork)}\n- **A2** (decided) the reader.\n`)
		else excluding(...nonGoals)
		expect(readerDue(reader())).toBe(due)
	})
	it('E46: a changed outcome, What, or goal calls for a run', () => {
		ran(fork)
		const held = read(SPEC_README)
		for (const [from, to] of [
			['restore a note', 'recover a note'],
			['Writers lose notes.', 'Writers delete notes.'],
			['gets a deleted note back', 'gets every deleted note back'],
		]) {
			put(SPEC_README, held.replace(from as string, to as string))
			expect(readerDue(reader())).toBe(true)
		}
	})
	it('E46: a round adds a newly settled non-goal to the baseline, so taking it out again calls for a run', () => {
		ran(fork)
		excluding(fork, '- **N2** (decided) a mirror', '- **N3** (assumed) a sync')
		recordRound(reader(), { findings: [], judge: 'haiku' })
		expect(rows(DS).reader[0]?.Intent).toContain('Non-goals:N2@')
		expect(rows(DS).reader[0]?.Intent).not.toContain('Non-goals:N3@')
		excluding(fork)
		expect(readerDue(reader())).toBe(true)
	})
	it('E46: a readiness row, on an acceptance too, moves the baseline to the intent it accepted', () => {
		const at = ['--file', DS, '--spec', '.agents/spec/archive']
		put('.agents/spec/archive/changes.md', `${READY_CHANGES}\n## N1\n\nRecord: (decided)\n`)
		excluding(fork)
		git('add', '-A')
		git('commit', '-q', '-m', 'held')
		const cwd = process.cwd()
		process.chdir(root)
		try {
			const ready = (...more: string[]) =>
				commands.record(['ready', ...at, '--judge', 'haiku', '--kind', 'standalone', ...more])
			commands.record(['round', ...at, '--none', '--judge', 'haiku'])
			commands.record(['reader', ...at, '--reader', 'haiku'])
			// An older baseline, which lacks the settled N1 the spec holds now.
			const without = () => put(DS, read(DS).replace(/, Non-goals:N1@[0-9a-f]{12}/, ''))
			without()
			expect(ready()).toMatchObject({ row: { Spec: 'README.md' } })
			expect(rows(DS).reader[0]?.Intent).toContain('Non-goals:N1@')
			without()
			put(SPEC_README, read(SPEC_README).replace('- None open.', "- Q1: (kept open by the Council's choice) Warn?"))
			commands.record(['round', ...at, '--case', 'none: C4 line 3', '--judge', 'haiku'])
			without()
			expect(ready('--accepted-by', '#9 Q50', '--left', 'Q1')).toMatchObject({ row: { Spec: 'README.md' } })
			expect(rows(DS).reader[0]?.Intent).toContain('Non-goals:N1@')
		} finally {
			process.chdir(cwd)
		}
	})
	/** The hash an earlier version kept: of the outcome, What, Goals, and Non-goals, states and comments left out. */
	const releasedHash = () => {
		// Each comment of the fixture opens once and closes once.
		const [head = '', ...rest] = (read(SPEC_README).split('## Actors')[0] as string).split('<!--')
		const text = [head, ...rest.map((part) => part.slice(part.indexOf('-->') + 3))].join('')
		return createHash('sha256')
			.update(
				text
					.replace(/\((approved|decided|assumed)\)/g, '')
					.replace(/\s+/g, ' ')
					.trim(),
			)
			.digest('hex')
			.slice(0, 12)
	}
	it('E46: a run an earlier version recorded stands while its hash of the intent does, and gets its items at a round', () => {
		ran(fork)
		const items = rows(DS).reader[0]?.Intent as string
		const released = releasedHash()
		put(DS, read(DS).replace(items, released))
		expect(readerDue(reader())).toBe(false)
		excluding(fork, '- **N2** (decided) a mirror')
		expect(readerDue(reader())).toBe(true)
		recordRound(reader(), { findings: [], judge: 'haiku' })
		expect(rows(DS).reader[0]?.Intent).toBe(released)
		excluding(fork)
		recordRound(reader(), { findings: [], judge: 'haiku' })
		expect(rows(DS).reader[0]?.Intent).toBe(items)
	})
	const cell = () => rows(DS).reader[0]?.Intent as string
	const keys = () =>
		cell()
			.split(', ')
			.map((item) => item.split('@')[0])
	const g2 = '- **G2** (approved) The writer finds it fast.\n  <!-- ail -->'
	/** The spec with these lines after its one goal. */
	const goals = (more: string, nonGoals = fork) =>
		put(
			SPEC_README,
			READY_SPEC.replace('Not a backup tool.', nonGoals).replace('\n## Non-goals', `\n${more}\n\n## Non-goals`),
		)
	/** Runs `body` in the project, where the commands are run. */
	const inRoot = (body: (at: string[]) => void) => {
		put('.agents/spec/archive/changes.md', `${READY_CHANGES}\n## N1\n\nRecord: (decided)\n`)
		git('add', '-A')
		git('commit', '-q', '-m', 'held')
		const cwd = process.cwd()
		process.chdir(root)
		try {
			body(['--file', DS, '--spec', '.agents/spec/archive'])
		} finally {
			process.chdir(cwd)
		}
	}

	it.each([
		['a question the spec does not have', 'Q9'],
		['a question still open', 'Q2'],
	])('E8: record ready refuses --left with %s, and writes nothing', (_, left) => {
		excluding(fork)
		put(
			SPEC_README,
			read(SPEC_README).replace(
				'- None open.',
				"- Q1: (kept open by the Council's choice) Warn?\n- Q2: Is it so? It is assumed.",
			),
		)
		inRoot((at) => {
			commands.record(['reader', ...at, '--reader', 'haiku'])
			commands.record(['round', ...at, '--case', 'none: C4 line 3', '--judge', 'haiku'])
			const ready = (q: string) =>
				commands.record([
					'ready',
					...at,
					'--judge',
					'haiku',
					'--kind',
					'standalone',
					'--accepted-by',
					'#9 Q50',
					'--left',
					q,
				])
			expect(() => ready(left)).toThrow(new RegExp(`not kept open in the spec: ${left}`))
			expect(rows(DS).ready).toEqual([])
			// The one the Council keeps open is taken.
			expect(ready('Q1')).toMatchObject({ row: { Spec: 'README.md' } })
		})
	})
	it('E46: an acceptance while a run is called for writes no row', () => {
		excluding(fork)
		put(SPEC_README, read(SPEC_README).replace('- None open.', "- Q1: (kept open by the Council's choice) Warn?"))
		inRoot((at) => {
			commands.record(['round', ...at, '--case', 'none: C4 line 3', '--judge', 'haiku'])
			expect(() =>
				commands.record([
					'ready',
					...at,
					'--judge',
					'haiku',
					'--kind',
					'standalone',
					'--accepted-by',
					'#9 Q50',
					'--left',
					'Q1',
				]),
			).toThrow('independent reader is called for')
			expect(rows(DS).ready).toEqual([])
			expect(read(DS)).not.toContain('## Readiness')
		})
	})
	it.each([
		['a settled goal added', () => goals(g2), true],
		['a prose block added under the Goals', () => goals('And it is quick.'), true],
		['`None yet.` under the Goals', () => goals('None yet.'), false],
		['a non-goal added as approved', () => excluding(fork, '- **N2** (approved) a mirror'), false],
		[
			'two settled non-goals added at once',
			() => excluding(fork, '- **N2** (decided) a mirror', '- **N3** (accepted) a sync'),
			false,
		],
		['an annotation edited', () => excluding(fork.replace('<!-- ail -->', '<!-- ail from: G1 -->')), false],
		['a comment added', () => excluding(`${fork}\n<!-- a note -->`), false],
		['the lines of a bullet rewrapped', () => excluding('- **N1** (decided) a\n  fork\n  <!-- ail -->'), false],
	])('E46: after a run, %s', (_, change, due) => {
		ran(fork)
		change()
		expect(readerDue(reader())).toBe(due)
	})
	it('E46: reordering non-goals that have IDs calls for no run', () => {
		const sync = '- **N2** (assumed) a sync\n  <!-- ail -->'
		ran(fork, sync)
		excluding(sync, fork)
		expect(readerDue(reader())).toBe(false)
	})
	it('E46: a paragraph rewrapped, or with a comment put between its lines, calls for no run', () => {
		ran('Not a mirror, nor a sync.')
		excluding('Not a mirror,\nnor a sync.')
		expect(readerDue(reader())).toBe(false)
		excluding('Not a mirror,\n<!-- a note -->\nnor a sync.')
		expect(readerDue(reader())).toBe(false)
		excluding('Not a mirror,\n<!--\na note\n-->\nnor a sync.')
		expect(readerDue(reader())).toBe(false)
		excluding('Not a mirror,\n  <!-- an indented note -->\nnor a sync.')
		expect(readerDue(reader())).toBe(false)
	})
	it('E46: goals that read `None yet.` are no item', () => {
		put(SPEC_README, READY_SPEC.replace(/- \*\*G1\*\*.*\n.*\n/, 'None yet.\n'))
		recordReader(reader(), 'haiku')
		expect(keys()).toEqual(['Outcome', 'What', expect.stringMatching(/^Non-goals:/)])
	})
	it('E46: a round accepts no changed or removed item, and adds no newly settled goal', () => {
		ran(fork, '- **N2** (assumed) a sync')
		const held = cell()
		goals(g2, fork.replace('a fork', 'a mirror'))
		put(SPEC_README, read(SPEC_README).replace('gets a deleted note back', 'gets every note back'))
		recordRound(reader(), { findings: [], judge: 'haiku' })
		expect(cell()).toBe(held)
		expect(readerDue(reader())).toBe(true)
	})
	it('E46: each spec of a record keeps its own reader row', () => {
		const child = '.agents/spec/archive/child/README.md'
		ran(fork)
		const first = cell()
		put(child, READY_SPEC)
		recordReader({ root, file: DS, spec: join(root, child) }, 'sonnet')
		expect(rows(DS).reader.map((r) => [r.Spec, r.Reader])).toEqual([
			['README.md', 'haiku'],
			['child/README.md', 'sonnet'],
		])
		expect(cell()).toBe(first)
		expect(readerDue(reader())).toBe(false)
	})
	it('E46: a readiness row replaces the one hash of an earlier version that still matches', () => {
		excluding(fork)
		inRoot((at) => {
			commands.record(['round', ...at, '--none', '--judge', 'haiku'])
			commands.record(['reader', ...at, '--reader', 'haiku'])
			const items = cell()
			put(DS, read(DS).replace(items, releasedHash()))
			commands.record(['ready', ...at, '--judge', 'haiku', '--kind', 'standalone'])
			expect(cell()).toBe(items)
		})
	})
	it('E46: a run made when one is due lists every item as it stands', () => {
		ran(fork)
		goals(g2, `${fork}\n- **N2** (assumed) a mirror`)
		expect(readerDue(reader())).toBe(true)
		recordReader(reader(), 'haiku')
		expect(keys()).toEqual(['Outcome', 'What', 'Goals:G1', 'Goals:G2', 'Non-goals:N1', 'Non-goals:N2'])
		expect(readerDue(reader())).toBe(false)
	})
	it('E8: a readiness, a reader, a round, and a code row change no spec file and no other row', () => {
		excluding(fork)
		writeRow(thin())
		writeRow(design())
		writeRow(fn({ criterion: 'E2' }))
		recordReader(reader(), 'haiku')
		const specs = () =>
			[SPEC_README, '.agents/spec/archive/realization.md', 'src/archive.spec.md'].map((path) => read(path))
		inRoot((at) => {
			const held = specs()
			const others = () => {
				const { verdicts, marks } = rows(DS)
				return { verdicts, marks, code: rows(FN).verdicts.find((r) => r.Criterion === 'E2') }
			}
			const before = others()
			const writes = [
				() => commands.record(['reader', ...at, '--reader', 'haiku']),
				() => commands.record(['round', ...at, '--none', '--judge', 'haiku']),
				() => commands.record(['ready', ...at, '--judge', 'haiku', '--kind', 'standalone']),
				() => writeRow(fn({ criterion: 'E1' })),
			]
			for (const write of writes) {
				write()
				expect(specs()).toEqual(held)
				expect(others()).toEqual(before)
			}
		})
	})
	it('E46: a round after a non-goal is taken out leaves Intent as it is, and the run still due', () => {
		ran(fork, '- **N2** (decided) a mirror')
		const held = cell()
		excluding(fork)
		recordRound(reader(), { findings: [], judge: 'haiku' })
		expect(cell()).toBe(held)
		expect(readerDue(reader())).toBe(true)
	})
	it('E46: a round that sees a reworded goal with a newly settled non-goal leaves the run due', () => {
		ran(fork)
		excluding(fork, '- **N2** (decided) a mirror')
		put(SPEC_README, read(SPEC_README).replace('gets a deleted note back', 'gets every note back'))
		recordRound(reader(), { findings: [], judge: 'haiku' })
		expect(cell()).toContain('Non-goals:N2@')
		expect(readerDue(reader())).toBe(true)
	})
	it("E46: a round and a readiness row of one spec leave another spec's reader row as it was", () => {
		const child = '.agents/spec/archive/child/README.md'
		put(child, READY_SPEC)
		recordReader({ root, file: DS, spec: join(root, child) }, 'sonnet')
		excluding(fork)
		inRoot((at) => {
			commands.record(['reader', ...at, '--reader', 'haiku'])
			const childRow = () => rows(DS).reader.find((r) => r.Spec === 'child/README.md')
			const held = childRow()
			excluding(fork, '- **N2** (decided) a mirror\n  <!-- ail -->')
			put(
				'.agents/spec/archive/changes.md',
				`${READY_CHANGES}\n## N1\n\nRecord: (decided)\n\n## N2\n\nRecord: (decided)\n`,
			)
			commands.record(['round', ...at, '--none', '--judge', 'haiku'])
			commands.record(['ready', ...at, '--judge', 'haiku', '--kind', 'standalone'])
			expect(childRow()).toEqual(held)
		})
	})
	/** A review stopped, answered by the Council with this edit of the non-goals, then passed by its closing read. */
	const answeredAndRead = (...nonGoals: string[]) => {
		put('.agents/cyber-sdd/config.json', '{ "specReviewRounds": 1 }')
		ran(fork)
		const fails = { findings: [{ text: 'none: C1', label: 'case' as const }], judge: 'haiku' }
		recordRound(reader(), fails)
		excluding(fork, '')
		expect(recordRound(reader(), fails)).toMatchObject({ stop: true })
		recordRound(reader(), { council: '#9 Q50', as: 'answers' })
		excluding(...nonGoals)
		expect(recordRound(reader(), { findings: [], judge: 'haiku' })).toMatchObject({ passed: true, stop: false })
	}
	const ready = (...accepted: { by: string; left: string[] }[]) => judgeCell(reader(), 'haiku', [], accepted[0])
	const acceptedBy = { by: '#9 Q31', left: [] }
	it('E46: after a stop, answers that reworded a non-goal call for a run, which the acceptance does without', () => {
		answeredAndRead('- **N1** (decided) a fork of it\n  <!-- ail -->')
		expect(readerDue(reader())).toBe(true)
		expect(ready(acceptedBy)).toBe(
			'haiku; intent the reader has not read: Non-goals:N1; accepted by the Council: #9 Q31',
		)
	})
	it('E46: answers that only add a settled non-goal call for no run after their closing read', () => {
		answeredAndRead(fork, '- **N2** (decided) a mirror')
		expect(readerDue(reader())).toBe(false)
		expect(ready()).toBe('haiku')
		expect(ready(acceptedBy)).toBe('haiku; accepted by the Council: #9 Q31')
	})
	it('E46: record ready writes the accepted row of a review that stopped while a run is called for, and moves the baseline', () => {
		answeredAndRead('- **N1** (decided) a fork of it\n  <!-- ail -->')
		inRoot((at) => {
			const record = (...more: string[]) =>
				commands.record(['ready', ...at, '--judge', 'haiku', '--kind', 'standalone', ...more])
			expect(() => record()).toThrow('independent reader is called for')
			expect(() => record('--left', 'Q1')).toThrow(/--left goes with --accepted-by/)
			expect(record('--accepted-by', '#9 Q31')).toMatchObject({
				row: { Judge: 'haiku; intent the reader has not read: Non-goals:N1; accepted by the Council: #9 Q31' },
			})
			expect(rows(DS).review).toEqual([])
			expect(readerDue(reader())).toBe(false)
		})
	})
	const KEPT = "- Q1: (kept open by the Council's choice) Warn?"
	const oneCase = { findings: [{ text: 'none: C1', label: 'case' as const }], judge: 'haiku' }
	const accepting = (at: string[]) =>
		commands.record([
			'ready',
			...at,
			'--judge',
			'haiku',
			'--kind',
			'standalone',
			'--accepted-by',
			'#9 Q31',
			'--left',
			'Q1',
		])
	it('E8, E46: a stop of an earlier count waives no reader run, so an acceptance with findings left writes no row', () => {
		answeredAndRead(fork)
		put('.agents/cyber-sdd/config.json', '{ "specReviewRounds": 6 }')
		recordRound(reader(), { council: '#9 Q50', as: 'more-rounds' })
		excluding('- **N1** (decided) a fork of it\n  <!-- ail -->')
		put(SPEC_README, read(SPEC_README).replace('- None open.', KEPT))
		expect(recordRound(reader(), oneCase)).toMatchObject({ readerDue: true })
		inRoot((at) => {
			expect(() => accepting(at)).toThrow('independent reader is called for')
			expect(rows(DS).ready).toEqual([])
		})
	})
	it('E8: a row accepted with findings left after a stop names the intent the reader has not read', () => {
		put('.agents/cyber-sdd/config.json', '{ "specReviewRounds": 1 }')
		ran(fork)
		recordRound(reader(), oneCase)
		excluding('- **N1** (decided) a fork of it\n  <!-- ail -->')
		expect(recordRound(reader(), oneCase)).toMatchObject({ stop: true, readerDue: true })
		put(SPEC_README, read(SPEC_README).replace('- None open.', KEPT))
		inRoot((at) =>
			expect(accepting(at)).toMatchObject({
				row: {
					Judge:
						'haiku; findings left: Q1; intent the reader has not read: Non-goals:N1; accepted by the Council: #9 Q31',
				},
			}),
		)
	})
	it('E46: the accepted row of a spec no reader ever read names every item of its intent', () => {
		answeredAndRead(fork)
		put(DS, read(DS).replace(/\n## Reader runs[\s\S]*/, ''))
		expect(ready(acceptedBy)).toContain('not read: Outcome, What, Goals:G1, Non-goals:N1; accepted')
	})
	it('E46: a reader row carries the date and the commit of its run', () => {
		git('add', '-A')
		git('commit', '-q', '--allow-empty', '-m', 'held')
		ran(fork)
		const d = new Date()
		const two = (n: number) => String(n).padStart(2, '0')
		expect(rows(DS).reader[0]).toMatchObject({
			Date: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`,
			Commit: expect.stringMatching(
				new RegExp(`^${git('rev-parse', '--short', 'HEAD').trim()} \\(text [0-9a-f]{12}\\)$`),
			),
		})
	})
	it('E46: a row written now parses under the released columns, and reads there as a hash that does not match', () => {
		ran(fork, '- **N2** (assumed) a mirror')
		const [, section = ''] = read(DS).split('## Reader runs\n\n')
		const [header, , line = ''] = section.split('\n')
		expect(header).toBe('| Spec | Reader | Intent | Date | Commit |')
		const values = cells(line)
		expect(values).toHaveLength(5)
		expect(values[2]).not.toMatch(/^[0-9a-f]{12}$/)
		expect(values[2]).toContain('Non-goals:N2@')
	})
	it('E29: the row reads the same whichever folder the command runs in', () => {
		const spec = '.agents/spec/archive/README.md'
		const cwd = process.cwd()
		const run = (dir: string, file: string, specArg: string) => {
			process.chdir(join(root, dir))
			try {
				commands.record(['round', '--file', file, '--spec', specArg, '--none', '--judge', 'haiku'])
				commands.record(['reader', '--file', file, '--spec', specArg, '--reader', 'haiku'])
				return commands.record([
					'ready',
					'--file',
					file,
					'--spec',
					specArg,
					'--judge',
					'haiku',
					'--kind',
					'standalone',
				]) as {
					row: Record<string, string>
				}
			} catch (e) {
				return e as Failed
			} finally {
				process.chdir(cwd)
			}
		}
		put(spec, READY_SPEC)
		put('.agents/spec/archive/changes.md', READY_CHANGES)
		git('add', '-A')
		git('commit', '-q', '-m', 'held')
		const fromRoot = run('.', DS, '.agents/spec/archive')
		const fromFolder = run('.agents/spec/archive', 'verdicts.md', '.')
		expect(fromRoot).not.toBeInstanceOf(Failed)
		expect((fromRoot as { row: Record<string, string> }).row).toMatchObject({
			Spec: 'README.md',
			Inputs: expect.stringMatching(/^statements:README\.md@/),
		})
		expect((fromFolder as { row: Record<string, string> }).row).toMatchObject(
			(fromRoot as { row: Record<string, string> }).row,
		)
		process.chdir(root)
		try {
			const found = commands.stale(['--file', DS, '--ready', '--spec', '.agents/spec/archive']) as Record<
				string,
				unknown
			>
			expect(found).toMatchObject({ recorded: true, judged: true, judge: 'haiku', stale: false })
		} finally {
			process.chdir(cwd)
		}
	})
	it('E27: record ready checks readiness itself and writes nothing for a spec that is not ready', () => {
		const spec = '.agents/spec/archive/README.md'
		put(spec, '# Archive\n\nOne line.\n\n## Use cases\n\n## Criteria\n\n## Open questions\n\n- Q1: which?\n')
		const cwd = process.cwd()
		process.chdir(root)
		try {
			let thrown: unknown
			try {
				commands.record(['ready', '--file', DS, '--spec', spec, '--judge', 'haiku'])
			} catch (e) {
				thrown = e
			}
			expect(thrown).toBeInstanceOf(Failed)
			expect((thrown as Failed).result).toMatchObject({ recorded: false, ready: false })
			expect(() => read(DS)).toThrow()
		} finally {
			process.chdir(cwd)
		}
	})
	it('E28: an absolute --file inside the repository writes that file, not one under the root again', () => {
		const result = writeRow(thin({ file: join(root, DS) }))
		expect(result.action).toBe('added')
		expect(rows(DS).marks.map((mark) => mark.Criterion)).toEqual(['R1'])
	})
	it('E31: recording a row drops each other row whose criterion the spec beside the record no longer declares, and names it', () => {
		writeRow(design())
		writeRow(design({ criterion: 'R2', inputs: ['.agents/spec/archive/README.md#R2'] }))
		writeRow(thin({ criterion: 'R2', inputs: ['.agents/spec/archive/README.md#R2'] }))
		put('.agents/spec/archive/README.md', '- **R1** (approved) one\n- **R3** (approved) two, reworded\n')
		const result = writeRow(design({ criterion: 'R3', inputs: ['.agents/spec/archive/README.md#R3'] }))
		expect(result).toMatchObject({ action: 'added', dropped: ['R2'] })
		expect(rows(DS).verdicts.map((r) => r.Criterion)).toEqual(['R1', 'R3'])
		expect(rows(DS).marks).toEqual([])
		expect(writeRow(design())).not.toHaveProperty('dropped')
	})
	it('E31: an edge label alone declares nothing, and a row keyed by a file, or beside no readable spec, stays', () => {
		put('src/archive.spec.md', '```mermaid\nflowchart TD\n  A -->|E2: gone| B\n```\n\n- **E1** (derived) one\n')
		writeRow(fn({ criterion: 'E2' }))
		expect(writeRow(fn({ criterion: 'src/archive.spec.md' })).dropped).toEqual(['E2'])
		expect(writeRow(fn({ criterion: 'E1' }))).not.toHaveProperty('dropped')
		expect(rows(FN).verdicts.map((r) => r.Criterion)).toEqual(['src/archive.spec.md', 'E1'])
		put('src/archive.spec.md', 'no statement yet')
		expect(writeRow(fn({ criterion: 'E5' }))).not.toHaveProperty('dropped')
		rmSync(join(root, 'src/archive.spec.md'))
		expect(writeRow(fn({ criterion: 'E6', inputs: ['.agents'] }))).not.toHaveProperty('dropped')
	})
	describe('a criterion whose statement changed since its row', () => {
		const SPEC = 'src/archive.spec.md'
		const e1 = (over = {}) => fn({ criterion: 'E1', inputs: [`${SPEC}#E1`, 'src/archive.test.ts'], ...over })
		const text = (words: string) => put(SPEC, `- **E1** (derived) ${words}\n  <!-- ail -->\n- **E2** (derived) two\n`)
		const reason = () => rows(FN).verdicts.find((r) => r.Criterion === 'E1')?.Reason
		beforeEach(() => {
			text('one')
			put('src/archive.test.ts', 'a')
		})
		it('E32: a holds is refused with no note, says what to do, and writes nothing', () => {
			writeRow(e1())
			text('one, reworded')
			const before = read(FN)
			expect(() => writeRow(e1())).toThrow(/statement of E1 changed.*compare each test.*--recheck/)
			expect(read(FN)).toBe(before)
			expect(writeRow(e1({ recheck: 'the test already checks it' })).action).toBe('replaced')
			expect(writeRow(e1()).action).toBe('replaced')
		})
		it('E32: a first row, a changed test, a reworded neighbor, and a changed annotation need no note', () => {
			expect(writeRow(e1()).action).toBe('added')
			put('src/archive.test.ts', 'b')
			put(SPEC, '- **E1** (derived) one\n  <!-- ail sdd.why: x -->\n- **E2** (derived) two, reworded\n')
			expect(writeRow(e1()).action).toBe('replaced')
			expect(reason()).toBe('')
		})
		it('E32: the command takes the note as --recheck, and refuses with a usage error', () => {
			const args = ['code', '--file', join(root, FN), '--criterion', 'E1', '--case', 't', '--verdict', 'holds']
			const cwd = vi.spyOn(process, 'cwd').mockReturnValue(root)
			try {
				writeRow(e1())
				text('one, reworded')
				const input = ['--input', `${SPEC}#E1`]
				expect(() => commands.record([...args, ...input])).toThrow(UsageError)
				expect(commands.record([...args, ...input, '--recheck', 'updated the test'])).toMatchObject({
					action: 'replaced',
				})
			} finally {
				cwd.mockRestore()
			}
		})
		it('E33: the note is kept in the Reason, after the reason given', () => {
			writeRow(e1())
			text('one, reworded')
			writeRow(e1({ recheck: 'the test now checks a | b', reason: 'cleared an issue' }))
			expect(reason()).toBe('cleared an issue; recheck: the test now checks a | b')
			expect(() => writeRow(e1({ recheck: ' ' }))).toThrow('--recheck says')
			expect(() => writeRow(design({ recheck: 'x' }))).toThrow('--recheck says')
		})
		it('E34: another verdict is written with no note and carries the recheck on until a row has it', () => {
			writeRow(e1())
			text('one, reworded')
			writeRow(e1({ verdict: 'strained', reason: 'it fails' }))
			expect(reason()).toMatch(/^it fails; recheck due/)
			writeRow(e1({ verdict: 'strained', reason: reason() }))
			expect(reason()?.match(/recheck due/g)).toHaveLength(1)
			expect(() => writeRow(e1())).toThrow('--recheck')
			writeRow(e1({ verdict: 'strained', reason: reason(), recheck: 'rewrote the test' }))
			expect(reason()).toBe('it fails; recheck: rewrote the test')
			expect(writeRow(e1()).action).toBe('replaced')
		})
		it('E35: a holds over a row that does not record its statement needs the note', () => {
			writeRow(e1({ inputs: ['src/archive.test.ts'] }))
			expect(() => writeRow(e1())).toThrow('does not record its statement')
			put(FN, read(FN).replace(/\| [^|]*@[^|]* \|/, '|  |'))
			expect(rows(FN).verdicts[0]?.Inputs).toBe('')
			expect(() => writeRow(e1())).toThrow('does not record its statement')
			expect(writeRow(e1({ recheck: 'it fits' })).action).toBe('replaced')
		})
		it('E32: a row keyed by a file, as a judge writes, needs no note', () => {
			const piece = { criterion: SPEC, case: 'judge: archive', inputs: [SPEC] }
			writeRow(fn(piece))
			text('one, reworded')
			expect(writeRow(fn(piece)).action).toBe('replaced')
		})
	})
})

describe('what the script settles in a code row', () => {
	const REC = 'src/archive.verdicts.md'
	const FILE = 'test/archive.test.js'
	const TITLE = 'E1: a merged branch is returned under archive/'
	const statements = (e2 = 'assumed') =>
		`- **E1** (approved) a merged branch is returned.\n  <!-- ail -->\n- **E2** (${e2}) an unmerged branch is left out.\n  <!-- ail -->\n`
	const code = (more: Partial<Parameters<typeof recordRow>[0]> = {}) =>
		recordRow({
			root,
			file: REC,
			kind: 'code',
			criterion: 'E1',
			case: `${FILE}: E1`,
			verdict: 'holds',
			inputs: [`src/archive.spec.md#${(more.criterion ?? 'E1').replace(/^.*#/, '')}`],
			...more,
		})
	const rowsOf = () => parseRecord(read(REC)).verdicts
	beforeEach(() => {
		put('package.json', '{}')
		put('src/archive.spec.md', statements())
		put(FILE, `test('${TITLE}', () => {})\ntest('E2: an unmerged branch isn\\'t returned', () => {})\n`)
	})

	it('E19: a holds of an unsettled criterion names it, merged with the statements given and without a second one', () => {
		const cell = (unsettled?: string, verdict = 'holds') => code({ criterion: 'E2', unsettled, verdict }).row?.Unsettled
		expect(cell()).toBe('E2 (assumed)')
		expect(cell('none')).toBe('E2 (assumed)')
		expect(cell('other.spec.md#E2 (derived)')).toBe('other.spec.md#E2 (derived); E2 (assumed)')
		expect(cell('E2 (assumed)')).toBe('E2 (assumed)')
		expect(cell('src/archive.spec.md#E2 (assumed)')).toBe('src/archive.spec.md#E2 (assumed)')
		expect(cell(undefined, 'strained')).toBe('')
		expect(code().row?.Unsettled).toBe('none')
		put('src/archive.spec.md', statements('decided'))
		expect(code({ criterion: 'E2', recheck: 'only the state changed' }).row?.Unsettled).toBe('none')
	})

	it('E38: a criterion named with its spec path is written as its bare ID, whichever folder the path is read from', () => {
		for (const path of [
			'src/archive.spec.md',
			'./src/archive.spec.md',
			'archive.spec.md',
			'pkg/../src/archive.spec.md',
		])
			expect(code({ criterion: `${path}#E1` }).row?.Criterion).toBe('E1')
		expect(rowsOf()).toHaveLength(1)
		expect(code({ criterion: 'src/other.spec.md#E1' }).row?.Criterion).toBe('src/other.spec.md#E1')
		expect(code({ criterion: 'src/archive.spec.md', case: 'judge: archive' }).row).toMatchObject({
			Criterion: 'src/archive.spec.md',
			Case: 'judge: archive',
			Unsettled: 'none',
		})
	})

	it('E38: a row in the old form is replaced, two in both forms become one, and its changed statement is still compared', () => {
		code({ criterion: 'E2' })
		const line = read(REC)
			.split('\n')
			.find((l) => l.startsWith('| E2 ')) as string
		const old = line.replace('| E2 ', '| src/archive.spec.md#E2 ')
		put(REC, read(REC).replace(line, old))
		expect(code({ criterion: 'E2' }).action).toBe('replaced')
		expect(rowsOf().map((r) => r.Criterion)).toEqual(['E2'])
		put(REC, `${read(REC)}${old}\n`)
		code({ criterion: 'E2' })
		expect(rowsOf().map((r) => r.Criterion)).toEqual(['E2'])
		put(REC, read(REC).replace('| E2 ', '| src/archive.spec.md#E2 '))
		put('src/archive.spec.md', statements().replace('left out', 'dropped'))
		expect(() => code({ criterion: 'src/archive.spec.md#E2' })).toThrow(/--recheck/)
	})

	it('E38: a project row and a mark are written, and a mark removed, under the bare ID', () => {
		const file = '.agents/spec/archive/verdicts.md'
		const inputs = ['.agents/spec/archive/README.md#R1']
		const row = { root, file, inputs, verdict: 'holds', judged: 'x' }
		for (const path of ['.agents/spec/archive/README.md', '.agents/spec/archive', 'archive'])
			expect(writeRow({ ...row, kind: 'project', criterion: `${path}#R1` }).row?.Criterion).toBe('R1')
		expect(parseRecord(read(file)).verdicts).toHaveLength(1)
		writeRow({ ...row, kind: 'thin', criterion: 'archive#R1', found: 'f' })
		expect(parseRecord(read(file)).marks.map((r) => r.Criterion)).toEqual(['R1'])
		expect(writeRow({ ...row, kind: 'thin', criterion: 'archive#R1', remove: true }).action).toBe('removed')
	})

	it('E39: a case with no full title gets the one title that cites the criterion', () => {
		const cell = (c: string, id = 'E1') => code({ case: c, criterion: id }).row?.Case
		for (const c of [FILE, `${FILE}: E1`, `${FILE} E1`, `${FILE}#E1`, `${FILE}: "E1: merged branches"`])
			expect(cell(c)).toBe(`${FILE}: ${TITLE}`)
		expect(cell(FILE, 'E2')).toBe(`${FILE}: E2: an unmerged branch isn't returned`)
		put(FILE, `describe('E1: archive', () => { it('E1: one', () => {}) })\n`)
		expect(cell(FILE)).toBe(`${FILE}: E1: one`)
		put(FILE, `describe('E1: archive', () => { it('one', () => {}); it('two', () => {}) })\n`)
		expect(cell(FILE)).toBe(`${FILE}: E1: archive`)
	})

	it('E39: a full title, an eval case, and a case that names no test file stay as given', () => {
		put(
			FILE,
			`test('${TITLE}', () => {})\ntest.each([1])('E1: takes %s branches', () => {})\ntest('plain', () => {})\n`,
		)
		put('src/evals/x/evals.yaml', 'outcome:\n  - id: export-empty\n')
		for (const c of [
			`${FILE}: ${TITLE}`,
			`${FILE} > "${TITLE}" (2 runs)`,
			`${FILE}: E1: takes 3 branches`,
			`${FILE}: plain`,
			'eval: export-empty',
			'export-empty',
			'src/evals/x/evals.yaml: export-empty',
			'test: E1',
			'test/gone.test.js: E1',
		])
			expect(code({ case: c }).row?.Case).toBe(c)
	})

	it('E40: no title, or several, that cite the criterion refuse the case and list the titles, and nothing is written', () => {
		put(FILE, `test('E1: one', () => {})\ntest('E1: two', () => {})\ntest('other', () => {})\n`)
		expect(() => code()).toThrow(/these titles cite E1.*"E1: one", "E1: two"; nothing was written/)
		expect(() => code({ criterion: 'E2', case: `${FILE}: E2` })).toThrow(
			/no title cites E2.*"E1: one", "E1: two", "other"/,
		)
		expect(() => code({ case: `${FILE}: E1, src/archive.test.js: E1` })).toThrow(/these titles cite E1/)
		expect(existsSync(join(root, REC))).toBe(false)
	})

	it('E40: a file whose titles cannot be read refuses only the ID alone, and an unevaluated row is not refused', () => {
		put('test/test_archive.py', 'def test_e1_merged(): pass\n')
		const py = (c: string) => code({ case: `test/test_archive.py${c}` }).row?.Case
		expect(() => py(': E1')).toThrow(/cannot be read/)
		expect(py(': test_e1_merged')).toBe('test/test_archive.py: test_e1_merged')
		expect(py('')).toBe('test/test_archive.py')
		put(FILE, `test('other', () => {})\n`)
		expect(code({ verdict: 'unevaluated' }).row?.Case).toBe(`${FILE}: E1`)
		put(FILE, `test('${TITLE}', () => {})\n`)
		expect(code({ verdict: 'unevaluated', case: `${FILE}: no test for it` }).row?.Case).toBe(`${FILE}: no test for it`)
	})

	it('E43: a case with a judge check needs the model that judged it, or none, and another case does not', () => {
		put(
			'skills/x/evals/evals.yaml',
			'outcome:\n  - id: judged\n    checks:\n      C1:\n        - judge: "Pass."\n  - id: scripted\n    checks:\n      C1:\n        - script: "true"\n',
		)
		const inputs = ['src/archive.spec.md#E1', 'skills/x/evals/evals.yaml']
		const row = (over: object) => code({ inputs, case: 'eval: judged', ...over }).row?.Judge
		expect(() => row({})).toThrow(/judged has a judge check.*nothing was written/)
		expect(existsSync(join(root, REC))).toBe(false)
		expect(row({ judge: 'claude-haiku-5-5' })).toBe('claude-haiku-5-5')
		expect(row({ judge: 'none' })).toBe('')
		expect(row({ case: 'eval: scripted' })).toBe('')
		expect(row({ verdict: 'unevaluated' })).toBe('')
	})

	it('E41: the result gives the line the reply carries for a holds on unsettled statements, and none for another row', () => {
		expect(code({ criterion: 'E2' }).reply).toBe('E2 holds on unsettled statements: E2 (assumed)')
		expect(code()).not.toHaveProperty('reply')
		expect(code({ criterion: 'E2', verdict: 'strained' })).not.toHaveProperty('reply')
	})
	const failing = (over = {}) =>
		recordRow(
			fn({ case: 'export-empty', verdict: 'known-failing', inputs: ['src/archive.spec.md#E1', 'src/a.js'], ...over }),
		)
	const move = () => git('commit', '-q', '--allow-empty', '-m', 'next')
	it('E44: a known-failing row with no reason takes it from the row that stood at the base', () => {
		put('src/a.js', 'one')
		failing({ verdict: 'strained', reason: 'the header is missing' })
		const at = git('rev-parse', '--short', 'HEAD')
		expect(() => failing()).toThrow(/needs its reason/)
		move()
		const reason = `already failing: its row at ${at} reads strained, and none of its inputs changed since; the header is missing`
		expect(failing().row?.Reason).toBe(reason)
		move()
		expect(failing().row?.Reason).toBe(reason)
		expect(failing({ reason: 'given' }).row?.Reason).toBe('given')
	})
	it('E45: with no row, a stale one, or one that held, the refusal says what the reason is', () => {
		put('src/a.js', 'one')
		const why = /what the check of E1 printed when it failed.*fails at the base too.*nothing was written/
		expect(() => failing()).toThrow(why)
		failing({ verdict: 'holds' })
		move()
		expect(() => failing()).toThrow(why)
		failing({ reason: 'fails at the base' })
		put('src/a.js', 'two')
		expect(() => failing()).toThrow(why)
	})
})

describe('record from the command line (E42)', () => {
	it('E42: refuses an input that names no file, and writes nothing; a part missing from a file that is there is kept', () => {
		vi.spyOn(process, 'cwd').mockReturnValue(join(root, 'src'))
		try {
			const record = (...inputs: string[]) =>
				commands.record(
					['code', '--file', 'archive.verdicts.md', '--criterion', 'E1', '--verdict', 'strained', '--case', 'c'].concat(
						inputs.flatMap((i) => ['--input', i]),
					),
				)
			expect(() => record('archive.spec.md', 'nope.js')).toThrow(/names no file or folder.*nope\.js/)
			expect(existsSync(join(root, 'src/archive.verdicts.md'))).toBe(false)
			record('archive.spec.md#E9')
			expect(read('src/archive.verdicts.md')).toContain('src/archive.spec.md#E9@missing')
		} finally {
			vi.restoreAllMocks()
		}
	})
})
