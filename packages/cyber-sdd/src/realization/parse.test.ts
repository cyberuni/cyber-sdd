import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { declaredSpec, parseRealization, RealizationError } from './parse.js'

const head =
	'---\nmetadata:\n  ail.implements.spec: ./README.md\n---\n# Realization: demo\n\nProse before the first section, with - a dash and `code`.\n\n'
const sec = (...lines: string[]) => `${head}## R1\n\n${lines.join('\n')}\n`
const edge =
	'- **R1.1** (induced) Council -> demo: [demo UC1](../../../skills/demo/demo.spec.md#uc1). Tests: demo cases `a`, `b`.\n  <!-- ail sdd.from: mapping.md R1 -->'

const fails = (text: string, line: number, message: RegExp) => {
	try {
		parseRealization(text, 'demo', 'r.md')
	} catch (e) {
		expect(e).toBeInstanceOf(RealizationError)
		expect((e as RealizationError).line).toBe(line)
		expect((e as Error).message).toMatch(message)
		expect((e as Error).message).toContain('r.md:')
		return
	}
	throw new Error('expected a RealizationError')
}

describe('the realization grammar (project-spec#R199)', () => {
	it('E12: reads an edge with its state, sources, parties, cite, and tests', () => {
		const [c] = parseRealization(sec(edge), 'demo')
		expect(c).toMatchObject({ key: 'demo#R1', criterion: 'R1', feature: 'demo' })
		expect(c?.edges[0]).toMatchObject({
			id: 'R1.1',
			state: 'induced',
			sources: ['mapping.md R1'],
			caller: { kind: 'piece', name: 'Council' },
			callee: { kind: 'piece', name: 'demo' },
			cite: { label: 'demo UC1', target: '../../../skills/demo/demo.spec.md#uc1' },
			tests: { owner: 'demo', kind: 'cases', ids: ['a', 'b'] },
			noPieceSpec: false,
			note: null,
		})
	})
	it('E12: reads a script callee, vitest tests, and an edge with several sources', () => {
		const [c] = parseRealization(
			sec(
				'- **R1.1** (directed) code -> script `src/x`: [x UC1](../../../src/x/x.spec.md). Tests: vitest tests `src/x/x.test.ts#E1`.\n  <!-- ail sdd.from: src/x.ts f, parent R6 -->',
			),
			'demo',
		)
		expect(c?.edges[0]).toMatchObject({
			state: 'directed',
			sources: ['src/x.ts f', 'parent R6'],
			callee: { kind: 'script', name: 'src/x' },
			tests: { owner: 'vitest', kind: 'tests', ids: ['src/x/x.test.ts#E1'] },
		})
	})
	it('E12: reads a bold edge ID with no id in its annotation, and a bare one', () => {
		const [c] = parseRealization(
			sec(
				'- **R1.1** (induced) Council -> demo: [demo UC1](a.md).\n  <!-- ail sdd.from: src/demo.ts -->',
				'- **R1.2** (induced) Council -> demo: [demo UC1](a.md).\n  <!-- ail sdd.from: src/demo.ts -->',
			),
			'demo',
		)
		expect(c?.edges.map((e) => [e.id, e.sources])).toEqual([
			['R1.1', ['src/demo.ts']],
			['R1.2', ['src/demo.ts']],
		])
		fails(sec('- **R1.1 (induced) Council -> demo: [x](a.md).\n  <!-- ail -->'), 11, /not an edge line/)
	})
	it('E12: reads an edge with no tests, an edge with no piece spec, and a note for a piece outside the repository', () => {
		const [c] = parseRealization(
			sec(
				'- **R1.1** (induced) Council -> demo: [demo UC1](a.md).\n  <!-- ail sdd.from: src/demo.ts -->',
				'- **R1.2** (induced) code -> script `src/v`: [UC5](a.md#uc5). The script has no piece spec yet.\n  <!-- ail sdd.from: src/v.ts g -->',
				'- **R1.3** (induced) demo -> `repobuddy:checkpoint`: [parent R188](../README.md): it has no spec here.\n  <!-- ail sdd.from: src/demo.ts -->',
			),
			'demo',
		)
		expect(c?.edges.map((e) => [e.tests, e.noPieceSpec, e.note, e.callee.kind])).toEqual([
			[null, false, null, 'piece'],
			[null, true, null, 'script'],
			[null, false, 'it has no spec here.', 'external'],
		])
	})
	it('E12: reads an edge that carries an integration test, with no cite', () => {
		const [c] = parseRealization(
			sec(
				'- **R1.1** (induced) Council -> demo: integration test `test/a.test.js` `a returns the names`.\n  <!-- ail sdd.from: src/a.js f -->',
			),
			'demo',
		)
		expect(c?.edges[0]).toMatchObject({
			cite: null,
			tests: { owner: 'integration', kind: 'tests', ids: ['test/a.test.js#a returns the names'] },
		})
	})
	it('E16: ignores the prose before the first section and under Untraced', () => {
		const text = `${sec(edge)}\n## Untraced\n\n- anything at all, even - a dash line\n`
		expect(parseRealization(text, 'demo')[0]?.edges).toHaveLength(1)
	})
	it('E13: a malformed line in a section is an error naming the file and line', () => {
		fails(
			sec(edge, '- **R1.2** (induced) Council -> demo: no link here.\n  <!-- ail sdd.from: src/demo.ts -->'),
			13,
			/not an edge line/,
		)
		fails(sec('some prose'), 11, /not an edge line/)
		fails(
			sec(
				'- **R1.1** (induced) Council -> demo: [x](a.md). Tests: demo cases `a` `b`.\n  <!-- ail sdd.from: src/demo.ts -->',
			),
			11,
			/not an edge line/,
		)
		fails(
			sec('- **R1.1** (induced) Council -> demo: [x](a.md). Tests: demo cases .\n  <!-- ail sdd.from: src/demo.ts -->'),
			11,
			/not an edge line/,
		)
		fails(sec('- **R1.1** Council -> demo: [x](a.md).'), 11, /not an edge line/)
		// an ID that is not in bold is the old form
		fails(
			sec('- R1.1 (induced) Council -> demo: [x](a.md).\n  <!-- ail sdd.from: src/demo.ts -->'),
			11,
			/not an edge line/,
		)
	})
	it('E13: an edge line with no annotation is an error naming the file and line', () => {
		fails(sec('- **R1.1** (induced) Council -> demo: [x](a.md).'), 11, /R1.1 has no ail annotation line under it/)
		fails(
			sec(edge, '- **R1.2** (induced) Council -> demo: [x](a.md).', '', '- **R1.3** (induced) a -> b: [x](a.md).'),
			13,
			/R1.2 has no ail annotation/,
		)
	})
	it('E13: an annotation that statement.spec.md refuses is an error naming the file and line', () => {
		for (const annotation of [
			'  <!-- ail sdd.from: a; b -->',
			'  <!-- ail sdd.nope: a -->',
			'  <!-- ail sdd.from: src/demo.ts; sdd.from: src/demo.ts -->',
			'  <!-- ail id: R1.1; sdd.from: src/demo.ts -->',
		])
			fails(sec(`- **R1.1** (induced) Council -> demo: [x](a.md).\n${annotation}`), 11, /R1.1/)
	})
	it('E13: an annotation with no edge line above it is an error naming the file and line', () => {
		fails(sec(edge, '  <!-- ail sdd.from: src/demo.ts -->'), 13, /not an edge line/)
		fails(sec('  <!-- ail sdd.from: src/demo.ts -->'), 11, /not an edge line/)
	})
	it('E14: an edge of another criterion, or an edge ID twice, is an error', () => {
		fails(
			sec('- **R2.1** (induced) Council -> demo: [x](a.md).\n  <!-- ail sdd.from: src/demo.ts -->'),
			11,
			/sits in the section of R1/,
		)
		fails(sec(edge, edge), 13, /appears twice/)
	})
	it('E15: a heading that is not a bare R<n> or Untraced, or a section twice, is an error', () => {
		fails(`${head}## Notes\n`, 9, /section heading/)
		fails(`${head}## demo#R1\n`, 9, /section heading is "## R<n>"/)
		fails(`${head}## R1\n\n## R1\n`, 11, /R1 appears twice/)
	})
	it('E15: the front matter declares the project spec beside the realization in implements:', () => {
		const body = head.replace(/^---[\s\S]*?---\n/, '')
		expect(declaredSpec(head)).toBe('README.md')
		expect(declaredSpec(head.replace('./README.md', 'spec.md'))).toBe('spec.md')
		fails(`${body}## R1\n`, 1, /front matter whose implements:/)
		fails(`---\nmetadata:\n  ail: "1.0"\n---\n${body}`, 1, /front matter whose implements:/)
		fails(
			`---\nmetadata:\n  ail.implements.spec: ../README.md\n---\n${body}`,
			1,
			/names no file beside the realization/,
		)
	})
	it('E15: implements: may key the project spec by any key of the key rule, and a bad key is malformed', () => {
		const body = head.replace(/^---[\s\S]*?---\n/, '')
		const keyed = (implementsBlock: string) =>
			`---\nmetadata:\n${implementsBlock.replace(/^ {2}/gm, '  ail.implements.')}\n---\n${body}`
		expect(declaredSpec(keyed('  spec-integrity: ./README.md'))).toBe('README.md')
		expect(declaredSpec(keyed('  spec: ./README.md'))).toBe('README.md')
		expect(declaredSpec(keyed('  root: ../spec.md\n  mine: ./README.md'))).toBe('README.md')
		expect(declaredSpec(keyed('  a: ./one.md\n  b: ./two.md'))).toBe('one.md')
		fails(keyed('  Bad_Key: ./README.md'), 1, /key "Bad_Key" breaks the key rule/)
		fails(keyed('  a--b: ./README.md'), 1, /breaks the key rule/)
		fails(keyed('  root: ../spec.md'), 1, /names no file beside the realization/)
		expect(parseRealization(keyed('  spec-integrity: ./README.md').concat('## R1\n'), 'demo', 'r.md')).toHaveLength(1)
	})
	it('this package: every edge of its realizations reads, so a real file never fails the grammar', () => {
		for (const feature of ['implement', 'sdd', 'session']) {
			const file = join(import.meta.dirname, '../../.agents/spec', feature, 'realization.md')
			const sections = parseRealization(readFileSync(file, 'utf8'), feature, file)
			expect(sections.length).toBeGreaterThan(0)
			for (const s of sections) expect(s.edges.length).toBeGreaterThan(0)
		}
	})
})
