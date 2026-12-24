import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
	entryHeadings,
	entryKind,
	isRecordFile,
	isRecordPath,
	migrationCommit,
	predatesMigration,
	recordFileOf,
	recordSource,
	sectionHeading,
} from './record.js'

describe('the record of a spec (project-spec#R292)', () => {
	it('E1: the record file is changes.md beside a README.md or realization.md, and <name>.changes.md beside <name>.spec.md', () => {
		expect(recordFileOf('/a/.agents/spec/x/README.md')).toBe('/a/.agents/spec/x/changes.md')
		expect(recordFileOf('/a/.agents/spec/x/realization.md')).toBe('/a/.agents/spec/x/changes.md')
		expect(recordFileOf('/a/src/ids.spec.md')).toBe('/a/src/ids.changes.md')
		expect(recordFileOf('/a/src/ids.ts')).toBeUndefined()
		expect(isRecordFile('changes.md')).toBe(true)
		expect(isRecordFile('ids.changes.md')).toBe(true)
		expect(isRecordFile('ids.spec.md')).toBe(false)
		expect(recordSource('/a/ids.changes.md')).toBe('ids.spec.md')
	})
	describe('E4', () => {
		let root: string
		const put = (p: string) => {
			mkdirSync(dirname(join(root, p)), { recursive: true })
			writeFileSync(join(root, p), '# x\n')
		}
		beforeEach(() => {
			root = mkdtempSync(join(tmpdir(), 'record-path-'))
		})
		afterEach(() => rmSync(root, { recursive: true, force: true }))
		it('E4: a record file sits beside the spec it records, and a project document named changes.md is none', () => {
			for (const p of [
				'.agents/spec/f/README.md',
				'.agents/spec/f/changes.md',
				'.agents/spec/stray/changes.md',
				'.agents/specs/g/realization.md',
				'.agents/specs/g/changes.md',
				'src/a.spec.md',
				'src/a.changes.md',
				'src/b.changes.md',
				'docs/README.md',
				'docs/changes.md',
			])
				put(p)
			expect(isRecordPath(root, '.agents/spec/f/changes.md')).toBe(true)
			expect(isRecordPath(root, '.agents/specs/g/changes.md')).toBe(true)
			expect(isRecordPath(root, 'src/a.changes.md')).toBe(true)
			expect(isRecordPath(root, 'docs/changes.md')).toBe(false)
			expect(isRecordPath(root, '.agents/spec/stray/changes.md')).toBe(false)
			expect(isRecordPath(root, 'src/b.changes.md')).toBe(false)
			expect(isRecordPath(root, 'src/a.ts')).toBe(false)
		})
		it('E4: a path from history is judged against the files of its own revision', () => {
			const there = new Set(['.agents/spec/f/README.md', 'src/a.spec.md'])
			const has = (p: string) => there.has(p)
			expect(isRecordPath(root, '.agents/spec/f/changes.md', has)).toBe(true)
			expect(isRecordPath(root, 'src/a.changes.md', has)).toBe(true)
			expect(isRecordPath(root, 'src/b.changes.md', has)).toBe(false)
			expect(isRecordPath(root, 'src/a.changes.md', () => false)).toBe(false)
		})
	})
	it('E2: a heading names a statement, a use case, or a section', () => {
		expect(entryKind('R1')).toEqual({ kind: 'statement', id: 'R1' })
		expect(entryKind('UC2')).toEqual({ kind: 'use-case', id: 'UC2' })
		expect(entryKind('Section: Goals and intent')).toEqual({ kind: 'section', title: 'Goals and intent' })
		expect(sectionHeading(' Goals ')).toBe('Section: Goals')
		expect(entryHeadings('# Changes\n\n## R1\n\ntext\n\n### note\n\n## Section: Goals\n')).toEqual([
			'R1',
			'Section: Goals',
		])
	})
})

describe('the migration commit (project-spec#R283)', () => {
	let root: string
	const put = (path: string, text: string) => {
		mkdirSync(dirname(join(root, path)), { recursive: true })
		writeFileSync(join(root, path), text)
	}
	const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
	const commit = (msg: string) => {
		git('add', '-A')
		git('commit', '-q', '-m', msg)
		return git('rev-parse', 'HEAD')
	}
	beforeEach(() => {
		root = mkdtempSync(join(tmpdir(), 'record-'))
		git('init', '-q')
		git('config', 'user.email', 'a@b.c')
		git('config', 'user.name', 'a')
	})
	afterEach(() => rmSync(root, { recursive: true, force: true }))
	it('E3: the migration commit is the first commit with the opt-in before the first heading, and a revision predates it unless it holds it', () => {
		put('a.spec.md', '# A\n\n- E1 (assumed, x) a.\n')
		const before = commit('old form')
		expect(migrationCommit(root)).toBeUndefined()
		expect(predatesMigration(root, before)).toBeUndefined()
		put('a.spec.md', '<!-- ail 1.0 -->\n\n# A\n\n- E1 (assumed) a.\n  <!-- ail id: E1 -->\n')
		const migration = commit('migrate')
		expect(migrationCommit(root)).toBe(migration)
		expect(predatesMigration(root, before)).toEqual({ commit: migration, predates: true })
		expect(predatesMigration(root, migration)).toEqual({ commit: migration, predates: false })
	})
	it('E3: eval and test fixtures, and prose that only mentions the string, are not the migration commit', () => {
		// one commit holds a fixture and an eval spec opted in, a spec whose comment sits after front matter (no opt-in),
		// and prose that mentions the line
		const opted = '<!-- ail 1.0 -->\n\n# A\n'
		put('src/__fixtures__/x.spec.md', opted)
		put('evals/files/y.spec.md', opted)
		put('skills/s/evals/z.spec.md', opted)
		put('a.spec.md', '---\nimplements: x\n---\n<!-- ail 1.0 -->\n\n# A\n')
		put('b.spec.md', '# B\n\nThe line `<!-- ail 1.0 -->` opts a file in.\n')
		commit('fixtures, prose, and a comment after front matter')
		expect(migrationCommit(root)).toBeUndefined()
		put('c.spec.md', opted)
		const migration = commit('the migration')
		expect(migrationCommit(root)).toBe(migration)
	})
	it('E3: the key in front matter is the opt-in of a file with front matter, and the comment there is not', () => {
		put('a.spec.md', '---\nimplements: x\n---\n<!-- ail 1.0 -->\n\n# A\n\n- E1 (assumed) a.\n  <!-- ail id: E1 -->\n')
		commit('comment after front matter')
		expect(migrationCommit(root)).toBeUndefined()
		put(
			'a.spec.md',
			'---\nimplements: x\nmetadata:\n  ail: 1.0\n---\n# A\n\n- E1 (assumed) a.\n  <!-- ail id: E1 -->\n',
		)
		commit('a number')
		expect(migrationCommit(root)).toBeUndefined()
		put(
			'a.spec.md',
			'---\nimplements: x\nmetadata:\n  ail: "1.0"\n---\n# A\n\n- E1 (assumed) a.\n  <!-- ail id: E1 -->\n',
		)
		const migration = commit('the key')
		expect(migrationCommit(root)).toBe(migration)
	})
	it('E3: only the spec set under the folder passed is read, and a spec of .agents/specs is not one the migration rewrites', () => {
		const opted = '<!-- ail 1.0 -->\n\n# A\n'
		put('.agents/specs/x/README.md', opted)
		commit('a folder the migration does not rewrite')
		expect(migrationCommit(root)).toBeUndefined()
		put('one/a.spec.md', opted)
		const first = commit('the first set')
		put('two/b.spec.md', opted)
		const second = commit('the second set')
		expect(migrationCommit(root)).toBe(first)
		expect(migrationCommit(join(root, 'one'))).toBe(first)
		expect(migrationCommit(join(root, 'two'))).toBe(second)
		expect(predatesMigration(join(root, 'two'), first)).toEqual({ commit: second, predates: true })
	})
	it('E3: the key is found in the other forms front matter holds it', () => {
		put('a.spec.md', "---\nmetadata: {ail: '1.0'}\n---\n# A\n\n- E1 (assumed) a.\n  <!-- ail id: E1 -->\n")
		const migration = commit('flow map')
		expect(migrationCommit(root)).toBe(migration)
		put('a.spec.md', "---\nmetadata:\n  ail: '1.0' # opted in\n---\n# A\n\n- E1 (assumed) a.\n  <!-- ail id: E1 -->\n")
		commit('single quotes')
		expect(migrationCommit(root)).toBe(migration)
	})
})
