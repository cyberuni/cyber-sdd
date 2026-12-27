import { execFileSync, spawnSync } from 'node:child_process'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { projectFiles } from '../delete/leftovers.js'
import { recordRow } from '../verdicts/settle.js'

let root: string
const at = (p: string) => join(root, p)
const put = (p: string, text: string) => {
	mkdirSync(dirname(at(p)), { recursive: true })
	writeFileSync(at(p), text)
}
const git = (...a: string[]) => execFileSync('git', a, { cwd: root, encoding: 'utf8' })
const code = (body: string) => `export const archive = (names) => ${body}\n`
const cli = join(import.meta.dirname, '../../skills/sdd/scripts/rules.mjs')
/** The entries a sandbox lays /dev/null over, each listed by git as untracked. */
const MASKED = ['.claude/agents', '.claude/commands', '.claude/settings.json', '.mcp.json']
const sandbox = spawnSync('bwrap', ['--dev-bind', '/', '/', 'true']).status === 0

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'carry-sbx-'))
	git('init', '-q')
	git('config', 'user.email', 't@example.com')
	git('config', 'user.name', 't')
	git('config', 'core.hooksPath', '.git/hooks')
	put('package.json', '{"type":"module","scripts":{"test":"node --test"}}\n')
	put(
		'.agents/spec/archive/README.md',
		'# Archive\n\n## Criteria\n\n- **R1** (derived) one each.\n  <!-- ail sdd.from: R1 -->\n',
	)
	put('src/archive.js', code('names'))
	put('test/archive.test.js', "import '../src/archive.js'\n")
	git('add', '-A')
	git('commit', '-q', '-m', 'base')
	put('src/archive.js', code('[...names].sort()'))
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('carry in a sandbox (carry.spec.md)', () => {
	it.skipIf(!sandbox)(
		'E24: a whole run, with a fix and a restore, where /dev/null lies over .claude entries',
		{ timeout: 60_000 },
		() => {
			for (const m of MASKED) put(m, '')
			const binds = MASKED.flatMap((m) => ['--bind', '/dev/null', at(m)])
			const carry = (...args: string[]) => {
				const r = spawnSync(
					'bwrap',
					['--dev-bind', '/', '/', ...binds, 'node', cli, 'carry', ...args, '--root', root],
					{
						encoding: 'utf8',
					},
				)
				if (r.status !== 0) throw new Error(`${r.stdout}${r.stderr}`)
				return JSON.parse(r.stdout)
			}
			const answer = (step: string, value: unknown) => carry('done', step, '--answers', JSON.stringify(value))
			const quality = { findings: ['sure: a hand sort'] }
			expect(carry('start', 'archive')).toMatchObject({ step: 'derive' })
			const derived = { text: 'sorted.', source: 'src/archive.js', matches: { 'archive#R1': 'same' } }
			expect(answer('derive', { statements: [derived] })).toMatchObject({ step: 'judge' })
			expect(answer('judge', quality)).toMatchObject({ step: 'fix' })
			put('src/archive.js', code('names.toSorted()'))
			expect(carry('done', 'fix')).toMatchObject({ step: 'judge' })
			expect(answer('judge', quality)).toMatchObject({ step: 'verdicts' })
			recordRow({
				root,
				file: '.agents/spec/archive/verdicts.md',
				kind: 'project',
				criterion: 'R1',
				verdict: 'holds',
				judged: 'the test',
				inputs: ['.agents/spec/archive/README.md#R1'],
			})
			expect(carry('done', 'verdicts')).toMatchObject({ step: 'review' })
			expect(answer('review', { findings: [] })).toMatchObject({ step: 'commit' })
			expect(answer('commit', { uncommitted: 'a sandbox' })).toMatchObject({ step: 'report' })
			expect(carry('report')).toMatchObject({ restored: 'the judge rejected the fix (a hand sort)' })
			expect(readFileSync(at('src/archive.js'), 'utf8')).toBe(code('[...names].sort()'))
		},
	)
	it.skipIf(!sandbox)('E24: a .git that may not be written is a refusal that names the path', () => {
		const r = spawnSync(
			'bwrap',
			[
				'--dev-bind',
				'/',
				'/',
				'--ro-bind',
				at('.git'),
				at('.git'),
				'node',
				cli,
				'carry',
				'start',
				'archive',
				'--root',
				root,
			],
			{ encoding: 'utf8' },
		)
		expect(`${r.stdout}${r.stderr}`).toMatch(/cannot write .*sdd-carry/)
	})
	it('E24: a path that is no regular file is no file of the project', () => {
		execFileSync('mkfifo', [at('pipe')])
		expect(projectFiles(root)).not.toContain('pipe')
	})
	it.skipIf(process.getuid?.() === 0)('E24: a changed file that cannot be read is refused by name', () => {
		put('src/secret.js', 'export const x = 1\n')
		chmodSync(at('src/secret.js'), 0o000)
		const r = spawnSync('node', [cli, 'carry', 'start', 'archive', '--root', root], { encoding: 'utf8' })
		expect(`${r.stdout}${r.stderr}`).toContain('src/secret.js changed and cannot be read')
	})
})
