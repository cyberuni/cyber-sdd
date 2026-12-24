import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { showStatement } from './show.js'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const stmt = (id: string, ann = '') =>
	`- ${id} (directed) text of ${id}.\n  <!-- ail id: ${id}${ann === '' ? '' : `; ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\nmetadata:\n  ail: "1.0"\n${records}---\n\n# T\n\n${items.join('')}`
const IMP = '  ail.imports.spec: ../.agents/spec/README.md\n'
const DESIGN = '.agents/spec/README.md'
const FN = 'src/a.spec.md'

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'show-'))
	put('package.json', '{}\n')
	put(DESIGN, spec('', stmt('R1'), stmt('R2', 'sdd.from: R1'), stmt('R3')))
	put(FN, spec(IMP, stmt('E1', 'sdd.from: spec#R1; sdd.serves: spec#{R2, R3}'), stmt('E2', 'sdd.from: spec#R9, UC*')))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('read a statement and its references (spec-integrity#UC19)', () => {
	it('E1: a statement named by its path and ID is shown with its text, state, cites, and citers', () => {
		const r = showStatement(root, `${at(FN)}#E1`, root)
		expect(r).toMatchObject({
			found: true,
			id: 'E1',
			file: FN,
			state: 'directed',
			text: 'text of E1.',
			cites: [
				{ list: 'sdd.from', item: 'spec#R1', resolved: [`${DESIGN}#R1`] },
				{ list: 'sdd.serves', item: 'spec#{R2, R3}', resolved: [`${DESIGN}#R2`, `${DESIGN}#R3`] },
			],
			citers: [],
		})
		const d = showStatement(root, `${DESIGN}#R1`, root)
		expect(d.found && d.citers).toEqual([
			{ kind: 'statement', citer: 'R2', file: DESIGN, line: 10, list: 'sdd.from' },
			{ kind: 'statement', citer: 'E1', file: FN, line: 9, list: 'sdd.from' },
		])
	})
	it('E2: a bare ID that names one statement is read as its path and ID', () => {
		expect(showStatement(root, 'E1', root)).toEqual(showStatement(root, `${at(FN)}#E1`, root))
	})
	it('E3: an ID that names no statement is said so, and no file is changed', () => {
		const before = readFileSync(at(DESIGN), 'utf8')
		expect(showStatement(root, 'R77', root)).toMatchObject({ found: false, candidates: [] })
		expect(showStatement(root, `${DESIGN}#E1`, root)).toMatchObject({ found: false })
		expect(showStatement(root, 'nowhere.md#R1', root)).toMatchObject({ found: false })
		expect(readFileSync(at(DESIGN), 'utf8')).toBe(before)
	})
	it('E4: a bare ID that names several statements names each candidate and reads none', () => {
		put('src/b.spec.md', spec('', stmt('E1')))
		const r = showStatement(root, 'E1', root)
		expect(r).toMatchObject({ found: false, candidates: [{ file: 'src/a.spec.md' }, { file: 'src/b.spec.md' }] })
		expect(showStatement(root, `${at('src/b.spec.md')}#E1`, root)).toMatchObject({ found: true, file: 'src/b.spec.md' })
	})
	it('E5: a statement nothing cites is shown with an empty list of citers', () => {
		const r = showStatement(root, 'E2', root)
		expect(r).toMatchObject({ found: true, citers: [] })
	})
	it('E6: an item that does not resolve is shown as unresolved with its cause, and the read does not fail', () => {
		const r = showStatement(root, 'E2', root)
		expect(r.found && r.cites[0]).toMatchObject({ item: 'spec#R9' })
		expect(r.found && r.cites[0]?.unresolved).toBeTruthy()
	})
	it('E7: a wildcard is shown as a placeholder, not as unresolved', () => {
		const r = showStatement(root, 'E2', root)
		expect(r.found && r.cites[1]).toEqual({ list: 'sdd.from', item: 'UC*', resolved: [], placeholder: true })
	})
	it('E8: a key and an ID are refused on the command line', () => {
		const r = showStatement(root, 'spec#R1', root)
		expect(r).toMatchObject({ found: false })
		expect(!r.found && r.message).toContain('a key means nothing on the command line')
	})
	it('E9: a use case field bullet that cites the statement is listed among its citers by its address', () => {
		put(
			DESIGN,
			spec(
				'',
				stmt('R1'),
				'### UC1 (induced) — T (A1)\n<!-- ail id: UC1 -->\n\n- Success (induced) done as R1 says.\n  <!-- ail sdd.from: R1 -->\n',
			),
		)
		const r = showStatement(root, 'R1', root)
		expect(r.found && r.citers).toEqual([
			{ kind: 'field', citer: `${DESIGN}#UC1 Success`, file: DESIGN, line: 13, list: 'sdd.from' },
			{ kind: 'statement', citer: 'E1', file: FN, line: 9, list: 'sdd.from' },
		])
	})
	it('E10: rules.mjs read gives the result of showStatement, exits 1 when the ID names none, and changes no file', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const run = (...args: string[]) => spawnSync('node', [script, 'read', ...args], { cwd: root, encoding: 'utf8' })
		const ok = run('E1')
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toEqual(JSON.parse(JSON.stringify(showStatement(root, 'E1', root))))
		const none = run('R77')
		expect(none.status).toBe(1)
		expect(JSON.parse(none.stdout)).toMatchObject({ found: false })
		expect(run().status).toBe(2)
	})
	it('E11: a line address names the statement at that line, one that shares its ID included, and a line that is none is refused', () => {
		put(
			DESIGN,
			spec(
				'',
				stmt('R1'),
				stmt('R1', 'sdd.from: R1x'),
				'(induced) Opens with its state.\n  <!-- ail sdd.from: R1 -->\n',
			),
		)
		const first = showStatement(root, `${at(DESIGN)}:8`, root)
		const second = showStatement(root, `${at(DESIGN)}:10`, root)
		expect(first).toMatchObject({ found: true, id: 'R1', line: 8 })
		expect(second).toMatchObject({ found: true, id: 'R1', line: 10 })
		expect(showStatement(root, `${at(DESIGN)}:12`, root)).toMatchObject({ found: true, id: '', state: 'induced' })
		const no = showStatement(root, `${at(DESIGN)}:6`, root)
		expect(no).toMatchObject({ found: false })
		expect(!no.found && no.message).toContain('is no statement line, it is `# T`')
	})
	it('E12: a use case of a code spec is read like any statement: its state, its text after the dash, its cites, and its citers', () => {
		put(
			FN,
			`${spec(IMP)}## Use cases\n\n### **UC1** (directed) — Keep a note (A1)\n<!-- ail sdd.from: spec#R1; sdd.decided-by: Council 2026-12-08 {Q1, O2}; sdd.serves: spec#{R2, R3} -->\n\n- **Trigger:** x.\n`,
		)
		const r = showStatement(root, `${at(FN)}#UC1`, root)
		expect(r).toMatchObject({
			found: true,
			id: 'UC1',
			file: FN,
			state: 'directed',
			text: '— Keep a note (A1)',
			cites: [
				{ list: 'sdd.from', item: 'spec#R1', resolved: [`${DESIGN}#R1`] },
				{ list: 'sdd.serves', item: 'spec#{R2, R3}', resolved: [`${DESIGN}#R2`, `${DESIGN}#R3`] },
				{ list: 'sdd.decided-by', item: 'Council 2026-12-08 {Q1, O2}', resolved: [] },
			],
		})
		const d = showStatement(root, `${DESIGN}#R3`, root)
		expect(d.found && d.citers).toContainEqual({
			kind: 'statement',
			citer: 'UC1',
			file: FN,
			line: 11,
			list: 'sdd.serves',
		})
	})
	it('E13: a test name that mentions the ID after other words is a citer too', () => {
		put(FN, `---\ntests:\n  - a.test.ts\nmetadata:\n  ail: "1.0"\n---\n\n# A\n\n${stmt('E1')}`)
		put('src/a.test.ts', `it('spec-controller E1: a thing', () => {})\n`)
		const r = showStatement(root, `${FN}#E1`, root)
		expect(r.found && r.citers).toEqual([
			{ kind: 'test-name', citer: 'spec-controller E1: a thing', file: 'src/a.test.ts', line: 1, list: 'test name' },
		])
	})
	it('E13: test names, verdict rows, and realization keys that cite the statement are among its citers', () => {
		put(FN, `---\ntests:\n  - a.test.ts\nmetadata:\n  ail: "1.0"\n---\n\n# A\n\n${stmt('E1')}`)
		put('src/a.test.ts', `it('E1: a thing', () => {})\n`)
		put('src/a.verdicts.md', '# V\n\n| Criterion | Verdict |\n| --- | --- |\n| E1 | holds |\n')
		const r = showStatement(root, `${FN}#E1`, root)
		expect(r.found && r.citers).toEqual([
			{ kind: 'test-name', citer: 'E1: a thing', file: 'src/a.test.ts', line: 1, list: 'test name' },
			{ kind: 'verdict-row', citer: 'E1', file: 'src/a.verdicts.md', line: 5, list: 'verdicts.md row' },
		])
		put('.agents/spec/realization.md', '<!-- ail 1.0 -->\n\n## R1\n\n## Untraced\n\n- R3\n')
		for (const [id, line] of [
			['R1', 3],
			['R3', 7],
		] as const) {
			const d = showStatement(root, `${DESIGN}#${id}`, root)
			expect(d.found && d.citers).toContainEqual({
				kind: 'realization-key',
				citer: id,
				file: '.agents/spec/realization.md',
				line,
				list: 'realization key',
			})
		}
	})
	it('E14: an outcome sentence that cites the statement is named by the path `update` accepts', () => {
		put(DESIGN, spec('', stmt('R1'), '(induced) Opens with its state.\n  <!-- ail sdd.from: R1 -->\n'))
		const r = showStatement(root, `${DESIGN}#R1`, root)
		expect(r.found && r.citers).toContainEqual(expect.objectContaining({ kind: 'field', citer: DESIGN }))
	})
})
