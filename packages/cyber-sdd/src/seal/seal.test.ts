import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { checkSeal, SealError, seal } from './seal.js'

const tempDirs: string[] = []
afterAll(() => {
	for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true })
})

const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()

/** A repository with a project folder holding two sealed, committed test files. */
function sealed(sub = '') {
	const repo = mkdtempSync(join(tmpdir(), 'seal-'))
	tempDirs.push(repo)
	const root = join(repo, sub)
	mkdirSync(join(root, 'test'), { recursive: true })
	writeFileSync(join(root, 'test/a.test.ts'), 'a\n')
	writeFileSync(join(root, 'test/b.test.ts'), 'b\n')
	seal(root, 'f', ['test/b.test.ts', 'test/a.test.ts'])
	git(repo, 'init', '-q')
	const commit = () => {
		git(repo, 'add', '-A')
		git(repo, '-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'c')
		return git(repo, 'rev-parse', 'HEAD')
	}
	return { root, commit, seal: commit() }
}

describe('the seal of judged tests', () => {
	it('E1: the manifest lists each file once, relative and sorted', () => {
		const { root } = sealed()
		expect(seal(root, 'f', ['test/b.test.ts', 'test/a.test.ts', './test/a.test.ts']).files).toEqual([
			'test/a.test.ts',
			'test/b.test.ts',
		])
	})
	it('E2: no file, a missing file, or a file outside the project is refused', () => {
		const { root } = sealed()
		expect(() => seal(root, 'f', [])).toThrow(SealError)
		expect(() => seal(root, 'f', ['test/none.ts'])).toThrow(SealError)
		expect(() => seal(root, 'f', ['../x.ts'])).toThrow(SealError)
	})
	it('E3: untouched files are intact', () => {
		const s = sealed()
		expect(checkSeal(s.root, 'f', s.seal)).toMatchObject({ intact: true, changed: [], missing: [] })
	})
	it('E4: a changed file and a removed one are named, committed or not', () => {
		const s = sealed()
		writeFileSync(join(s.root, 'test/a.test.ts'), 'weaker\n')
		rmSync(join(s.root, 'test/b.test.ts'))
		const want = { intact: false, changed: ['test/a.test.ts'], missing: ['test/b.test.ts'] }
		expect(checkSeal(s.root, 'f', s.seal)).toMatchObject(want)
		s.commit()
		expect(checkSeal(s.root, 'f', s.seal)).toMatchObject(want)
	})
	it('E5: rewriting the manifest does not drop a file from the check', () => {
		const s = sealed()
		writeFileSync(join(s.root, 'test/b.test.ts'), 'weaker\n')
		seal(s.root, 'f', ['test/a.test.ts'])
		s.commit()
		expect(checkSeal(s.root, 'f', s.seal).changed).toEqual(['test/b.test.ts'])
	})
	it('E6: a commit with no manifest is no seal', () => {
		const s = sealed()
		expect(() => checkSeal(s.root, 'other', s.seal)).toThrow(SealError)
		expect(() => checkSeal(s.root, 'f', 'deadbeef')).toThrow(SealError)
	})
	it('E3: works for a project below the repository root', () => {
		const s = sealed('packages/p')
		expect(checkSeal(s.root, 'f', s.seal).intact).toBe(true)
	})
	it('E7: the script exits nonzero when a sealed file changed', () => {
		const s = sealed()
		const script = resolve(import.meta.dirname, '../../skills/implement-workflow/scripts/rules.mjs')
		const run = () =>
			spawnSync(process.execPath, [script, 'check-seal', 'f', '--seal', s.seal, '--root', s.root], {
				encoding: 'utf8',
			})
		expect(run().status).toBe(0)
		writeFileSync(join(s.root, 'test/a.test.ts'), 'weaker\n')
		const failed = run()
		expect(failed.status).toBe(1)
		expect(failed.stdout).toContain('test/a.test.ts')
	})
})
