import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { findLeftovers, kindOf } from './leftovers.js'

const script = resolve(import.meta.dirname, '../../skills/implement-workflow/scripts/rules.mjs')

function project(files: Record<string, string>): string {
	const root = makeTemp('leftovers-')
	execFileSync('git', ['-C', root, 'init', '-q'])
	for (const [path, text] of Object.entries(files)) {
		mkdirSync(join(root, dirname(path)), { recursive: true })
		writeFileSync(join(root, path), text)
	}
	execFileSync('git', ['-C', root, 'add', '-A'])
	return root
}

const hits = (
	root: string,
	...more: Parameters<typeof findLeftovers> extends [string, string, ...infer R] ? R : never
) => findLeftovers(root, 'archive', ...more).leftovers.map((l) => `${l.kind}:${l.match}:${l.file}:${l.line}`)

describe('what still refers to a deleted feature', () => {
	it('E1: finds the name and the removed files in specs, code, tests, realizations, and verdict records', () => {
		const root = project({
			'.agents/spec/log/README.md': 'a\nuses archive#R1\n',
			'.agents/spec/log/realization.md':
				'---\nmetadata:\n  ail.implements.spec: ./README.md\n---\n## R1\n\n- **R1.1** (induced) Council -> archive: x\n',
			'.agents/spec/log/verdicts.md': '| archive#R1 | holds |\n',
			'src/log.ts': "import './old/zip.js'\n",
			'src/log.test.ts': 'archive is gone\n',
			'src/clean.ts': 'nothing\n',
		})
		expect(hits(root)).toEqual([
			'spec:citation:.agents/spec/log/README.md:2',
			'realization:name:.agents/spec/log/realization.md:7',
			'verdict:citation:.agents/spec/log/verdicts.md:1',
			'test:name:src/log.test.ts:1',
		])
		expect(hits(root, ['src/old/zip.ts'])).toContain('code:file:src/log.ts:1')
	})
	it('E2: a file kind comes from its name and place', () => {
		expect(
			[
				'a/realization.md',
				'a/verdicts.md',
				'a/b.verdicts.md',
				'x/evals/e.yaml',
				'x/a.test.ts',
				'x/a.spec.ts',
				'a.feature',
			].map(kindOf),
		).toEqual(['realization', 'verdict', 'verdict', 'test', 'test', 'test', 'test'])
		expect(['.agents/spec/f/README.md', 'a.spec.md', 'docs/a.md', 'src/a.ts'].map(kindOf)).toEqual([
			'spec',
			'spec',
			'document',
			'code',
		])
		const root = project({
			'.agents/spec/other/changes.md': '## R1\n\nRecord before 2026-12-18: (directed, from archive R3)\n',
			'.agents/spec/other/README.md': '# Other\n',
			'src/other.changes.md': '## E1\n\narchive\n',
			'src/other.spec.md': '# Other\n',
		})
		expect(hits(root)).toEqual([])
		// the spec folder is `.agents/spec/` or `.agents/specs/`, for the kind and for the record beside it
		expect(['.agents/specs/f/README.md', '.agents/spec/f/README.md'].map(kindOf)).toEqual(['spec', 'spec'])
		const plural = project({
			'.agents/specs/other/changes.md': '## R1\n\nRecord before 2026-12-18: (directed, from archive R3)\n',
			'.agents/specs/other/README.md': '# Other\n',
		})
		expect(hits(plural)).toEqual([])
		// a project document named changes.md, with no spec beside it, is read
		const doc = project({ 'docs/changes.md': 'archive\n' })
		expect(hits(doc).length).toBe(1)
	})
	it('E3: a kind not asked for is not read, and nothing of it is printed, not even a path', () => {
		const root = project({
			'.agents/spec/log/realization.md': 'archive\n',
			'.agents/spec/archive/realization.md': 'x\n',
			'src/log.ts': 'archive\n',
		})
		const r = findLeftovers(root, 'archive', [], ['spec', 'code', 'test', 'document'])
		expect(r.leftovers.map((l) => l.file)).toEqual(['src/log.ts'])
		expect(r.stillExists).toEqual([])
		const only = findLeftovers(root, 'archive', [], ['realization'])
		expect(only.leftovers.map((l) => l.file)).toEqual(['.agents/spec/log/realization.md'])
		expect(only.stillExists.map((s) => s.file)).toEqual(['.agents/spec/archive/realization.md'])
		const bad = spawnCli(root, '--in', 'code,stuff')
		expect(bad.status).toBe(2)
	})
	it('E4: a line is reported once, as a citation, the folder, a removed path, or the name', () => {
		const root = project({
			'a.md':
				'archive#R2 and archive\n.agents/spec/archive/x\nsrc/old.ts\nthe archive here\nunarchive archive-log archive_2\n',
		})
		expect(hits(root, ['src/old.ts'])).toEqual([
			'document:citation:a.md:1',
			'document:folder:a.md:2',
			'document:file:a.md:3',
			'document:name:a.md:4',
		])
	})
	it('E5: the feature spec folder and a removed file still there are reported as still existing', () => {
		const root = project({ '.agents/spec/archive/README.md': 'x\n', 'src/old.ts': 'x\n', 'src/keep.ts': 'x\n' })
		const r = findLeftovers(root, 'archive', ['src/old.ts'])
		expect(r.stillExists.map((s) => s.file)).toEqual(['.agents/spec/archive/README.md', 'src/old.ts'])
		expect(r.clean).toBe(false)
		const marked = project({
			'.agents/spec/archive/README.md': '---\nmetadata:\n  ail: "1.0"\n  sdd:\n    removing: "gone"\n---\n\n# X\n',
		})
		const asked = findLeftovers(marked, 'archive', [], ['spec', 'code', 'test', 'document'])
		expect(asked.stillExists).toEqual([{ kind: 'spec', file: '.agents/spec/archive/README.md' }])
	})
	it('E6: nothing remaining exits 0 as clean; anything remaining exits 1 with all of it', () => {
		const clean = spawnCli(project({ 'src/a.ts': 'x\n' }))
		expect(clean.status).toBe(0)
		expect(JSON.parse(clean.stdout)).toMatchObject({ clean: true, count: 0 })
		const left = spawnCli(project({ 'src/a.ts': 'archive\n', 'src/b.ts': 'archive#R1\n' }))
		expect(left.status).toBe(1)
		expect(JSON.parse(left.stdout)).toMatchObject({ clean: false, count: 2 })
	})
	it('E7: changesets, changelogs, deleted-but-indexed files, and large or binary files are not read', () => {
		const root = project({
			'.changeset/x.md': 'archive\n',
			'CHANGELOG.md': 'archive\n',
			'src/gone.ts': 'archive\n',
			'src/bin.dat': 'archive\0',
			'src/big.txt': `archive\n${'x'.repeat(1_000_001)}`,
		})
		rmSync(join(root, 'src/gone.ts'))
		expect(hits(root)).toEqual([])
	})
	it('E9: the registry is not read, so the retired IDs of a removed spec are no leftover', () => {
		const root = project({
			'.agents/spec/registry.json': '".agents/spec/archive/README.md": { "retired": ["archive#R1"] }\n',
			'pkg/.agents/spec/registry.json': '".agents/spec/archive/README.md": {}\n',
		})
		expect(findLeftovers(root, 'archive')).toMatchObject({ leftovers: [], stillExists: [] })
	})
	it('E8: an untracked file that is not ignored is searched, an ignored one is not', () => {
		const root = project({ '.gitignore': 'ignored.txt\n' })
		writeFileSync(join(root, 'new.txt'), 'archive\n')
		writeFileSync(join(root, 'ignored.txt'), 'archive\n')
		expect(hits(root)).toEqual(['code:name:new.txt:1'])
	})
})

import { spawnSync } from 'node:child_process'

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

function spawnCli(root: string, ...args: string[]) {
	return spawnSync(process.execPath, [script, 'leftovers', 'archive', ...args], { cwd: root, encoding: 'utf8' })
}
