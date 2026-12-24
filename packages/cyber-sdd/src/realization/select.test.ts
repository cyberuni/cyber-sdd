import { execFile } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { afterAll, describe, expect, it } from 'vitest'
import { parseRealization } from './parse.js'
import { readRealizations, specDir } from './read.js'
import {
	describeReverse,
	describeSelection,
	footprint,
	involvedTests,
	parseRefs,
	type Realizations,
	reverseIndex,
	SelectError,
	selectCriteria,
} from './select.js'
import { testPattern, testTitles } from './test-titles.js'

// Temp dirs made by these tests; removed once the file's tests are done.
const tempDirs: string[] = []
const makeTemp = (prefix: string): string => {
	const dir = mkdtempSync(join(tmpdir(), prefix))
	tempDirs.push(dir)
	return dir
}
afterAll(() => {
	for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true })
})

const FRONT = '---\nmetadata:\n  ail.implements.spec: ./README.md\n---\n'

const text = `${FRONT}# Realization: demo

## R1

- R1.1 (induced) Council -> demo: [demo UC1](../../../skills/demo/demo.spec.md#uc1). Tests: demo cases \`a\`, \`b\`.
  <!-- ail id: R1.1; sdd.from: mapping.md R1 -->
- R1.2 (induced) demo -> other: [other UC1](../../../skills/other/other.spec.md#uc1). Tests: other cases \`c\`, \`b\`.
  <!-- ail id: R1.2; sdd.from: mapping.md R1 -->
- R1.3 (induced) other -> script \`src/rules\`: [other UC2](../../../skills/other/other.spec.md#uc2). The script has no piece spec yet.
  <!-- ail id: R1.3; sdd.from: src/rules/rules.ts gate -->

## R2

- R2.1 (induced) Council -> demo: [demo UC1](../../../skills/demo/demo.spec.md#uc1). Tests: demo cases \`a\`, \`d\`.
  <!-- ail id: R2.1; sdd.from: mapping.md R2 -->
- R2.2 (induced) demo -> script \`src/sel\`: [sel UC1](../../../src/sel/sel.spec.md). Tests: vitest tests \`src/sel/sel.test.ts#E1\`.
  <!-- ail id: R2.2; sdd.from: src/demo.ts -->
`
const realizations: Realizations = new Map([['demo', parseRealization(text, 'demo')]])

describe('references (project-spec#R195)', () => {
	it('E1: reads a list after one feature name as one reference per criterion, in order, without repeats', () => {
		expect(parseRefs(['demo#R1,R2', 'demo#R1']).map((r) => r.key)).toEqual(['demo#R1', 'demo#R2'])
	})
	it('E1: reads the Ask as the shell splits it: a trailing comma or question mark is dropped, a bare ID joins the feature before', () => {
		expect(parseRefs(['demo#R1,', 'R2?']).map((r) => r.key)).toEqual(['demo#R1', 'demo#R2'])
		expect(parseRefs(['a#R1', 'b#R2,R3']).map((r) => r.key)).toEqual(['a#R1', 'b#R2', 'b#R3'])
	})
	it('E2: a token that is not a reference is an error, as is a bare ID with no feature before it', () => {
		for (const bad of [['R1'], ['demo'], ['demo#1'], ['Demo#R1'], ['create things'], ['demo#R1', 'x']]) {
			expect(() => parseRefs(bad)).toThrow(SelectError)
		}
		expect(() => parseRefs([])).toThrow(/no project-criterion reference/)
	})
})

describe('select (code-controller#E66)', () => {
	it("E3: lists a criterion's edges in the order written, with the tests each carries", () => {
		const [s] = selectCriteria(realizations, parseRefs(['demo#R1']))
		expect(s?.traced).toBe(true)
		expect(s?.edges.map((e) => e.id)).toEqual(['R1.1', 'R1.2', 'R1.3'])
		expect(s?.tests.map((t) => `${t.owner}:${t.id}`)).toEqual(['demo:a', 'demo:b', 'other:c', 'other:b'])
	})
	it('E4: a test two edges carry is listed once with both edges, and the same ID of another owner is a different test', () => {
		const [s] = selectCriteria(realizations, parseRefs(['demo#R2']))
		expect(s?.tests.find((t) => t.id === 'a')?.edges).toEqual(['R2.1'])
		const both = selectCriteria(
			new Map([
				['demo', parseRealization(text.replace('`c`, `b`', '`c`, `a`').replace('other cases', 'demo cases'), 'demo')],
			]),
			parseRefs(['demo#R1']),
		)
		expect(both[0]?.tests.find((t) => t.id === 'a')?.edges).toEqual(['R1.1', 'R1.2'])
	})
	it('E5: a criterion with no section, or a feature with no realization, is untraced with no edges and no tests', () => {
		const out = selectCriteria(realizations, parseRefs(['demo#R9', 'ghost#R1']))
		expect(out).toEqual([
			{ ref: 'demo#R9', traced: false, edges: [], tests: [] },
			{ ref: 'ghost#R1', traced: false, edges: [], tests: [] },
		])
	})
	it('E6: the involved tests of several criteria are each listed once', () => {
		const out = selectCriteria(realizations, parseRefs(['demo#R1,R2']))
		expect(involvedTests(out).map((t) => `${t.owner}:${t.id}`)).toEqual([
			'demo:a',
			'demo:b',
			'other:c',
			'other:b',
			'demo:d',
			'vitest:src/sel/sel.test.ts#E1',
		])
	})
	it('E3: describes the selection in a readable form', () => {
		const out = describeSelection(selectCriteria(realizations, parseRefs(['demo#R1', 'demo#R9'])))
		expect(out).toContain('demo#R1: 3 edge(s), 4 test(s)')
		expect(out).toContain('R1.1 Council -> demo (demo UC1): demo cases: a, b')
		expect(out).toContain('R1.3 other -> src/rules (other UC2): no piece spec yet')
		expect(out).toContain('demo#R9: untraced')
	})
})

describe('reverse index (code-controller#E77)', () => {
	const touch = (changed: string[], pieces: string[] = []) => reverseIndex(realizations, changed, pieces)
	it("E7: a file that is a called script's path, or sits under it, touches the edge", () => {
		expect(touch(['src/rules/rules.ts']).touches).toEqual([
			{ ref: 'demo#R1', edges: [{ id: 'R1.3', via: ['src/rules/rules.ts'] }] },
		])
		expect(touch(['src/rules']).touches[0]?.edges[0]?.id).toBe('R1.3')
		expect(touch(['src/rulesets/x.ts']).touches).toEqual([])
	})
	it("E8: a file under the folder a called piece's cite links into touches the edge, in every criterion that has one", () => {
		const t = touch(['skills/demo/SKILL.md']).touches
		expect(t.map((x) => [x.ref, x.edges.map((e) => e.id)])).toEqual([
			['demo#R1', ['R1.1']],
			['demo#R2', ['R2.1']],
		])
	})
	it('E8: an edge that calls a script stands on the script, not on the folder its cite links into', () => {
		expect(touch(['skills/other/SKILL.md']).touches.map((x) => x.edges.map((e) => e.id))).toEqual([['R1.2']])
	})
	it("E9: a file an edge's source names touches it", () => {
		expect(footprint('demo', parseRealization(text, 'demo')[0]?.edges[2] as never)).toEqual([
			'src/rules',
			'src/rules/rules.ts',
		])
		expect(touch(['./src/rules/rules.ts']).touches[0]?.edges[0]?.via).toEqual(['src/rules/rules.ts'])
	})
	it('E9: a path of sdd.from in backticks, with or without a symbol, touches the edge as a bare one does', () => {
		const ticked = parseRealization(
			FRONT +
				'## R1\n\n- R1.1 (induced) Council -> demo: integration test `test/a.test.js` `a works`.\n  <!-- ail id: R1.1; sdd.from: `src/rules/rules.ts` gate, `src/other/x.ts` -->\n',
			'demo',
		)
		expect(footprint('demo', ticked[0]?.edges[0] as never)).toEqual([
			'test/a.test.js',
			'src/rules/rules.ts',
			'src/other/x.ts',
		])
	})
	it("E19: a source that is a key of the realization's implements or imports stands on the file the key names", () => {
		const keyed = parseRealization(
			'---\nmetadata:\n  ail.implements.spec: ./README.md\n  ail.imports.legacy: ../../../src/spec/legacy.ts\n  ail.imports.adr: https://github.com/o/r/blob/main/a.md\n---\n## R1\n\n- R1.1 (induced) Council -> demo: integration test `test/a.test.js` `a works`.\n  <!-- ail id: R1.1; sdd.from: legacy#R5, adr, unknown, spec -->\n',
			'demo',
		)
		const section = keyed[0]
		expect(footprint('demo', section?.edges[0] as never, section?.keys)).toEqual([
			'test/a.test.js',
			'src/spec/legacy.ts',
			'.agents/spec/demo/README.md',
		])
		const r = reverseIndex(new Map([['demo', keyed]]), ['src/spec/legacy.ts'], [])
		expect(r.touches).toEqual([{ ref: 'demo#R1', edges: [{ id: 'R1.1', via: ['src/spec/legacy.ts'] }] }])
	})
	it('E7: the file of an integration test an edge carries touches it', () => {
		const withTest = parseRealization(
			FRONT +
				'## R1\n\n- R1.1 (induced) Council -> demo: integration test `test/a.test.js` `a works`.\n  <!-- ail id: R1.1; sdd.from: src/demo.ts -->\n',
			'demo',
		)
		const r = reverseIndex(new Map([['demo', withTest]]), ['test/a.test.js'], [])
		expect(r.touches).toEqual([{ ref: 'demo#R1', edges: [{ id: 'R1.1', via: ['test/a.test.js'] }] }])
		expect(describeSelection(selectCriteria(new Map([['demo', withTest]]), parseRefs(['demo#R1'])))).toContain(
			'integration test',
		)
	})
	it('E10: a piece named touches the edges that call it, a script by its path', () => {
		expect(touch([], ['other']).touches.map((x) => x.edges.map((e) => e.id))).toEqual([['R1.2']])
		expect(touch([], ['src/sel']).touches).toEqual([
			{ ref: 'demo#R2', edges: [{ id: 'R2.2', via: ['piece src/sel'] }] },
		])
	})
	it('E11: a changed file no edge stands on is listed as unmatched', () => {
		const r = touch(['README.md', 'src/sel/sel.ts'])
		expect(r.unmatched).toEqual(['README.md'])
		expect(r.touches.map((x) => x.ref)).toEqual(['demo#R2'])
		expect(describeReverse(r)).toContain('unmatched: README.md')
		expect(describeReverse(touch(['README.md']))).toContain('no project criterion is touched')
	})
})

describe('the spec root', () => {
	it('E17: the key project-spec reads .agents/spec/realization.md, and its cites resolve from .agents/spec/', () => {
		const root = makeTemp('parent-')
		mkdirSync(join(root, '.agents/spec/demo'), { recursive: true })
		writeFileSync(
			join(root, '.agents/spec/realization.md'),
			FRONT +
				'# Realization: parent\n\n## R6\n\n- R6.1 (induced) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1). Tests: sdd cases `a`.\n  <!-- ail id: R6.1; sdd.from: Q1 -->\n',
		)
		writeFileSync(join(root, '.agents/spec/demo/realization.md'), text)
		const all = readRealizations(root)
		expect([...all.keys()]).toEqual(['project-spec', 'demo'])
		const edge = all.get('project-spec')?.[0]?.edges[0]
		expect(edge && footprint('project-spec', edge)).toEqual(['skills/sdd'])
		expect(specDir('project-spec')).toBe('.agents/spec')
		expect(specDir('demo')).toBe('.agents/spec/demo')
	})
})

const fixtureRoot = mkdtempSync(join(tmpdir(), 'titles-'))
tempDirs.push(fixtureRoot)

// The calls of the fixture are built, so this file names no test of its own by writing them.
const fixture = [
	`IT.each([true, false])('R1: leaves out a folder (root in git: %s)', (inGit) => {})`,
	`IT.skipIf(process.platform === 'nowhere')('R2: judges a linked folder by where it leads', () => {})`,
	`IT.each([\n\t[1, ')'], // a ) in a comment\n\t[2, /\\)/.source],\n])(\n\t'R3: row %i of %s, 100%%',\n\t() => {},\n)`,
	`IT.runIf(true)\n\t.each([{ name: 'a', at: { n: 1 } }])('R4: $name at $at.n', () => {})`,
	`IT.for<[number]>([[1], [2]])('R5: takes %d', () => {})`,
	`IT.each\`\n\ta | b\n\t\${1} | \${2}\n\`('R6: $a then $b', () => {})`,
	`TEST.concurrent.each([1, 2])('R7: at %#', () => {})`,
	`SUITE.each([1, 2])('R8: group %i', () => {\n\tIT('holds', () => {})\n})`,
	`SUITE.skipIf(false)('R9: kept', () => {\n\tIT('also holds', () => {})\n})`,
	`IT('R10: a plain (title) [with] marks?', () => {})`,
	`IT('R1: an unrelated title', () => {})`,
	`IT('R10: another', () => {})`,
	`IT('XR2: judges a linked folder by where it leads', () => {})`,
]
	.join('\n')
	.replace(/\bIT\b/g, 'it')
	.replace(/\bTEST\b/g, 'test')
	.replace(/\bSUITE\b/g, 'describe')

/** The full names of the tests vitest runs for a name pattern. */
async function ran(pattern: string): Promise<string[]> {
	const vitest = resolve(import.meta.dirname, '../../node_modules/vitest/vitest.mjs')
	const out = join(mkdtempSync(join(fixtureRoot, 'out-')), 'report.json')
	await promisify(execFile)(process.execPath, [
		vitest,
		'run',
		'--root',
		fixtureRoot,
		'--globals',
		'--reporter=json',
		`--outputFile=${out}`,
		'-t',
		pattern,
	])
	const report = JSON.parse(readFileSync(out, 'utf8')) as {
		testResults: { assertionResults: { fullName: string; status: string }[] }[]
	}
	return report.testResults
		.flatMap((f) => f.assertionResults)
		.filter((a) => a.status === 'passed')
		.map((a) => a.fullName)
		.sort()
}

describe('the titles of a test file', () => {
	it('E20: reads the title as written after each, for, skipIf, runIf, and a tagged table', () => {
		expect(testTitles(fixture, 'f.test.ts').map((t) => t.title)).toEqual([
			'R1: leaves out a folder (root in git: %s)',
			'R2: judges a linked folder by where it leads',
			'R3: row %i of %s, 100%%',
			'R4: $name at $at.n',
			'R5: takes %d',
			'R6: $a then $b',
			'R7: at %#',
			'R8: group %i',
			'holds',
			'R9: kept',
			'also holds',
			'R10: a plain (title) [with] marks?',
			'R1: an unrelated title',
			'R10: another',
			'XR2: judges a linked folder by where it leads',
		])
		const lines = testTitles(fixture, 'f.test.ts').map((t) => t.line)
		for (const [i, t] of testTitles(fixture, 'f.test.ts').entries())
			expect(fixture.split('\n')[lines[i] as number]).toContain(t.title)
	})

	it('E20: a type argument that is never closed gives no title', () => {
		// Built, so this file names no test by writing it. The first line is what a restart at the top would read.
		const src = "('a')('R1: not a title')\nIT.each<number('R2: unclosed')".replace('IT', 'it')
		expect(testTitles(src, 'f.test.ts')).toEqual([])
	})
	it('E20: a table that holds a regular expression with brackets is read past, and one never closed is read in linear time', () => {
		const table = (cell: string) => `IT.each([${cell}])('R3: reads %s', () => {})`.replace('IT', 'it')
		expect(testTitles(table('/[)/]\\(/'), 'f.test.ts').map((t) => t.title)).toEqual(['R3: reads %s'])
		const start = performance.now()
		testTitles(table(`/${'[]'.repeat(5000)}`), 'f.test.ts')
		expect(performance.now() - start).toBeLessThan(2000)
	})
	it('E20: vitest runs every row of the named title, and no other test, by its pattern', {
		timeout: 60_000,
	}, async () => {
		writeFileSync(join(fixtureRoot, 'f.test.ts'), fixture)
		const cases: [string, boolean, string[]][] = [
			[
				'R1: leaves out a folder (root in git: %s)',
				false,
				['R1: leaves out a folder (root in git: false)', 'R1: leaves out a folder (root in git: true)'],
			],
			['R2: judges a linked folder by where it leads', false, ['R2: judges a linked folder by where it leads']],
			['R3: row %i of %s, 100%%', false, ['R3: row 1 of ), 100% undefined', 'R3: row 2 of \\), 100% undefined']],
			['R4: $name at $at.n', false, ['R4: a at 1']],
			['R5: takes %d', false, ['R5: takes 1', 'R5: takes 2']],
			['R6: $a then $b', false, ['R6: 1 then 2']],
			['R7', false, ['R7: at 0', 'R7: at 1']],
			['R8: group %i', true, ['R8: group 1 holds', 'R8: group 2 holds']],
			['R9', true, ['R9: kept also holds']],
			['R10: a plain (title) [with] marks?', false, ['R10: a plain (title) [with] marks?']],
		]
		const got = await Promise.all(cases.map(([title, suite]) => ran(testPattern(title, suite))))
		expect(got.map((names) => names.map((n) => n.replaceAll("'", '')))).toEqual(cases.map(([, , names]) => names))
	})
})

describe('the tokens a title is read from', () => {
	// `IT` is written for `it` in each source, so this file names no test by writing it.
	const source = (...lines: string[]) => lines.join('\n').replace(/\bIT\b/g, 'it')
	const two = "IT('E2: two', () => {})"
	const one = "IT('E1: one', () => {})"
	it.each<[string, string, string]>([
		[
			'a backtick in a regular expression after return',
			'a.test.ts',
			source('const f = (s) => {', '  return /^`/.test(s)', '}', one, two, 'const x = `a`'),
		],
		[
			'a comment opening in a regular expression',
			'a.test.ts',
			source('const f = (s) => {', '  if (s) return /^src\\/*/.test(s)', '}', one, two),
		],
		['a regular expression after a parenthesis', 'a.test.ts', source('if (s) /`/.test(s)', one, two)],
		['a glob in JSX text', 'a.test.tsx', source("IT('E1: one', () => { render(<p>src/*.ts</p>) })", two)],
		[
			'a glob in JSX text of a `.ts` file',
			'a.test.ts',
			source("IT('E1: one', () => { render(<p>src/*.ts</p>) })", two),
		],
		[
			'a backtick in JSX text',
			'a.test.tsx',
			source("IT('E1: one', () => { render(<p>a ` tick</p>) })", two, 'const x = `a`'),
		],
		[
			'a backtick in JSX text of a `.ts` file',
			'a.test.ts',
			source("IT('E1: one', () => { render(<p>a ` tick</p>) })", two, 'const x = `a`'),
		],
		[
			'a template after a self-closed element',
			'a.test.tsx',
			source("IT('E1: one', () => { render(<App url={u} />, `/home`) })", two, 'const x = `a`'),
		],
		[
			'a template after a self-closed element of a `.ts` file',
			'a.test.ts',
			source("IT('E1: one', () => { render(<App url={u} />, `/home`) })", two, 'const x = `a`'),
		],
		[
			'JSX with an expression attribute',
			'a.test.tsx',
			source("IT('E1: one', () => {", '  render(<Foo a={x} />, { wrapper: Providers })', '})', two),
		],
		['a generic arrow in a `.tsx` file', 'a.test.tsx', source('const f = <T,>(x: T) => x', one, two)],
		['a type assertion in a `.js` file', 'a.test.js', source('const f = <string>x', one, two)],
		['a comment in Lua', 'a_spec.lua', source('-- covers src/*.lua', one, two)],
		['a comment in Python', 'test_a.py', source("# don't skip `this", one, two)],
	])('E21: %s loses no title', (_, file, src) => {
		expect(testTitles(src, file).map((t) => t.title)).toEqual(['E1: one', 'E2: two'])
	})

	it.each([
		[
			'a division after a non-null assertion',
			'IT.skip(x, () => { expect(join(w! / 2, `/x`)).toBe(1) })',
			"IT.skip(x, () => { for (const m of s.matchAll(/`/g)) expect(m[0]).toBe('`') })",
		],
		[
			'a regular expression after of',
			'for (const m of /`/g[Symbol.matchAll](s)) f(m)',
			'for (const m of /`/g[Symbol.matchAll](s)) f(m)',
		],
	])('E21: %s the lexer misreads loses no title', (_, before, after) => {
		const src = source("IT('E1: one', () => {})", before, "IT('E2: two', () => {})", after)
		expect(testTitles(src, 'a.test.ts').map((t) => t.title)).toContain('E2: two')
	})

	it('E21: a parenthesis in JSX text closes no group', () => {
		const src = source("IT.each([[<p>(</p>, 1]])('E2: two', () => {})")
		expect(testTitles(src, 'a.test.tsx').map((t) => t.title)).toEqual(['E2: two'])
	})

	it('E21: a title written in a string or a comment of a JavaScript file is no title, and one of each call form is', () => {
		const src = source(
			"// IT('E7: in a comment', () => {})",
			"/* IT('E7: in a block', () => {}) */",
			'const s = "IT(\'E7: in a string\', () => {})"',
			"const t = `IT('E7: in a template', () => {})`",
			";/x/.test('E7: a string a regular expression tests')",
			"IT.each<[string]>([['a']])('E1: %s', () => {})",
			"IT.each`a | b`('E2: tagged', () => {})",
			'IT.skipIf(x(")"))(`E3: ${y}`, () => {})',
			"test.describe('E4: nested', () => {})",
		)
		const found = testTitles(src, 'a.test.ts')
		expect(found.map((t) => [t.title, t.line])).toEqual([
			['E1: %s', 5],
			['E2: tagged', 6],
			['E3: ${y}', 7],
			['E4: nested', 8],
		])
		for (const t of found) expect(src.slice(t.start, t.end)).toBe(t.title)
	})
})
