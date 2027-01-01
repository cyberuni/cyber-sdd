import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { uncoveredCriteria } from './criterion-coverage.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: 'pipe' }).trim()
const commit = (message = 'x') => {
	git('add', '-A')
	git('commit', '-q', '-m', message)
	return git('rev-parse', 'HEAD')
}
const SPEC = 'src/archive.spec.md'

/** A code spec whose decision graph has one edge per statement. */
function spec(statements: Record<string, string>, front = '', state = 'derived'): string {
	const ids = Object.keys(statements)
	return [
		`---\nmetadata:\n  ail: "0.1"\n${front}---\n\n# Archive\n\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD`,
		...ids.map((id) => `  B -->|${id}: label| ${id}x`),
		'```\n',
		...ids.map((id) => `- **${id}** (${state}) ${statements[id]}\n  <!-- ail -->`),
		'',
	].join('\n')
}
const two = { E1: 'a merged branch is returned.', E2: 'an unmerged branch is left out.' }
const run = (base = 'none', path = SPEC) => uncoveredCriteria(join(root, path), base)
/** The uncovered IDs with no base to split them by. */
const open = (path = SPEC) => run('none', path).changed.map((c) => c.id)

beforeEach(() => {
	root = realpathSync(mkdtempSync(join(tmpdir(), 'coverage-')))
	git('init', '-q')
	put('package.json', '{}')
	put(SPEC, spec(two))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('criterion-coverage.spec.md', () => {
	it('E1: the criteria are the edges of the decision graph, or its E statements when it has none', () => {
		expect(run()).toMatchObject({ spec: SPEC, criteria: 2 })
		put(SPEC, '# Archive\n\n## Criteria\n\n- **E1** (derived) one.\n- **A1** (derived) the caller.\n')
		expect(run()).toMatchObject({ criteria: 1, changed: [{ id: 'E1' }] })
	})
	it('E2: an accepted departure is no criterion', () => {
		put(
			SPEC,
			spec({
				E1: 'one.',
				E2: 'CMT-1: the name says it.',
				E3: 'the departure from check SHP-3 is accepted: it stays prose.',
				E4: 'a name is hashed with SHA-256: always.',
			}),
		)
		expect(open()).toEqual(['E1', 'E4'])
	})
	it('E3: a title in a test file the spec lists, sits beside, or shares its name with covers it', () => {
		put('src/archive.test.ts', "it('E1: x', () => {})")
		expect(open()).toEqual(['E2'])
		put('src/archive.test.ts', "describe('E1, E2: x', () => {})")
		expect(open()).toEqual([])
		rmSync(join(root, 'src/archive.test.ts'))
		put('test/archive.test.js', "test('leaves it out (E2)', () => {})\ntest.each([[1]])('E1: x', () => {})")
		expect(open()).toEqual([])
		rmSync(join(root, 'test/archive.test.js'))
		put('src/other.test.ts', "it('E1: x', () => {})")
		expect(open()).toEqual(['E2'])
		put('src/log.spec.md', spec(two))
		expect(open()).toEqual(['E1', 'E2'])
		put(SPEC, spec(two, 'tests:\n  - other.test.ts\n'))
		expect(open()).toEqual(['E2'])
	})
	it('E3: an ID inside another one is not named', () => {
		put('src/archive.test.ts', "it('E11: x', () => {})\nit('E2.1: x', () => {})")
		expect(open()).toEqual(['E1', 'E2'])
	})
	it("E4: a title that opens with the spec's name and the ID covers it from any test file", () => {
		put('src/log.spec.md', spec(two))
		put('src/log.test.ts', "it('archive E1: x', () => {})\nit('see archive E2', () => {})")
		expect(open()).toEqual(['E2'])
	})
	it("E5: a title that cites the ID through a key of the test file's spec covers it", () => {
		put('src/log.spec.md', spec(two, '  ail.imports.arch: ./archive.spec.md\n  ail.imports.other: ./other.md\n'))
		put('src/log.test.ts', "it('arch#E1: x', () => {})\nit('other#E2: x', () => {})")
		expect(open()).toEqual(['E2'])
	})
	it("E6: a bare ID in another spec's test file covers nothing here", () => {
		put('src/log/archive.spec.md', spec(two))
		put('src/log/archive.test.ts', "it('E1: x', () => {})\nit('E2: x', () => {})")
		expect(open()).toEqual(['E1', 'E2'])
		expect(open('src/log/archive.spec.md')).toEqual([])
	})
	it('E7: a test file of another language covers each ID it mentions', () => {
		put('tests/test_archive.py', 'def test_e1_merged():\n    pass\n')
		expect(open()).toEqual(['E2'])
		put('src/archive_test.go', 'func TestE2Unmerged(t *testing.T) {}\n')
		expect(open()).toEqual([])
		put('src/archive_test.go', 'func TestE21(t *testing.T) {}\n')
		expect(open()).toEqual(['E2'])
	})
	it('E8: a skipped or a to-do test covers nothing', () => {
		put('src/archive.test.ts', "it.skip('E1: x', () => {})\nit.todo('E2: x')")
		expect(open()).toEqual(['E1', 'E2'])
	})
	it('E9: an eval case covers the IDs its edges name and those it grades, and a C ID stands for no E', () => {
		const path = 'skills/export/export.spec.md'
		put(path, spec({ E1: 'a.', E2: 'b.', E3: 'c.', E4: 'd.' }))
		put(
			'skills/export/evals/gate/evals.yaml',
			'outcome:\n  - id: a\n    edges: [E1]\n    criteria: [C4]\n    checks:\n      C4:\n        - script: "true"\n  - id: b\n    criteria: [E2]\n    checks:\n      E3:\n        - script: "true"\n',
		)
		put('skills/export/evals/files/x/evals.yaml', 'outcome:\n  - id: c\n    edges: [E4]\n')
		expect(open(path)).toEqual(['E4'])
		expect(open()).toEqual(['E1', 'E2'])
	})
	it('E10: an uncovered criterion the base does not have is added', () => {
		const base = commit()
		put(SPEC, spec({ ...two, E3: 'new.' }))
		expect(run(base).changed).toEqual([{ id: 'E3', change: 'added' }])
		commit()
		expect(run(base).changed).toEqual([{ id: 'E3', change: 'added' }])
	})
	it('E11: one whose words differ from the base is reworded, and a covered one is not listed', () => {
		put('src/archive.test.ts', "it('E1: x', () => {})")
		const base = commit()
		put(SPEC, spec({ E1: 'every branch is returned.', E2: 'an unmerged branch is kept.' }))
		expect(run(base)).toMatchObject({ changed: [{ id: 'E2', change: 'reworded' }], older: [] })
	})
	it('E12: one that reads as at the base is older', () => {
		const base = commit()
		put(SPEC, spec({ ...two, E1: 'every branch is returned.' }))
		expect(run(base)).toEqual({
			spec: SPEC,
			base,
			criteria: 2,
			changed: [{ id: 'E1', change: 'reworded' }],
			older: ['E2'],
			looked: expect.any(Object),
		})
	})
	it('E13: with no base, or a spec the base does not hold, each criterion is added; a moved spec keeps its words', () => {
		expect(run('none').changed).toHaveLength(2)
		rmSync(join(root, SPEC))
		const empty = commit()
		put(SPEC, spec(two))
		expect(run(empty).changed.map((c) => c.change)).toEqual(['added', 'added'])
		const base = commit()
		mkdirSync(join(root, 'lib'))
		renameSync(join(root, SPEC), join(root, 'lib/archive.spec.md'))
		git('add', '-A')
		expect(run(base, 'lib/archive.spec.md')).toMatchObject({ changed: [], older: ['E1', 'E2'] })
	})
	it('E14: a base that is no revision, and a path that is no code spec, is an error', () => {
		commit()
		expect(() => run('no-such-rev')).toThrow('unknown revision: no-such-rev')
		expect(() => run('HEAD', 'src/gone.spec.md')).toThrow('no code spec at')
		expect(() => run('HEAD', 'package.json')).toThrow('no code spec at')
	})
	it('E16: a change of state alone rewords nothing, and an edge with no statement is worded by its label', () => {
		const graph = (label: string) =>
			`# A\n\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n  B -->|E1: ${label}| x\n  B -- E2: same --> y\n\`\`\`\n`
		const base = commit()
		put(SPEC, spec(two, '', 'approved'))
		expect(run(base)).toMatchObject({ changed: [], older: ['E1', 'E2'] })
		put(SPEC, graph('one'))
		const labels = commit()
		put(SPEC, graph('two'))
		expect(run(labels)).toMatchObject({ changed: [{ id: 'E1', change: 'reworded' }], older: ['E2'] })
	})
	it('E17: says where it looked when a criterion is uncovered, and nothing when all are covered', () => {
		put('src/listed.test.ts', "it('x', () => {})")
		put('test/helper.test.ts', "it('x', () => {})")
		put('src/archive.test.ts', "it('E1: x', () => {})")
		put('evals/a/evals.yaml', 'outcome: []\n')
		put('src/evals/a/evals.yaml', 'outcome: []\n')
		put(SPEC, spec(two, '  ail.imports.tests: ./helper.test.ts\ntests:\n  - listed.test.ts\n'))
		expect(run().looked).toEqual({
			bareId: ['src/archive.test.ts', 'src/listed.test.ts'],
			otherTests: 1,
			evals: ['src/evals/a/evals.yaml'],
			match: expect.stringContaining('`archive E<n>` or `<key>#E<n>`'),
		})
		expect(run().looked?.match).toContain('`tests:`')
		expect(run().looked?.match).toContain('`ail.imports`')
		put('src/listed.test.ts', "it('E2: x', () => {})")
		expect(run()).not.toHaveProperty('looked')
	})
})
