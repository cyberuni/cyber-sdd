import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { changes, statementChanges } from './changes.js'

const script = resolve(import.meta.dirname, '../../skills/implement/scripts/rules.mjs')

const spec = (r1: string, extra = '') =>
	`# Stale\n\nPurpose. (approved)\n\n## Criteria\n\n- R1 (approved) ${r1}\n- R2 (induced) second.\n${extra}`
const realization = `# Realization: stale

## stale#R1

- R1-E1 (induced, from src/stale/stale.ts stale) Council -> script \`src/stale\`: [stale UC1](../../../src/stale/stale.spec.md#uc1). Tests: vitest tests \`src/stale/stale.test.ts#E1\`.
`

function repo() {
	const root = mkdtempSync(join(tmpdir(), 'changes-'))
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
	it('E1: without a revision the code is compared with the design spec last commit and the statements with HEAD', () => {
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
	it('E2: a file is the design spec, a realization, a verdict, a functional spec, a test, or code; untracked ones count', () => {
		const { root, put } = repo()
		put('.agents/spec/stale/README.md', spec('lists them.', '- R3 (assumed) third.\n'))
		put('.agents/spec/stale/realization.md', `${realization}\n`)
		put('.agents/spec/stale/verdicts.md', 'x\n')
		put('src/stale/stale.spec.md', '# x\n')
		put('src/stale/stale.test.ts', 'y\n')
		put('src/stale/new.ts', 'z\n')
		put('src/stale/notes.md', 'z\n')
		const r = changes(root, 'stale')
		expect(r.files.map((f) => [f.path, f.kind, f.end, f.status])).toEqual([
			['.agents/spec/stale/README.md', 'design-spec', 'spec', 'modified'],
			['.agents/spec/stale/realization.md', 'realization', 'code', 'modified'],
			['.agents/spec/stale/verdicts.md', 'verdict', 'record', 'added'],
			['src/stale/new.ts', 'code', 'code', 'added'],
			['src/stale/stale.spec.md', 'functional-spec', 'code', 'added'],
			['src/stale/stale.test.ts', 'test', 'code', 'modified'],
		])
		expect(r.files.find((f) => f.path === 'src/stale/new.ts')?.untracked).toBe(true)
	})
	it('E3: a statement is added, removed, or changed by ID, with its states and whether its words differ', () => {
		const { root, put } = repo()
		put(
			'.agents/spec/stale/README.md',
			'# Stale\n\n## Criteria\n\n- R1 (directed) lists them.\n- R3 (assumed) third.\n',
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
		expect(statementChanges('f', '- R1 (approved) a  b\n', '- R1 (approved) a b\n')).toEqual([])
		expect(statementChanges('f', '- R1 (approved) a\n', '- R1 (approved) b\n')[0]).toMatchObject({ reworded: true })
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
