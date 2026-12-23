import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { checkedOutElsewhere, saveFacts, uncommittedOf } from './save-facts.js'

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

const spec = `# Stale

Purpose. (approved)

## Criteria

- R1 (approved) lists them.
  <!-- ail id: R1 -->
- R2 (directed) second.
  <!-- ail id: R2 -->
- R3 (induced) third.
  <!-- ail id: R3; sdd.from: R1 -->
- R4 (assumed) fourth.
  <!-- ail id: R4 -->
- R5 (tentative) fifth.
  <!-- ail id: R5 -->
`
const realization = `---
metadata:
  ail.implements.spec: ./README.md
---
# Realization: stale

## R1

- R1.1 (induced) Council -> script \`src/stale\`: [stale UC1](../../../src/stale/stale.spec.md#uc1). Tests: vitest tests \`src/stale/stale.test.ts#E1\`.
  <!-- ail id: R1.1; sdd.from: src/stale/stale.ts stale -->
`
const record = `# Verdicts: stale

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |
| R1 | known-issue | marked by the Council | 2026-12-01 | abc | not wired in yet | - |
`

function repo(withSpec = true) {
	const root = makeTemp('save-facts-')
	const put = (path: string, text: string) => {
		mkdirSync(dirname(join(root, path)), { recursive: true })
		writeFileSync(join(root, path), text)
	}
	const git = (...a: string[]) =>
		execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' })
	git('init', '-q', '-b', 'work')
	if (withSpec) {
		put('.agents/spec/stale/README.md', spec)
		put('.agents/spec/stale/realization.md', realization)
		put('.agents/spec/stale/verdicts.md', record)
		put('src/stale/stale.spec.md', '# x\n')
		put('src/stale/verdicts.md', record.replace('R1', 'E2'))
	}
	put('a.txt', '1\n')
	git('add', '-A')
	git('commit', '-qm', 'feat(stale): add')
	return { root, put, git }
}

describe('the facts of a save and a resume', () => {
	it('E1: the branch and HEAD; a detached HEAD has no branch', () => {
		const { root, git } = repo()
		const r = saveFacts(root, 'stale')
		expect(r.branch).toBe('work')
		expect(r.head).toEqual({ hash: git('rev-parse', 'HEAD').trim(), subject: 'feat(stale): add' })
		git('checkout', '-q', '--detach')
		expect(saveFacts(root, 'stale').branch).toBeNull()
	})
	it('E2: each uncommitted file is staged, unstaged, or untracked; none is a count of 0', () => {
		const { root, put, git } = repo()
		expect(saveFacts(root, 'stale').uncommitted).toEqual({ count: 0, files: [] })
		put('a.txt', '2\n')
		put('b.txt', 'new\n')
		put('c.txt', 'new\n')
		git('add', 'c.txt')
		put('d.txt', 'x\n')
		git('add', 'd.txt')
		put('d.txt', 'y\n')
		const r = saveFacts(root, 'stale').uncommitted
		expect(r.count).toBe(4)
		expect(r.files).toEqual([
			{ path: 'a.txt', status: 'unstaged' },
			{ path: 'c.txt', status: 'staged' },
			{ path: 'd.txt', status: 'staged and unstaged' },
			{ path: 'b.txt', status: 'untracked' },
		])
		expect(uncommittedOf('R  new.txt\0old.txt\0 M x.txt\0')).toEqual([
			{ path: 'new.txt', status: 'staged' },
			{ path: 'x.txt', status: 'unstaged' },
		])
	})
	it('E3: the commits the upstream lacks; no upstream, or a detached HEAD, is null and none', () => {
		const { root, put, git } = repo()
		expect(saveFacts(root, 'stale').unpushed).toEqual({ upstream: null, count: 0, commits: [] })
		const remote = makeTemp('save-facts-remote-')
		execFileSync('git', ['init', '-q', '--bare', remote])
		git('remote', 'add', 'origin', remote)
		git('push', '-q', '-u', 'origin', 'work')
		expect(saveFacts(root, 'stale').unpushed).toMatchObject({ upstream: 'origin/work', count: 0 })
		put('a.txt', '3\n')
		git('commit', '-qam', 'fix: local')
		const r = saveFacts(root, 'stale').unpushed
		expect(r.count).toBe(1)
		expect(r.commits[0]?.subject).toBe('fix: local')
		git('checkout', '-q', '--detach')
		expect(saveFacts(root, 'stale').unpushed).toEqual({ upstream: null, count: 0, commits: [] })
	})
	it('E4: the other checkouts that have the branch checked out, not this one', () => {
		const { root, git } = repo()
		const other = join(realpathSync(makeTemp('save-facts-wt-')), 'wt')
		git('worktree', 'add', '-q', '-b', 'side', other)
		expect(saveFacts(root, 'stale', 'side').checkedOutElsewhere).toEqual({ branch: 'side', paths: [other] })
		expect(saveFacts(root, 'stale').checkedOutElsewhere).toEqual({ branch: 'work', paths: [] })
		const text = 'worktree /a\nHEAD x\nbranch refs/heads/work\n\nworktree /b\nHEAD y\nbranch refs/heads/work\n'
		expect(checkedOutElsewhere(text, 'work', '/a')).toEqual(['/b'])
	})
	it('E5: the project spec statements by settled (approved, directed) and unsettled (tentative, induced, assumed)', () => {
		const { root } = repo()
		const r = saveFacts(root, 'stale')
		expect(r.spec).toBe('.agents/spec/stale/README.md')
		expect(r.settled).toEqual([
			{ id: 'R1', state: 'approved' },
			{ id: 'R2', state: 'directed' },
		])
		expect(r.unsettled).toEqual([
			{ id: 'R3', state: 'induced' },
			{ id: 'R4', state: 'assumed' },
			{ id: 'R5', state: 'tentative' },
		])
	})
	it('E5: a project spec named spec.md is read as one named README.md is', () => {
		const { root, git } = repo()
		git('mv', '.agents/spec/stale/README.md', '.agents/spec/stale/spec.md')
		const r = saveFacts(root, 'stale')
		expect(r.spec).toBe('.agents/spec/stale/spec.md')
		expect(r.settled.map((s) => s.id)).toEqual(['R1', 'R2'])
	})
	it('E6: the known issues of the spec folder and of the code spec folders the realization cites', () => {
		const { root } = repo()
		const r = saveFacts(root, 'stale').knownIssues
		expect(r.paths).toEqual(['.agents/spec/stale', 'src/stale'])
		expect(r.knownIssues.map((k) => [k.file, k.criterion, k.reason])).toEqual([
			['.agents/spec/stale/verdicts.md', 'R1', 'not wired in yet'],
			['src/stale/verdicts.md', 'E2', 'not wired in yet'],
		])
	})
	it('E5: a use case heading and field bullet with a state are listed among the statements', () => {
		const { root, put } = repo()
		put(
			'.agents/spec/stale/README.md',
			`${spec}\n## Use cases\n\n### **UC1** (assumed) — Keep a note (A1)\n<!-- ail -->\n\n- Success (approved) the note is kept.\n  <!-- ail -->\n- Inputs (induced) a note.\n  <!-- ail sdd.from: R1 -->\n`,
		)
		const r = saveFacts(root, 'stale')
		expect(r.settled.map((s) => s.id)).toEqual(['R1', 'R2', 'UC1 Success'])
		expect(r.unsettled.map((s) => s.id)).toEqual(['R3', 'R4', 'R5', 'UC1', 'UC1 Inputs'])
	})
	it('E7: a feature with no project spec has no statements and no known issues; the git facts are still given', () => {
		const { root } = repo(false)
		const r = saveFacts(root, 'stale')
		expect(r).toMatchObject({ spec: null, settled: [], unsettled: [], branch: 'work' })
		expect(r.knownIssues).toEqual({ paths: [], count: 0, knownIssues: [] })
	})
	it('E9: stale --ready gives the known issues of the spec folder and its code specs, and says to list them', () => {
		const { root, put } = repo()
		const read = () => {
			const at = '.agents/spec/stale'
			const args = [script, 'stale', '--file', `${at}/verdicts.md`, '--ready', '--spec', at]
			return JSON.parse(execFileSync(process.execPath, args, { cwd: root, encoding: 'utf8' }))
		}
		const some = read()
		expect(some.knownIssues.map((k: { criterion: string }) => k.criterion)).toEqual(['R1', 'E2'])
		expect(some.next).toMatch(/check readiness.*list each of knownIssues/)
		put('.agents/spec/stale/verdicts.md', '# Verdicts: stale\n')
		put('src/stale/verdicts.md', '# Verdicts: stale\n')
		const none = read()
		expect(none.knownIssues).toEqual([])
		expect(none.next).not.toMatch(/knownIssues/)
	})
	it('E10: a realization that does not parse leaves the readiness answer, and says the known issues were not read', () => {
		const { root, put } = repo()
		put('.agents/spec/stale/realization.md', '# no front matter\n')
		const at = '.agents/spec/stale'
		const args = [script, 'stale', '--file', `${at}/verdicts.md`, '--ready', '--spec', at]
		const r = JSON.parse(execFileSync(process.execPath, args, { cwd: root, encoding: 'utf8' }))
		expect(r).toMatchObject({
			recorded: false,
			stale: true,
			knownIssuesUnread: expect.stringMatching(/realization\.md/),
		})
		expect(r).not.toHaveProperty('knownIssues')
		expect(r.next).toMatch(/check readiness.*known issues were not read/)
	})
	it('E8: the command prints JSON and writes nothing', () => {
		const { root, git } = repo()
		const before = git('status', '--porcelain')
		const out = execFileSync(process.execPath, [script, 'save-facts', 'stale'], { cwd: root, encoding: 'utf8' })
		expect(JSON.parse(out)).toMatchObject({ feature: 'stale', branch: 'work', knownIssues: { count: 2 } })
		expect(git('status', '--porcelain')).toBe(before)
	})
})
