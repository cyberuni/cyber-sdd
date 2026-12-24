import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { applyRefsMigration, designFirst, type PlannedItem, planRefsMigration } from './refs-migrate.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const stmt = (id: string, ann = '') =>
	`- ${id} (directed) text.\n  <!-- ail id: ${id}${ann === '' ? '' : `; ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\n${records}metadata:\n  ail: "1.0"\n---\n\n# T\n\n${items.join('\n')}`
const OLD = 'implements:\n  - ../.agents/spec/README.md\n'

/** The failures of a citation: the record of `OLD` is one of its own, which `migrate --records` settles after this pass. */
const items = <T extends { kind: string }>(failures: T[]): T[] => failures.filter((f) => f.kind !== 'record')

/** The plan's items of a file, by the item as written. */
const itemsOf = (file: string, parts?: string[]): Map<string, PlannedItem> =>
	new Map(
		planRefsMigration(root, { parts })
			.files.filter((f) => f.file === file)
			.flatMap((f) => f.items.map((i): [string, PlannedItem] => [i.item, i])),
	)

const snapshot = (dir: string): string[] =>
	readdirSync(dir, { recursive: true, withFileTypes: true })
		.filter((e) => e.isFile())
		.map((e) => `${join(e.parentPath, e.name)}:${statSync(join(e.parentPath, e.name)).mtimeMs}`)
		.sort()

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'refs-migrate-'))
	put('package.json', '{}\n')
	put('.agents/spec/README.md', spec('', stmt('R1'), stmt('R2'), stmt('R3'), stmt('R5')))
	put('.agents/spec/other/README.md', spec('', stmt('R5')))
	put('src/b.ts', 'export const b = 1\n')
	put('src/c.spec.md', spec('', stmt('E1'), stmt('E2'), stmt('E3')))
	put(
		'src/a.spec.md',
		spec(
			'implements:\n  - ../.agents/spec/README.md\n  - ../.agents/spec/other/README.md\n',
			stmt('E1', 'sdd.from: cyber-sdd#289 Q1 O2, Council 2026-12-09, parent R1'),
			stmt('E2', 'sdd.from: parent R1 to R3, src/b.ts, `src/c.spec.md` E2 to E3'),
			stmt('E3', 'sdd.from: Q9 O8, R5, R*, parent R99'),
			stmt('E4', 'sdd.from: E1 to E3'),
		),
	)
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('the dry-run plan of the migration to the keyed forms (spec-integrity unit 8)', () => {
	it('E1: a decision is removed from its list and added to sdd.decided-by, one item for each label, with the entry of its repository when the file has none', () => {
		const items = itemsOf('src/a.spec.md')
		expect(items.get('cyber-sdd#289 Q1 O2')).toMatchObject({
			kind: 'decision',
			action: 'rewrite',
			remove: { list: 'sdd.from', item: 'cyber-sdd#289 Q1 O2' },
			add: [
				{ list: 'sdd.decided-by', item: 'cyber-sdd#289 Q1' },
				{ list: 'sdd.decided-by', item: 'cyber-sdd#289 O2' },
			],
			entries: [{ key: 'cyber-sdd', url: 'https://github.com/cyberuni/cyber-sdd' }],
		})
		const council = items.get('Council 2026-12-09') as PlannedItem
		expect(council.add).toEqual([{ list: 'sdd.decided-by', item: 'Council 2026-12-09' }])
		expect(council.entries).toBeUndefined()
	})
	it('E2: a parent-qualified ID, a range written with "to", and a qualified item are each the path of the file that declares them, with its IDs', () => {
		const items = itemsOf('src/a.spec.md')
		expect(items.get('parent R1')?.add).toEqual([{ list: 'sdd.from', item: '../.agents/spec/README.md#R1' }])
		expect(items.get('parent R1 to R3')?.add).toEqual([
			{ list: 'sdd.from', item: '../.agents/spec/README.md#{R1..R3}' },
		])
		expect(items.get('`src/c.spec.md` E2 to E3')).toMatchObject({
			action: 'rewrite',
			remove: { list: 'sdd.from', item: '`src/c.spec.md` E2 to E3' },
			add: [{ list: 'sdd.from', item: './c.spec.md#{E2..E3}' }],
		})
		// An ID or a range the file declares itself is read in the file.
		expect(items.get('E1 to E3')?.add).toEqual([{ list: 'sdd.from', item: 'E1..E3' }])
	})
	it('E3: a package-root path is the path of the file from the citing file, and a file outside the package is its URL on the repository', () => {
		const items = itemsOf('src/a.spec.md')
		expect(items.get('src/b.ts')).toMatchObject({
			kind: 'path',
			action: 'rewrite',
			add: [{ list: 'sdd.from', item: './b.ts' }],
		})
		put('docs/adr/0001-x.md', '# x\n')
		put('pkg/package.json', '{}\n')
		put('pkg/.agents/spec/README.md', spec('', stmt('R1')))
		put('pkg/src/d.spec.md', spec(OLD, stmt('E1', 'sdd.from: ../docs/adr/0001-x.md')))
		put(
			'pkg/e.spec.md',
			spec('implements:\n  - ./.agents/spec/README.md\n', stmt('E1', 'sdd.from: ../docs/adr/0001-x.md')),
		)
		put('.git/HEAD', 'ref: refs/heads/main\n')
		const outside = planRefsMigration(join(root, 'pkg'), { filesUrl: 'https://example.com/r/blob/main' })
		// An item read from the package root is removed as written (UC20.2), and the file outside the package is its URL.
		expect(outside.files.find((f) => f.file === 'src/d.spec.md')?.items[0]).toMatchObject({
			action: 'rewrite',
			remove: { list: 'sdd.from', item: '../docs/adr/0001-x.md' },
			add: [{ list: 'sdd.from', item: 'https://example.com/r/blob/main/docs/adr/0001-x.md' }],
		})
		expect(outside.files.find((f) => f.file === 'e.spec.md')?.items[0]).toMatchObject({
			action: 'rewrite',
			add: [{ list: 'sdd.from', item: 'https://example.com/r/blob/main/docs/adr/0001-x.md' }],
		})
		rmSync(join(root, '.git'), { recursive: true })
		expect(planRefsMigration(join(root, 'pkg')).files.find((f) => f.file === 'e.spec.md')?.items[0]?.reason).toContain(
			'no known repository',
		)
	})
	it('E3: a file outside the package is on the repository its origin names, never on another one', () => {
		put('docs/x.md', '# x\n')
		put('pkg/package.json', '{}\n')
		put('pkg/.agents/spec/README.md', spec('', stmt('R1', 'sdd.from: ../docs/x.md')))
		const git = (...args: string[]) => spawnSync('git', args, { cwd: root })
		const item = () => planRefsMigration(join(root, 'pkg')).files[0]?.items[0]
		git('init', '-q')
		expect(item()).toMatchObject({ action: 'council', reason: expect.stringContaining('no known repository') })
		git('remote', 'add', 'origin', 'git@github.com:someone/tool.git')
		expect(item()?.add).toEqual([{ list: 'sdd.from', item: 'https://github.com/someone/tool/blob/main/docs/x.md' }])
		git('symbolic-ref', 'refs/remotes/origin/HEAD', 'refs/remotes/origin/master')
		git('remote', 'set-url', 'origin', 'https://user:secret@gitlab.com/a/b/tool.git')
		expect(item()?.add).toEqual([{ list: 'sdd.from', item: 'https://gitlab.com/a/b/tool/-/blob/master/docs/x.md' }])
		git('remote', 'set-url', 'origin', '/srv/git/tool.git')
		expect(item()?.action).toBe('council')
	})
	it('E13: a bare ID or a range of a project spec is planned through the specs above and under it, and one only another spec declares is listed with that spec', () => {
		put('.agents/spec/skill/README.md', spec('', stmt('R9', 'sdd.from: UC4, UC7, R2, UC1 to UC2')))
		put('.agents/spec/skill/part/README.md', spec('', stmt('UC4'), stmt('UC1'), stmt('UC2')))
		put('.agents/spec/model/README.md', spec('', stmt('UC4'), stmt('UC7')))
		const items = itemsOf('.agents/spec/skill/README.md')
		// the child declares it, and so does an unrelated spec
		expect(items.get('UC4')).toMatchObject({
			action: 'rewrite',
			names: ['.agents/spec/skill/part/README.md#UC4'],
			add: [{ list: 'sdd.from', item: './part/README.md#UC4' }],
		})
		expect(items.get('UC1 to UC2')?.add).toEqual([{ list: 'sdd.from', item: './part/README.md#{UC1..UC2}' }])
		expect(items.get('R2')?.add).toEqual([{ list: 'sdd.from', item: '../README.md#R2' }])
		expect(items.get('UC7')).toMatchObject({
			action: 'council',
			names: ['.agents/spec/model/README.md#UC7'],
			reason: expect.stringContaining('outside its family'),
		})
		expect(items.get('UC7')?.add).toBeUndefined()
	})
	it('E13: an ID several specs of the family declare is listed, and parent names the nearest spec above that declares it', () => {
		put('.agents/spec/skill/README.md', spec('', stmt('R2'), stmt('R7')))
		put('.agents/spec/skill/part/README.md', spec('', stmt('UC1', 'sdd.from: R2, parent R2, parent R3')))
		const items = itemsOf('.agents/spec/skill/part/README.md')
		expect(items.get('R2')).toMatchObject({ action: 'council', reason: expect.stringContaining('several') })
		expect(items.get('parent R2')?.add).toEqual([{ list: 'sdd.from', item: '../README.md#R2' }])
		expect(items.get('parent R3')?.add).toEqual([{ list: 'sdd.from', item: '../../README.md#R3' }])
	})
	it('E4: an item that names several files, names nothing, or whose planned item does not resolve is listed for the Council and nothing is planned', () => {
		const items = itemsOf('src/a.spec.md')
		expect(items.get('R5')).toMatchObject({
			kind: 'bare-id',
			action: 'council',
			reason: expect.stringContaining('several'),
		})
		expect(items.get('R5')?.add).toBeUndefined()
		expect(items.get('R*')).toMatchObject({ kind: 'wildcard', action: 'council' })
		put('src/d.spec.md', spec(OLD, stmt('E1', 'sdd.from: src/e.md V1, src/c.spec.md E1')))
		put('src/e.md', '# not opted in\n\n- V1 (directed) text.\n  <!-- ail id: V1 -->\n')
		const d = itemsOf('src/d.spec.md')
		expect(d.get('src/e.md V1')).toMatchObject({
			action: 'council',
			reason: expect.stringContaining('does not resolve'),
		})
		const plan = planRefsMigration(root)
		expect(plan.council.map((c) => c.item)).toEqual(expect.arrayContaining(['R5', 'R*', 'src/e.md V1']))
		expect(plan.council.every((c) => c.action === 'council' && c.add === undefined)).toBe(true)
	})
	it('E12: an ID a project spec declares and a realization beside it names by a `## R<n>` heading is planned through the project spec', () => {
		put('.agents/spec/realization.md', '# Realization\n\n## R1\n\n- R1.1 (induced) a -> b.\n  <!-- ail id: R1.1 -->\n')
		put('.agents/spec/child/README.md', spec('', stmt('R1', 'sdd.from: parent R1')))
		expect(itemsOf('.agents/spec/child/README.md').get('parent R1')).toMatchObject({
			action: 'rewrite',
			names: ['.agents/spec/README.md#R1'],
			add: [{ list: 'sdd.from', item: '../README.md#R1' }],
		})
		// a realization beside no project spec that declares the ID is the file it names
		expect(designFirst(['/p/a/realization.md', '/p/b/README.md'])).toEqual(['/p/a/realization.md', '/p/b/README.md'])
		expect(designFirst(['/p/a/realization.md', '/p/a/README.md'])).toEqual(['/p/a/README.md'])
	})
	it('E5: a decision with no source is listed apart for its source to be named', () => {
		const plan = planRefsMigration(root)
		expect(plan.attribution.map((a) => a.item)).toEqual(['Q9 O8'])
		expect(plan.attribution[0]).toMatchObject({ kind: 'decision', action: 'attribute' })
		expect(plan.attribution[0]?.add).toBeUndefined()
		expect(plan.council.map((c) => c.item)).not.toContain('Q9 O8')
	})
	it('E6: an item that fails with the legacy read on as well is counted as removed and planned for no rewrite', () => {
		const gone = itemsOf('src/a.spec.md').get('parent R99') as PlannedItem
		expect(gone).toMatchObject({ kind: 'removed', action: 'removed' })
		expect(gone.add).toBeUndefined()
		expect(items(checkProject(root, { legacy: true }).failures)).toHaveLength(1)
	})
	it('E7: the plan counts each kind, orders the files and lines, limits itself to the parts, and writes nothing', () => {
		const before = snapshot(root)
		const plan = planRefsMigration(root)
		expect(plan.failures).toBe(checkProject(root, { legacy: false }).failures.length)
		// the record written as a list is a failure of the check and no item of the plan
		expect(plan.items).toBe(plan.failures - 1)
		expect(plan.counts).toEqual({
			decision: 3,
			path: 1,
			parent: 2,
			'path-id': 1,
			wildcard: 1,
			'bare-id': 1,
			removed: 1,
			range: 1,
			other: 0,
		})
		expect(plan.actions).toEqual({ rewrite: 7, council: 2, attribute: 1, removed: 1 })
		expect(plan.files.map((f) => f.file)).toEqual(['src/a.spec.md'])
		const lines = plan.files[0]?.items.map((i) => i.line) ?? []
		expect(lines).toEqual([...lines].sort((a, b) => a - b))
		expect(planRefsMigration(root, { parts: ['src/c.spec.md'] }).files).toEqual([])
		expect(() => planRefsMigration(root, { parts: ['src/nope.spec.md'] })).toThrow('names no spec file or folder')
		expect(snapshot(root)).toEqual(before)
		expect(readFileSync(join(root, 'src/a.spec.md'), 'utf8')).toContain('parent R1 to R3')
	})
	it('E8: rules.mjs refs-migrate prints the plan as JSON, and without --dry-run is a usage error that writes nothing', () => {
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const run = (...args: string[]) => spawnSync('node', [script, 'refs-migrate', ...args], { encoding: 'utf8' })
		const before = snapshot(root)
		const full = run('--dry-run', '--root', root)
		expect(full.status).toBe(0)
		expect(JSON.parse(full.stdout)).toMatchObject({ dryRun: true, items: 11 })
		expect(JSON.parse(full.stdout).files).toHaveLength(1)
		const summary = JSON.parse(run('--dry-run', '--summary', '--root', root).stdout)
		expect(summary.files).toBeUndefined()
		expect(summary.attribution).toBeUndefined()
		expect(summary.council).toHaveLength(2)
		const refused = run('--root', root)
		expect(refused.status).toBe(2)
		expect(snapshot(root)).toEqual(before)
	})

	describe('the apply of the decisions (spec-integrity unit 8c)', () => {
		const a = 'src/a.spec.md'
		const text = (path: string) => readFileSync(join(root, path), 'utf8')
		beforeEach(() => {
			put(
				a,
				spec(
					OLD,
					'### **UC1** (directed) \u2014 T\n<!-- ail id: UC1 -->\n\n- Trigger (directed) a trigger.\n  <!-- ail sdd.from: Q4 O5 -->\n',
					'(directed) the outcome.\n  <!-- ail sdd.from: cyber-sdd#304 Q1, Q4 O5 -->\n',
					stmt('E1', 'sdd.from: cyber-sdd#289 Q1 O2, Council 2026-12-09, Q9 O8, parent R1'),
					stmt('E2', 'sdd.from: Q7 O3, cyber-sdd#289 Q3'),
				),
			)
		})
		const named = [
			{ file: a, statement: 'E1', item: 'Q9 O8', source: 'Council 2026-12-02', evidence: 'the Council 2026-12-02' },
			{ file: a, statement: 'Trigger', item: 'Q4 O5', source: 'cyber-sdd#289' },
			{ file: a, statement: 'the line', item: 'Q4 O5', source: 'cyber-sdd#289' },
		]
		it('E9: the decisions of sdd.from move to sdd.decided-by through the commands, with the imports entry and a record paragraph, and read back to the same decision', () => {
			const result = applyRefsMigration(root, { kind: 'decision', attribution: named })
			expect(result).toMatchObject({ ok: true, statements: 4, items: 7 })
			expect(result.files.map((f) => f.file)).toEqual([a])
			expect(result.files[0]).toMatchObject({ entries: ['cyber-sdd'], refused: [], unverified: [] })
			const out = text(a)
			expect(out).toContain('  ail.imports.cyber-sdd: https://github.com/cyberuni/cyber-sdd\n')
			expect(out).toContain('sdd.from: parent R1; sdd.decided-by: ')
			expect(out).toMatch(
				/Trigger \(directed\) a trigger\.\n {2}<!-- ail sdd\.decided-by: cyber-sdd#289 \{Q4, O5\} -->/,
			)
			const edits = text('src/a.changes.md')
			expect(edits).toContain('Updated through the command: removed sdd.from cyber-sdd#289 Q1 O2')
			expect(edits).toContain('is named from the dated record: the Council 2026-12-02')
			const left = planRefsMigration(root).files.flatMap((f) => f.items.filter((i) => i.kind === 'decision'))
			expect(left.map((i) => i.item)).toEqual(['Q7 O3'])
			// A rerun finds nothing to move, and the registry check reads the file whole.
			expect(applyRefsMigration(root, { kind: 'decision', attribution: named }).files).toEqual([])
			expect(items(checkProject(root, { legacy: true }).failures)).toEqual([])
			expect(
				items(checkProject(root, { legacy: false }).failures).map((f) => f.message.match(/"([^"]+)"/)?.[1]),
			).toEqual(['parent R1', 'Q7 O3'])
		})
		it('E10: a decision with no source and no attribution is left as written and listed, and the files run in sorted order', () => {
			put('src/0.spec.md', spec(OLD, stmt('E1', 'sdd.from: cyber-sdd#289 Q1 O2')))
			const result = applyRefsMigration(root, { kind: 'decision' })
			expect(result.files.map((f) => f.file)).toEqual(['src/0.spec.md', a])
			expect(result.left.map((i) => i.item)).toEqual(['Q4 O5', 'Q4 O5', 'Q9 O8', 'Q7 O3'])
			expect(text(a)).toContain('sdd.from: Q4 O5')
			expect(text(a)).not.toContain('Q9 O8; ')
			expect(text('src/0.spec.md')).toContain('sdd.decided-by: cyber-sdd#289 {Q1, O2}')
		})
		it('E9: rules.mjs refs-migrate --apply --kind decision applies the decisions, and refuses an apply with no kind', () => {
			const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
			const run = (...args: string[]) => spawnSync('node', [script, 'refs-migrate', ...args], { encoding: 'utf8' })
			put('named.json', JSON.stringify(named))
			expect(run('--apply', '--root', root).status).toBe(2)
			expect(run('--apply', '--dry-run', '--kind', 'decision', '--root', root).status).toBe(2)
			const done = run(
				'--apply',
				'--kind',
				'decision',
				'--attribution',
				join(root, 'named.json'),
				'--summary',
				'--root',
				root,
			)
			expect(done.status).toBe(0)
			expect(JSON.parse(done.stdout)).toMatchObject({ ok: true, items: 7, left: 1 })
		})
	})

	describe('the apply of the other references (spec-integrity unit 8d)', () => {
		const a = 'src/a.spec.md'
		const text = (path: string) => readFileSync(join(root, path), 'utf8')
		it('E11: the items the plan rewrites become keyed items through updateStatement, each reading back to what the legacy read named, and what the plan left for the Council stays', () => {
			const result = applyRefsMigration(root, { kind: 'reference' })
			expect(result.ok).toBe(true)
			expect(result.files.map((f) => f.file)).toEqual([a])
			const out = text(a)
			expect(out).toMatch(/ {2}ail\.imports\.\S+: \.\.\/\.agents\/spec\/README\.md\n/)
			expect(out).not.toContain('parent R1')
			expect(out).not.toContain('R1 to R3')
			// What stays: the wildcard, and the item no file declares.
			expect(out).toContain('R*')
			expect(out).toContain('parent R99')
			expect(text('src/a.changes.md')).toContain('Updated through the command')
			expect(applyRefsMigration(root, { kind: 'reference' }).files).toEqual([])
			expect(
				items(checkProject(root, { legacy: true }).failures).map((f) => f.message.match(/"([^"]+)"/)?.[1]),
			).toEqual(['parent R99'])
			const left = checkProject(root, { legacy: false }).failures.map((f) => f.message.match(/"([^"]+)"/)?.[1])
			expect(left).not.toContain('parent R1')
			expect(left).toContain('parent R99')
		})
	})
})
