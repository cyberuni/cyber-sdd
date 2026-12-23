import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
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

/** A repository with one empty commit a message, made by one git process, since many are made here. */
function repo(messages: string[]): string {
	const root = makeTemp('revisions-')
	execFileSync('git', ['init', '-q', '-b', 'main', root])
	const commits = messages.map(
		(m, i) => `commit refs/heads/main\ncommitter t <t@t> ${1e9 + i} +0000\ndata ${Buffer.byteLength(m)}\n${m}\n`,
	)
	execFileSync('git', ['-C', root, 'fast-import', '--quiet'], { input: commits.join('\n') })
	return root
}

const RETHINK =
	'fix(stale): rethink R1 for "lists the oldest first"\n\nAssumption: the order is lost in the sort\n\nShowed: the input is already reversed'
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
	it('E3: stop is false below four revisions and true from four, a rethink or not', () => {
		const input = { criterion: 'R1', check: 'lists the oldest first' }
		expect(revisions(repo(['feat: x']), input)).toMatchObject({ count: 0, limit: 4, stop: false })
		expect(revisions(repo([R1(1), R1(2), RETHINK, R1(3)]), input)).toMatchObject({ count: 3, stop: false })
		expect(revisions(repo([R1(1), R1(2), RETHINK, R1(3), R1(4)]), input)).toMatchObject({ count: 4, stop: true })
		expect(revisions(repo([R1(1), R1(2), R1(3), R1(4)]), input)).toMatchObject({ stop: true, rethinkDue: false })
	})
	it('E5: a judge finding counts to the same limit', () => {
		const J = (n: number) => `fix(stale): revise skills/stale/stale.spec.md for "SHP-3" (revision ${n})`
		const input = { criterion: 'skills/stale/stale.spec.md', check: 'SHP-3', kind: 'judge' as const }
		expect(revisions(repo([J(1), J(2), J(3)]), input)).toMatchObject({ kind: 'judge', limit: 4, stop: false })
		expect(revisions(repo([J(1), J(2), J(3), J(4)]), input)).toMatchObject({ count: 4, stop: true })
	})
	it('E6: after two revisions the third waits for a rethink committed since, with both of its lines', () => {
		const input = { criterion: 'R1', check: 'lists the oldest first', feature: 'stale' }
		const due = (...subjects: string[]) => revisions(repo(subjects), input).rethinkDue
		expect(due(R1(1))).toBe(false)
		expect(due(R1(1), R1(2))).toBe(true)
		expect(due(R1(1), RETHINK, R1(2))).toBe(true)
		expect(due(R1(1), R1(2), RETHINK.replace(/Showed:.*/s, ''))).toBe(true)
		expect(due(R1(1), R1(2), RETHINK.replace('rethink R1', 'rethink R2'))).toBe(true)
		expect(due(R1(1), R1(2), RETHINK.replace('(stale)', '(other)'))).toBe(true)
		expect(due(R1(1), R1(2), R1(3))).toBe(true)
		expect(due(R1(1), R1(2), RETHINK, R1(3))).toBe(false)
		expect(revisions(repo([R1(1), R1(2), RETHINK]), input)).toMatchObject({
			rethinkDue: false,
			note: { assumption: 'the order is lost in the sort', showed: 'the input is already reversed' },
		})
	})
	it("E7: the Council's word to keep going starts a new count of the same failure", () => {
		const input = { criterion: 'R1', check: 'lists the oldest first', feature: 'stale' }
		const four = [R1(1), R1(2), RETHINK, R1(3), R1(4)]
		const go = 'fix(stale): keep going on R1 for "lists the oldest first"'
		const counted = (...subjects: string[]) => revisions(repo([...four, ...subjects]), input)
		expect(counted()).toMatchObject({ count: 4, stop: true })
		expect(counted(go)).toMatchObject({ count: 4, stop: true })
		expect(counted(`${go}\n\nCouncil: #9 Q50`)).toMatchObject({ count: 0, stop: false, rethinkDue: false })
		expect(counted(`${go}\n\nCouncil: #9 Q50`, R1(1), R1(2))).toMatchObject({ count: 2, rethinkDue: true })
	})
	it('E5: the command takes --kind judge, and refuses another kind', () => {
		const root = repo(['fix(stale): revise R1 for "SHP-3" (revision 1)'])
		const run = (...kind: string[]) =>
			execFileSync(process.execPath, [script, 'revisions', '--criterion', 'R1', '--check', 'SHP-3', ...kind], {
				cwd: root,
				encoding: 'utf8',
			})
		expect(JSON.parse(run('--kind', 'judge'))).toMatchObject({ kind: 'judge', count: 1, limit: 4, stop: false })
		expect(() => run('--kind', 'other')).toThrow()
	})
	it('E4: the command prints JSON and writes nothing, and E6: it fails while the rethink is due', () => {
		const run = (root: string) =>
			spawnSync(process.execPath, [script, 'revisions', '--criterion', 'R1', '--check', 'lists the oldest first'], {
				cwd: root,
				encoding: 'utf8',
			})
		const root = repo([R1(1), R1(2)])
		const refused = run(root)
		expect(refused.status).toBe(1)
		expect(JSON.parse(refused.stdout)).toMatchObject({
			count: 2,
			rethinkDue: true,
			next: expect.stringMatching(/^refused/),
		})
		expect(execFileSync('git', ['-C', root, 'status', '--porcelain'], { encoding: 'utf8' })).toBe('')
		const allowed = run(repo([R1(1), R1(2), RETHINK]))
		expect(allowed.status).toBe(0)
		expect(JSON.parse(allowed.stdout)).toMatchObject({ count: 2, stop: false })
	})
})
