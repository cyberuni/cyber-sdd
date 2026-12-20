import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { revisionOf, revisions } from './revisions.js'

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

const script = resolve(import.meta.dirname, '../../skills/implement-workflow/scripts/rules.mjs')

function repo(subjects: string[]): string {
	const root = makeTemp('revisions-')
	const git = (...a: string[]) =>
		execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { stdio: 'ignore' })
	git('init', '-q')
	subjects.forEach((s, i) => {
		writeFileSync(join(root, 'f.txt'), String(i))
		git('add', '-A')
		git('commit', '-qm', s)
	})
	return root
}

const R1 = (n: number) => `fix(stale): revise R1 for "lists the oldest first" (revision ${n})`

describe('the revisions of a failure', () => {
	it('E1: counts the commits that name the criterion, the check, and a number, and lists them', () => {
		const root = repo(['feat(stale): add', R1(1), 'chore: x', R1(2)])
		const r = revisions(root, { criterion: 'R1', check: 'lists the oldest first' })
		expect(r.count).toBe(2)
		expect(r.commits.map((c) => [c.subject, c.revision])).toEqual([
			[R1(2), 2],
			[R1(1), 1],
		])
		expect(r.commits[0]?.hash).toMatch(/^[0-9a-f]{40}$/)
	})
	it('E2: another criterion, another check, or another scope is not counted; a missing number counts as null', () => {
		const root = repo([
			R1(1),
			'fix(stale): revise R10 for "lists the oldest first" (revision 1)',
			'fix(stale): revise R1 for "another check" (revision 1)',
			'fix(other): revise R1 for "lists the oldest first" (revision 1)',
			'fix(stale): revise R1 for "lists the oldest first"',
		])
		const all = revisions(root, { criterion: 'R1', check: 'lists the oldest first' })
		expect(all.commits.map((c) => c.revision)).toEqual([null, 1, 1])
		const scoped = revisions(root, { criterion: 'R1', check: 'lists the oldest first', feature: 'stale' })
		expect(scoped.commits.map((c) => c.revision)).toEqual([null, 1])
		expect(revisionOf('feat: x', 'R1', 'c')).toBeUndefined()
	})
	it('E3: stop is false below two revisions and true from two', () => {
		const one = repo([R1(1)])
		expect(revisions(one, { criterion: 'R1', check: 'lists the oldest first' })).toMatchObject({
			count: 1,
			stop: false,
		})
		const none = repo(['feat: x'])
		expect(revisions(none, { criterion: 'R1', check: 'lists the oldest first' })).toMatchObject({
			count: 0,
			stop: false,
		})
		const two = repo([R1(1), R1(2)])
		expect(revisions(two, { criterion: 'R1', check: 'lists the oldest first' })).toMatchObject({ count: 2, stop: true })
	})
	it('E5: a judge finding stops at three rounds, a test failure still at two', () => {
		const J = (n: number) => `fix(stale): revise skills/stale/stale.spec.md for "SHP-3" (revision ${n})`
		const input = { criterion: 'skills/stale/stale.spec.md', check: 'SHP-3', kind: 'judge' as const }
		expect(revisions(repo([J(1), J(2)]), input)).toMatchObject({ kind: 'judge', limit: 3, count: 2, stop: false })
		expect(revisions(repo([J(1), J(2), J(3)]), input)).toMatchObject({ count: 3, stop: true })
		expect(revisions(repo([J(1), J(2)]), { ...input, kind: 'test' })).toMatchObject({
			kind: 'test',
			limit: 2,
			stop: true,
		})
		expect(revisions(repo([J(1), J(2)]), { criterion: input.criterion, check: input.check })).toMatchObject({
			limit: 2,
		})
	})
	it('E5: the command takes --kind judge, and refuses another kind', () => {
		const root = repo([
			'fix(stale): revise R1 for "SHP-3" (revision 1)',
			'fix(stale): revise R1 for "SHP-3" (revision 2)',
		])
		const run = (...kind: string[]) =>
			execFileSync(process.execPath, [script, 'revisions', '--criterion', 'R1', '--check', 'SHP-3', ...kind], {
				cwd: root,
				encoding: 'utf8',
			})
		expect(JSON.parse(run('--kind', 'judge'))).toMatchObject({ count: 2, limit: 3, stop: false })
		expect(() => run('--kind', 'other')).toThrow()
	})
	it('E4: the command prints JSON and writes nothing', () => {
		const root = repo([R1(1), R1(2)])
		const before = execFileSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8' })
		const out = execFileSync(
			process.execPath,
			[script, 'revisions', '--criterion', 'R1', '--check', 'lists the oldest first'],
			{ cwd: root, encoding: 'utf8' },
		)
		expect(JSON.parse(out)).toMatchObject({ count: 2, stop: true })
		expect(execFileSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8' })).toBe(before)
	})
})
