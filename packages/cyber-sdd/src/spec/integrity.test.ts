import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { disk } from './files.js'
import { fileFindings, makeContext, type RegistryView } from './integrity.js'
import { read } from './markdown.js'
import { checkProject } from './project.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
/** A statement with its annotation; `ann` is the rest of the annotation after the ID. */
const stmt = (id: string, ann = '') => `- **${id}** (decided) text.\n  <!-- ail${ann === '' ? '' : ` ${ann}`} -->\n`
const body = (...items: string[]) => `# T\n\n${items.join('\n')}`
const OPT = '<!-- ail 1.0 -->\n\n'
const front = (records: string) => `---\nmetadata:\n  ail: "1.0"\n${records}---\n\n`
const DESIGN = '.agents/spec/README.md'
const FN = 'src/a.spec.md'
const SPEC = `${front('')}${body(stmt('R1'), stmt('R2'), stmt('R3'), stmt('R4'), stmt('R5'), stmt('R6'))}`
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'integrity-'))
	put('package.json', '{}\n')
	put(DESIGN, SPEC)
	put('notes/evidence.md', `${front('')}- **E07** a finding\n- **E08** another\n`)
	put('src/b.md', 'x\n')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

/** The findings of a file, read as the checks read it. */
const run = (path: string, text?: string) => {
	if (text !== undefined) put(path, text)
	const t = readFileSync(join(root, path), 'utf8')
	return fileFindings(join(root, path), t, read(t), makeContext(root))
}
const fn = (records: string, ...items: string[]) => `${front(records)}${body(...items)}`
const IMP = '  ail.imports.spec: ../.agents/spec/README.md\n  ail.imports.evidence: ../notes/evidence.md\n'
/** The 1-based line of the first line of a file that holds `needle`. */
const lineOf = (path: string, needle: string) =>
	readFileSync(join(root, path), 'utf8')
		.split('\n')
		.findIndex((l) => l.includes(needle)) + 1
const kinds = (r: ReturnType<typeof run>) => r.failures.map((f) => f.kind)

describe('the findings of the spec reference graph for one file (spec-integrity#R327 to spec-integrity#R330, spec-integrity#R373, spec-integrity#R374, spec-integrity#R399, spec-integrity#R446)', () => {
	it('E1: an item that does not resolve is invalid, and a path to no file or an item of no kind is unrecognized', () => {
		const r = run(FN, fn(IMP, stmt('E1', 'sdd.from: spec#R1, spec#R99, ./nope.md, what is this')))
		expect(r.failures.map((f) => [f.kind, f.line])).toEqual([
			['invalid-reference', lineOf(FN, '**E1**')],
			['unrecognized-reference', lineOf(FN, '**E1**')],
			['unrecognized-reference', lineOf(FN, '**E1**')],
		])
		expect(r.failures[0]?.message).toContain('spec#R99')
		expect(run(FN, fn(IMP, stmt('E1', 'sdd.from: spec#R1, spec#{R2, R3}'))).failures).toEqual([])
		const d = run(
			FN,
			fn(`${IMP}  ail.imports.repo: https://github.com/o/r\n`, stmt('E1', 'sdd.decided-by: repo#1 Q1, nokey#2 Q2')),
		)
		expect(d.failures).toHaveLength(1)
		expect(d.failures[0]?.message).toContain('sdd.decided-by item "nokey#2 Q2" is not valid')
	})
	it('E2: a statement that cites itself, alone or inside a range, is a self-citation', () => {
		const text = `${front('')}${body(stmt('R1', 'sdd.serves: R2'), stmt('R2', 'sdd.from: R2'), stmt('R3', 'sdd.from: R1..R3'))}`
		const r = run(DESIGN, text)
		expect(r.failures.map((f) => [f.kind, f.line])).toEqual([
			['self-citation', lineOf(DESIGN, '**R2**')],
			['self-citation', lineOf(DESIGN, '**R3**')],
		])
		expect(r.failures[0]?.message).toContain('R2 cites itself')
	})
	it('E3: an item that repeats another of its list is a duplicate, told apart from an invalid reference', () => {
		const dup = (list: string) => run(FN, fn(IMP, stmt('E1', `sdd.from: ${list}`))).failures.map((f) => f.kind)
		expect(dup('spec#R1, spec#R1')).toEqual(['duplicate'])
		expect(dup('spec#R1, ../.agents/spec/README.md#R1')).toEqual(['duplicate'])
		expect(dup('spec#{R1..R5}, spec#R3')).toEqual(['duplicate'])
		expect(dup('spec#{R3, R1..R5}')).toEqual(['duplicate'])
		expect(dup('spec#{R1..R5}, spec#{R4..R6}')).toEqual(['duplicate'])
		expect(dup('spec#{R1..R5}, spec#{R2..R3}')).toEqual(['duplicate'])
		expect(dup('spec#{R1..R5}, spec#R6')).toEqual([])
		expect(dup('spec#R1, spec#R2, spec#R99')).toEqual(['invalid-reference'])
		// an item that names no statement is a duplicate when written alike, and not when one is through a key and one through a path
		expect(dup('evidence#{E07, E08}, evidence#E07')).toEqual(['duplicate'])
		expect(dup('evidence#E07, ../notes/evidence.md#E07')).toEqual([])
		expect(dup('./b.md, ./b.md')).toEqual(['duplicate'])
		expect(dup('evidence, evidence')).toEqual(['duplicate'])
	})
	it('E4: a decision counts one item for each label, its source the qualifier', () => {
		const rec = `${IMP}  ail.imports.repo: https://github.com/o/r\n`
		const dup = (list: string) => run(FN, fn(rec, stmt('E1', `sdd.decided-by: ${list}`))).failures.map((f) => f.kind)
		expect(dup('repo#289 {Q97, O245}, repo#289 Q97')).toEqual(['duplicate'])
		expect(dup('repo#289 Q1, repo#290 Q1')).toEqual([])
		expect(dup('repo#289 {Q1, O2}, repo#289 O3')).toEqual([])
		expect(dup('repo#289 {Q1, Q1}')).toEqual(['duplicate'])
		expect(dup('Council 2026-12-19, Council 2026-12-19')).toEqual(['duplicate'])
		expect(dup('Council 2026-12-19 Q1, Council 2026-12-20 Q1')).toEqual([])
		expect(dup('Council {Q59, F17}, Council Q59')).toEqual(['duplicate'])
		expect(dup('Council Q59, Council 2026-12-19 Q59')).toEqual([])
	})
	it('E5: an ID labels one item of a file, and the same ID in two files is no duplicate', () => {
		const twice = run(DESIGN, `${front('')}${body(stmt('R1'), stmt('R2'), stmt('R1'))}`)
		expect(twice.failures.map((f) => [f.kind, f.line])).toEqual([
			['duplicate-id', 8],
			['duplicate-id', 14],
		])
		expect(twice.failures[0]?.message).toContain('R1 labels two items')
		put('.agents/spec/kid/README.md', `${front('')}${body(stmt('R1'), stmt('R2'))}`)
		expect(run('.agents/spec/kid/README.md').failures).toEqual([])
		const grouped = `${OPT}# T\n\n## Use cases\n\n### **UC1** — A (A1)\n\n## Criteria\n\n### UC1\n\n- **R1** (decided) x.\n  <!-- ail -->\n`
		expect(run(DESIGN, grouped).failures).toEqual([])
		const bold = `${OPT}# T\n\n## Use cases\n\n### **UC1** — A (A1)\n  <!-- ail -->\n\n(decided)\n\n## Criteria\n\n### UC1\n\n- **R1** (decided) x.\n  <!-- ail -->\n`
		expect(run(DESIGN, bold).failures).toEqual([])
		const twiceBold = `${OPT}# T\n\n- **R1** (decided) x.\n  <!-- ail -->\n- **R1** (decided) y.\n  <!-- ail -->\n`
		expect(run(DESIGN, twiceBold).failures.map((f) => f.kind)).toEqual(['duplicate-id', 'duplicate-id'])
		const edges = `${OPT}# T\n\n| Edge | Call |\n| --- | --- |\n| E1 | Ask |\n\n- **E1** (decided) x.\n  <!-- ail -->\n`
		expect(run(FN, edges).failures).toEqual([])
		// a table under any head names the item and labels none
		expect(run(FN, edges.replace('| Edge |', '| ID |')).failures).toEqual([])
	})
	it('E16: an edge a table row of the decision graph names that no statement declares is an invalid reference with its line', () => {
		const graph =
			'## Decision graph\n\n```mermaid\nflowchart TD\n  A -->|E1: x| B\n```\n\n| Edge | When |\n| --- | --- |\n| E1 | a |\n| `E9` | b |\n\n```text\n| E7 | an example |\n```\n\n'
		const text = `${OPT}# T\n\n${graph}- **E1** (decided) x.\n  <!-- ail -->\n`
		const line = (part: string) => text.split('\n').findIndex((l) => l.includes(part)) + 1
		expect(run(FN, text).failures).toEqual([
			{
				line: line('`E9`'),
				kind: 'invalid-reference',
				message: 'a row of the decision graph names E9, which no statement of the file declares',
			},
		])
	})
	it('E15: two rows of one ID in a spec’s verdict record are no duplicate (spec-integrity#R536)', () => {
		const rows =
			'# Verdicts\n\n| Criterion | Verdict |\n| --- | --- |\n| R1 | holds |\n\n| Criterion | Mark |\n| --- | --- |\n| R1 | thin |\n'
		expect(run('.agents/spec/verdicts.md', rows).failures).toEqual([])
	})
	it('E6: a key that breaks the rule, a key declared twice, and a file declared twice are records failures with their line', () => {
		put('src/c.md', 'x\n')
		const r = run(
			FN,
			fn(
				'  ail.implements.Bad_Key: ./b.md\n  ail.imports.both: ./c.md\n  ail.imports.other: ../.agents/spec/README.md\n  ail.imports.again: ../.agents/spec/README.md\n  ail.imports.both: https://example.com/x\n',
				stmt('E1'),
			),
		)
		expect(kinds(r)).toEqual(['record', 'record', 'record'])
		const m = r.failures.map((f) => f.message)
		expect(m.find((x) => x.includes('Bad_Key'))).toContain('R446')
		expect(m.find((x) => x.includes('"both"'))).toContain('R503')
		expect(m.find((x) => x.includes('declared under'))).toContain('R504')
		expect(r.failures.map((f) => f.line).sort()).toEqual([4, 7, 8])
	})
	it('E6: a key declared twice in one record is a failure at its second line, and hides no other entry (spec-integrity#UC24.13)', () => {
		put('src/c.md', 'x\n')
		const r = run(
			FN,
			fn(
				'  ail.imports.spec: ../.agents/spec/README.md\n  ail.imports.c: ./c.md\n  ail.imports.c: ./b.md\n',
				stmt('E1', 'sdd.from: spec#R1'),
			),
		)
		expect(r.failures).toEqual([{ line: 6, kind: 'record', message: expect.stringContaining('"c"') }])
	})
	it('E7: an entry whose path names no file, an implements: entry that names no spec file, and a child that implements its parent, are records failures', () => {
		const r = run(FN, fn('  ail.imports.gone: ./missing.md\n  ail.imports.site: https://example.com/x\n', stmt('E1')))
		expect(r.failures).toHaveLength(1)
		expect(r.failures[0]).toMatchObject({ kind: 'record', line: 4 })
		expect(r.failures[0]?.message).toContain('gone')
		const kid = (rec: string) => `${front(rec)}${body(stmt('R1'))}`
		put('.agents/spec/kid/README.md', kid('  ail.implements.spec: ../README.md\n'))
		const k = run('.agents/spec/kid/README.md')
		expect(k.failures).toHaveLength(1)
		expect(k.failures[0]?.message).toContain('R509')
		expect(run('.agents/spec/kid/README.md', kid('  ail.imports.spec: ../README.md\n')).failures).toEqual([])
		const code = run('.agents/spec/kid/README.md', kid('  ail.implements.other: ../../../src/b.md\n')).failures
		expect(code).toEqual([{ line: 4, kind: 'record', message: expect.stringContaining('no spec file') }])
		expect(run('.agents/spec/kid/README.md', kid('  ail.implements.other: https://x.test/b.md\n')).failures).toEqual([])
	})
	it('E8: a record at the top level of the front matter is a failure that gives the line to write, and holds no key', () => {
		put(
			FN,
			`---\nimplements:\n  spec: ../.agents/spec/README.md\nsources:\n  - https://example.com/x\nmetadata:\n  ail: "1.0"\n---\n\n${body(stmt('E1', 'sdd.from: spec#R1'))}`,
		)
		expect(run(FN).failures).toEqual([
			{ line: 12, kind: 'invalid-reference', message: expect.stringContaining('spec is no key') },
			{
				line: 2,
				kind: 'record',
				message: expect.stringMatching(
					/`implements:`.*on the line `implements:`.*`ail\.implements\.spec: \.\.\/\.agents\/spec\/README\.md`/s,
				),
			},
			{ line: 4, kind: 'record', message: expect.stringMatching(/`sources:`.*ail\.imports\.<key>/s) },
		])
	})
	it('E9: a statement the form refuses is unreadable with its line, and a realization Untraced list is no statement', () => {
		const r = run(FN, `${front('')}# T\n\n- **E1** text with no state.\n`)
		expect(r.failures).toEqual([
			{ line: lineOf(FN, '**E1**'), kind: 'unreadable', message: expect.stringContaining('E1') },
		])
		put('.agents/spec/realization.md', `${front('')}# R\n\n## R1\n\n## Untraced\n\n- R2\n- R3\n`)
		expect(run('.agents/spec/realization.md').failures).toEqual([])
		const bare = `${OPT}# T\n\n- **R2** text.\n`
		expect(kinds(run('.agents/spec/other.md', bare))).toEqual(['unreadable', 'unreadable'].slice(0, 1))
	})
	it('E10: a decision in sdd.from or sdd.serves is refused, naming sdd.decided-by', () => {
		const r = run(FN, fn(IMP, stmt('E1', 'sdd.from: cyber-sdd#289 Q1, Q2, Council 2026-12-19; sdd.serves: spec#R1')))
		expect(r.failures.filter((f) => f.message.includes('sdd.decided-by')).length).toBe(3)
	})
	it('E11: an item that names a statement the registry knows as removed is a removed reference', () => {
		const removed = new Set([`${join(root, DESIGN)}\0R9`])
		const view: RegistryView = { removed: (f, id) => removed.has(`${f}\0${id}`), held: () => undefined }
		const text = fn(
			IMP,
			stmt('E1', 'sdd.from: spec#R9'),
			stmt('E2', 'sdd.from: spec#R8'),
			stmt('E3', 'sdd.from: spec#{R1..R9}'),
			stmt('E4', 'sdd.from: spec#{R1..R3}'),
		)
		put(FN, text)
		const t = readFileSync(join(root, FN), 'utf8')
		const found = fileFindings(join(root, FN), t, read(t), makeContext(root, view)).failures
		expect(found.map((f) => [f.kind, f.line])).toEqual([
			['removed-reference', lineOf(FN, '**E1**')],
			['invalid-reference', lineOf(FN, '**E2**')],
			['removed-reference', lineOf(FN, '**E3**')],
		])
		expect(found[0]?.message).toContain('R9')
		expect(found[0]?.message).toContain('removed')
		// A range that only spans a removed statement cites it not (R490).
		put(DESIGN, `${front('')}${body(stmt('R1'), stmt('R3'), stmt('R5'))}`)
		const spans = run(FN, fn(IMP, stmt('E1', 'sdd.from: spec#{R1..R5}'))).failures
		expect(spans).toEqual([])
		// With no registry each reads as a reference that names nothing.
		expect(run(FN, text).failures.map((f) => f.kind)).not.toContain('removed-reference')
	})
	it('E12: an invalid reference of a statement the registry held names what it held', () => {
		const view: RegistryView = {
			removed: () => false,
			held: (_f, id, list, item) =>
				id === 'E1' && list === 'sdd.from' && item === 'spec#R9' ? ['.agents/spec/README.md#R2'] : undefined,
		}
		put(FN, fn(IMP, stmt('E1', 'sdd.from: spec#R9'), stmt('E2', 'sdd.from: spec#R9')))
		const t = readFileSync(join(root, FN), 'utf8')
		const found = fileFindings(join(root, FN), t, read(t), makeContext(root, view)).failures
		expect(found).toHaveLength(2)
		expect(found[0]?.before).toEqual(['.agents/spec/README.md#R2'])
		expect(found[0]?.message).toContain('the registry held it as .agents/spec/README.md#R2')
		expect(found[1]?.before).toBeUndefined()
		expect(found[1]?.message).not.toContain('registry')
	})
	describe('the form of a code use case (spec-integrity#R549)', () => {
		const PLAIN = [
			'## Use cases',
			'',
			'### UC1 — Keep a note (A1)',
			'',
			'- **Trigger:** x.',
			'- **serves:** spec#R1',
			'',
			'### **UC2** — Bold (A1)',
			'<!-- ail sdd.from: spec#R1 -->',
			'',
			'(derived)',
			'',
			'```md',
			'### UC3 — in a fence',
			'- **serves:** spec#R1',
			'```',
			'',
		].join('\n')
		const text = `${front(IMP)}# T\n\n${PLAIN}`
		const on = (path: string, t: string) => {
			put(path, t)
			return fileFindings(join(root, path), t, read(t), makeContext(root, undefined, disk))
		}
		it('E13: a plain heading and a serves bullet of a code spec are findings, with their lines', () => {
			const r = on(FN, text)
			const found = r.failures.filter((f) => f.kind === 'use-case-form')
			expect(found.map((f) => f.line)).toEqual([lineOf(FN, '### UC1'), lineOf(FN, '- **serves:** spec#R1')])
			expect(found[0]?.message).toContain('UC1')
			expect(found[0]?.message).toContain('project-spec#R199')
			expect(found[1]?.message).toContain('sdd.serves')
			expect(found[1]?.message).toContain('project-spec#R286')
			expect(found[1]?.message).toContain('on the line `- **serves:** spec#R1`')
			expect(found[0]?.message).toContain('on the line `### UC1')
			expect(found[0]?.message).toContain('write it as `### **UC1**')
			// the bold heading and the fence are no finding
			expect(
				on(
					FN,
					`${front(IMP)}# T\n\n## Use cases\n\n### **UC2** — Bold (A1)\n<!-- ail sdd.from: spec#R1 -->\n\n(derived)\n`,
				).failures,
			).toEqual([])
		})
		it('E17: a plain heading under the use cases of a spec is a finding, and the group heading of its criteria is none', () => {
			const r = on(
				DESIGN,
				`${front('')}# T\n\n## Use cases\n\n### UC1 — Keep a note (A1)\n\n- **serves:** x\n\n## Criteria\n\n### UC1\n`,
			)
			expect(r.failures).toEqual([
				{
					line: lineOf(DESIGN, '### UC1 —'),
					kind: 'use-case-form',
					message: expect.stringMatching(/write it as `### \*\*UC1\*\* — Keep a note \(A1\)`.*R199/s),
				},
			])
		})
		it('E13: the check of a project reports each plain use case, with nothing to switch on', () => {
			put(FN, text)
			expect(checkProject(root).failures.map((f) => f.kind)).toEqual(['use-case-form', 'use-case-form'])
		})
	})
})
