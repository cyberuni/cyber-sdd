import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { changes, statementChanges } from './changes.js'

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

const script = resolve(import.meta.dirname, '../../skills/sdd/scripts/rules.mjs')

const spec = (r1: string, extra = '') =>
	`# Stale\n\nPurpose. (approved)\n\n## Criteria\n\n- R1 (approved) ${r1}\n  <!-- ail id: R1 -->\n- R2 (induced) second.\n  <!-- ail id: R2; sdd.from: src/demo.ts -->\n${extra}`
const realization = `---
metadata:
  ail.implements.spec: ./README.md
---
# Realization: stale

## R1

- R1.1 (induced) Council -> script \`src/stale\`: [stale UC1](../../../src/stale/stale.spec.md#uc1). Tests: vitest tests \`src/stale/stale.test.ts#E1\`.
  <!-- ail id: R1.1; sdd.from: src/stale/stale.ts stale -->
`

function repo() {
	const root = makeTemp('changes-')
	const put = (path: string, text: string) => {
		mkdirSync(dirname(join(root, path)), { recursive: true })
		writeFileSync(join(root, path), text)
	}
	const git = (...a: string[]) =>
		execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' })
	git('init', '-q')
	put('.agents/spec/stale/README.md', spec('lists them.'))
	put('.agents/spec/stale/realization.md', realization)
	put('src/stale/stale.ts', 'export const a = 1\n')
	put('src/stale/stale.test.ts', 'x\n')
	put('src/other.ts', 'x\n')
	git('add', '-A')
	git('commit', '-qm', 'feat(stale): add')
	return { root, put, git }
}

describe('what changed in a feature', () => {
	it('E1: without a revision the code is compared with the project spec last commit and the statements with HEAD', () => {
		const { root, put, git } = repo()
		put('src/stale/stale.ts', 'export const a = 2\n')
		git('commit', '-qam', 'fix: code')
		put('.agents/spec/stale/README.md', spec('lists them oldest first.'))
		const r = changes(root, 'stale')
		expect(r.files.map((f) => f.path)).toEqual(['.agents/spec/stale/README.md', 'src/stale/stale.ts'])
		expect(r.codeSince).toBe(git('rev-list', '-n1', 'HEAD~1').trim())
		expect(r.specSince).toBe('HEAD')
		const since = changes(root, 'stale', 'HEAD~1')
		expect(since.codeSince).toBe('HEAD~1')
		expect(since.files.map((f) => f.path)).toEqual(['.agents/spec/stale/README.md', 'src/stale/stale.ts'])
		expect(changes(root, 'stale', 'HEAD').files.map((f) => f.path)).toEqual(['.agents/spec/stale/README.md'])
	})
	it('E2: a file is the project spec, a realization, a verdict, a code spec, a test, or code; untracked ones count', () => {
		const { root, put } = repo()
		put('.agents/spec/stale/README.md', spec('lists them.', '- R3 (assumed) third.\n  <!-- ail id: R3 -->\n'))
		put('.agents/spec/stale/realization.md', `${realization}\n`)
		put('.agents/spec/stale/verdicts.md', 'x\n')
		put('src/stale/stale.spec.md', '# x\n')
		put('src/stale/stale.test.ts', 'y\n')
		put('src/stale/new.ts', 'z\n')
		put('src/stale/notes.md', 'z\n')
		const r = changes(root, 'stale')
		expect(r.files.map((f) => [f.path, f.kind, f.end, f.status])).toEqual([
			['.agents/spec/stale/README.md', 'project-spec', 'spec', 'modified'],
			['.agents/spec/stale/realization.md', 'realization', 'code', 'modified'],
			['.agents/spec/stale/verdicts.md', 'verdict', 'record', 'added'],
			['src/stale/new.ts', 'code', 'code', 'added'],
			['src/stale/stale.spec.md', 'code-spec', 'code', 'added'],
			['src/stale/stale.test.ts', 'test', 'code', 'modified'],
		])
		expect(r.files.find((f) => f.path === 'src/stale/new.ts')?.untracked).toBe(true)
	})
	it('E3: a statement is added, removed, or changed by ID, with its states and whether its words differ', () => {
		const { root, put } = repo()
		put(
			'.agents/spec/stale/README.md',
			'# Stale\n\n## Criteria\n\n- R1 (directed) lists them.\n  <!-- ail id: R1 -->\n- R3 (assumed) third.\n  <!-- ail id: R3 -->\n',
		)
		const r = changes(root, 'stale')
		expect(r.statements).toEqual([
			{
				file: '.agents/spec/stale/README.md',
				id: 'R1',
				change: 'changed',
				from: 'approved',
				to: 'directed',
				reworded: false,
			},
			{ file: '.agents/spec/stale/README.md', id: 'R3', change: 'added', to: 'assumed' },
			{ file: '.agents/spec/stale/README.md', id: 'R2', change: 'removed', from: 'induced' },
		])
		expect(
			statementChanges(
				'f',
				'- R1 (approved) a  b\n  <!-- ail id: R1 -->\n',
				'- R1 (approved) a b\n  <!-- ail id: R1 -->\n',
			),
		).toEqual([])
		expect(
			statementChanges(
				'f',
				'- R1 (approved) a\n  <!-- ail id: R1 -->\n',
				'- R1 (approved) b\n  <!-- ail id: R1 -->\n',
			)[0],
		).toMatchObject({ reworded: true })
	})
	it('E3: a use-case heading is a statement: removing or weakening it is listed', () => {
		const uc = (state: string) => `### UC1 (${state}) — Decide it (A1)\n<!-- ail id: UC1 -->\n`
		expect(statementChanges('f', uc('approved'), '')).toEqual([
			{ file: 'f', id: 'UC1', change: 'removed', from: 'approved' },
		])
		expect(statementChanges('f', uc('approved'), uc('assumed'))).toEqual([
			{ file: 'f', id: 'UC1', change: 'changed', from: 'approved', to: 'assumed', reworded: false },
		])
	})
	it('E3: a use case field bullet is listed by its use case and field', () => {
		const useCase = (text: string) => `### **UC1** (approved) — Keep a note\n\n- Success (approved) ${text}\n`
		expect(statementChanges('README.md', useCase('the note is kept.'), useCase('the note is deleted.'))).toEqual([
			{ file: 'README.md', id: 'UC1 Success', change: 'changed', from: 'approved', to: 'approved', reworded: true },
		])
	})
	it('E3: an annotation-only change is listed as changed with the same words; a record file is no spec', () => {
		const { root, put } = repo()
		put(
			'.agents/spec/stale/README.md',
			spec('lists them.').replace('<!-- ail id: R1 -->', '<!-- ail id: R1; sdd.from: Q1 O2 -->'),
		)
		put('.agents/spec/stale/changes.md', '# Changes\n\n## R1\n\nRecord.\n')
		const r = changes(root, 'stale')
		expect(r.statements).toEqual([
			{
				file: '.agents/spec/stale/README.md',
				id: 'R1',
				change: 'changed',
				from: 'approved',
				to: 'approved',
				reworded: false,
			},
		])
		expect(r.files.find((f) => f.path.endsWith('changes.md'))).toMatchObject({ kind: 'record', end: 'record' })
	})
	it('E3: a base older than the migration commit is compared from it, and the files changed before it are listed', () => {
		const { root, put, git } = repo()
		const base = git('rev-parse', 'HEAD').trim()
		put('src/stale/stale.ts', 'export const a = 2\n')
		put('.agents/spec/stale/README.md', `<!-- ail 1.0 -->\n\n${spec('lists them.')}`)
		git('add', '-A')
		git('commit', '-qm', 'the migration')
		const migration = git('rev-parse', 'HEAD').trim()
		put('.agents/spec/stale/README.md', `<!-- ail 1.0 -->\n\n${spec('lists them, reworded.')}`)
		const r = changes(root, 'stale', base)
		expect(r.statements.map((x) => [x.id, x.change, x.reworded])).toEqual([['R1', 'changed', true]])
		expect(r.predatesMigration).toEqual([
			{
				base,
				commit: migration,
				review: ['.agents/spec/stale/README.md', 'src/stale/stale.ts'],
				note: expect.stringContaining('predates the migration commit'),
			},
		])
		expect(changes(root, 'stale', migration).predatesMigration).toBeUndefined()
	})
	it('E4: the spec end, the code end, or both; a verdict record changes neither', () => {
		const { root, put } = repo()
		put('.agents/spec/stale/verdicts.md', 'x\n')
		expect(changes(root, 'stale')).toMatchObject({ ends: { spec: false, code: false }, both: false })
		put('src/stale/stale.ts', 'export const a = 3\n')
		expect(changes(root, 'stale')).toMatchObject({ ends: { spec: false, code: true }, both: false })
		put('.agents/spec/stale/README.md', spec('lists them oldest first.'))
		expect(changes(root, 'stale')).toMatchObject({ ends: { spec: true, code: true }, both: true })
		put('src/stale/stale.ts', 'export const a = 1\n')
		expect(changes(root, 'stale')).toMatchObject({ ends: { spec: true, code: false }, both: false })
	})
	it('E4: an annotation-only change and a record file change neither end', () => {
		const { root, put } = repo()
		put(
			'.agents/spec/stale/README.md',
			spec('lists them.').replace('<!-- ail id: R1 -->', '<!-- ail id: R1; sdd.why: a reason -->'),
		)
		put('.agents/spec/stale/changes.md', '# Changes\n\n## R1\n\nRecord.\n')
		put('src/stale/stale.changes.md', '# Changes\n')
		expect(changes(root, 'stale')).toMatchObject({ ends: { spec: false, code: false }, both: false })
	})
	it('E2: a record file sits beside its spec: a record beside a code spec is a record, and a stray one is no file of the feature', () => {
		const { root, put } = repo()
		put('src/stale/stale.spec.md', '# x\n')
		put('src/stale/stale.changes.md', '# Changes\n')
		put('src/stale/stray.changes.md', '# Changes\n')
		const r = changes(root, 'stale')
		expect(r.files.map((f) => [f.path, f.kind, f.end])).toEqual([
			['src/stale/stale.changes.md', 'record', 'record'],
			['src/stale/stale.spec.md', 'code-spec', 'code'],
		])
	})
	it('E2: the record of a deleted spec is judged against the revision it was deleted from, not the working tree', () => {
		const { root, put, git } = repo()
		put('src/stale/stale.spec.md', '# x\n')
		put('src/stale/stale.changes.md', '# Changes\n')
		put('.agents/spec/stale/changes.md', '# Changes\n')
		git('add', '-A')
		git('commit', '-qm', 'feat: records')
		rmSync(join(root, 'src/stale/stale.spec.md'))
		rmSync(join(root, 'src/stale/stale.changes.md'))
		rmSync(join(root, '.agents/spec/stale/README.md'))
		rmSync(join(root, '.agents/spec/stale/changes.md'))
		// a file the realization names stays with the feature; a record beside no spec would be a document
		const r = changes(root, 'stale', 'HEAD')
		const of = (path: string) => r.files.find((f) => f.path === path)
		expect(of('src/stale/stale.changes.md')).toMatchObject({ kind: 'record', end: 'record', status: 'deleted' })
		expect(of('.agents/spec/stale/changes.md')).toMatchObject({ kind: 'record', end: 'record', status: 'deleted' })
		expect(of('src/stale/stale.spec.md')).toMatchObject({ kind: 'code-spec', status: 'deleted' })
		expect(r.ends.spec).toBe(true)
	})
	it('E3: the files changed before the migration commit are classified against the revisions they were diffed between', () => {
		const { root, put, git } = repo()
		put('src/stale/old.spec.md', '# x\n')
		put('src/stale/old.changes.md', '# Changes\n')
		git('add', '-A')
		git('commit', '-qm', 'feat: old spec')
		const base = git('rev-parse', 'HEAD').trim()
		rmSync(join(root, 'src/stale/old.spec.md'))
		rmSync(join(root, 'src/stale/old.changes.md'))
		put('.agents/spec/stale/README.md', `<!-- ail 1.0 -->\n\n${spec('lists them.')}`)
		git('add', '-A')
		git('commit', '-qm', 'the migration')
		const r = changes(root, 'stale', base)
		expect(r.predatesMigration?.[0]?.review).toEqual([
			'.agents/spec/stale/README.md',
			'src/stale/old.changes.md',
			'src/stale/old.spec.md',
		])
	})
	it('E5: a changed file no edge stands on is unmatched and decides neither end; the criteria touched are listed', () => {
		const { root, put } = repo()
		put('src/other.ts', 'changed\n')
		put('src/stale/stale.ts', 'export const a = 4\n')
		const r = changes(root, 'stale')
		expect(r.unmatched).toEqual(['src/other.ts'])
		expect(r.files.map((f) => f.path)).toEqual(['src/stale/stale.ts'])
		expect(r.touches).toEqual(['stale#R1'])
		rmSync(join(root, '.agents/spec/stale/realization.md'))
		expect(changes(root, 'stale').unmatched).toEqual(['src/other.ts', 'src/stale/stale.ts'])
	})
	it('E6: the command prints JSON and writes nothing; an unknown revision is an error', () => {
		const { root, put, git } = repo()
		put('src/stale/stale.ts', 'export const a = 5\n')
		const before = git('status', '--porcelain')
		const out = execFileSync(process.execPath, [script, 'changes', 'stale'], { cwd: root, encoding: 'utf8' })
		expect(JSON.parse(out)).toMatchObject({ feature: 'stale', ends: { code: true } })
		expect(git('status', '--porcelain')).toBe(before)
		expect(() => changes(root, 'stale', 'nope')).toThrow('unknown revision: nope')
	})
})
