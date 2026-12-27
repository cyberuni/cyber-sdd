import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readiness } from './ready.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'ready-'))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

const SPEC = `<!-- ail 1.0 -->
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
/** The record file of the spec (E32): an entry per statement and per use case with a field bullet. */
const CHANGES = `# Changes\n\n${['G1', 'A1', 'UC1', 'R1'].map((i) => `## ${i}\n\nRecord: (decided)\n`).join('\n')}`
const spec = (over: (s: string) => string = (s) => s) => {
	put('archive/README.md', over(SPEC))
	put('archive/changes.md', CHANGES)
	return join(root, 'archive')
}

describe('spec readiness (ready.spec.md)', () => {
	it('E1: a spec check --ready passes is ready, with no reason', () => {
		const r = readiness(spec())
		expect(r.ready).toBe(true)
		expect(r.reasons).toEqual([])
		expect(r.sections).toBe('all')
	})
	it('E13: with --statements, only a finding on a statement named holds the spec back, and the rest are reported', () => {
		const broken = spec((s) => s.replace('- **G1** (decided)', '- **G1** (directedd)'))
		const r = readiness(broken, { statements: ['R1'] })
		expect(r).toMatchObject({ ready: true, statements: ['R1'], reasons: [] })
		expect(r.older.length).toBeGreaterThan(0)
		expect(readiness(broken, { statements: ['G1'] }).ready).toBe(false)
		expect(readiness(broken).statements).toBe('all')
		expect(() => readiness(broken, { statements: ['R9'] })).toThrow('R9')
		expect(readiness(spec(), { statements: ['UC1'] }).ready).toBe(true)
		expect(readiness(spec(), { statements: ['R1', 'UC1 Success'] }).ready).toBe(true)
		expect(() => readiness(spec(), { statements: ['UC1 Entry node'] })).toThrow('UC1 Entry node')
	})
	it('E14: an open question holds the change only when it names a statement graded or none, or is a conflict with a settled one', () => {
		const asking = (question: string) =>
			spec((s) =>
				s
					.replace('- None open.', `- Q1: ${question}`)
					.replace(
						'## Open questions',
						'- **R2** (tentative) the note is kept a week.\n  <!-- ail -->\n\n## Open questions',
					),
			)
		const older = readiness(asking('should R2 be a month?'), { statements: ['G1'] })
		expect(older.reasons.filter((x) => x.check === 'V9')).toEqual([])
		expect(older.older.filter((x) => x.check === 'V9')).toHaveLength(1)
		// One that only mentions a settled statement is about other text.
		expect(readiness(asking('does R1 fit?'), { statements: ['G1'] }).reasons.map((x) => x.check)).not.toContain('V9')
		for (const [question, graded] of [
			['should R2 be a month?', 'R2'],
			['Conflict: this and R1.', 'G1'],
			['who needs it?', 'G1'],
		] as const)
			expect(readiness(asking(question), { statements: [graded] }).reasons.map((x) => x.check)).toContain('V9')
	})
	it('E2: a failing check makes it not ready, each finding a reason with its check and line', () => {
		const r = readiness(spec((s) => s.replace('- **R1** (decided)', '- (decided)')))
		expect(r.ready).toBe(false)
		expect(r.reasons).toContainEqual(expect.objectContaining({ check: 'V2', line: expect.any(Number) }))
	})
	it('E3: with --sections, a finding outside them does not count, and one inside does', () => {
		const broken = spec((s) => s.replace('- **G1** (decided)', '- **G1** (directedd)'))
		expect(readiness(broken, { sections: ['Criteria'] }).ready).toBe(true)
		const r = readiness(broken, { sections: ['Goals'] })
		expect(r.ready).toBe(false)
		expect(r.sections).toEqual(['Goals'])
	})
	it('E4: an open question counts whatever sections were touched, a pending conflict among them', () => {
		const r = readiness(
			spec((s) => s.replace('- None open.', '- Q1: R1 conflicts with the settled G1; which holds?')),
			{ sections: ['Criteria'] },
		)
		expect(r.ready).toBe(false)
		expect(r.reasons[0]).toMatchObject({ check: 'V9' })
	})
	it('E5: an open question kept open by the Council does not count, and is listed', () => {
		const r = readiness(spec((s) => s.replace('- None open.', '- Q2: (kept open by the Council, O362) Is it right?')))
		expect(r.ready).toBe(true)
		expect(r.keptOpen).toEqual(['Q2'])
	})
	it('E8: an open question that only asks to confirm an assumed statement does not count, and is listed', () => {
		const r = readiness(
			spec((s) =>
				s.replace(
					'- None open.',
					'- Q2: (kept open by the Council, O362) Is it right?\n- Q3: Is R1 right? It is assumed.',
				),
			),
		)
		expect(r.ready).toBe(true)
		expect(r.keptOpen).toEqual(['Q2'])
		expect(r.assumed).toEqual(['Q3'])
	})
	it('E6: the checks that take judgment or a condition not given are never read', () => {
		const r = readiness(spec((s) => s.replace('## References', '## References\n\nSee src/archive.ts.')))
		expect(r.reasons.some((x) => ['V7', 'V8', 'V10', 'V11', 'V12'].includes(x.check))).toBe(false)
	})
	it('E7: a section the spec does not have is an error', () => {
		expect(() => readiness(spec(), { sections: ['Nope'] })).toThrow(/no section Nope/)
	})
	it('E10: a statement marked sdd.removing makes the spec not ready, naming it, whatever the sections (spec-integrity#R411)', () => {
		const marked = spec((s) => s.replace('  <!-- ail -->', '  <!-- ail sdd.removing: marked -->'))
		for (const opts of [{}, { sections: ['Goals'] }]) {
			const r = readiness(marked, opts)
			expect(r.ready).toBe(false)
			expect(r.reasons).toContainEqual(
				expect.objectContaining({
					check: 'removing',
					line: expect.any(Number),
					message: expect.stringMatching(/\b[A-Z]+1\b/),
				}),
			)
		}
		expect(readiness(spec(), {}).ready).toBe(true)
	})
	it('E9: the script grades nothing a reader grades, and carries no judge: its result has no judge pass', () => {
		const r = readiness(spec())
		expect(r.ready).toBe(true)
		expect(r).not.toHaveProperty('judge')
		expect(r).not.toHaveProperty('judged')
	})
	it('E11: a spec file marked to be removed is not ready, and the reason names its mark, whatever the sections (spec-integrity#R496)', () => {
		const marked = spec((s) =>
			s.replace('<!-- ail 1.0 -->\n', '---\nmetadata:\n  ail: "1.0"\n  sdd:\n    removing: "gone soon"\n---\n'),
		)
		for (const opts of [{}, { sections: ['Goals'] }]) {
			const r = readiness(marked, opts)
			expect(r.ready).toBe(false)
			expect(r.reasons).toEqual([
				expect.objectContaining({ check: 'removing', message: expect.stringContaining('gone soon') }),
			])
		}
	})
	it('E12: a mark only the registry holds makes the spec not ready, naming the statement (spec-integrity#R411)', () => {
		const file = spec()
		const root = dirname(file)
		writeFileSync(join(root, 'package.json'), '{}\n')
		mkdirSync(join(root, '.agents/spec'), { recursive: true })
		writeFileSync(
			join(root, '.agents/spec/registry.json'),
			JSON.stringify({
				version: 1,
				files: { 'archive/README.md': { statements: { R77: { references: [], removing: null } }, retired: [] } },
			}),
		)
		const r = readiness(file)
		expect(r.ready).toBe(false)
		expect(r.reasons).toEqual([expect.objectContaining({ check: 'removing', message: expect.stringContaining('R77') })])
	})
})
