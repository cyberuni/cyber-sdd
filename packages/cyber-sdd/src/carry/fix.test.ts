import { execFileSync } from 'node:child_process'
import { existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
	at,
	built,
	code,
	codeOnly,
	commitAll,
	derived,
	edit,
	get,
	git,
	inRepository,
	judgeRow,
	put,
	quality,
	report,
	root,
	same,
	spec,
	stmt,
	test_,
	verdict,
} from './carry.fixture.js'
import { done, drop, next, start } from './carry.js'

inRepository()

describe('carry a change of the code, its fixes and commits (carry.spec.md)', { timeout: 30_000 }, () => {
	it('E13: the edit is committed before the run’s build may change the same file', () => {
		expect(built()).toMatchObject({ step: 'build' })
		expect(git('show', 'HEAD:src/archive.js')).toBe(code('[...names].sort()'))
	})
	it('E11: a failed fix is undone with every file it made or changed, and what was dirty before stays', () => {
		edit()
		put('notes.txt', 'mine\n')
		same()
		done(root, 'judge', quality)
		put('src/archive.js', code('('))
		put('src/helper.js', 'export const x = 1\n')
		put('notes.txt', 'changed by the fix\n')
		done(root, 'fix')
		expect(get('src/archive.js')).toBe(code('[...names].sort()'))
		expect(get('notes.txt')).toBe('mine\n')
		expect(git('status', '--porcelain')).not.toContain('helper')
	})
	it('E11: a fix given up on is undone, and its finding is reported', () => {
		edit()
		same()
		done(root, 'judge', quality)
		const before = get('package.json')
		put('src/archive.js', code('[...names].sort() // fixed'))
		put('package.json', JSON.stringify({ ...JSON.parse(before), engines: { node: '>=20' } }))
		expect(done(root, 'fix', { unfixed: 'it needs a newer Node' })).toMatchObject({ step: 'verdicts' })
		expect([get('package.json'), get('src/archive.js')]).toEqual([before, code('[...names].sort()')])
		expect(report(root).reply).toContain('a hand sort: not fixed, because it needs a newer Node')
	})
	it('E17: a fix is judged once, and the same finding again undoes it', () => {
		edit()
		same()
		expect(() => done(root, 'judge', { findings: ['rejected: x'] })).toThrow('made none yet')
		done(root, 'judge', quality)
		put('src/archive.js', code('[...names].sort() // fixed'))
		expect(done(root, 'fix')).toMatchObject({ step: 'judge' })
		expect(done(root, 'judge', quality)).toMatchObject({ step: 'verdicts' })
		expect(get('src/archive.js')).toBe(code('[...names].sort()'))
		expect(report(root)).toMatchObject({ restored: expect.stringContaining('rejected'), fixed: undefined })
	})
	it('E38: the undo takes back only what a fix changed, and names each path', () => {
		put('notes.txt', 'mine\n')
		commitAll('notes')
		edit()
		same()
		done(root, 'judge', quality)
		put('src/archive.js', code('[...names].sort() // fixed'))
		put('src/helper.js', 'export const h = 1\n')
		put('src/both.js', 'export const b = 1\n')
		done(root, 'fix')
		// Someone else's work, made while the fix is judged.
		put('notes.txt', 'edited since\n')
		put('new.txt', 'unrelated\n')
		put('src/both.js', 'export const b = 2\n')
		done(root, 'judge', quality)
		expect(get('src/archive.js')).toBe(code('[...names].sort()'))
		expect(existsSync(at('src/helper.js'))).toBe(false)
		expect([get('notes.txt'), get('new.txt'), get('src/both.js')]).toEqual([
			'edited since\n',
			'unrelated\n',
			'export const b = 2\n',
		])
		const out = report(root)
		expect(out.undo).toMatchObject({ putBack: ['src/archive.js', 'src/helper.js'], left: ['src/both.js'] })
		expect(git('show', `${out.undo?.tree}:src/helper.js`)).toBe('export const h = 1\n')
		expect(out.reply).toContain(`The tree from before this undo is ${out.undo?.tree}`)
	})
	it('E18: the project script runs once while nothing changes', () => {
		put('package.json', '{"type":"module","scripts":{"test":"node count.cjs"}}\n')
		put('count.cjs', "require('node:fs').appendFileSync('.git/count', 'x'); process.exit(1)\n")
		commitAll('a counted script')
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		next(root)
		next(root)
		expect(get('.git/count')).toBe('x')
	})
	it('E19: long output passes, and a missing command is not a failing test', () => {
		put('package.json', '{"type":"module","scripts":{"test":"node loud.cjs"}}\n')
		put('loud.cjs', "process.stdout.write('x'.repeat(3_000_000))\n")
		commitAll('a loud script')
		edit()
		start(root, ['archive'])
		expect(done(root, 'derive', derived('new'))).toMatchObject({ step: 'place' })
		drop(root, ['archive'])
		put('package.json', '{"type":"module","scripts":{"test":"no-such-command-here"}}\n')
		start(root, ['archive'])
		expect(() => done(root, 'derive', derived('new'))).toThrow('could not run')
	})
	it('E20: the commit takes a conventional message, and a refusing hook is reported', () => {
		put('.git/hooks/commit-msg', '#!/bin/sh\necho nope-says-the-hook >&2\nexit 1\n')
		execFileSync('chmod', ['+x', at('.git/hooks/commit-msg')])
		edit()
		same()
		expect(() => done(root, 'judge', quality)).toThrow('nope-says-the-hook')
		expect(() => done(root, 'fix')).toThrow('carry next')
		rmSync(at('.git/hooks/commit-msg'))
		expect(next(root)).toMatchObject({ step: 'fix' })
		expect(git('log', '-1', '--format=%s')).toMatch(/^chore: /)
	})
	it('E21: a test of another feature that names the ID does not cover it', () => {
		put('other/other.test.js', "import { test } from 'node:test'\ntest('R4: theirs', () => {})\n")
		commitAll('the test of another feature')
		built()
		expect(() => done(root, 'build')).toThrow('no test cites archive#R4')
		test_('R4')
		expect(done(root, 'build')).toMatchObject({ step: 'judge' })
	})
	it('E13: a deleted file is carried and committed as deleted', () => {
		rmSync(at('src/archive.js'))
		put('test/archive.test.js', "import { test } from 'node:test'\ntest('R1: kept', () => {})\n")
		same()
		done(root, 'judge', quality)
		expect(git('show', '--name-status', '--format=', 'HEAD')).toContain('D\tsrc/archive.js')
	})
	it('E22: a run is resumed by a new process at each step', () => {
		edit()
		const cli = join(import.meta.dirname, '../../skills/implement-workflow/scripts/rules.mjs')
		const run = (...args: string[]) =>
			JSON.parse(execFileSync('node', [cli, 'carry', ...args, '--root', root], { encoding: 'utf8' }))
		expect(run('start', 'archive')).toMatchObject({ step: 'derive' })
		const answers = JSON.stringify(derived('same', 'archive#R3'))
		expect(run('done', 'derive', '--answers', answers)).toMatchObject({ step: 'judge' })
		expect(run('next')).toMatchObject({ step: 'judge' })
		expect(run('done', 'judge', '--answers', JSON.stringify(quality))).toMatchObject({ step: 'fix' })
		edit('names.toSorted()')
		expect(run('done', 'fix')).toMatchObject({ step: 'judge' })
		expect(run('done', 'judge', '--answers', '{"findings":[]}')).toMatchObject({ step: 'verdicts' })
		verdict('R3')
		expect(run('done', 'verdicts')).toMatchObject({ step: 'review' })
		expect(run('done', 'review', '--answers', '{"findings":[]}')).toMatchObject({ step: 'commit' })
		commitAll('the work')
		expect(run('report')).toMatchObject({ fixed: 'a hand sort' })
	})

	/** A test that the sorting edit breaks, and a run past `check` over a statement nothing is built for. */
	const standing = () => {
		put(
			'test/order.test.js',
			"import assert from 'node:assert'\nimport { test } from 'node:test'\nimport { archive } from '../src/archive.js'\ntest('keeps order', () => assert.deepEqual(archive(['b', 'a']), ['b', 'a']))\n",
		)
		put('src/archive.spec.md', spec(stmt('E1', 'tentative', 'the order is kept.')))
		commitAll('a test of the order')
		edit()
		start(root, ['archive'])
		done(root, 'derive', codeOnly())
		done(root, 'check', { old: [{ statement: 'src/archive.spec.md#E1', failure: 'keeps order' }] })
		done(root, 'compare', { 'src/archive.spec.md#E1': { old: true, new: true } })
		put('src/archive.verdicts.md', '| row |\n')
	}
	it('E23: the report names each failure still standing and the statement it waits on', () => {
		standing()
		done(root, 'judge', { findings: [] })
		expect(report(root)).toMatchObject({
			failing: ['keeps order waits on src/archive.spec.md#E1'],
			reply: expect.stringMatching(/tests ran, and fail only .*keeps order waits on src\/archive\.spec\.md#E1/),
		})
	})
	it('E23: a finding is left unfixed where the script failed before any fix', () => {
		standing()
		judgeRow('strained', 'sure: a hand sort')
		expect(done(root, 'judge')).toMatchObject({ step: 'review' })
		expect(report(root)).toMatchObject({
			unfixed: expect.stringContaining('a hand sort'),
			restored: undefined,
			failing: ['keeps order waits on src/archive.spec.md#E1'],
		})
		expect(get('src/archive.js')).toBe(code('[...names].sort()'))
	})

	it('E11: a fix that changed nothing is no fix, and a finding nothing is to change for is reported unfixed', () => {
		edit()
		same()
		done(root, 'judge', quality)
		expect(() => done(root, 'fix')).toThrow('changed no file')
		expect(done(root, 'fix', { unfixed: 'the sort is asked for' })).toMatchObject({ step: 'verdicts' })
		expect(report(root)).toMatchObject({
			unfixed: expect.stringContaining('the sort is asked for'),
			fixed: undefined,
			restored: undefined,
		})
	})
})
