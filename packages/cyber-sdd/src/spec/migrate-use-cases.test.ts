import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { migrateUseCases } from './migrate-use-cases.js'
import { checkProject } from './project.js'
import { lint } from './statement.js'

const script = resolve(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
const DATE = '2026-12-20'
let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const get = (path: string) => readFileSync(join(root, path), 'utf8')
const run = (dryRun = false) => migrateUseCases(root, { date: DATE, dryRun })
const cli = (...args: string[]) => spawnSync(process.execPath, [script, 'migrate', ...args, root], { encoding: 'utf8' })
const design = (...ids: string[]) =>
	`---\nmetadata:\n  ail: "1.0"\n---\n\n# D\n\n## Criteria\n\n${ids.map((id) => `- **${id}** (approved) ${id} holds.\n  <!-- ail -->\n`).join('')}`
const FN = 'src/a.spec.md'
const lineOf = (text: string, start: string) => text.split('\n').findIndex((l) => l.startsWith(start)) + 1
/** A code spec of this project: its front matter (with the extra `ail.imports.` lines), an actor, then the use cases it is given. */
const fn = (useCases: string, imports: string[] = []) =>
	[
		'---',
		'metadata:',
		'  ail: "1.0"',
		'  ail.implements.project-spec: ../.agents/spec/README.md',
		'  ail.imports.a: ./a.ts',
		...imports,
		'---',
		'',
		'# A: a thing',
		'',
		'- **A1** (induced) The agent.',
		'  <!-- ail sdd.from: a -->',
		'',
		'## Use cases',
		'',
		useCases,
		'## Decision graph',
		'',
	].join('\n')
const UC1 = [
	'### UC1 — Keep a note (A1)',
	'',
	'- (directed) **Trigger:** the writer asks.',
	'  <!-- ail sdd.decided-by: Council 2026-12-08 {Q1, O2} -->',
	'- **Entry points:** `a` (primary).',
	'- (assumed) **Success:** it is kept,',
	'  wrapped here.',
	'  <!-- ail sdd.from: a -->',
	'- **serves:** project-spec#R6,',
	'  project-spec#R7',
	'- **Extensions:** none.',
	'',
].join('\n')
const UC2 = [
	'### UC2 — Plain (A1)',
	'',
	'- **Trigger:** x.',
	'- **serves:** ../.agents/spec/README.md#R6',
	'- **Extensions:** none.',
	'',
].join('\n')
/** One use case with a Trigger and the lines it is given after it. */
const one = (...lines: string[]) => `### UC1 — Keep a note (A1)\n\n- **Trigger:** x.\n${lines.join('\n')}\n\n`

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'migrate-use-cases-'))
	put('package.json', '{}\n')
	put('src/a.ts', 'export {}\n')
	put('.agents/spec/README.md', design('R6', 'R7'))
	put('.agents/spec/other/README.md', design('R9'))
	put(FN, fn(`${UC1}\n${UC2}`))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('the pass to the use cases of the code specs (project-spec#R306)', () => {
	it('E44: it is a part of the bold pass, and the bold pass alone reads no use case', () => {
		expect(cli('--use-cases').status).toBe(2)
		const before = get(FN)
		expect(cli('--bold').status).toBe(0)
		expect(get(FN)).toBe(before)
		const dry = cli('--bold', '--use-cases', '--dry-run')
		expect(dry.status).toBe(0)
		expect(JSON.parse(dry.stdout)).toMatchObject({ written: false, useCases: 2 })
		expect(get(FN)).toBe(before)
		expect(cli('--bold', '--use-cases').status).toBe(0)
		expect(get(FN)).toContain('### **UC1** (assumed) — Keep a note (A1)')
	})

	it('E47: the heading, its state, and the items of the serves bullet go to the annotation under it', () => {
		const r = run()
		expect(r).toMatchObject({ written: true, files: 1, useCases: 2, bullets: 2, items: 3, rekeyed: 0, refused: [] })
		const text = get(FN)
		// the lowest weight of the stateful field bullets, the key its actor holds, the decision of its Trigger
		expect(text).toContain(
			'### **UC1** (assumed) — Keep a note (A1)\n\n<!-- ail sdd.from: a; sdd.decided-by: Council 2026-12-08 {Q1, O2}; sdd.serves: project-spec#{R6, R7} -->\n\n',
		)
		// no stateful field bullet: induced; a path item is written through its key
		expect(text).toContain(
			'### **UC2** (induced) — Plain (A1)\n\n<!-- ail sdd.from: a; sdd.serves: project-spec#R6 -->\n\n- **Trigger:** x.\n',
		)
		expect(text).not.toContain('**serves:**')
		expect(text).toContain('- **Extensions:** none.\n\n### **UC2**')
		expect(lint(text).malformed).toEqual([])
		expect(checkProject(root, { legacy: false })).toMatchObject({ valid: true, failures: [] })
	})

	it('E45: a use case already in the bold form is not touched, and a second run changes nothing', () => {
		run()
		const text = get(FN)
		expect(run()).toMatchObject({ written: false, files: 0, useCases: 0, bullets: 0, items: 0, changed: [] })
		expect(get(FN)).toBe(text)
	})

	it('E48: a state-first bullet is written in the field-bullet form before the state is read, and gets an annotation when it has none', () => {
		put(
			FN,
			fn(
				[
					'### UC1 — Keep a note (A1)',
					'',
					'- (approved) **Trigger:** the writer asks.',
					'- **Entry points:** `a` (primary).',
					'- (directed) **Success:** it is kept,',
					'  wrapped here.',
					'  <!-- ail sdd.decided-by: Council 2026-12-08 Q3 -->',
					'- **Extensions:** none.',
					'',
					'',
				].join('\n'),
			),
		)
		expect(run()).toMatchObject({ written: true, useCases: 1, normalized: 2, refused: [] })
		const text = get(FN)
		expect(text).toContain('- Trigger (approved) the writer asks.\n  <!-- ail -->\n- **Entry points:**')
		expect(text).toContain(
			'- Success (directed) it is kept,\n  wrapped here.\n  <!-- ail sdd.decided-by: Council 2026-12-08 Q3 -->\n- **Extensions:** none.',
		)
		// the lowest weight of approved and directed, and the decision of the bullet copied, not moved
		expect(text).toContain(
			'### **UC1** (directed) — Keep a note (A1)\n\n<!-- ail sdd.from: a; sdd.decided-by: Council 2026-12-08 Q3 -->',
		)
		expect(checkProject(root, { legacy: false })).toMatchObject({ valid: true })
	})

	it('E46: an extension statement does not set the state of a use case', () => {
		put(
			FN,
			fn(
				[
					'### UC1 — Keep a note (A1)',
					'',
					'- **Trigger:** x.',
					'- **Extensions:**',
					'  - **UC1.1** (approved) Empty note.',
					'    <!-- ail sdd.from: a -->',
					'',
					'',
				].join('\n'),
			),
		)
		run()
		expect(get(FN)).toContain('### **UC1** (induced) — Keep a note (A1)')
	})

	it('E49: the source is the key its actors and extensions hold, else the key of the code the spec specifies, else refused when induced', () => {
		put('src/b.ts', 'export {}\n')
		const nonKey = (text: string) => text.replace('sdd.from: a -->', 'sdd.from: project-spec#R6 -->')
		put(
			FN,
			nonKey(
				fn(
					[
						'### UC1 — Keep a note (A1)',
						'',
						'- **Trigger:** x.',
						'- **Extensions:**',
						'  - **UC1.1** (approved) Empty note.',
						'    <!-- ail sdd.from: b -->',
						'',
						'',
					].join('\n'),
					['  ail.imports.b: ./b.ts'],
				),
			),
		)
		run()
		expect(get(FN)).toContain('### **UC1** (induced) — Keep a note (A1)\n\n<!-- ail sdd.from: b -->')
		// no key in the actors or the extensions: the entry that names ./a.ts
		put(FN, nonKey(fn(one('- **Extensions:** none.'))))
		run()
		expect(get(FN)).toContain('### **UC1** (induced) — Keep a note (A1)\n\n<!-- ail sdd.from: a -->')
		// no entry for it, and the file beside the spec: the entry is added, and its key is the source
		put('src/x.ts', 'export {}\n')
		put(FN, nonKey(fn(one('- **Extensions:** none.'))).replace('imports.a: ./a.ts', 'imports.x: ./x.ts'))
		expect(run()).toMatchObject({ written: true, entries: 1 })
		expect(get(FN)).toContain('  ail.imports.a: ./a.ts\n')
		expect(get(FN)).toContain('### **UC1** (induced) — Keep a note (A1)\n\n<!-- ail sdd.from: a -->')
		// no file beside the spec names its code: the spec's sole import is the source
		put(
			'src/y.spec.md',
			nonKey(fn(one('- **Extensions:** none.'))).replace('imports.a: ./a.ts', 'imports.m: ../manifest.json'),
		)
		put('manifest.json', '{}\n')
		put('w.json', '{}\n')
		expect(run()).toMatchObject({ written: true })
		expect(get('src/y.spec.md')).toContain('### **UC1** (induced) — Keep a note (A1)\n\n<!-- ail sdd.from: m -->')
		rmSync(join(root, 'src/y.spec.md'))
		// none at all, or more than one import: an induced use case keeps no source, so it is refused and nothing is written
		const bare = nonKey(fn(one('- **Extensions:** none.'), ['  ail.imports.w: ../w.json'])).replace(
			'imports.a: ./a.ts',
			'imports.x: ./x.ts',
		)
		put('src/z.spec.md', bare)
		const r = run()
		expect(r.written).toBe(false)
		expect(r.refused).toEqual([
			expect.objectContaining({
				file: 'src/z.spec.md',
				line: lineOf(bare, '### UC1'),
				reason: expect.stringContaining('source'),
			}),
		])
		expect(get('src/z.spec.md')).toBe(bare)
	})

	it('E50: the Council decisions of the stateful field bullets are copied once each to the use case', () => {
		put(
			FN,
			fn(
				[
					'### UC1 — Keep a note (A1)',
					'',
					'- (directed) **Trigger:** x.',
					'  <!-- ail sdd.decided-by: Council 2026-12-08 {Q1, O2} -->',
					'- (directed) **Success:** y.',
					'  <!-- ail sdd.decided-by: Council 2026-12-08 {Q1, O2} -->',
					'- **Extensions:** none.',
					'',
					'',
				].join('\n'),
			),
		)
		run()
		const text = get(FN)
		expect(text).toContain(
			'<!-- ail sdd.from: a; sdd.decided-by: Council 2026-12-08 {Q1, O2} -->\n\n- Trigger (directed) x.\n  <!-- ail sdd.decided-by: Council 2026-12-08 {Q1, O2} -->',
		)
		expect(text.match(/Council 2026-12-08 \{Q1, O2\}/g)).toHaveLength(3)
	})

	it('E50: the items of one source merge into one group that names each ID once', () => {
		put(
			FN,
			fn(
				[
					'### UC1 — Keep a note (A1)',
					'',
					'- (directed) **Trigger:** x.',
					'  <!-- ail sdd.decided-by: Council 2026-12-08 {Q1, O2, Q3, O4} -->',
					'- (directed) **Success:** y.',
					'  <!-- ail sdd.decided-by: Council 2026-12-08 {Q1, O2}, Council 2026-12-09 {Q5} -->',
					'- **Extensions:** none.',
					'',
					'',
				].join('\n'),
			),
		)
		expect(run()).toMatchObject({ written: true, refused: [] })
		expect(get(FN)).toContain(
			'<!-- ail sdd.from: a; sdd.decided-by: Council 2026-12-08 {Q1, O2, Q3, O4}, Council 2026-12-09 Q5 -->\n\n- Trigger',
		)
	})

	it('E51: an item whose ID another file holds is re-keyed, a declared key is reused, and an entry is added for any other file', () => {
		put(
			FN,
			fn(one('- **serves:** project-spec#R9, nokey#R7, ../.agents/spec/other/README.md#R9', '- **Extensions:** none.')),
		)
		const r = run()
		expect(r).toMatchObject({ written: true, items: 3, rekeyed: 2, entries: 1, refused: [] })
		const text = get(FN)
		// R9 is held by the project spec of `other`, whose entry is added once; R7 by the root project spec, whose key is declared
		expect(text).toContain('  ail.imports.other: ../.agents/spec/other/README.md\n')
		expect(text).toContain('sdd.serves: other#R9, project-spec#R7 -->')
		expect(checkProject(root, { legacy: false })).toMatchObject({ valid: true })
	})

	it('E51: an item no file holds, an item that is none, and an ambiguous item are listed, and nothing is written', () => {
		put('.agents/spec/third/README.md', design('R9'))
		const text = fn(
			one('- **serves:** project-spec#R99, project-spec#R9, R6, project-spec#R6', '- **Extensions:** none.'),
		)
		put(FN, text)
		const r = run()
		expect(r.written).toBe(false)
		expect(r.refused.map((x) => x.reason)).toEqual([
			expect.stringContaining('R99'),
			expect.stringContaining('R9'),
			expect.stringContaining('R6'),
		])
		expect(r.refused.every((x) => x.file === FN && x.line === lineOf(text, '- **serves:**'))).toBe(true)
		expect(r.refused[1]?.reason).toContain('other/README.md')
		expect(r.refused[1]?.reason).toContain('third/README.md')
		expect(get(FN)).toBe(text)
	})

	it('E52: each migrated use case has an entry in its record file that holds the old heading and each old bullet', () => {
		put('src/a.changes.md', '# Changes\n\n## UC1\n\nRecord before 2026-12-01: Trigger (approved)\n')
		put(
			FN,
			fn(
				'### UC1 — Keep a note (A1)\n\n- (directed) **Trigger:** x.\n- **serves:** nokey#R9\n- **Extensions:** none.\n\n### UC2 — Plain (A1)\n\n- **Trigger:** y.\n- **Extensions:** none.\n\n',
			),
		)
		run()
		const record = get('src/a.changes.md')
		expect(record).toContain(
			'## UC1\n\nRecord before 2026-12-01: Trigger (approved)\n\nRecord before 2026-12-20: the heading `### UC1 — Keep a note (A1)`, now `### **UC1** (directed) — Keep a note (A1)`.',
		)
		expect(record).toContain(
			'Record before 2026-12-20: the field bullet `- (directed) **Trigger:**`, now `- Trigger (directed)`.',
		)
		expect(record).toContain(
			'Record before 2026-12-20: the bullet `- **serves:** nokey#R9`, whose items moved to sdd.serves (nokey#R9 re-keyed to other#R9).',
		)
		expect(record).toMatch(/## UC2\n\nRecord before 2026-12-20: the heading `### UC2 — Plain \(A1\)`/)
	})

	it('E53: the dry run writes nothing and counts what would be written, the refusals included', () => {
		const before = get(FN)
		expect(run(true)).toMatchObject({
			written: false,
			files: 1,
			useCases: 2,
			normalized: 2,
			bullets: 2,
			items: 3,
			rekeyed: 0,
			entries: 0,
			refused: [],
			changed: [FN, 'src/a.changes.md'],
		})
		expect(get(FN)).toBe(before)
		const dry = cli('--bold', '--use-cases', '--dry-run')
		expect(JSON.parse(dry.stdout)).toMatchObject({ written: false, useCases: 2, items: 3 })
		put(FN, fn(one('- **serves:** project-spec#R99', '- **Extensions:** none.')))
		const bad = cli('--bold', '--use-cases', '--dry-run')
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ refused: [{ file: FN }] })
	})

	it('E53: a write that fails partway leaves every file as it was', () => {
		const before = get(FN)
		expect(() =>
			migrateUseCases(root, {
				date: DATE,
				write: () => {
					throw new Error('disk full')
				},
			}),
		).toThrow(/restored/)
		expect(get(FN)).toBe(before)
	})
})
