import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { hashInput } from '../verdicts/hash.js'
import { entries } from './conservative.js'
import { mapParenthesis, migrate } from './migrate.js'
import { migrateBold } from './migrate-bold.js'
import { migrationCommit, predatesMigration } from './record.js'
import { lint } from './statement.js'

const script = resolve(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const get = (path: string) => readFileSync(join(root, path), 'utf8')
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const commit = (msg: string) => {
	git('add', '-A')
	git('commit', '-q', '-m', msg)
	return git('rev-parse', 'HEAD')
}
const DATE = '2026-12-18'
const run = (dryRun = false) => migrate(root, { date: DATE, dryRun })
const reasons = () => run(true).unmapped.map((u) => `${u.file}:${u.line ?? ''} ${u.reason}`)
/** A spec as its reader sees the lines: the opt-in and the annotation lines left out. */
const visible = (text: string) =>
	text
		.split('\n')
		.filter((l) => !/^\s*<!-- ail/.test(l))
		.join('\n')
		.replace(/^\n/, '')
		// the blank line between a use-case heading and its annotation goes with the annotation
		.replace(/^(### .*\n\n)\n/gm, '$1')
/** An old-form spec with only the state left in each parenthesis, and no colon after it (statement.spec.md E27). */
const reduced = (text: string) =>
	text
		.replace(/^(\s*- \S+(?: \S+)? \()(\w+)[,;][^)]*\)/gm, '$1$2)')
		.replace(/^(\s*- \S+(?: \S+)? \(\w+\)):(?=\s*\S)/gm, '$1')
		.replace(/^(\s*- )([A-Z]{1,3}\d+(?:\.\d+)*)( \()/gm, '$1**$2**$3')
/** The old-form fixture as the migration leaves it for a reader: the retired item gone, the use case heading with its state. */
const unchanged = (text: string) =>
	reduced(text).replace('- **R3** (retired) Retired.\n', '').replace('### UC1 — ', '### **UC1** (assumed) — ')
const map = (state: string, after: string, id: string | undefined = 'R1') =>
	mapParenthesis(state, after, id, root, root)

const README = [
	'# Feature',
	'',
	'## Actors',
	'',
	'- A1 (directed): the writer.',
	'',
	'## Goals',
	'',
	'- G1 (directed, A1): the writer keeps notes.',
	'- G8 (directed, A1): the writer trusts notes.',
	'',
	'## Key terms',
	'',
	'- K1 (approved): a note.',
	'',
	'## Use cases',
	'',
	'### UC1 — Keep a note (A1)',
	'',
	'- Trigger (approved, G1): the writer asks.',
	'- Inputs (assumed): a note.',
	'- Extensions:',
	'  - UC1.1 (assumed, G1) The note is empty.',
	'',
	'## Criteria',
	'',
	'- R1 (directed, the Council 2026-12-14, Q18 O47; serves K1, R55; from UC*, G8): every note is kept.',
	'- R2 (induced, from `src/a.ts` keep, parent R3: the code keeps it) the second',
	'  line of R2.',
	'- R3 (retired, the Council 2026-12-03, was: roll-up) Retired.',
	'- R55 (directed): the fifty-fifth.',
	'',
].join('\n')

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'migrate-'))
	git('init', '-q')
	git('config', 'user.email', 'a@b.c')
	git('config', 'user.name', 'a')
	put('src/a.ts', 'export const keep = 1\n')
	put('.agents/spec/feature/README.md', README)
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('the migration into the annotated form (project-spec#R283)', () => {
	it('E1: every statement line of every spec file under the root is rewritten in one pass', () => {
		put('src/b.spec.md', '# B\n\n- E1 (assumed) a thing.\n')
		put('.agents/spec/feature/realization.md', '# R\n\n## R1\n\n- R1.1 (induced, from src/a.ts) a -> b: [b](b.md).\n')
		const r = run()
		expect(r.written).toBe(true)
		expect(r.files).toBe(3)
		for (const f of ['.agents/spec/feature/README.md', 'src/b.spec.md', '.agents/spec/feature/realization.md'])
			expect(lint(get(f)).malformed).toEqual([])
	})
	it('E2: while a line cannot be mapped, it is listed with its file, line, and reason, and nothing is written', () => {
		put('src/b.spec.md', '# B\n\n- E1 (induced, from the fixtures) a thing.\n')
		const before = get('.agents/spec/feature/README.md')
		const r = run()
		expect(r.written).toBe(false)
		expect(r.unmapped).toEqual([
			{
				file: 'src/b.spec.md',
				line: 3,
				reason: 'E1 is induced, and no source of it is left for sdd.from',
				kind: 'no-source',
			},
		])
		expect(get('.agents/spec/feature/README.md')).toBe(before)
		expect(existsSync(join(root, '.agents/spec/feature/changes.md'))).toBe(false)
		expect(map('induced', 'from `controller.md` Verdict record').problems[0]).toContain(
			'a file name with no path that resolves',
		)
		expect(map('directed', 'ADR-0099').problems).toEqual(['an ADR with no record under docs/adr/: ADR-0099'])
	})
	it('E3: the dry run lists what cannot be mapped and writes nothing, whether or not anything is listed', () => {
		const before = get('.agents/spec/feature/README.md')
		const clean = run(true)
		expect(clean).toMatchObject({ written: false, unmapped: [], files: 1, statements: 10, removed: 1 })
		expect(get('.agents/spec/feature/README.md')).toBe(before)
		const cli = spawnSync(process.execPath, [script, 'migrate', '--dry-run', root], { encoding: 'utf8' })
		expect(cli.status).toBe(0)
		expect(JSON.parse(cli.stdout)).toMatchObject({ written: false, unmapped: [] })
		put('src/b.spec.md', '# B\n\n- E1 (induced, the fixtures) a thing.\n')
		const listed = spawnSync(process.execPath, [script, 'migrate', '--dry-run', root], { encoding: 'utf8' })
		expect(listed.status).toBe(1)
		expect(JSON.parse(listed.stdout).unmapped).toHaveLength(1)
	})
	it('E4: the parenthesis keeps only the state, and the kept sources become sdd.from in order', () => {
		run()
		const text = get('.agents/spec/feature/README.md')
		expect(text).toContain(
			'- **R1** (directed) every note is kept.\n  <!-- ail sdd.from: Q18 O47, UC*, G8; sdd.serves: K1, R55 -->',
		)
	})
	it('E5: a cited ID, a qualified reference, a path, and a link are kept as written; words after a path are not', () => {
		expect(map('directed', 'Q135 D14, parent R3, `x.spec.md` E59, cyber-sdd#289 Q65 O189').from).toEqual([
			'Q135 D14',
			'parent R3',
			'`x.spec.md` E59',
			'cyber-sdd#289 Q65 O189',
		])
		// a decision ID takes one optional lowercase letter (cyber-sdd#289 O3)
		expect(map('directed', 'cyber-sdd#289 F4b, Q7').from).toEqual(['cyber-sdd#289 F4b', 'Q7'])
		expect(map('induced', 'from `src/a.ts` keep and src/a.ts step 2').from).toEqual(['src/a.ts'])
		expect(
			map('induced', 'from [the code](src/a.ts#keep), [cyber-sdd#289](https://github.com/x/y/issues/289)').from,
		).toEqual(['src/a.ts', 'cyber-sdd#289'])
		expect(map('directed', 'revised by the Council 2026-12-14, Q18 O47').from).toEqual(['Q18 O47'])
		expect(map('induced', 'from update.md step 4 of the sdd skill').problems).toHaveLength(1)
	})
	it('E5: a file name a source qualifies by a skill is its path when the skill folder holds exactly one of that name', () => {
		put('skills/sdd/SKILL.md', '# sdd\n')
		put('skills/sdd/references/update.md', 'x\n')
		put('skills/spec-controller/SKILL.md', '# spec\n')
		put('skills/spec-controller/references/controller.md', 'x\n')
		put('skills/spec-controller/evals/controller.md', 'x\n')
		expect(map('induced', 'from update.md step 4 of the sdd skill')).toMatchObject({
			from: ['skills/sdd/references/update.md'],
			problems: [],
		})
		expect(map('induced', 'from `spec-controller` `controller.md` Verdict record').problems[0]).toContain(
			'a file name with no path that resolves',
		)
	})
	it('E5: an ADR name is the path of its record under docs/adr/, and an external link its bare URL', () => {
		put('docs/adr/0038-the-loop.md', '# 38\n')
		expect(map('directed', 'ADR-0038, Q1').from).toEqual(['docs/adr/0038-the-loop.md', 'Q1'])
		expect(map('directed', '[load steps 3 and 4](https://github.com/x/y/blob/main/load.md), Q2').from).toEqual([
			'https://github.com/x/y/blob/main/load.md',
			'Q2',
		])
	})
	it('E6: quotes, dates, the Council, agent choice accepted, an amended-by list, and a was trail stay out of sdd.from', () => {
		expect(
			map(
				'directed',
				'"must", agent choice accepted, Q1; amended by the Council 2026-12-14, Q9; was: an older text, R8',
			),
		).toMatchObject({ from: ['Q1'], problems: [] })
	})
	it('E7: the Council with a date becomes Council <date>; with no date it adds no item', () => {
		expect(map('approved', 'the Council 2026-12-14').from).toEqual(['Council 2026-12-14'])
		expect(map('approved', 'the Council').from).toEqual([])
		expect(map('approved', 'the Council in the session of 2026-11-29').from).toEqual(['Council 2026-11-29'])
		expect(map('directed', '"must", session 2026-11-29').from).toEqual(['Council 2026-11-29'])
		expect(map('directed', 'cold review 2026-11-30, `code-controller` step 8, the Trigger')).toMatchObject({
			from: [],
			problems: [],
		})
	})
	it('E8: a statement with no source gets no sdd.from, and still an annotation with its id', () => {
		put('src/b.spec.md', '# B\n\n- E1 (assumed) a thing.\n')
		run()
		expect(get('src/b.spec.md')).toContain('- **E1** (assumed) a thing.\n  <!-- ail -->')
	})
	it("E9: serves, a goal's actor, and a use case's goals go to sdd.serves; an explicit from stays in sdd.from", () => {
		run()
		const text = get('.agents/spec/feature/README.md')
		expect(text).toContain('- **G1** (directed) the writer keeps notes.\n  <!-- ail sdd.serves: A1 -->')
		expect(text).toContain('- Trigger (approved) the writer asks.\n  <!-- ail sdd.serves: G1 -->')
		expect(text).toContain('  - **UC1.1** (assumed) The note is empty.\n    <!-- ail sdd.serves: G1 -->')
		expect(map('directed', 'from G8, A4').from).toEqual(['G8', 'A4'])
		expect(map('directed', 'G8, R245 to R253').from).toEqual(['G8', 'R245 to R253'])
	})
	it('E9: an induced field bullet whose only cited IDs are goals has them in sdd.from', () => {
		expect(mapParenthesis('induced', 'G13; serves R245 to R253, K15', undefined, root, root)).toMatchObject({
			from: ['G13'],
			serves: ['R245 to R253', 'K15'],
		})
		expect(mapParenthesis('approved', 'G1', undefined, root, root)).toMatchObject({ from: [], serves: ['G1'] })
	})
	it('E9: a bare G or A ID of a line with no ID stays in sdd.from, as it does on any statement that is no field bullet', () => {
		expect(mapParenthesis('approved', 'G1', undefined, root, root, false)).toMatchObject({ from: ['G1'], serves: [] })
		put('.agents/spec/feature/README.md', `${README}\n(approved, G1) A line with no ID.\n`)
		run()
		expect(get('.agents/spec/feature/README.md')).toContain('(approved) A line with no ID.\n<!-- ail sdd.from: G1 -->')
	})
	it('E10: a list item marked retired, with or without an ID, is deleted, with a lead-in or heading it leaves empty', () => {
		put(
			'src/b.spec.md',
			[
				'# B',
				'',
				'## What',
				'',
				'Kept prose.',
				'',
				'## Criteria',
				'',
				'- E1 (retired, the Council, was: x) Old.',
				'- E2 (directed, replaces E1, Q1) New.',
				'- (retired, R216, moved) a line with no ID.',
				'',
				'## Retired statements',
				'',
				'- E3 (retired, Q2) Gone, and its nested line:',
				'  - nested under it.',
				'',
				'## Moved out',
				'',
				'Statements that moved:',
				'',
				'- (retired, R9) one.',
				'',
				'## Open questions',
				'',
				'- None.',
				'',
			].join('\n'),
		)
		expect(run(true).unmapped).toEqual([])
		expect(run(true).removed).toBe(5)
		run()
		const text = get('src/b.spec.md')
		expect(visible(text)).toBe(
			'# B\n\n## What\n\nKept prose.\n\n## Criteria\n\n- **E2** (directed) New.\n\n## Open questions\n\n- None.\n',
		)
		expect(text).not.toMatch(/retired|Retired|Moved out|nested/)
		expect(lint(text).malformed).toEqual([])
		// A required section heading stays when its items are all deleted.
		put('src/c.spec.md', '# C\n\n## Criteria\n\n- E1 (retired, Q1) Old.\n\n## Open questions\n\n- None.\n')
		run()
		expect(visible(get('src/c.spec.md'))).toBe('# C\n\n## Criteria\n\n## Open questions\n\n- None.\n')
	})
	it('E10: a deletion closes only its own gap, so double blank lines elsewhere and inside a fence stay', () => {
		put(
			'src/e.spec.md',
			[
				'# E',
				'',
				'Prose with',
				'',
				'',
				'two blank lines.',
				'',
				'## Criteria',
				'',
				'```text',
				'## Fake',
				'',
				'',
				'a',
				'```',
				'',
				'- E1 (retired, Q1) Old.',
				'',
				'- E2 (directed) Kept.',
				'',
			].join('\n'),
		)
		run()
		expect(visible(get('src/e.spec.md'))).toBe(
			'# E\n\nProse with\n\n\ntwo blank lines.\n\n## Criteria\n\n```text\n## Fake\n\n\na\n```\n\n- **E2** (directed) Kept.\n',
		)
	})
	it('E10: of the sections a deletion empties, those the form requires stay whatever their case, and the others go', () => {
		put(
			'src/d.spec.md',
			[
				'# D',
				'',
				'## Non-goals',
				'',
				'- (retired, N1) Gone.',
				'',
				'## use CASES',
				'',
				'- (retired, UC1) Gone.',
				'',
				'## Decision graph',
				'',
				'- (retired, G1) Gone.',
				'',
				'## Notes',
				'',
				'- (retired, G2) Gone.',
				'',
				'## References',
				'',
				'- None.',
				'',
			].join('\n'),
		)
		run()
		expect(visible(get('src/d.spec.md'))).toBe('# D\n\n## Non-goals\n\n## use CASES\n\n## References\n\n- None.\n')
	})
	it('E10: a heading a deletion empties goes by its position, so an empty heading elsewhere with the same text stays', () => {
		put(
			'src/e.spec.md',
			[
				'# E',
				'',
				'## First',
				'',
				'### Notes',
				'',
				'- (retired, G1) Gone.',
				'',
				'## Second',
				'',
				'### Notes',
				'',
				'## Third',
				'',
				'- None.',
				'',
			].join('\n'),
		)
		run()
		expect(visible(get('src/e.spec.md'))).toBe('# E\n\n## Second\n\n### Notes\n\n## Third\n\n- None.\n')
	})
	it('E11: a reason after a colon of an assumed or induced statement moves to sdd.why; on another state it does not', () => {
		run()
		expect(get('.agents/spec/feature/README.md')).toContain(
			'- **R2** (induced) the second\n  line of R2.\n  <!-- ail sdd.from: src/a.ts; sdd.why: the code keeps it -->',
		)
		expect(map('assumed', 'from R1: a reason; serves R2')).toMatchObject({
			from: ['R1'],
			serves: ['R2'],
			why: 'a reason',
		})
		expect(map('directed', 'Q1 text: "quoted words"').from).toEqual(['Q1'])
		expect(map('directed', 'Q1 text: "quoted words"').why).toBeUndefined()
	})
	it('E11: a colon opens a reason only before a space, so a name such as check:trace stays a name', () => {
		put('src/b.ts', 'export const b = 1\n')
		expect(map('induced', 'from src/b.ts check:trace and src/a.ts run')).toMatchObject({
			from: ['src/b.ts', 'src/a.ts'],
		})
		expect(map('induced', 'from src/b.ts check:trace and src/a.ts run').why).toBeUndefined()
		expect(map('induced', 'from src/a.ts: a reason').why).toBe('a reason')
	})
	it('E38: a rewritten line has no colon after its state, and a colon alone opening a list stays', () => {
		run()
		const text = get('.agents/spec/feature/README.md')
		expect(text).not.toMatch(/^\s*- \S+ \(\w+\): /m)
		expect(text).toContain('- **A1** (directed) the writer.')
		expect(text).toContain('- Extensions:\n')
		expect(lint(text).malformed).toEqual([])
	})
	it('E13: a value that would hold a semicolon is listed', () => {
		expect(map('assumed', 'R8: a "reason; with" quote').problems[0]).toContain('semicolon')
		expect(map('assumed', 'R8: a reason; was: (directed, Q1; R2)')).toMatchObject({
			from: ['R8'],
			why: 'a reason',
			problems: [],
		})
	})
	it('E14: a file with statements is opted in: by metadata.ail in its front matter, or before its first heading without it', () => {
		put('src/b.spec.md', '---\nimplements: []\n---\n\n# B\n\n- E1 (assumed) a thing.\n')
		put(
			'src/m.spec.md',
			'---\nimplements: []\nmetadata:\n  k: v\n---\n<!-- ail 1.0 -->\n\n# M\n\n- E1 (assumed) a thing.\n',
		)
		put('src/none.spec.md', '# None\n\nNo statement.\n')
		run()
		expect(get('src/b.spec.md')).toBe(
			'---\nimplements: []\nmetadata:\n  ail: "1.0"\n---\n\n# B\n\n- **E1** (assumed) a thing.\n  <!-- ail -->\n',
		)
		expect(get('src/m.spec.md')).toBe(
			'---\nimplements: []\nmetadata:\n  k: v\n  ail: "1.0"\n---\n\n# M\n\n- **E1** (assumed) a thing.\n  <!-- ail -->\n',
		)
		expect(get('.agents/spec/feature/README.md').startsWith('<!-- ail 1.0 -->\n\n# Feature')).toBe(true)
		expect(get('src/none.spec.md')).toBe('# None\n\nNo statement.\n')
	})
	it('E14: a file whose front matter cannot take the key is listed, and nothing is written', () => {
		put('src/bad.spec.md', '---\nmetadata: x\n---\n\n# B\n\n- E1 (assumed) a thing.\n')
		const files = ['src/bad.spec.md', '.agents/spec/feature/README.md', '.agents/spec/feature/changes.md']
		const before = files.map((f) => (existsSync(join(root, f)) ? get(f) : undefined))
		const r = migrate(root, { date: DATE })
		expect(r.unmapped.map((u) => `${u.file}: ${u.reason}`)).toEqual([
			'src/bad.spec.md: cannot be opted in: front matter has a metadata that is not a map',
		])
		expect(r.written).toBe(false)
		expect(files.map((f) => (existsSync(join(root, f)) ? get(f) : undefined))).toEqual(before)
	})
	it('E15: an edge line of a realization is rewritten as a statement is', () => {
		put(
			'.agents/spec/feature/realization.md',
			'# R\n\n## R1\n\n- R1.1 (induced, from src/a.ts keep) a -> b: [b](b.md).\n',
		)
		run()
		expect(get('.agents/spec/feature/realization.md')).toContain(
			'- **R1.1** (induced) a -> b: [b](b.md).\n  <!-- ail sdd.from: src/a.ts -->',
		)
	})
	it('E16: a line already in the new form is left as it is, so a second run changes nothing', () => {
		run()
		const once = get('.agents/spec/feature/README.md')
		const record = get('.agents/spec/feature/changes.md')
		expect(run()).toMatchObject({ written: true, unmapped: [], statements: 0 })
		expect(get('.agents/spec/feature/README.md')).toBe(once)
		expect(get('.agents/spec/feature/changes.md')).toBe(record)
	})
	it('E16: a paragraph with its annotation at the margin is in the new form', () => {
		run()
		const file = '.agents/spec/feature/README.md'
		const text = `${get(file)}\n## Outcome\n\nIt works well. (directed)\n<!-- ail sdd.decided-by: Council 2026-12-01 -->\n`
		put(file, text)
		expect(run()).toMatchObject({ unmapped: [] })
		expect(get(file)).toBe(text)
	})
	it('E17: the ID, the state, and the text of a line are unchanged', () => {
		const before = get('.agents/spec/feature/README.md')
		run()
		const after = get('.agents/spec/feature/README.md')
		expect(visible(after)).toBe(unchanged(before))
		expect(after).toContain('- **R2** (induced) the second\n  line of R2.')
	})
	it('E18: a file that is not a spec file is neither read nor written', () => {
		put('skills/x/SKILL.md', '# X\n\n- R1 (directed, Q1) a skill line.\n')
		put('docs/notes.md', '- R1 (directed, Q1) a document line.\n')
		run()
		expect(get('skills/x/SKILL.md')).toBe('# X\n\n- R1 (directed, Q1) a skill line.\n')
		expect(get('docs/notes.md')).toBe('- R1 (directed, Q1) a document line.\n')
	})
	it('E18: a stub reply named like a spec, under an eval stubs folder, is not a spec file', () => {
		put('skills/x/evals/stubs/y/archive.spec.md', 'Placed archive#R3 (induced). Reconciled archive.\n')
		run()
		expect(get('skills/x/evals/stubs/y/archive.spec.md')).toBe('Placed archive#R3 (induced). Reconciled archive.\n')
	})
	it('E19: a field bullet is rewritten with no id key; state then from with no comma is a source; other words are listed', () => {
		put(
			'.agents/spec/feature/README.md',
			README.replace(
				'- Inputs (assumed): a note.',
				'- Inputs (induced from G1): a note.\n- Success (induced G1): done.',
			),
		)
		expect(reasons()).toEqual([
			'.agents/spec/feature/README.md:22 Success: the state induced is followed by words with no comma: (induced G1)',
		])
		put(
			'.agents/spec/feature/README.md',
			README.replace('- Inputs (assumed): a note.', '- Inputs (induced from G1): a note.'),
		)
		run()
		expect(get('.agents/spec/feature/README.md')).toContain('- Inputs (induced) a note.\n  <!-- ail sdd.from: G1 -->')
		rmSync(join(root, '.agents/spec/feature/changes.md'))
		put(
			'.agents/spec/feature/README.md',
			README.replace('- Inputs (assumed): a note.', '- Inputs (assumed): a note.\n- **serves:** parent#R6'),
		)
		run()
		expect(get('.agents/spec/feature/README.md')).toContain(
			'- Inputs (assumed) a note.\n  <!-- ail -->\n- **serves:** parent#R6',
		)
	})
	it('E20: an eval fixture spec migrates; a fixture that is not a spec file with an old-form line is listed', () => {
		put('skills/x/evals/files/case/.agents/spec/a/README.md', '# A\n\n- R1 (directed, Q1) a fixture.\n')
		put(
			'skills/x/evals/stubs/spec.diff',
			'@@ -1 +1 @@\n-- R1 (directed, Q1) a fixture.\n+- R1 (directed, Q2) a fixture.\n',
		)
		expect(reasons()).toEqual([
			'skills/x/evals/stubs/spec.diff:2 a fixture that is not a spec file holds a statement in the old form; fix it by hand',
		])
		rmSync(join(root, 'skills/x/evals/stubs/spec.diff'))
		run()
		expect(get('skills/x/evals/files/case/.agents/spec/a/README.md')).toContain('<!-- ail sdd.from: Q1 -->')
	})
	it('E21: the migration keeps each statement its ID and state, and every verdict row on a migrated statement or file goes stale', () => {
		const file = '.agents/spec/feature/README.md'
		const before = get(file)
		const states = (text: string) => [...entries(text).byId.values()].map((e) => `${e.id} ${e.state}`).sort()
		const [statement, whole] = [hashInput(root, `${file}#R1`), hashInput(root, file)]
		run()
		const after = get(file)
		// the retired R3 is gone, and the use case heading carries its state now; every other ID keeps its state
		expect(states(after)).toEqual([...states(before).filter((x) => !x.startsWith('R3 ')), 'UC1 assumed'].sort())
		expect(visible(after)).toBe(unchanged(before))
		expect(hashInput(root, `${file}#R1`)).not.toBe(statement)
		expect(hashInput(root, file)).not.toBe(whole)
		// a second run changes nothing more, so a row written after the migration stays fresh
		const settled = hashInput(root, `${file}#R1`)
		run()
		expect(hashInput(root, `${file}#R1`)).toBe(settled)
	})
	it('E22: removing a retired statement drops its ID from every sdd.from and sdd.serves citing it, and each citing entry gets a paragraph', () => {
		put(
			'src/b.spec.md',
			'# B\n\n- E1 (retired, the Council, was: x) Old.\n- E2 (directed, E1, Q1; serves E1, E3) New.\n- E3 (directed, `b.spec.md` E1, Q2) Cites it by its file.\n',
		)
		expect(run(true).unmapped).toEqual([])
		run()
		const text = get('src/b.spec.md')
		expect(text).toContain('- **E2** (directed) New.\n  <!-- ail sdd.from: Q1; sdd.serves: E3 -->')
		expect(text).toContain('- **E3** (directed) Cites it by its file.\n  <!-- ail sdd.from: Q2 -->')
		const record = get('src/b.changes.md')
		expect(record).not.toContain('## E1')
		expect(record).toContain('## E2\n\nRecord before')
		expect(record.match(/Removed E1, which this statement cited/g)).toHaveLength(3)
	})
	it('E39: the write goes through the write step, so the files and the registry are written together, and an output that would create an invalid reference, or a registry that cannot be read, writes nothing', () => {
		const file = '.agents/spec/feature/README.md'
		const before = get(file)
		put('src/b.spec.md', '# B\n\n- E1 (directed, Q1) One.\n- E2 (directed, Q1; serves E2) Serves itself.\n')
		const refused = run()
		expect(refused.written).toBe(false)
		expect(refused.unmapped).toEqual([
			expect.objectContaining({
				file: 'src/b.spec.md',
				kind: 'refused',
				reason: expect.stringContaining('E2 cites itself'),
			}),
		])
		expect(get(file)).toBe(before)
		expect(existsSync(join(root, '.agents/spec/registry.json'))).toBe(false)
		put('src/b.spec.md', '# B\n\n- E1 (directed, Q1) One.\n')
		put('.agents/spec/registry.json', '{ no')
		const stuck = run()
		expect(stuck.written).toBe(false)
		expect(stuck.unmapped[0]?.reason).toContain('registry.json')
		expect(get(file)).toBe(before)
		rmSync(join(root, '.agents/spec/registry.json'))
		expect(run().written).toBe(true)
		expect(get(file)).not.toBe(before)
		expect(JSON.parse(get('.agents/spec/registry.json')).files[file].statements.R1).toBeDefined()
	})
	it('E22: a qualifier names a file by whole path parts, so a retired ID of ab.spec.md is not one cited as b.spec.md', () => {
		put('src/ab.spec.md', '# AB\n\n- E1 (retired, the Council, was: x) Old.\n')
		put('src/b.spec.md', '# B\n\n- E1 (directed, Q1) Live.\n')
		put('src/c.spec.md', '# C\n\n- E3 (directed, `b.spec.md` E1, `ab.spec.md` E1, Q2) Cites both.\n')
		run()
		expect(get('src/c.spec.md')).toContain('sdd.from: `b.spec.md` E1, Q2')
		expect(get('src/c.changes.md')).toContain('Removed E1, which this statement cited as ``ab.spec.md` E1`')
		expect(get('src/c.changes.md')).not.toContain('cited as ``b.spec.md` E1`')
	})
	it('E23: an unreadable file is listed; a write that fails partway restores every file and removes new records', () => {
		const before = get('.agents/spec/feature/README.md')
		put('src/b.spec.md', '# B\n\n- E1 (assumed) a thing.\n')
		let n = 0
		expect(() =>
			migrate(root, {
				date: DATE,
				write: (p, t) => {
					if (++n === 2) throw new Error('disk full')
					writeFileSync(p, t)
				},
			}),
		).toThrow('restored')
		expect(get('.agents/spec/feature/README.md')).toBe(before)
		expect(get('src/b.spec.md')).toBe('# B\n\n- E1 (assumed) a thing.\n')
		expect(existsSync(join(root, '.agents/spec/feature/changes.md'))).toBe(false)
		// A failure at the second record file, after both specs and the first record were written, restores them all, and a
		// write that fails after it wrote part of a file leaves that file as it was.
		const log: string[] = []
		let records = 0
		expect(() =>
			migrate(root, {
				date: DATE,
				write: (p, t) => {
					log.push(p)
					if (p.endsWith('changes.md') && ++records === 2) {
						writeFileSync(p, 'half')
						throw new Error('disk full')
					}
					writeFileSync(p, t)
				},
			}),
		).toThrow('restored')
		expect(log.filter((p) => p.endsWith('changes.md')).length).toBeGreaterThanOrEqual(2)
		expect(get('.agents/spec/feature/README.md')).toBe(before)
		expect(get('src/b.spec.md')).toBe('# B\n\n- E1 (assumed) a thing.\n')
		expect(existsSync(join(root, '.agents/spec/feature/changes.md'))).toBe(false)
		expect(existsSync(join(root, 'src/b.changes.md'))).toBe(false)
		mkdirSync(join(root, 'src/dir.spec.md'))
		put('src/dir.spec.md/x', '')
		expect(run(true).unmapped).toEqual([])
	})
	it('E23: a restore that fails is reported with the file it could not restore, and the other files are restored', () => {
		const before = get('.agents/spec/feature/README.md')
		put('src/b.spec.md', '# B\n\n- E1 (assumed) a thing.\n')
		const readme = join(root, '.agents/spec/feature/README.md')
		let n = 0
		expect(() =>
			migrate(root, {
				date: DATE,
				write: (p, t) => {
					writeFileSync(p, t)
					if (++n === 2) {
						// the first file written can no longer be written back, and the write fails
						rmSync(readme)
						mkdirSync(readme)
						throw new Error('disk full')
					}
				},
			}),
		).toThrow(/disk full.*could not be restored: \.agents\/spec\/feature\/README\.md/)
		expect(get('src/b.spec.md')).toBe('# B\n\n- E1 (assumed) a thing.\n')
		rmSync(readme, { recursive: true })
		writeFileSync(readme, before)
	})
	it('E23: a file that cannot be read is listed with its reason, and nothing is written', () => {
		const before = get('.agents/spec/feature/README.md')
		symlinkSync(join(root, 'missing.md'), join(root, 'src/dead.spec.md'))
		const r = migrate(root, { date: DATE })
		expect(r.unmapped).toEqual([{ file: 'src/dead.spec.md', reason: expect.stringMatching(/^cannot be read: ENOENT/) }])
		expect(r.written).toBe(false)
		expect(get('.agents/spec/feature/README.md')).toBe(before)
		expect(existsSync(join(root, '.agents/spec/feature/changes.md'))).toBe(false)
		expect(migrate(root, { date: DATE, dryRun: true }).unmapped).toHaveLength(1)
	})
	it('E24: the whole old parenthesis goes to the record entry, one heading per ID, and a UC heading for field bullets', () => {
		put('src/b.spec.md', '# B\n\n- E1 (assumed, from R1: why) a thing.\n')
		run()
		expect(get('src/b.changes.md')).toContain(`## E1\n\nRecord before ${DATE}: (assumed, from R1: why)\n`)
		const record = get('.agents/spec/feature/changes.md')
		expect(record).toContain(
			`## R1\n\nRecord before ${DATE}: (directed, the Council 2026-12-14, Q18 O47; serves K1, R55; from UC*, G8)\n`,
		)
		expect(record).toContain(
			`## UC1\n\nRecord before ${DATE}: Trigger (approved, G1)\n\nRecord before ${DATE}: Inputs (assumed)\n`,
		)
		expect(record).toContain(
			`## R2\n\nRecord before ${DATE}: (induced, from \`src/a.ts\` keep, parent R3: the code keeps it)\n`,
		)
		expect([...record.matchAll(/^## /gm)]).toHaveLength(9)
	})
	it('E25: an existing record keeps its entries; a statement still in the old form with an entry is listed', () => {
		put('.agents/spec/feature/changes.md', '# Changes\n\n## R9\n\nKept as is.\n')
		run()
		const record = get('.agents/spec/feature/changes.md')
		expect(record.startsWith('# Changes\n\n## R9\n\nKept as is.\n')).toBe(true)
		expect(record).toContain('## R1\n')
		put('src/b.spec.md', '# B\n\n- E1 (assumed) a thing.\n')
		put('src/b.changes.md', '# Changes\n\n## E1\n\nAlready.\n')
		expect(reasons()).toEqual(['src/b.spec.md:3 E1 is still in the old form and already has an entry in b.changes.md'])
	})
	it('E26: the migration commit is the first commit with the opt-in, the line or the key, of a spec file', () => {
		put('docs/x.spec.md', 'Prose that mentions `<!-- ail 1.0 -->`.\n')
		put('skills/x/evals/files/a/.agents/spec/a/README.md', '<!-- ail 1.0 -->\n\n# A\n')
		const before = commit('before')
		expect(migrationCommit(root)).toBeUndefined()
		expect(predatesMigration(root, before)).toBeUndefined()
		run()
		const migration = commit('the migration')
		put('src/c.ts', 'x\n')
		const after = commit('after')
		expect(migrationCommit(root)).toBe(migration)
		expect(predatesMigration(root, before)).toEqual({ commit: migration, predates: true })
		expect(predatesMigration(root, migration)).toEqual({ commit: migration, predates: false })
		expect(predatesMigration(root, after)).toEqual({ commit: migration, predates: false })
	})
	it('E26: a commit that holds the key in front matter is the migration commit as the line is', () => {
		put('x.spec.md', '---\nimplements: []\n---\n# X\n')
		const before = commit('before')
		put(
			'x.spec.md',
			'---\nimplements: []\nmetadata:\n  ail: "1.0"\n---\n# X\n\n- E1 (assumed) a.\n  <!-- ail id: E1 -->\n',
		)
		const migration = commit('the migration')
		expect(migrationCommit(root)).toBe(migration)
		expect(predatesMigration(root, before)).toEqual({ commit: migration, predates: true })
	})
	it('E27: a root that is missing, or holds no spec file, lists nothing and writes nothing', () => {
		expect(migrate(join(root, 'nowhere'), { date: DATE })).toMatchObject({ written: false, unmapped: [], files: 0 })
		const empty = mkdtempSync(join(tmpdir(), 'migrate-empty-'))
		expect(migrate(empty, { date: DATE, dryRun: true })).toMatchObject({ written: false, unmapped: [], files: 0 })
		expect(migrate(empty, { date: DATE })).toMatchObject({ unmapped: [], files: 0, statements: 0 })
		rmSync(empty, { recursive: true, force: true })
	})
	it('E28: a qualifier covers each bare ID after it, up to the next item that is not a bare ID or the semicolon', () => {
		expect(map('induced', 'from parent R3, R4, Q5 O6, R7').from).toEqual(['parent R3', 'parent R4', 'Q5 O6', 'R7'])
		expect(map('induced', 'parent R239 R241; R5').from).toEqual(['parent R239', 'parent R241', 'R5'])
		expect(map('directed', '`x.spec.md` E59, E60').from).toEqual(['`x.spec.md` E59', '`x.spec.md` E60'])
		expect(map('directed', 'cyber-sdd#289 Q65 O189, Q7').from).toEqual(['cyber-sdd#289 Q65 O189', 'Q7'])
	})
	it('E28: a bare R ID a code spec cites and does not define is the parent R ID, when the parent defines it', () => {
		put('.agents/spec/README.md', '# Parent\n\n## Criteria\n\n- R5 (directed, Q1): the parent holds it.\n')
		put(
			'src/b.spec.md',
			'---\nimplements:\n  - ../.agents/spec/README.md\n---\n\n# B\n\n- R7 (directed, Q4) its own R.\n- E1 (directed, from R5, Q2) cites the parent.\n- E2 (induced, from R5, parent R5) cites it twice.\n- E3 (directed, from R7, Q3; serves R5) cites its own R.\n',
		)
		expect(run(true).unmapped).toEqual([])
		run()
		const text = get('src/b.spec.md')
		expect(text).toContain('- **E1** (directed) cites the parent.\n  <!-- ail sdd.from: parent R5, Q2 -->')
		expect(text).toContain('- **E2** (induced) cites it twice.\n  <!-- ail sdd.from: parent R5 -->')
		expect(text).toContain(
			'- **E3** (directed) cites its own R.\n  <!-- ail sdd.from: R7, Q3; sdd.serves: parent R5 -->',
		)
		expect(get('.agents/spec/README.md')).toContain('<!-- ail sdd.from: Q1 -->')
	})
	it('E28: a bare R ID of a statement removed from the parent stays dropped, and one the parent does not define is not made a parent ID', () => {
		put(
			'.agents/spec/README.md',
			'# Parent\n\n## Criteria\n\n- R5 (directed, Q1): the parent holds it.\n- R6 (retired, the Council, was: x) Old.\n',
		)
		put(
			'src/b.spec.md',
			'---\nimplements:\n  - ../.agents/spec/README.md\n---\n\n# B\n\n- E1 (directed, from R6, Q2) cites a removed one.\n- E2 (assumed, from R9, Q3) cites one no spec holds.\n',
		)
		const dry = run(true)
		expect(dry.unmapped).toEqual([])
		expect(dry.worklist.filter((w) => w.file === 'src/b.spec.md').map((w) => `${w.id} ${w.item}`)).toEqual(['E2 R9'])
		run()
		const text = get('src/b.spec.md')
		expect(text).toContain('- **E1** (directed) cites a removed one.\n  <!-- ail sdd.from: Q2 -->')
		expect(text).toContain('- **E2** (assumed) cites one no spec holds.\n  <!-- ail sdd.from: Q3 -->')
		expect(text).not.toContain('parent R9')
		expect(get('src/b.changes.md')).toContain('Removed R6, which this statement cited as `parent R6`')
	})
	it('E29: a line with no ID that holds a state opens with the lowest state, and its record entry is its section', () => {
		put(
			'src/b.spec.md',
			'# B\n\n## What\n\nA paragraph that says what it is (directed, Q1) and goes on (assumed, from G1).\n\n- an item (approved, Q2) here\n\n## Criteria\n\n- E1 (assumed) a thing.\n',
		)
		expect(reasons()).toEqual(['src/b.spec.md:5 a line with no ID holds a directed state and opens with assumed'])
		put(
			'src/b.spec.md',
			'# B\n\n## What\n\nA paragraph that says what it is (approved, Q1) and goes on (directed, E1, Q3).\n\n- an item (approved, Q2) here\n\n## Criteria\n\n- E1 (assumed) a thing.\n',
		)
		run()
		const text = get('src/b.spec.md')
		expect(text).toContain(
			'(directed) A paragraph that says what it is and goes on.\n<!-- ail sdd.from: Q1, E1, Q3 -->',
		)
		expect(text).toContain('- (approved) an item here\n  <!-- ail sdd.from: Q2 -->')
		expect(lint(text).malformed).toEqual([])
		const record = get('src/b.changes.md')
		expect(record).toContain(
			'## Section: What\n\nRecord before 2026-12-18: (approved, Q1) (directed, E1, Q3) on the line "A paragraph that says what it is and…"',
		)
		expect(record).toContain('Record before 2026-12-18: (approved, Q2) on the line "an item here…"')
	})
	it('E54: a list item whose label is close to an ID is listed, so no ID is dropped unnoticed', () => {
		const text =
			'# B\n\n## Key terms\n\n- **K1. Aspect.** a term.\n- **K2: Part** (approved) a term.\n\n## Criteria\n\n- E19a (induced, from src/a.ts): a thing.\n- **E20b** (directed) another.\n- E1 (assumed) a thing.\n'
		put('src/b.spec.md', text)
		expect(run().written).toBe(false)
		expect(get('src/b.spec.md')).toBe(text)
		expect(reasons().map((r) => r.split(' ').slice(0, 2).join(' '))).toEqual([
			'src/b.spec.md:5 K1',
			'src/b.spec.md:6 K2',
			'src/b.spec.md:10 E19a',
			'src/b.spec.md:11 E20b',
		])
		// a question, a list of IDs, and a title in a file already in the new form are no statement
		put(
			'src/b.spec.md',
			'# B\n\n## Open questions\n\n- **Q1. Which?** a question.\n- **R1, R2:** a note.\n\n## Criteria\n\n- E1 (assumed) a thing.\n',
		)
		expect(reasons()).toEqual([])
		put('src/b.spec.md', '<!-- ail 1.0 -->\n\n# B\n\n- **K1. Aspect.** a term.\n')
		expect(reasons()).toEqual([])
	})
	it('E30: a state written inside a statement folds into it, and is listed when it is settled and the statement is not', () => {
		put('src/b.spec.md', '# B\n\n- E1 (assumed, Q1) a thing (approved, Q3) more.\n')
		expect(reasons()).toEqual(['src/b.spec.md:3 E1: the text holds a approved state and the statement is assumed'])
		put('src/b.spec.md', '# B\n\n- E1 (directed, Q1) a thing (induced, from src/a.ts) more.\n')
		run()
		expect(get('src/b.spec.md')).toContain('- **E1** (directed) a thing more.\n  <!-- ail sdd.from: Q1, src/a.ts -->')
		expect(get('src/b.changes.md')).toContain(
			'Record before 2026-12-18: (directed, Q1) Folded from its text: (induced, from src/a.ts).',
		)
	})
	it('E31: a use-case heading takes the lowest weight of its field bullets, and an extension with no state takes its Extensions bullet', () => {
		put(
			'src/b.spec.md',
			'# B\n\n## Use cases\n\n### UC1 — Keep (A1)\n\n- Trigger (approved): x\n- Success (tentative): y\n- Extensions (directed):\n  - UC1.1: The note is empty.\n  - UC1.2 (assumed) Another.\n\n### UC2 — Plain (A1)\n\n- **Trigger:** none stateful\n\n### UC3 — Found (A1)\n\n- Trigger (induced, from src/a.ts): x\n- Inputs (induced, from src/a.ts, src/c.ts): y\n- Extensions (induced, from src/c.ts):\n  - UC3.1: A case.\n',
		)
		put('src/a.ts', 'x\n')
		put('src/c.ts', 'x\n')
		expect(reasons()).toEqual([])
		run()
		const text = get('src/b.spec.md')
		expect(text).toContain('### **UC1** (tentative) — Keep (A1)\n\n<!-- ail -->')
		// The annotation of an item that holds a nested item is its last line, after it, where ail reads it.
		expect(text).toContain(
			'- Extensions (directed):\n  - **UC1.1** (directed) The note is empty.\n    <!-- ail -->\n  - **UC1.2** (assumed) Another.\n    <!-- ail -->\n  <!-- ail -->\n',
		)
		expect(text).toContain('### UC2 — Plain (A1)\n')
		// An induced heading names the sources of its induced bullets once each, and an extension takes its bullet's.
		expect(text).toContain('### **UC3** (induced) — Found (A1)\n\n<!-- ail sdd.from: src/a.ts, src/c.ts -->')
		expect(text).toContain('  - **UC3.1** (induced) A case.\n    <!-- ail sdd.from: src/c.ts -->')
		expect(lint(text).malformed).toEqual([])
		expect(get('src/b.changes.md')).toContain('## UC1\n\nRecord before 2026-12-18: Trigger (approved)')
		expect(get('src/b.changes.md')).toContain('cyber-sdd#289 Q121 O307')
	})
	it('E35: an induced heading takes the sources of its induced field bullets, each once', () => {
		put('src/a.ts', 'x\n')
		put('src/c.ts', 'x\n')
		put(
			'src/b.spec.md',
			'# B\n\n### UC1 — Found (A1)\n\n- Trigger (induced, from src/a.ts): x\n- Inputs (induced, from src/a.ts, src/c.ts): y\n',
		)
		run()
		expect(get('src/b.spec.md')).toContain(
			'### **UC1** (induced) — Found (A1)\n\n<!-- ail sdd.from: src/a.ts, src/c.ts -->',
		)
	})
	it('E36: an extension written with a colon takes the state and the sources of its Extensions bullet', () => {
		put('src/c.ts', 'x\n')
		put('src/b.spec.md', '# B\n\n### UC1 — Found (A1)\n\n- Extensions (induced, from src/c.ts):\n  - UC1.1: A case.\n')
		run()
		expect(get('src/b.spec.md')).toContain('  - **UC1.1** (induced) A case.\n    <!-- ail sdd.from: src/c.ts -->')
		expect(get('src/b.changes.md')).toContain('Q121 O307')
	})
	it('E37: the annotation of an item that holds a nested item is its last line, and a table too', () => {
		put(
			'src/b.spec.md',
			'# B\n\n- E1 (assumed) a thing:\n\n  | a | b |\n  | - | - |\n  | 1 | 2 |\n- E2 (assumed) next\n',
		)
		run()
		expect(get('src/b.spec.md')).toContain('  | 1 | 2 |\n  <!-- ail -->\n- **E2** (assumed) next\n  <!-- ail -->')
		expect(lint(get('src/b.spec.md')).malformed).toEqual([])
	})
	it('E35: an induced heading whose induced bullets name no source is listed, and nothing is written', () => {
		put('src/b.spec.md', '# B\n\n### UC1 — Keep (A1)\n\n- Trigger (induced, the Council): x\n')
		const heading = 'UC1 comes out induced, and none of its induced field bullets names a source for its sdd.from'
		// the bullet is listed too, so the Council confirms it, and the heading's listing is what is left
		expect(run(true).unmapped.map((u) => `${u.line} ${u.reason}`)).toEqual([
			'5 Trigger is induced, and no source of it is left for sdd.from',
			`3 ${heading}`,
		])
		const confirmed = [{ file: 'src/b.spec.md', line: 5, confirmed: true }]
		const r = migrate(root, { date: DATE, mappings: confirmed })
		expect(r.unmapped.map((u) => `${u.line} ${u.reason}`)).toEqual([`3 ${heading}`])
		expect(r.written).toBe(false)
		expect(get('src/b.spec.md')).toContain('### UC1 — Keep (A1)')
	})
	it('E32: an item that does not resolve stays out of the annotation and is on the worklist, and listed too when the statement is settled', () => {
		put('src/b.spec.md', '# B\n\n- E1 (assumed, R99, src/a.ts) a thing.\n- E2 (directed, R98, Q1) another.\n')
		const dry = run(true)
		expect(dry.worklist.filter((w) => w.file === 'src/b.spec.md').map((w) => [w.id, w.item])).toEqual([
			['E1', 'R99'],
			['E2', 'R98'],
		])
		expect(dry.unmapped.map((u) => u.reason)).toEqual([
			'E2 is directed, and its source "R98" does not resolve: R98 is no item of the spec, its parent, or its children',
		])
		put('src/b.spec.md', '# B\n\n- E1 (assumed, R99, src/a.ts) a thing.\n')
		run()
		expect(get('src/b.spec.md')).toContain('<!-- ail sdd.from: src/a.ts -->')
	})
	it('E34: a path is relative to the package root, a link read from its file folder, and an ADR from the repo root docs/adr', () => {
		put('src/c.ts', 'x\n')
		put('src/deep/d.ts', 'x\n')
		put('docs/adr/0001-first.md', '# 1\n')
		put('src/b.spec.md', '# B\n\n- E1 (induced, from [c](c.ts#x), `deep/d.ts`, ADR-0001) a thing.\n')
		run()
		expect(get('src/b.spec.md')).toContain('sdd.from: src/c.ts, src/deep/d.ts, docs/adr/0001-first.md')
	})
	it('E34: an ADR at the repo root is written relative to a package root below it, with its ../', () => {
		put('docs/adr/0001-first.md', '# 1\n')
		put('pkg/src/b.spec.md', '# B\n\n- E1 (induced, from ADR-0001) a thing.\n')
		migrate(join(root, 'pkg'), { date: DATE })
		expect(get('pkg/src/b.spec.md')).toContain('sdd.from: ../docs/adr/0001-first.md')
	})
	it('E33: the script maps the clear-cut sources, and the rest wait: a worklist for the agent, a listing for the Council', () => {
		put(
			'src/b.spec.md',
			'# B\n\n- E1 (assumed, from src/a.ts, parent R77) clear-cut and a worklist item.\n- E2 (induced, the Council) induced with no source.\n- E3 (directed, R98) settled with an unresolved source.\n- E4 (assumed, R1: a "reason; with" semicolon) refused.\n',
		)
		const first = run(true)
		const again = run(true)
		expect(again).toEqual(first)
		const mine = (x: typeof first) =>
			x.unmapped.filter((u) => u.file === 'src/b.spec.md').map((u) => `${u.line} ${u.reason}`)
		expect(mine(first).sort()).toEqual(
			[
				'4 E2 is induced, and no source of it is left for sdd.from',
				'5 E3 is directed, and its source "R98" does not resolve: R98 is no item of the spec, its parent, or its children',
				'6 E4: a reason that holds a semicolon: a "reason; with" semicolon',
			].sort(),
		)
		expect(first.worklist.filter((w) => w.file === 'src/b.spec.md').map((w) => w.item)).toEqual([
			'parent R77',
			'R98',
			'R1',
		])
		expect(first.written).toBe(false)
		expect(get('src/b.spec.md')).toContain('(assumed, from src/a.ts, parent R77)')
	})
	it('E5: a path that starts with a dot keeps its dots, as .agents/ and ../', () => {
		put('.agents/spec/feature/README.md', '# F\n')
		put('docs/adr/0001-first.md', '# 1\n')
		const mapped = mapParenthesis('induced', ' from .agents/spec/feature/README.md', 'E1', join(root, 'src'), root)
		expect(mapped.from).toEqual(['.agents/spec/feature/README.md'])
		// A path that leaves the package root keeps its `../`, read from the spec's folder.
		mkdirSync(join(root, 'pkg/src'), { recursive: true })
		const up = mapParenthesis(
			'induced',
			' from ../../docs/adr/0001-first.md',
			'E1',
			join(root, 'pkg/src'),
			join(root, 'pkg'),
		)
		expect(up.from).toEqual(['../docs/adr/0001-first.md'])
	})
	it('E33: an agent mapping fills a worklist statement, and a Council-confirmed one is not listed again', () => {
		put('src/a.ts', 'x\n')
		put(
			'src/b.spec.md',
			'# B\n\n- E1 (assumed, from a.ts file R98) a worklist item.\n- E2 (induced, the Council) induced with no source.\n- E3 (directed, R98) settled with an unresolved source.\n- E4 (assumed, R1) refused.\n',
		)
		const at = (line: number, m: object) => ({ file: 'src/b.spec.md', line, ...m })
		const dry = (mappings: ReturnType<typeof at>[]) =>
			migrate(root, { date: DATE, dryRun: true, mappings }).unmapped.map((u) => `${u.line} ${u.reason}`)
		// A mapped source for an induced statement, not confirmed by the Council, still waits on it? No: it has a source now.
		expect(dry([at(4, { from: ['src/a.ts'] })])).toEqual(
			expect.not.arrayContaining(['4 E2 is induced, and no source of it is left for sdd.from']),
		)
		// A settled statement's judgment mapping waits for the Council until it is confirmed.
		expect(dry([at(5, { from: ['src/a.ts'] })])).toContain(
			'5 E3 is directed, and its source "R98" does not resolve: R98 is no item of the spec, its parent, or its children',
		)
		expect(dry([at(5, { from: ['src/a.ts'], confirmed: true })]).filter((r) => r.startsWith('5 '))).toEqual([])
		// An item of a mapping that does not resolve is refused, even when confirmed; a reason with a semicolon too.
		expect(dry([at(5, { from: ['src/missing.ts'], confirmed: true })]).filter((r) => r.startsWith('5 '))).toHaveLength(
			1,
		)
		expect(dry([at(3, { why: 'a; b' })]).some((r) => r.startsWith('3 a mapped reason holds a semicolon'))).toBe(true)
		const ok = [
			at(3, { from: ['src/a.ts'], why: 'moved here' }),
			at(4, { from: ['src/a.ts'] }),
			at(5, { from: ['src/a.ts'], confirmed: true }),
			at(6, { confirmed: true }),
		]
		expect(migrate(root, { date: DATE, dryRun: true, mappings: ok }).unmapped).toEqual([])
		migrate(root, { date: DATE, mappings: ok })
		const text = get('src/b.spec.md')
		expect(text).toContain('<!-- ail sdd.from: src/a.ts; sdd.why: moved here -->')
		expect(text).toContain('<!-- ail sdd.from: src/a.ts -->')
		expect(lint(text).malformed).toEqual([])
	})
	it('E33: a confirmed mapping clears the listing of a file name that resolves nowhere, and of a line with several states', () => {
		put(
			'src/b.spec.md',
			'# B\n\n- E1 (assumed, from nowhere.md step 2) a thing.\n\n(assumed, Q1) A paragraph (directed, the Council 2026-12-08, parent R221) of prose.\n',
		)
		const dry = (mappings: object[]) =>
			migrate(root, { date: DATE, dryRun: true, mappings: mappings as never }).unmapped.map(
				(u) => `${u.line} ${u.reason}`,
			)
		expect(dry([]).length).toBe(2)
		expect(
			dry([
				{ file: 'src/b.spec.md', line: 3, confirmed: true },
				{ file: 'src/b.spec.md', line: 5, confirmed: true },
			]),
		).toEqual([])
	})
	it('E33: a confirmed mapping clears only the two listings E33 names, so no record entry gets the heading undefined', () => {
		put(
			'src/b.spec.md',
			'(approved) A line above no heading.\n\n# B\n\n- Trigger (approved) a field bullet under no use case.\n- E1 (assumed)\n',
		)
		const mappings = [1, 5, 6].map((line) => ({ file: 'src/b.spec.md', line, confirmed: true }))
		const r = migrate(root, { date: DATE, mappings })
		expect(r.unmapped.map((u) => `${u.line} ${u.reason}`)).toEqual([
			'1 a line with a state and no ID stands above the first heading, so it has no section for its record entry',
			'5 the field bullet Trigger is under no use case heading',
			'6 E1 has no text after its parenthesis',
		])
		expect(r.written).toBe(false)
		expect(existsSync(join(root, 'src/b.changes.md'))).toBe(false)
	})
	it('E33: a mapping may give an induced statement with no source the state assumed, and the record says so', () => {
		put('src/b.spec.md', '# B\n\n- E1 (induced, from the changeset) a thing.\n')
		const mappings = [{ file: 'src/b.spec.md', line: 3, state: 'assumed', confirmed: true }]
		expect(migrate(root, { date: DATE, dryRun: true, mappings }).unmapped).toEqual([])
		migrate(root, { date: DATE, mappings })
		expect(get('src/b.spec.md')).toContain('- **E1** (assumed) a thing.')
		expect(get('src/b.changes.md')).toContain('State changed from induced to assumed')
		expect(lint(get('src/b.spec.md')).malformed).toEqual([])
	})
	it('E33: a mapping cannot give a statement the state retired, which the spec has removed (cyber-sdd#289)', () => {
		put('src/b.spec.md', '# B\n\n- E1 (induced, from the changeset) a thing.\n')
		const mappings = [{ file: 'src/b.spec.md', line: 3, state: 'retired', confirmed: true }]
		const r = migrate(root, { date: DATE, dryRun: true, mappings })
		expect(r.unmapped.map((u) => u.reason)).toContain('a mapped state is not a state: retired')
		const before = get('src/b.spec.md')
		expect(migrate(root, { date: DATE, mappings }).written).toBe(false)
		expect(get('src/b.spec.md')).toBe(before)
	})
	it('E30: removing an inline state keeps a continuation line indented, joins one that starts with punctuation, and leaves no blank line before the annotation', () => {
		put(
			'src/b.spec.md',
			'# B\n\n- E1 (assumed) first line\n  second line\n  (induced, from src/a.ts). Third part\n  keeps going.\n- E2 (assumed) tail\n  (induced, from src/a.ts)\n',
		)
		put('src/a.ts', 'x\n')
		run()
		const text = get('src/b.spec.md')
		expect(text).toContain(
			'- **E1** (assumed) first line\n  second line. Third part\n  keeps going.\n  <!-- ail sdd.from: src/a.ts -->',
		)
		expect(text).toContain('- **E2** (assumed) tail\n  <!-- ail sdd.from: src/a.ts -->')
		expect(lint(text).malformed).toEqual([])
	})
})

/** A spec in the annotated form before the bold ID: the bare ID and an `id` key in each annotation. */
const ANNOTATED = [
	'---',
	'metadata:',
	'  ail: "1.0"',
	'---',
	'',
	'# Feature',
	'',
	'## Use cases',
	'',
	'### UC1 (approved) — Keep a note (A1)',
	'<!-- ail id: UC1 -->',
	'',
	'- Trigger (approved) the writer asks.',
	'  <!-- ail -->',
	'- Extensions:',
	'  - UC1.1 (assumed) The note is empty.',
	'    <!-- ail id: UC1.1 -->',
	'',
	'## Criteria',
	'',
	'### UC1',
	'',
	'- R1 (directed) every note is kept, wrapped',
	'  onto two lines.',
	'  <!-- ail id: R1; sdd.from: UC1; sdd.why: a, b -->',
	'- **R2** (directed) already bold.',
	'  <!-- ail -->',
	'',
	'```text',
	'- R9 (directed) inside a fence',
	'  <!-- ail id: R9 -->',
	'```',
	'',
].join('\n')

describe('the pass to the bold form (project-spec#R283)', () => {
	const bold = (dryRun = false, labels = false) => migrateBold(root, { dryRun, labels })
	beforeEach(() => put('.agents/spec/feature/README.md', ANNOTATED))
	it('E40: each statement line, use case heading, and edge line is written bold, each annotation loses its id, and nothing else changes', () => {
		put(
			'.agents/spec/feature/realization.md',
			'---\nmetadata:\n  ail: "1.0"\n---\n\n# R\n\n## R1\n\n- R1.1 (induced) a -> b: [b](b.md).\n  <!-- ail id: R1.1; sdd.from: src/a.ts -->\n',
		)
		const r = bold()
		expect(r).toMatchObject({
			written: true,
			files: 2,
			statements: 3,
			headings: 1,
			annotations: 4,
			labels: 0,
			refused: [],
		})
		const text = get('.agents/spec/feature/README.md')
		expect(text).toContain('### **UC1** (approved) — Keep a note (A1)\n<!-- ail -->\n')
		expect(text).toContain('  - **UC1.1** (assumed) The note is empty.\n    <!-- ail -->')
		expect(text).toContain(
			'- **R1** (directed) every note is kept, wrapped\n  onto two lines.\n  <!-- ail sdd.from: UC1; sdd.why: a, b -->',
		)
		expect(text).toContain('- **R2** (directed) already bold.\n  <!-- ail -->')
		// the group heading, the Trigger bullet, and the fenced block stay
		expect(text).toContain('## Criteria\n\n### UC1\n\n- **R1**')
		expect(text).toContain('- Trigger (approved) the writer asks.')
		expect(text).toContain('```text\n- R9 (directed) inside a fence\n  <!-- ail id: R9 -->\n```')
		expect(get('.agents/spec/feature/realization.md')).toContain(
			'- **R1.1** (induced) a -> b: [b](b.md).\n  <!-- ail sdd.from: src/a.ts -->',
		)
		expect(lint(text).malformed).toEqual([])
		// a second run changes nothing
		expect(bold()).toMatchObject({ written: false, files: 0, statements: 0, headings: 0, annotations: 0, changed: [] })
		expect(get('.agents/spec/feature/README.md')).toBe(text)
	})
	it('E41: the dry run writes nothing and counts what the pass would write, with the files named', () => {
		put('src/b.spec.md', '---\nmetadata:\n  ail: "1.0"\n---\n\n# B\n\n- E1 (assumed) a thing.\n  <!-- ail id: E1 -->\n')
		const before = get('.agents/spec/feature/README.md')
		const r = bold(true)
		expect(r).toMatchObject({ written: false, files: 2, statements: 3, headings: 1, annotations: 4 })
		expect(r.changed.sort()).toEqual(['.agents/spec/feature/README.md', 'src/b.spec.md'])
		expect(get('.agents/spec/feature/README.md')).toBe(before)
		expect(get('src/b.spec.md')).toContain('- E1 (assumed)')
		const cli = spawnSync(process.execPath, [script, 'migrate', '--bold', '--dry-run', root], { encoding: 'utf8' })
		expect(cli.status).toBe(0)
		expect(JSON.parse(cli.stdout)).toMatchObject({
			written: false,
			files: 2,
			statements: 3,
			headings: 1,
			annotations: 4,
		})
		expect(get('src/b.spec.md')).toContain('- E1 (assumed)')
		expect(spawnSync(process.execPath, [script, 'migrate', '--labels', root], { encoding: 'utf8' }).status).toBe(2)
	})
	it('E42: --labels writes the bare and backticked labels of an opted-in file outside the specs, and leaves tables, groups, paragraphs, records, and skills', () => {
		const dossier = [
			'<!-- ail 1.0 -->',
			'',
			'# Evidence',
			'',
			'## F5 — a finding',
			'',
			'- E1: first',
			'- `E2` second',
			'- **E3** already bold',
			'1. E4. numbered',
			'',
			'| ID | Text |',
			'| --- | --- |',
			'| E5 | a row |',
			'',
			'E6 starts a paragraph, and see E7 in it.',
			'',
			'## Criteria',
			'',
			'### UC1',
			'',
			'```',
			'- E8 in a fence',
			'```',
			'',
		].join('\n')
		put('.research/t/evidence.md', dossier)
		put('.research/t/changes.md', dossier)
		put('docs/not-opted.md', '# T\n\n- E1: first\n')
		put('skills/x/SKILL.md', dossier)
		put('skills/x/evals/e.md', dossier)
		const r = bold(false, true)
		expect(r).toMatchObject({ written: true, labels: 4, files: 2 })
		expect(r.changed.sort()).toEqual(['.agents/spec/feature/README.md', '.research/t/evidence.md'])
		const text = get('.research/t/evidence.md')
		expect(text).toContain(
			'## **F5** — a finding\n\n- **E1**: first\n- **E2** second\n- **E3** already bold\n1. **E4**. numbered',
		)
		expect(text).toContain('| E5 | a row |')
		expect(text).toContain('E6 starts a paragraph, and see E7 in it.')
		expect(text).toContain('### UC1\n\n```\n- E8 in a fence\n```')
		for (const f of ['.research/t/changes.md', 'skills/x/SKILL.md', 'skills/x/evals/e.md']) expect(get(f)).toBe(dossier)
		expect(get('docs/not-opted.md')).toBe('# T\n\n- E1: first\n')
		expect(bold(false, true)).toMatchObject({ labels: 0, files: 0 })
	})
	it('E43: the pass writes through the write step, restores every file when a write fails, and leaves the eval fixtures', () => {
		put('src/b.spec.md', '---\nmetadata:\n  ail: "1.0"\n---\n\n# B\n\n- E1 (assumed) a thing.\n  <!-- ail id: E1 -->\n')
		put('skills/x/evals/files/case/.agents/spec/a/README.md', ANNOTATED)
		const before = { a: get('.agents/spec/feature/README.md'), b: get('src/b.spec.md') }
		let n = 0
		expect(() =>
			migrateBold(root, {
				write: (path, text) => {
					if (++n === 2) throw new Error('disk full')
					writeFileSync(path, text)
				},
			}),
		).toThrow(/restored/)
		expect({ a: get('.agents/spec/feature/README.md'), b: get('src/b.spec.md') }).toEqual(before)
		expect(bold()).toMatchObject({ written: true, files: 2 })
		expect(get('skills/x/evals/files/case/.agents/spec/a/README.md')).toBe(ANNOTATED)
		// a registry that cannot be read refuses the write, names why, and writes nothing (R397)
		put('.agents/spec/registry.json', '{not json')
		const was = get('src/b.spec.md')
		put('src/c.spec.md', '---\nmetadata:\n  ail: "1.0"\n---\n\n# C\n\n- E1 (assumed) a thing.\n  <!-- ail id: E1 -->\n')
		const refused = bold()
		expect(refused.written).toBe(false)
		expect(refused.refused.length).toBeGreaterThan(0)
		expect(get('src/b.spec.md')).toBe(was)
		expect(get('src/c.spec.md')).toContain('- E1 (assumed)')
	})
})
