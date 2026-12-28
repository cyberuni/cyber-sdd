import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
	entryHeadings,
	entryKind,
	isRecordFile,
	isRecordPath,
	recordFileOf,
	recordSource,
	sectionHeading,
} from './record.js'

describe('the record of a spec (project-spec#R292)', () => {
	it('E1: the record file is changes.md beside a README.md or realization.md, <name>.changes.md beside <name>.spec.md, and architecture.changes.md beside architecture.md', () => {
		expect(recordFileOf('/a/.agents/spec/x/README.md')).toBe('/a/.agents/spec/x/changes.md')
		expect(recordFileOf('/a/.agents/spec/x/realization.md')).toBe('/a/.agents/spec/x/changes.md')
		expect(recordFileOf('/a/src/ids.spec.md')).toBe('/a/src/ids.changes.md')
		expect(recordFileOf('/a/src/ids.ts')).toBeUndefined()
		expect(recordFileOf('/a/.agents/spec/architecture.md')).toBe('/a/.agents/spec/architecture.changes.md')
		expect(recordFileOf('/a/.agents/spec/notes.md')).toBeUndefined()
		expect(recordSource('/a/.agents/spec/architecture.changes.md')).toBe('architecture.md')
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
				'.agents/spec/f/architecture.md',
				'.agents/spec/f/architecture.changes.md',
				'.agents/spec/architecture.changes.md',
				'docs/architecture.md',
				'docs/architecture.changes.md',
				'docs/README.md',
				'docs/changes.md',
			])
				put(p)
			expect(isRecordPath(root, '.agents/spec/f/changes.md')).toBe(true)
			expect(isRecordPath(root, '.agents/specs/g/changes.md')).toBe(true)
			expect(isRecordPath(root, 'src/a.changes.md')).toBe(true)
			expect(isRecordPath(root, '.agents/spec/f/architecture.changes.md')).toBe(true)
			expect(isRecordPath(root, '.agents/spec/architecture.changes.md')).toBe(false)
			expect(isRecordPath(root, 'docs/architecture.changes.md')).toBe(false)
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
