import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { brokenCycles, check, end, isTestFile, runNamed, start, step, TddError } from './cycle.js'

const tempDirs: string[] = []
afterAll(() => {
	for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true })
})

const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()

const testSource = (name: string, want: number) =>
	`import assert from 'node:assert/strict'\nimport { test } from 'node:test'\nimport { one } from '../src/one.js'\ntest('${name}', () => assert.equal(one(), ${want}))\n`

/** A node:test project whose `one` is a stub, committed, with a cycle of feature `f` open. */
function project() {
	const root = mkdtempSync(join(tmpdir(), 'tdd-'))
	tempDirs.push(root)
	const put = (file: string, text: string) => {
		mkdirSync(join(root, file, '..'), { recursive: true })
		writeFileSync(join(root, file), text)
	}
	put('package.json', '{"type":"module","scripts":{"test":"node --test"}}\n')
	put('src/one.js', 'export const one = () => {\n\tthrow new Error("not implemented")\n}\n')
	git(root, 'init', '-q')
	git(root, 'config', 'user.name', 't')
	git(root, 'config', 'user.email', 't@t')
	git(root, 'add', '-A')
	git(root, 'commit', '-qm', 'c')
	start(root, 'f')
	const files = ['test/one.test.js']
	const red = () => {
		put('test/one.test.js', testSource('R1: one', 1))
		return step(root, 'f', { phase: 'red', name: 'R1', files })
	}
	const code = () => put('src/one.js', 'export const one = () => 1\n')
	const green = () => step(root, 'f', { phase: 'green', name: 'R1', files })
	const refactor = () => step(root, 'f', { phase: 'refactor', reason: 'nothing to improve in one constant' })
	const cycle = () => {
		red()
		code()
		green()
		refactor()
	}
	/** A step commit written by hand, as a builder who skips the script would. */
	const forge = (trailers: string) => {
		git(root, 'add', '-A')
		git(root, 'commit', '--allow-empty', '-qm', 'forged', '-m', trailers)
	}
	const problems = () => check(root, 'f').problems.join('\n')
	return { root, put, red, code, green, refactor, cycle, forge, problems }
}

const RED = 'Sdd-Tdd: red f\nSdd-Tdd-Name: R1\nSdd-Tdd-File: test/one.test.js'
const GREEN = 'Sdd-Tdd: green f\nSdd-Tdd-Name: R1\nSdd-Tdd-File: test/one.test.js'

describe('the TDD cycle', { timeout: 60_000 }, () => {
	it('E1: a test file is one by its name or its folder', () => {
		expect(['test/a.js', 'src/a.test.ts', 'a_spec.js'].every(isTestFile)).toBe(true)
		expect(isTestFile('src/latest.ts')).toBe(false)
	})
	it('E2: a runner whose report cannot be read is refused at the start, with the reason', () => {
		const p = project()
		end(p.root, 'f')
		p.put('package.json', '{"type":"module","scripts":{"test":"mocha"}}\n')
		git(p.root, 'commit', '-qam', 'mocha')
		expect(() => start(p.root, 'f')).toThrow(/tell an assertion failure from a load error.*mocha/)
	})
	it('E3: an assertion or "not implemented" is a fail, and a load, syntax, or import error is not', () => {
		const p = project()
		const run = (source: string) => {
			p.put('test/one.test.js', source)
			return runNamed(p.root, ['test/one.test.js'], 'R1').result
		}
		expect(run(testSource('R1: one', 1))).toBe('fail')
		expect(run(testSource('R2: one', 1))).toBe('error')
		expect(run("import 'no-such-module'\n")).toBe('error')
		expect(run(`${testSource('R1: one', 1)}}{`)).toBe('error')
		expect(run(testSource('R1: one', 1).replace('one.js', 'none.js'))).toBe('error')
		p.code()
		expect(run(testSource('R1: one', 1))).toBe('pass')
	})
	it('E4: start commits the mark, and refuses a cycle already open', () => {
		const p = project()
		expect(git(p.root, 'show', '-s', '--format=%B')).toContain('Sdd-Tdd: start f')
		expect(() => start(p.root, 'f')).toThrow(TddError)
	})
	it('says why in the body of each step’s commit', () => {
		const p = project()
		p.red()
		expect(git(p.root, 'show', '-s', '--format=%b')).toMatch(/seen to fail first[\s\S]*Sdd-Tdd: red f/)
		p.code()
		p.green()
		expect(git(p.root, 'show', '-s', '--format=%b')).toMatch(/passes\.[\s\S]*Sdd-Tdd: green f/)
	})
	it('E14: a cycle ends only once it checks', () => {
		const p = project()
		p.red()
		expect(end(p.root, 'f').passes).toBe(false)
		p.code()
		p.green()
		p.refactor()
		expect(end(p.root, 'f').passes).toBe(true)
		expect(brokenCycles(p.root)).toEqual([])
		expect(() => check(p.root, 'f')).toThrow(/no cycle is open|gone/)
	})
	it('E5: green follows a red, and changes no test', () => {
		const p = project()
		expect(() => p.green()).toThrow(/follows a red/)
		p.red()
		p.code()
		p.put('test/one.test.js', testSource('R1: one', 2))
		expect(() => p.green()).toThrow(/tests changed after red/)
	})
	it('E6: red changes only tests and named stubs, and follows no green', () => {
		const p = project()
		p.code()
		expect(() => p.red()).toThrow(/only tests/)
		git(p.root, 'checkout', '-q', '--', 'src')
		p.red()
		p.code()
		p.green()
		expect(() => p.red()).toThrow(/refactor first/)
	})
	it('E7: a refactor changes no test, and records why when it changes nothing', () => {
		const p = project()
		p.red()
		p.code()
		p.green()
		expect(() => step(p.root, 'f', { phase: 'refactor' })).toThrow(/records why/)
		p.put('test/one.test.js', `${testSource('R1: one', 1)}\n`)
		expect(() => p.refactor()).toThrow(/in a refactor/)
	})
	it('E8: every phase but red passes the test script', () => {
		const p = project()
		p.red()
		p.code()
		p.green()
		p.put('src/one.js', 'export const one = () => 2\n')
		expect(() => p.refactor()).toThrow(/test script does not pass/)
	})
	it('E9: a step that does not hold commits nothing', () => {
		const p = project()
		end(p.root, 'f')
		p.code()
		git(p.root, 'commit', '-qam', 'code first')
		start(p.root, 'f')
		const head = git(p.root, 'rev-parse', 'HEAD')
		p.put('test/one.test.js', testSource('R1: one', 1))
		expect(() => step(p.root, 'f', { phase: 'red', name: 'R1', files: ['test/one.test.js'] })).toThrow(/not red/)
		expect(git(p.root, 'rev-parse', 'HEAD')).toBe(head)
	})
	it('E10: one criterion goes red together, a test that already holds is listed, and no red is refused', () => {
		const p = project()
		end(p.root, 'f')
		p.put('src/two.js', 'export const two = 2\n')
		git(p.root, 'add', '-A')
		git(p.root, 'commit', '-qm', 'two')
		start(p.root, 'f')
		p.put(
			'test/one.test.js',
			`${testSource('R1: one', 1)}import { two } from '../src/two.js'\ntest('R1: two', () => assert.equal(two, 2))\n`,
		)
		const red = step(p.root, 'f', { phase: 'red', name: 'R1', files: ['test/one.test.js'] })
		expect(red.held).toEqual(['R1: two'])
		p.code()
		p.green()
		p.refactor()
		expect(() => step(p.root, 'f', { phase: 'red', name: 'R1', files: ['test/one.test.js'] })).toThrow(/not red/)
		const kept = step(p.root, 'f', { phase: 'kept', name: 'R1', files: ['test/one.test.js'] })
		expect(kept.held).toEqual(['R1: one', 'R1: two'])
	})
	it('E11: a full cycle replays, and leaves no worktree', () => {
		const p = project()
		p.cycle()
		expect(check(p.root, 'f')).toMatchObject({ passes: true, problems: [], steps: 3, last: 'refactor R1' })
		expect(git(p.root, 'worktree', 'list').split('\n')).toHaveLength(1)
		expect(git(p.root, 'status', '--porcelain')).toBe('')
	})
	it('E12: a change after the last step fails, and a commit between two steps is part of the next', () => {
		const p = project()
		p.red()
		p.code()
		git(p.root, 'commit', '-qam', 'work saved')
		p.green()
		p.refactor()
		expect(check(p.root, 'f').passes).toBe(true)
		p.put('src/two.js', 'export const two = 2\n')
		expect(p.problems()).toContain('outside a step')
	})
	it('E13: a red that failed on a load error fails the replay', () => {
		const p = project()
		p.put('test/one.test.js', "import 'no-such-module'\n")
		p.forge(RED)
		expect(p.problems()).toContain('red does not replay')
	})
	it('E13: a test changed between red and green fails', () => {
		const p = project()
		p.red()
		p.code()
		p.put('test/one.test.js', `${testSource('R1: one', 1)}\n`)
		p.forge(GREEN)
		expect(p.problems()).toContain('tests changed after red')
	})
	it('E12: a step missing or out of order fails', () => {
		const p = project()
		p.code()
		p.put('test/one.test.js', testSource('R1: one', 1))
		p.forge(GREEN)
		expect(p.problems()).toContain('green follows a red step')
		expect(p.problems()).toContain('no refactor step')
	})
	it('E13: a refactor with a failing test, or with no change and no reason, fails', () => {
		const p = project()
		p.red()
		p.code()
		p.green()
		p.forge('Sdd-Tdd: refactor f\nSdd-Tdd-Name: R1')
		expect(p.problems()).toContain('records why')
		p.put('src/one.js', 'export const one = () => 2\n')
		p.forge('Sdd-Tdd: refactor f\nSdd-Tdd-Name: R1')
		expect(p.problems()).toContain('do not pass at this refactor step')
	})
	it('E15: the gate script does not pass while an open cycle does not check', () => {
		const p = project()
		p.red()
		expect(gate(p.root).passes).toBe(false)
		p.code()
		p.green()
		p.refactor()
		expect(gate(p.root).passes).toBe(true)
	})
	it('E16: with TDD the default, the gate does not pass code changed with no cycle, and passes it cycled', () => {
		const p = project()
		end(p.root, 'f')
		p.code()
		expect(gate(p.root).passes).toBe(true)
		p.put('.agents/cyber-sdd/config.json', '{"mode":"tdd"}\n')
		expect(JSON.stringify(gate(p.root))).toContain('outside a cycle')
		git(p.root, 'checkout', '-q', '--', 'src')
		git(p.root, 'add', '-A')
		git(p.root, 'commit', '-qm', 'set tdd')
		expect(gate(p.root).passes).toBe(true)
		start(p.root, 'f')
		p.cycle()
		expect(end(p.root, 'f').passes).toBe(true)
		expect(gate(p.root).passes).toBe(true)
	})
	it('E17: the steps replay on a resumed run, in another clone', () => {
		const p = project()
		p.cycle()
		const other = mkdtempSync(join(tmpdir(), 'tdd-clone-'))
		tempDirs.push(other)
		git(other, 'clone', '-q', p.root, '.')
		expect(check(other, 'f')).toMatchObject({ passes: true, last: 'refactor R1' })
	})
	it('E17: a squash merge of an ended cycle leaves nothing to replay, and of an open one fails', () => {
		const squash = (ended: boolean) => {
			const p = project()
			const trunk = git(p.root, 'rev-parse', 'HEAD~1')
			p.cycle()
			if (ended) end(p.root, 'f')
			const work = git(p.root, 'rev-parse', 'HEAD')
			git(p.root, 'checkout', '-q', '-b', 'trunk', trunk)
			git(p.root, 'merge', '-q', '--squash', work)
			git(p.root, 'commit', '-qm', 'squashed', '-m', 'Sdd-Tdd: start f')
			return brokenCycles(p.root)
		}
		expect(squash(true)).toEqual([])
		expect(JSON.stringify(squash(false))).toContain('squash merge')
	})
})

function gate(cwd: string, ...flags: string[]) {
	const script = resolve(import.meta.dirname, '../../skills/implement-workflow/scripts/rules.mjs')
	// A home of its own: npm writes its cache there, which in the project would be a change outside a step.
	const home = mkdtempSync(join(tmpdir(), 'tdd-home-'))
	tempDirs.push(home)
	const env = { ...process.env, HOME: home }
	return JSON.parse(
		spawnSync(process.execPath, [script, 'gate', '--spec', '.', ...flags, 'holds'], { cwd, env, encoding: 'utf8' })
			.stdout || '{}',
	)
}

/** A committed project on the real vitest of this package, with a cycle of feature `f` open. */
function vitestProject() {
	const root = mkdtempSync(join(tmpdir(), 'tdd-vitest-'))
	tempDirs.push(root)
	const put = (file: string, text: string) => {
		mkdirSync(join(root, file, '..'), { recursive: true })
		writeFileSync(join(root, file), text)
	}
	put('package.json', '{"type":"module","scripts":{"test":"vitest run"}}\n')
	put('src/one.js', 'export const one = () => {\n\tthrow new Error("not implemented")\n}\n')
	put('.gitignore', 'node_modules\n')
	symlinkSync(resolve(import.meta.dirname, '../../node_modules'), join(root, 'node_modules'), 'junction')
	git(root, 'init', '-q')
	git(root, 'config', 'user.name', 't')
	git(root, 'config', 'user.email', 't@t')
	git(root, 'add', '-A')
	git(root, 'commit', '-qm', 'c')
	start(root, 'f')
	return { root, put }
}

const vitestSource = (body: string, from = '../src/one.js') =>
	`import { expect, test } from 'vitest'\nimport { one } from '${from}'\ntest('R1: one', () => {\n\t${body}\n})\n`

describe('the TDD cycle on vitest', { timeout: 120_000 }, () => {
	it('E3: reads an assertion and "not implemented" as a fail, and a load, syntax, or import error as none', () => {
		const p = vitestProject()
		const run = (source: string) => {
			p.put('test/one.test.js', source)
			return runNamed(p.root, ['test/one.test.js'], 'R1')
		}
		expect(run(vitestSource('expect(one()).toBe(1)')).result).toBe('fail')
		expect(run(vitestSource('expect(2).toBe(1)')).result).toBe('fail')
		expect(run(vitestSource('expect(1).toBe(1)')).result).toBe('pass')
		expect(run(vitestSource('none()')).result).toBe('error')
		expect(run(vitestSource('expect(1).toBe(1)', 'no-such-module')).result).toBe('error')
		expect(run(`${vitestSource('expect(1).toBe(1)')}}{`).result).toBe('error')
		expect(git(p.root, 'status', '--porcelain', '--untracked-files=all')).toBe('?? test/one.test.js')
	})
	it('E10, E11: a cycle with a held test runs red, green, refactor, and replays', () => {
		const p = vitestProject()
		const files = ['test/one.test.js']
		p.put(files[0] as string, `${vitestSource('expect(one()).toBe(1)')}test('R1: held', () => expect(1).toBe(1))\n`)
		expect(step(p.root, 'f', { phase: 'red', name: 'R1', files }).held).toEqual(['R1: held'])
		p.put('src/one.js', 'export const one = () => 1\n')
		step(p.root, 'f', { phase: 'green', name: 'R1', files })
		step(p.root, 'f', { phase: 'refactor', reason: 'one constant' })
		expect(check(p.root, 'f')).toMatchObject({ passes: true, problems: [] })
	})
	it('E3: jest is refused at the start, since its report is not read', () => {
		const p = vitestProject()
		end(p.root, 'f')
		p.put('package.json', '{"type":"module","scripts":{"test":"jest"}}\n')
		git(p.root, 'commit', '-qam', 'jest')
		expect(() => start(p.root, 'f')).toThrow(/reads vitest and node:test.*jest/)
	})
})

describe('what a step commits', { timeout: 60_000 }, () => {
	const committed = (root: string, commit: string) => git(root, 'show', '--name-only', '--format=', commit)
	it('E18: commits the changed code and tests only, leaving Markdown, records, and staged work uncommitted', () => {
		const p = project()
		p.put('README.md', 'mine\n')
		p.put('.agents/spec/f/notes', 'mine\n')
		git(p.root, 'add', 'README.md')
		const red = p.red()
		expect(committed(p.root, red.commit)).toBe('test/one.test.js')
		expect(red.uncommitted).toEqual(expect.arrayContaining(['README.md', '.agents/spec/f/notes']))
	})
	it('E18: a new file not named is refused, left out when told, and committed when added', () => {
		const p = project()
		p.red()
		p.code()
		p.put('local.env', 'SECRET=1\n')
		p.put('src/extra.js', 'export const extra = 1\n')
		expect(() => p.green()).toThrow(/--add.*--leave.*local\.env/)
		const files = ['test/one.test.js']
		const green = step(p.root, 'f', { phase: 'green', name: 'R1', files, add: ['src/extra.js'], leave: ['local.env'] })
		expect(committed(p.root, green.commit).split('\n').sort()).toEqual(['src/extra.js', 'src/one.js'])
		expect(green.uncommitted).toEqual(['local.env'])
	})
	it('E19: a passing gate ends the cycles it replayed, and a failing one ends none', () => {
		const p = project()
		p.red()
		expect(gate(p.root, '--end-tdd').endedCycles).toBeUndefined()
		p.code()
		p.green()
		p.refactor()
		expect(gate(p.root, '--end-tdd')).toMatchObject({ passes: true, endedCycles: ['.agents/spec/f/tdd.json'] })
		expect(brokenCycles(p.root)).toEqual([])
		expect(() => check(p.root, 'f')).toThrow(/no cycle is open|gone/)
	})
	it('E11: the replay has the ignored build output the test script needs', () => {
		const p = project()
		end(p.root, 'f')
		p.put('.gitignore', 'dist\n')
		p.put('dist/built.js', 'built\n')
		p.put('package.json', '{"type":"module","scripts":{"test":"test -f dist/built.js && node --test"}}\n')
		git(p.root, 'add', '-A')
		git(p.root, 'commit', '-qm', 'needs a build')
		start(p.root, 'f')
		p.cycle()
		expect(check(p.root, 'f')).toMatchObject({ passes: true, problems: [] })
	})
})
