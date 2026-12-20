import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { type PlannedItem, planRefsMigration } from './refs-migrate.js'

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
			entries: [{ key: 'cyber-sdd', url: 'https://github.com/cyber-uni/cyber-sdd' }],
		})
		const council = items.get('Council 2026-12-09') as PlannedItem
		expect(council.add).toEqual([{ list: 'sdd.decided-by', item: 'Council 2026-12-09' }])
		expect(council.entries).toBeUndefined()
	})
	it('E2: parent R1, a range R1 to R3, and a qualified item are each the path of the file that declares them, with its IDs', () => {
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
		put('.git/HEAD', 'ref: refs/heads/main\n')
		const outside = planRefsMigration(join(root, 'pkg'), { repoUrl: 'https://example.com/r' })
		expect(outside.files[0]?.items[0]).toMatchObject({
			action: 'rewrite',
			add: [{ list: 'sdd.from', item: 'https://example.com/r/blob/main/docs/adr/0001-x.md' }],
		})
		rmSync(join(root, '.git'), { recursive: true })
		expect(planRefsMigration(join(root, 'pkg')).council[0]?.reason).toContain('no repository')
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
		expect(checkProject(root, { legacy: true }).failures.map((f) => f.line)).toHaveLength(1)
	})
	it('E7: the plan counts each kind, orders the files and lines, limits itself to the parts, and writes nothing', () => {
		const before = snapshot(root)
		const plan = planRefsMigration(root)
		expect(plan.failures).toBe(checkProject(root, { legacy: false }).failures.length)
		expect(plan.items).toBe(plan.failures)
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
})
