import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { readProject } from './reading.js'
import { REGISTRY_FILE } from './registry.js'
import { type FormatInput, type FormatResult, formatLists } from './spec-format.js'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const maybe = (path: string) => (existsSync(at(path)) ? get(path) : null)
const stmt = (id: string, ann = '', state = 'directed') =>
	`- ${id} (${state}) text of ${id}.\n  <!-- ail id: ${id}${ann === '' ? '' : `; ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\nmetadata:\n  ail: "1.0"\n${records}---\n\n# T\n\n## Requirements\n\n${items.join('')}\n## Notes\n\nplain.\n`
const DESIGN = '.agents/spec/README.md'
const OTHER = '.agents/spec/other/README.md'
const FN = 'src/a.spec.md'
const RECORD = '.agents/spec/changes.md'
const EVIDENCE = '.research/e/evidence.md'
const IMP = `  ail.imports.other: ./other/README.md\n  ail.imports.evidence: ../../${EVIDENCE}\n  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd\n`
const noHistory = () => []

/** The targets: R1 to R9 and G1 of the project spec, R42 to R44 of its child. Citers are the `X` statements. */
const targets = (skip: string[] = []) =>
	[...Array.from({ length: 9 }, (_, i) => `R${i + 1}`), 'G1'].filter((id) => !skip.includes(id)).map((id) => stmt(id))
/** A citing statement `id`, its lists as written. */
const cite = (id: string, from: string, more = '') =>
	stmt(id, `sdd.from: ${from}${more === '' ? '' : `; ${more}`}`, 'induced')
const base = (citers: string[], skip: string[] = [], records = IMP) => {
	put(DESIGN, spec(records, ...targets(skip), ...citers))
	put(OTHER, spec('', stmt('R42'), stmt('R43'), stmt('R44'), stmt('R45')))
	put(
		EVIDENCE,
		'<!-- ail 1.0 -->\n\n# Evidence\n\n' + [1, 2, 3, 4, 5, 6].map((n) => `- **E${n}**: finding ${n}\n`).join(''),
	)
}
/** The text of a list of a statement, as written. */
const list = (id: string, name = 'from', file = DESIGN): string | undefined => {
	// the annotation under the statement line, which holds an `id` key until the command writes it (the bold ID replaces it)
	const lines = get(file).split('\n')
	const at = lines.findIndex((l) =>
		new RegExp(`^\\s*- (?:\\*\\*${id.replace('.', '\\.')}\\*\\*|${id.replace('.', '\\.')}) \\(`).test(l),
	)
	const annotation = at < 0 ? undefined : lines[at + 1]
	return annotation === undefined
		? undefined
		: new RegExp(`<!-- ail[^>]*?sdd\\.${name}: (.*?)(?:; sdd\\.|\\s*-->)`).exec(annotation)?.[1]
}
const run = (input: FormatInput = {}) => formatLists(root, { cwd: root, ...input }, { history: noHistory })
type Refusal = Extract<FormatResult, { done: false }>
type Done = Extract<FormatResult, { done: true }>
const snapshot = () => ({
	design: get(DESIGN),
	other: get(OTHER),
	registry: maybe(REGISTRY_FILE),
	record: maybe(RECORD),
	fn: maybe(FN),
})
const done = (input: FormatInput = {}): Done => {
	const r = run(input)
	expect(r.done, JSON.stringify(r)).toBe(true)
	return r as Done
}
/** Asserts a refusal that changed no file. */
const refused = (input: FormatInput = {}): Refusal => {
	const before = snapshot()
	const r = run(input)
	expect(snapshot()).toEqual(before)
	expect(r.done).toBe(false)
	return r as Refusal
}
/** The statements each list of the file covers: what it resolves to, to be told the same after a format (R470). */
const covers = (file = DESIGN) => {
	const reading = readProject(root, { fs: undefined })
	const out: Record<string, string[]> = {}
	for (const c of reading.findings(resolve(root, file)).cites)
		out[`${c.line}:${c.list}`] = [
			...new Set([
				...(out[`${c.line}:${c.list}`] ?? []),
				...(c.resolution.ok && Array.isArray(c.resolution.covers)
					? c.resolution.covers.map((x) => `${x.file}#${x.id}`)
					: []),
			]),
		].sort()
	return out
}

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'spec-format-'))
	put('package.json', '{}\n')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('format the reference lists of the spec set (spec-integrity UC33)', () => {
	it('E1: an item written alike twice, two items that name one statement in other forms, and two ranges that cover the same IDs leave the first', () => {
		base([
			cite('X1', 'R1, G1, R1, R2..R4, R2..R4'),
			cite('X2', 'R5, other#R42, ./other/README.md#R42, R5', 'sdd.serves: R6, R6'),
			cite(
				'X3',
				'evidence#E1, evidence#E1, ../../.research/e/evidence.md#E1',
				'sdd.decided-by: cyber-sdd#289 Q1, cyber-sdd#289 Q1',
			),
		])
		const before = covers()
		const r = done()
		expect(list('X1')).toBe('R1..R4, G1')
		expect(list('X2')).toBe('R5, other#R42')
		expect(list('X2', 'serves')).toBe('R6')
		expect(list('X3')).toBe('evidence#E1, ../../.research/e/evidence.md#E1')
		expect(list('X3', 'decided-by')).toBe('cyber-sdd#289 Q1')
		expect(r.formatted.filter((x) => x.what === 'dropped').length).toBe(7)
		expect(covers()).toEqual(before)
		expect(checkProject(root, {}).failures).toEqual([])
	})

	it('E2: an ID a range covers is dropped wherever it sits, a range inside another is dropped, and the range is kept, whether or not the ID names a statement', () => {
		base(
			[
				cite('X1', 'R1..R5, R3'),
				cite('X2', 'R3, G1, R1..R5'),
				cite('X3', 'R1..R5, R2..R4'),
				cite('X4', 'R2..R4, R1..R5'),
				cite('X5', 'R1..R5, R3, R3'),
			],
			['R3'],
		)
		done()
		expect(list('X1')).toBe('R1..R5')
		expect(list('X2')).toBe('G1, R1..R5')
		expect(list('X3')).toBe('R1..R5')
		expect(list('X4')).toBe('R1..R5')
		expect(list('X5')).toBe('R1..R5')
	})

	it('E3: a hyphen range that resolves is written with `..` in its place, and one that does not, a reversed one or one across prefixes, is left as written and never merged', () => {
		base([
			cite('X1', 'R1-R3, R5'),
			cite('X2', 'R1-R5, R3'),
			cite('X3', 'R5..R3, R6, R5..R3'),
			cite('X4', 'R5-R3, R4'),
			cite('X5', 'R1-G1, R2'),
			cite('X6', 'other#{R42-R43}, G1'),
		])
		done()
		expect(list('X1')).toBe('R1..R3, R5')
		expect(list('X2')).toBe('R1..R5')
		expect(list('X3')).toBe('R5..R3, R6')
		expect(list('X4')).toBe('R5-R3, R4')
		expect(list('X5')).toBe('R1-G1, R2')
		expect(list('X6')).toBe('other#{R42..R43}, G1')
	})

	it('E4: ranges that overlap are one, and an ID or a range next to a range is merged into it, at the place of the first, naming a statement and at one level of one file', () => {
		base([
			cite('X1', 'R1..R5, R4..R8'),
			cite('X2', 'R1..R3, R4'),
			cite('X3', 'R1..R3, R4..R6, G1'),
			cite('X4', 'R1..R3, R5..R9, R4'),
			cite('X5', 'G1, R5..R6, R1..R4'),
			cite('X6', 'R1, R2, R3'),
			cite('X7', 'other#R42, other#R43..other#R44'),
			cite('X8', 'other#{R42..R43, R44}, G1'),
		])
		done()
		expect(list('X1')).toBe('R1..R8')
		expect(list('X2')).toBe('R1..R4')
		expect(list('X3')).toBe('R1..R6, G1')
		// R4 joins the range before it in the list, which then merges with the other: one range at the place of the first
		expect(list('X4')).toBe('R1..R9')
		expect(list('X5')).toBe('G1, R1..R6')
		// IDs alone never form a range
		expect(list('X6')).toBe('R1, R2, R3')
		expect(list('X8')).toBe('other#{R42..R44}, G1')
	})

	it('E5: an ID that names no statement is never merged into a range, and a range never reaches across a level, a prefix, or a file', () => {
		base(
			[
				cite('X1', 'R1..R3, R4', ''),
				cite('X2', 'R1..R3, other#R42'),
				cite('X3', 'R1..R3, G1'),
				cite('X4', 'other#{R42..R43}, R44'),
			],
			['R4'],
		)
		done()
		expect(list('X1')).toBe('R1..R3, R4')
		expect(list('X2')).toBe('R1..R3, other#R42')
		expect(list('X3')).toBe('R1..R3, G1')
		expect(list('X4')).toBe('other#{R42..R43}, R44')
	})

	it('E6: the items of one file under qualifiers written alike are one braced group at the place of the first, a lone one without braces unless it is a range', () => {
		base([
			cite('X1', 'other#R42, G1, other#R43'),
			cite('X2', 'other#{R42, R43}, R1, other#R44'),
			cite('X3', 'other#{R42..R43}, other#R44'),
			cite('X4', 'other#{R42..R44}, other#R43'),
			cite('X5', 'evidence#E1, evidence#E3, R1', 'sdd.serves: other#R42, R1, ./other/README.md#R43'),
			cite('X6', 'other#{R42}, G1'),
		])
		done()
		expect(list('X1')).toBe('other#{R42, R43}, G1')
		expect(list('X2')).toBe('other#{R42, R43, R44}, R1')
		expect(list('X3')).toBe('other#{R42..R44}')
		expect(list('X4')).toBe('other#{R42..R44}')
		expect(list('X5')).toBe('evidence#{E1, E3}, R1')
		// qualifiers written differently are not gathered, even for one file
		expect(list('X5', 'serves')).toBe('other#R42, R1, ./other/README.md#R43')
		// a group the command does not touch stays as written
		expect(list('X6')).toBe('other#{R42}, G1')
	})

	it('E7: a source of a sdd.decided-by list is one with its labels gathered into one braced group, none merged into a range', () => {
		base([
			cite(
				'X1',
				'R1',
				'sdd.decided-by: cyber-sdd#289 Q1, Council 2026-12-19, cyber-sdd#289 Q2, cyber-sdd#289 {Q3, Q1}',
			),
			cite('X2', 'R1', 'sdd.decided-by: cyber-sdd#289 Q1, cyber-sdd#289 Q2'),
			cite('X3', 'R1', 'sdd.decided-by: cyber-sdd#289, cyber-sdd#289 Q4, cyber-sdd#289'),
			cite('X4', 'R1', 'sdd.decided-by: Council Q59, cyber-sdd#289 Q1, Council F17'),
		])
		done()
		expect(list('X1', 'decided-by')).toBe('cyber-sdd#289 {Q1, Q2, Q3}, Council 2026-12-19')
		expect(list('X2', 'decided-by')).toBe('cyber-sdd#289 {Q1, Q2}')
		expect(list('X3', 'decided-by')).toBe('cyber-sdd#289, cyber-sdd#289 Q4')
		expect(list('X4', 'decided-by')).toBe('Council {Q59, F17}, cyber-sdd#289 Q1')
	})

	it('E8: each member of a braced group counts as an item, so a duplicate or a covered one is dropped and the group keeps its other members', () => {
		base([
			cite('X1', 'other#{R42, R42, R43}'),
			cite('X2', 'other#{R42..R44}, other#R43'),
			cite('X3', 'other#{R42, R43}, other#R42'),
			cite('X4', 'evidence#{E1, E2}, evidence#E1'),
		])
		done()
		expect(list('X1')).toBe('other#{R42, R43}')
		expect(list('X2')).toBe('other#{R42..R44}')
		expect(list('X3')).toBe('other#{R42, R43}')
		expect(list('X4')).toBe('evidence#{E1, E2}')
	})

	it('E9: an item that does not resolve is dropped only when another is written alike or a range covers it, and is never merged into a range or gathered', () => {
		base([
			cite('X1', 'R1..R3, R3, R50, R50'),
			cite('X2', 'other#R99, other#R42, other#R99, other#R43'),
			cite('X3', 'R1..R3, R4, R50'),
			cite('X4', 'R8..R12, R9, R7'),
			cite('X5', 'R5-R3, R4, R5-R3, R3-R5'),
			cite('X6', 'other#{R42, R99}, other#R43, other#{R42, R99}'),
		])
		const kept = (id: string) =>
			checkProject(root, {}).failures.filter((f) => f.kind !== 'duplicate' && f.message.startsWith(`${id}:`))
		const before = ['X1', 'X2', 'X3', 'X4', 'X5', 'X6'].map((id) => kept(id).length)
		done()
		// a range that covers it drops an ID that names no statement; one written alike is dropped
		expect(list('X1')).toBe('R1..R3, R50')
		// the item that does not resolve stays an item of its own: the others are gathered without it
		expect(list('X2')).toBe('other#R99, other#{R42, R43}')
		expect(list('X3')).toBe('R1..R4, R50')
		// a range that does not resolve covers nothing and merges with nothing
		expect(list('X4')).toBe('R8..R12, R9, R7')
		expect(list('X5')).toBe('R5-R3, R3..R5')
		// a group with a member that does not resolve is kept as written, whole
		expect(list('X6')).toBe('other#{R42, R99}, other#R43')
		// the check goes on reporting the item it kept, once for each
		const after = ['X1', 'X2', 'X3', 'X4', 'X5', 'X6'].map((id) => kept(id).length)
		expect(before).toEqual([2, 2, 1, 1, 2, 2])
		expect(after).toEqual([1, 1, 1, 1, 1, 1])
		expect(kept('X1')[0]?.message).toContain('"R50"')
	})

	it('E10: formatting a formatted set changes nothing, every item it keeps resolves to what it resolved to, and the check reports no invalid reference', () => {
		base([
			cite('X1', 'R1-R3, R2, G1, R4, other#R42, other#R43, evidence#E1, evidence#E2', 'sdd.serves: R9, R8..R9, R7'),
			cite(
				'X2',
				'R5..R6, R1..R2, R7, G1, G1',
				'sdd.decided-by: cyber-sdd#289 Q3, cyber-sdd#289 Q4, Council 2026-12-19 Q1',
			),
		])
		const before = covers()
		const first = done()
		expect(first.changed).toBe(true)
		expect(first.registry).toBe('created')
		expect(covers()).toEqual(before)
		expect(checkProject(root, {}).failures).toEqual([])
		expect(JSON.parse(get(REGISTRY_FILE)).files[DESIGN].statements.X1).toBeDefined()
		const text = snapshot()
		const second = run()
		expect(second).toMatchObject({ done: true, changed: false, formatted: [], files: [] })
		expect(snapshot()).toEqual(text)
	})

	it('E11: each statement whose list changed gets a record paragraph naming each item rewritten, dropped, merged, or gathered, after the source the agent gives', () => {
		base([cite('X1', 'R1-R3, R4, R1..R2, other#R42, other#R43'), cite('X2', 'R5, R6'), cite('X3', 'G1, G1')])
		put(RECORD, '# Changes\n\n## X1\n\nSource: the Council.\n\n## X2\n\nSource: elsewhere.\n')
		const r = done({ record: 'Asked by the Council.' })
		expect(r.files).toEqual(expect.arrayContaining([DESIGN, RECORD]))
		const record = get(RECORD)
		expect(record).toMatch(
			/## X1\n\nSource: the Council\.\n\nAsked by the Council\. The reference lists were formatted through the command \(\.agents\/spec\/README\.md\): sdd\.from R1-R3 was rewritten as R1\.\.R3; sdd\.from R1\.\.R2 was dropped \(inside R1\.\.R3\); sdd\.from R1\.\.R3 was merged into R1\.\.R4; sdd\.from R4 was merged into R1\.\.R4; sdd\.from other#R42 was gathered into other#\{R42, R43\}; sdd\.from other#R43 was gathered into other#\{R42, R43\}\./,
		)
		expect(record).toContain('## X3\n\nAsked by the Council. The reference lists were formatted')
		expect(record).toContain('sdd.from G1 was dropped (a duplicate of G1)')
		// a statement whose lists did not change gets none
		expect(record).toContain('## X2\n\nSource: elsewhere.\n')
		expect(r.formatted.map((x) => `${x.line > 0}:${x.what}`)).toContain('true:gathered')
	})

	it('E12: nothing to format is said, and no file is written, the registry and the record among them', () => {
		base([
			cite('X1', 'R1..R3, R5, other#{R42, R43}, evidence#E1', 'sdd.serves: G1; sdd.decided-by: cyber-sdd#289 {Q1, Q2}'),
		])
		const before = snapshot()
		const r = done()
		expect(r).toMatchObject({ changed: false, formatted: [], files: [], registry: 'unchanged' })
		expect(r.message).toContain('no reference list holds')
		expect(snapshot()).toEqual(before)
		expect(maybe(RECORD)).toBeNull()
	})

	it('E13: a part that names no spec file or folder is named and no file changes, and a part limits the format to the files it names', () => {
		base([cite('X1', 'R1, R1')])
		put(
			FN,
			spec(
				'  ail.imports.spec: ../.agents/spec/README.md\n',
				stmt('E1', 'sdd.from: spec#R1, spec#R2, spec#R1'),
				stmt('E2', 'sdd.from: spec#R3, spec#R4'),
			),
		)
		const gone = refused({ parts: ['nope.md'] })
		expect(gone).toMatchObject({ reason: 'missing-part', item: 'nope.md' })
		expect(gone.message).toContain('nope.md names no spec file or folder')
		expect(refused({ parts: [FN, 'package.json'] })).toMatchObject({ reason: 'missing-part', item: 'package.json' })
		const only = done({ parts: [FN] })
		expect(only.files).toEqual(expect.arrayContaining([FN]))
		expect(get(FN)).toContain('sdd.from: spec#{R1, R2}')
		expect(list('E2', 'from', FN)).toBe('spec#{R3, R4}')
		// the project spec, not named, is as it was
		expect(list('X1')).toBe('R1, R1')
		// a folder names the spec files under it
		const folder = done({ parts: ['.agents/spec'] })
		expect(list('X1')).toBe('R1')
		expect(folder.formatted.every((x) => x.file === DESIGN)).toBe(true)
	})

	it('E14: a spec file that cannot be read as statements is refused with its file and line, and no file changes', () => {
		base([cite('X1', 'R1, R1')])
		put(OTHER, `${get(OTHER)}\n- R50 (made-up state) text of R50.\n  <!-- ail id: R50 -->\n`)
		const r = refused()
		expect(r).toMatchObject({ reason: 'unreadable' })
		expect(r.message).toContain('.agents/spec/other/README.md:')
		expect(r.item).toMatch(/^\.agents\/spec\/other\/README\.md:\d+$/)
		// a file that is not named is not read as a part of the format
		expect(done({ parts: [DESIGN] }).changed).toBe(true)
	})

	it('E15: a file another writer changed after it was read stops the write, which names it and writes none', () => {
		base([cite('X1', 'R1, R1')])
		const before = snapshot()
		const r = formatLists(
			root,
			{ cwd: root },
			{ history: noHistory, afterCheck: () => put(DESIGN, `${get(DESIGN)}\nchanged\n`) },
		)
		expect(r).toMatchObject({ done: false, reason: 'changed' })
		expect(r.done === false && r.message).toContain('.agents/spec/README.md changed since it was read')
		// the file is as the other writer left it, and nothing else was written
		expect(get(DESIGN)).toBe(`${before.design}\nchanged\n`)
		expect(maybe(REGISTRY_FILE)).toBeNull()
		expect(maybe(RECORD)).toBeNull()
	})

	it('E16: a failure found before the writes leaves every file, and one during them is reported with the files written and not undone', () => {
		base([cite('X1', 'R1, R1')])
		put(REGISTRY_FILE, '{not json')
		const reg = refused()
		expect(reg).toMatchObject({ reason: 'registry' })
		expect(reg.message).toContain('registry.json')
		rmSync(at(REGISTRY_FILE))
		// a citing file whose front matter holds no record the entry could go in is no part of a format: nothing it would write is refused here
		let n = 0
		const r = formatLists(
			root,
			{ cwd: root },
			{
				history: noHistory,
				write: (p, t) => {
					if (++n === 2) throw new Error('disk full')
					writeFileSync(p, t)
				},
			},
		)
		expect(r).toMatchObject({ done: false, reason: 'partial-write' })
		expect(r.done === false && r.written).toHaveLength(1)
		expect(r.done === false && r.message).toContain('not undone')
	})

	it('E17: the lists of a realization, read against the project spec beside it, of a code spec, of a use case, and of an outcome sentence are formatted as the project spec’s are', () => {
		put(
			DESIGN,
			`---\nmetadata:\n  ail: "1.0"\n  ail.imports.other: ./other/README.md\n---\n\n# T\n\n(induced) The outcome sentence.\n  <!-- ail sdd.from: R1, R2, R1 -->\n\n### UC1 (induced) — One\n<!-- ail id: UC1; sdd.from: R1, R2 -->\n\n- Trigger (induced) the trigger.\n  <!-- ail sdd.from: R3, R1..R2, R3 -->\n\n## Requirements\n\n${[1, 2, 3, 4].map((n) => stmt(`R${n}`)).join('')}`,
		)
		put(OTHER, spec('', stmt('R42'), stmt('R43')))
		put(
			'.agents/spec/realization.md',
			`---\nmetadata:\n  ail: "1.0"\n  ail.implements.spec: ./README.md\n  ail.imports.other: ./other/README.md\n---\n\n# Realization\n\n## R1\n\n- R1.1 (induced) one.\n  <!-- ail id: R1.1; sdd.from: R1, R2, R3, other#R42, R2, other#R43 -->\n`,
		)
		put(FN, spec('  ail.imports.spec: ../.agents/spec/README.md\n', stmt('E1', 'sdd.from: spec#R1, spec#R2, spec#R1')))
		const r = done()
		expect(r.formatted.map((x) => x.file)).toEqual(expect.arrayContaining([DESIGN, '.agents/spec/realization.md', FN]))
		const design = get(DESIGN)
		expect(design).toContain('<!-- ail sdd.from: R1, R2 -->')
		expect(design).toContain('<!-- ail id: UC1; sdd.from: R1, R2 -->')
		expect(design).toContain('<!-- ail sdd.from: R1..R3 -->')
		expect(get('.agents/spec/realization.md')).toContain('sdd.from: R1, R2, R3, other#{R42, R43} -->')
		expect(get(FN)).toContain('sdd.from: spec#{R1, R2} -->')
		expect(get(RECORD)).toContain('## UC1\n\n')
		expect(checkProject(root, {}).failures).toEqual([])
	})

	it('E18: rules.mjs format gives the result of formatLists for the same input, exits 0 for a format or nothing to format, 1 for a refusal, and 2 for a wrong usage', () => {
		base([cite('X1', 'R1..R3, R4, R1')])
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const exec = (...args: string[]) => spawnSync('node', [script, 'format', ...args], { cwd: root, encoding: 'utf8' })
		const ok = exec(at(DESIGN), '--record', 'By the Council.')
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ done: true, changed: true })
		expect(list('X1')).toBe('R1..R4')
		expect(get(RECORD)).toContain('By the Council. The reference lists were formatted')
		const nothing = exec()
		expect(nothing.status).toBe(0)
		expect(JSON.parse(nothing.stdout)).toMatchObject({ done: true, changed: false })
		const before = get(DESIGN)
		const bad = exec(at('nope.md'), '--root', root)
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ done: false, reason: 'missing-part' })
		expect(get(DESIGN)).toBe(before)
		expect(exec('--bogus-flag').status).toBe(2)
	})
})
