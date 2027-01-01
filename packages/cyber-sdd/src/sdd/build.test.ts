import { execFileSync, spawnSync } from 'node:child_process'
import {
	appendFileSync,
	chmodSync,
	existsSync,
	lstatSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	readlinkSync,
	realpathSync,
	renameSync,
	rmSync,
	statSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { bring, check, clean, list, Refused, start } from './build.js'

// Every build and project is made under one folder of this file, removed once its tests are done.
const home = realpathSync(mkdtempSync(join(tmpdir(), 'build-test-')))
const oldTmp = process.env['TMPDIR']
process.env['TMPDIR'] = join(home, 'tmp')
mkdirSync(join(home, 'tmp'))
afterAll(() => {
	if (oldTmp === undefined) delete process.env['TMPDIR']
	else process.env['TMPDIR'] = oldTmp
	rmSync(home, { recursive: true, force: true })
})

const git = (cwd: string, ...args: string[]) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' })
const put = (root: string, path: string, text: string | Buffer) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const get = (root: string, path: string) => readFileSync(join(root, path), 'utf8')

const lines = 'one\ntwo\nthree\nfour\nfive\nsix\nseven\neight\nnine\nten\n'
const swap = (text: string, from: string, to: string) => text.replace(`${from}\n`, `${to}\n`)

function project(files: Record<string, string | Buffer> = { 'a.txt': lines, 'notes.txt': 'notes\n' }, repo = true) {
	const root = mkdtempSync(join(home, 'p-'))
	for (const [path, text] of Object.entries(files)) put(root, path, text)
	if (repo) {
		git(root, 'init', '-q')
		git(root, 'add', '-A')
		git(root, 'commit', '-qm', 'init')
	}
	return root
}

function refused(run: () => unknown): Record<string, any> {
	try {
		run()
	} catch (e) {
		if (e instanceof Refused) return e.result
		throw e
	}
	throw new Error('was not refused')
}

/** Removes a kept build as after the Council's yes. */
const approve = (build: string) => clean(build, { approved: build, asOf: refused(() => clean(build)).token })

const edit = (root: string, path: string, from: string, to: string) => put(root, path, swap(get(root, path), from, to))

describe('start', () => {
	it('E1: builds in a worktree holding dirty and untracked files, and leaves the Council tree and index alone', () => {
		const root = project()
		edit(root, 'a.txt', 'one', 'mine')
		put(root, 'new.txt', 'untracked\n')
		const status = git(root, 'status', '--porcelain')
		const b = start(root)
		expect(b.mode).toBe('worktree')
		expect(get(b.tree, 'a.txt')).toContain('mine')
		expect(get(b.tree, 'new.txt')).toBe('untracked\n')
		expect(git(root, 'status', '--porcelain')).toBe(status)
		expect(b.build.startsWith(root)).toBe(false)
		expect(check(b.build)).toMatchObject({ brings: [] })
	})
	it('E2: a subdirectory is the same project', () => {
		const root = project({ 'src/a.txt': 'a\n', 'top.txt': 't\n' })
		expect(existsSync(join(start(join(root, 'src')).tree, 'top.txt'))).toBe(true)
	})
	it('E3: without git, and in a repository with no commit, it builds in a copy', () => {
		const plain = project({ 'a.txt': 'a\n' }, false)
		expect(start(plain).mode).toBe('copy')
		git(plain, 'init', '-q')
		const b = start(plain)
		expect(b.mode).toBe('copy')
		expect(existsSync(join(b.tree, '.git'))).toBe(false)
	})
	it('E4: a submodule and a nested repository are named as not copied, and a deleted file stays deleted', () => {
		const sub = project({ 's.txt': 's\n' })
		const root = project()
		git(root, '-c', 'protocol.file.allow=always', 'submodule', 'add', '-q', sub, 'lib')
		git(root, 'commit', '-qm', 'sub')
		mkdirSync(join(root, 'nested'))
		git(join(root, 'nested'), 'init', '-q')
		put(root, 'nested/n.txt', 'n\n')
		rmSync(join(root, 'notes.txt'))
		const b = start(root)
		expect(b.notCopied.sort()).toEqual(['lib', 'nested'])
		expect(existsSync(join(b.tree, 'notes.txt'))).toBe(false)
		expect(check(b.build)).toMatchObject({ brings: [] })
	})
	it('E4: a folder the Council replaced with a file, and a file with a folder, are built on', () => {
		const root = project({ 'd/x.txt': 'x\n', f: 'f\n' })
		rmSync(join(root, 'd'), { recursive: true })
		rmSync(join(root, 'f'))
		put(root, 'd', 'file\n')
		put(root, 'f/y.txt', 'y\n')
		const b = start(root)
		expect(get(b.tree, 'd')).toBe('file\n')
		expect(get(b.tree, 'f/y.txt')).toBe('y\n')
		expect(check(b.build)).toMatchObject({ brings: [] })
	})
	it('E5: refuses a temporary folder inside the project, and a --copy that is not there', () => {
		const root = project()
		expect(refused(() => start(root, ['../x'])).refused).toMatch(/no such file/)
		mkdirSync(join(root, 't'))
		const before = process.env['TMPDIR']
		process.env['TMPDIR'] = join(root, 't')
		try {
			expect(refused(() => start(root)).refused).toMatch(/inside the project/)
		} finally {
			process.env['TMPDIR'] = before
		}
	})
	it('E6: a skip-worktree file is built on as the Council has it', () => {
		const root = project()
		git(root, 'update-index', '--skip-worktree', 'notes.txt')
		put(root, 'notes.txt', 'local\n')
		const b = start(root)
		expect(get(b.tree, 'notes.txt')).toBe('local\n')
		put(b.tree, 'notes.txt', 'built\n')
		expect(refused(() => bring(b.build)).needsApproval).toHaveLength(1)
	})
})

describe('bring', () => {
	it('E7: brings the build changes, keeping uncommitted and new files, and asking nothing for additions', () => {
		const root = project()
		edit(root, 'a.txt', 'one', 'mine')
		put(root, 'new.txt', 'untracked\n')
		const b = start(root)
		edit(b.tree, 'a.txt', 'ten', 'built')
		put(b.tree, 'src/made.js', 'made\n')
		rmSync(join(b.tree, 'notes.txt'))
		edit(root, 'a.txt', 'five', 'later')
		expect(bring(b.build)).toMatchObject({ brought: expect.any(Array) })
		expect(get(root, 'a.txt')).toBe(swap(swap(swap(lines, 'one', 'mine'), 'five', 'later'), 'ten', 'built'))
		expect(get(root, 'src/made.js')).toBe('made\n')
		expect(existsSync(join(root, 'notes.txt'))).toBe(false)
		expect(get(root, 'new.txt')).toBe('untracked\n')
	})
	it('E8: an overlapping later edit is refused, and only --overwrite with the token replaces it', () => {
		const root = project()
		const b = start(root)
		edit(b.tree, 'a.txt', 'five', 'built')
		put(b.tree, 'other.txt', 'o\n')
		edit(root, 'a.txt', 'five', 'later')
		const r = refused(() => bring(b.build))
		expect(r.overlaps).toEqual(['a.txt'])
		expect(get(root, 'a.txt')).toContain('later')
		expect(existsSync(join(root, 'other.txt'))).toBe(false)
		expect(refused(() => bring(b.build, { overwrite: ['a.txt'] })).refused).toMatch(/--as-of/)
		const asked = check(b.build) as { token: string }
		edit(root, 'a.txt', 'five', 'later')
		edit(root, 'a.txt', 'later', 'later still')
		expect(refused(() => bring(b.build, { overwrite: ['a.txt'], asOf: asked.token })).refused).toMatch(/--as-of/)
		const again = check(b.build) as { token: string }
		bring(b.build, { overwrite: ['a.txt'], asOf: again.token })
		expect(get(root, 'a.txt')).toContain('built')
	})
	it('E9: --leave keeps a file out', () => {
		const root = project()
		const b = start(root)
		edit(b.tree, 'a.txt', 'five', 'built')
		put(b.tree, 'other.txt', 'o\n')
		expect(bring(b.build, { leave: ['a.txt'] })).toMatchObject({ left: [{ path: 'a.txt', why: '--leave' }] })
		expect(get(root, 'a.txt')).toBe(lines)
		expect(get(root, 'other.txt')).toBe('o\n')
	})
	it('E10: a copied ignored file is never brought over, a new ignored file is not either, and both are told', () => {
		const root = project({ '.gitignore': '.env\nout/\n', 'a.txt': lines })
		put(root, '.env', 'KEY=1\n')
		const b = start(root, ['.env'])
		expect(b.copied).toEqual(['.env'])
		put(b.tree, '.env', 'KEY=2\n')
		put(b.tree, 'out/x', 'x\n')
		expect(bring(b.build)).toMatchObject({ changedCopies: ['.env'], brought: [] })
		expect(get(root, '.env')).toBe('KEY=1\n')
		expect(refused(() => clean(b.build))).toMatchObject({ notBroughtOver: ['.env', 'out/'], changedCopies: ['.env'] })
	})
	it('E11: a nested repository the build commits is a gitlink, not brought, and listed by clean', () => {
		const root = project()
		const b = start(root)
		mkdirSync(join(b.tree, 'vendor'))
		git(join(b.tree, 'vendor'), 'init', '-q')
		put(b.tree, 'vendor/v.txt', 'v\n')
		git(join(b.tree, 'vendor'), 'add', '-A')
		git(join(b.tree, 'vendor'), 'commit', '-qm', 'v')
		git(b.tree, 'add', '-A')
		git(b.tree, 'commit', '-qm', 'built')
		expect(bring(b.build)).toMatchObject({ brought: [], notBrought: ['vendor'] })
		expect(refused(() => clean(b.build)).notBroughtOver).toEqual(['vendor/'])
	})
	it('E12: a build that deletes or rewrites uncommitted work is refused until approved', () => {
		const root = project()
		edit(root, 'a.txt', 'five', 'mine')
		put(root, 'new.txt', 'untracked\n')
		const b = start(root)
		edit(b.tree, 'a.txt', 'mine', 'built')
		rmSync(join(b.tree, 'new.txt'))
		const r = refused(() => bring(b.build))
		expect(r.needsApproval).toEqual([
			{ path: 'a.txt', why: ['removes: mine'] },
			{ path: 'new.txt', why: ['deletes the file'] },
		])
		expect(get(root, 'a.txt')).toContain('mine')
		const asked = check(b.build) as { token: string }
		bring(b.build, { approve: ['a.txt', 'new.txt'], asOf: asked.token })
		expect(get(root, 'a.txt')).toContain('built')
		expect(existsSync(join(root, 'new.txt'))).toBe(false)
	})
	it('E13: restoring a line or a file the Council deleted is refused', () => {
		const root = project()
		put(root, 'a.txt', lines.replace('five\n', ''))
		rmSync(join(root, 'notes.txt'))
		const b = start(root)
		edit(b.tree, 'a.txt', 'four', 'four\nfive')
		put(b.tree, 'notes.txt', 'back\n')
		const r = refused(() => bring(b.build))
		expect(r.needsApproval.map((n: any) => n.path)).toEqual(['a.txt', 'notes.txt'])
		expect(existsSync(join(root, 'notes.txt'))).toBe(false)
	})
	it('E14: diff, color, textconv, autocrlf, and whitespace settings change nothing', () => {
		const root = project({ 'a.txt': lines, '.gitattributes': '*.txt diff=shout\n' })
		git(root, 'config', 'diff.external', 'false')
		git(root, 'config', 'color.ui', 'always')
		git(root, 'config', 'diff.shout.textconv', 'false')
		git(root, 'config', 'core.autocrlf', 'true')
		git(root, 'config', 'apply.whitespace', 'error')
		rmSync(join(root, 'a.txt'))
		git(root, 'checkout', '-q', '--', 'a.txt')
		expect(get(root, 'a.txt')).toContain('one\r\n')
		edit(root, 'a.txt', 'one\r', 'mine\r')
		const b = start(root)
		put(b.tree, 'a.txt', get(b.tree, 'a.txt').replace('ten\r\n', 'built  \r\n'))
		bring(b.build)
		expect(get(root, 'a.txt')).toContain('mine\r\n')
		expect(get(root, 'a.txt')).toContain('built  \r\n')
	})
	it('E15: a clean CRLF file is not taken for uncommitted work', () => {
		const root = project({ 'a.txt': lines.replaceAll('\n', '\r\n') })
		const b = start(root)
		put(b.tree, 'a.txt', get(b.tree, 'a.txt').replace('five', 'built'))
		bring(b.build)
		expect(get(root, 'a.txt')).toBe(lines.replaceAll('\n', '\r\n').replace('five', 'built'))
	})
	it('E16: a rewritten binary comes over when committed, and is asked about when not, with and without git', () => {
		for (const repo of [true, false]) {
			const root = project({ 'b.bin': Buffer.from([0, 1, 2]) }, repo)
			const b = start(root)
			put(b.tree, 'b.bin', Buffer.from([0, 9]))
			if (repo) bring(b.build)
			else expect(refused(() => bring(b.build)).needsApproval).toHaveLength(1)
			expect([...readFileSync(join(root, 'b.bin'))]).toEqual(repo ? [0, 9] : [0, 1, 2])
		}
		const root = project({ 'b.bin': Buffer.from([0, 1, 2]) })
		put(root, 'b.bin', Buffer.from([0, 3]))
		const b = start(root)
		put(b.tree, 'b.bin', Buffer.from([0, 9]))
		expect(refused(() => bring(b.build)).needsApproval).toHaveLength(1)
	})
	it('E17: without git every file is uncommitted: a rewrite or deletion asks, an addition does not', () => {
		const root = project({ 'a.txt': lines, 'b.txt': 'b\n', 'c.txt': 'c\n' }, false)
		const b = start(root)
		put(b.tree, 'a.txt', `${lines}added\n`)
		put(b.tree, 'd.txt', 'd\n')
		bring(b.build)
		expect(get(root, 'a.txt')).toBe(`${lines}added\n`)
		edit(b.tree, 'a.txt', 'two', 'built')
		rmSync(join(b.tree, 'b.txt'))
		expect(refused(() => bring(b.build)).needsApproval.map((n: any) => n.path)).toEqual(['a.txt', 'b.txt'])
		expect(get(root, 'b.txt')).toBe('b\n')
	})
	it('E17: without git, ignored and settings files are left unless taken', () => {
		const root = project({ '.gitignore': 'data/\n', 'a.txt': 'a\n' }, false)
		const b = start(root)
		put(b.tree, 'data/db', '1\n')
		put(b.tree, '.env.local', 'K\n')
		put(b.tree, 'src.js', 's\n')
		const r = bring(b.build) as { left: { path: string }[] }
		expect(r.left.map((l) => l.path)).toEqual(['.env.local', 'data/db'])
		expect(existsSync(join(root, 'data'))).toBe(false)
		bring(b.build, { take: ['data'] })
		expect(get(root, 'data/db')).toBe('1\n')
		expect(existsSync(join(root, '.env.local'))).toBe(false)
	})
	it('E18: an error while writing puts every file back', () => {
		const root = project()
		const b = start(root)
		edit(b.tree, 'a.txt', 'one', 'built')
		put(b.tree, 'z.txt', 'z\n')
		let n = 0
		expect(() =>
			bring(
				b.build,
				{},
				{
					written: () => {
						if (++n === 2) throw new Error('disk full')
					},
				},
			),
		).toThrow('disk full')
		expect(get(root, 'a.txt')).toBe(lines)
		expect(existsSync(join(root, 'z.txt'))).toBe(false)
	})
	it('E19: a killed bring is reported by every command, then finished or undone', () => {
		for (const undo of [false, true]) {
			const root = project()
			const b = start(root)
			edit(b.tree, 'a.txt', 'one', 'built')
			put(b.tree, 'z.txt', 'z\n')
			const source = pathToFileURL(resolve(import.meta.dirname, 'build.ts')).href
			const child = spawnSync(
				process.execPath,
				[
					'--import',
					'tsx',
					'--input-type=module',
					'-e',
					`import { bring } from ${JSON.stringify(source)}; bring(${JSON.stringify(b.build)}, {}, { written: () => process.exit(9) })`,
				],
				{ cwd: resolve(import.meta.dirname, '../..'), encoding: 'utf8' },
			)
			expect(child.status).toBe(9)
			expect(check(b.build)).toMatchObject({ interrupted: ['a.txt', 'z.txt'] })
			expect(refused(() => clean(b.build, { spike: true })).refused).toMatch(/interrupted/)
			bring(b.build, { undo })
			// what an interrupted bring finished counts as brought over; what was undone does not
			if (!undo) expect(refused(() => clean(b.build, { spike: true })).brought).toEqual(['a.txt', 'z.txt'])
			expect(get(root, 'a.txt')).toBe(undo ? lines : swap(lines, 'one', 'built'))
			expect(existsSync(join(root, 'z.txt'))).toBe(!undo)
		}
	})
	it('E30: keeps an executable bit and a symbolic link', () => {
		const root = project()
		const b = start(root)
		chmodSync(join(b.tree, 'a.txt'), 0o755)
		symlinkSync('a.txt', join(b.tree, 'link'))
		bring(b.build)
		expect(statSync(join(root, 'a.txt')).mode & 0o111).toBe(0o111)
		expect(readlinkSync(join(root, 'link'))).toBe('a.txt')
	})
})

describe('git', () => {
	it('E41: bring and clean leave HEAD, the index, and the branches as they were', () => {
		const root = project()
		put(root, 'notes.txt', 'staged\n')
		git(root, 'add', 'notes.txt')
		const state = () => [git(root, 'rev-parse', 'HEAD'), git(root, 'ls-files', '-s'), git(root, 'branch', '--list')]
		const before = state()
		const b = start(root)
		edit(b.tree, 'a.txt', 'ten', 'built')
		put(b.tree, 'made.txt', 'm\n')
		expect(bring(b.build)).toMatchObject({ verified: true })
		expect(state()).toEqual(before)
		expect(git(root, 'status', '--porcelain')).toBe(' M a.txt\nM  notes.txt\n?? made.txt\n')
		approve(b.build)
		expect(state()).toEqual(before)
		expect(git(root, 'worktree', 'list').trim().split('\n')).toHaveLength(1)
	})
})

describe('clean and list', () => {
	it('E26: a build is kept and says what it holds, and a spike is removed without asking', () => {
		const root = project()
		const b = start(root)
		appendFileSync(join(b.tree, 'a.txt'), 'built\n')
		put(b.tree, 'node_modules/x/i.js', '1\n')
		rmSync(join(b.tree, 'notes.txt'))
		const held = refused(() => clean(b.build))
		expect(held.notBroughtOver).toEqual(['a.txt', 'node_modules/', 'notes.txt'])
		expect(existsSync(b.tree)).toBe(true)
		clean(b.build, { spike: true })
		expect(existsSync(b.build)).toBe(false)
		expect(git(root, 'worktree', 'list').trim().split('\n')).toHaveLength(1)
	})
	it('E26: a spike that anything was brought over from is a kept build', () => {
		const root = project()
		const b = start(root)
		edit(b.tree, 'a.txt', 'one', 'built')
		bring(b.build)
		put(b.tree, 'new', 'later\n')
		expect(refused(() => clean(b.build, { spike: true })).notBroughtOver).toEqual(['new'])
		expect(existsSync(b.tree)).toBe(true)
		approve(b.build)
		expect(existsSync(b.build)).toBe(false)
	})
	it('E26: a second bring and a revert leave the build until it is named as approved', () => {
		for (const repo of [true, false]) {
			const root = project({ 'a.txt': lines }, repo)
			const b = start(root)
			const over = () => {
				const asked = check(b.build) as { token: string }
				bring(b.build, repo ? {} : { approve: ['a.txt'], asOf: asked.token })
			}
			edit(b.tree, 'a.txt', 'ten', 'built')
			over()
			edit(b.tree, 'a.txt', 'two', 'more')
			over()
			put(root, 'a.txt', lines)
			const held = refused(() => clean(b.build))
			expect(held).toMatchObject({ brought: ['a.txt'], notBroughtOver: [] })
			expect(get(b.tree, 'a.txt')).toContain('built')
			clean(b.build, { approved: b.build, asOf: held.token })
			expect(existsSync(b.build)).toBe(false)
		}
	})
	it('E26: a yes holds only for the build it names, as it was when asked', () => {
		const root = project()
		const b = start(root)
		const other = start(root)
		const { token } = refused(() => clean(b.build))
		expect(refused(() => clean(b.build, { approved: other.build, asOf: token })).refused).toMatch(/--approved/)
		expect(refused(() => clean(b.build, { approved: b.build })).refused).toMatch(/--as-of/)
		put(b.tree, 'later.txt', 'l\n')
		expect(refused(() => clean(b.build, { approved: b.build, asOf: token })).notBroughtOver).toEqual(['later.txt'])
		expect(existsSync(b.tree)).toBe(true)
	})
	// root writes into a read-only folder, so git would not fail
	it.skipIf(process.getuid?.() === 0)(
		'E42: a worktree git cannot remove keeps the build until git lists it no more',
		() => {
			for (const spike of [true, false])
				for (const locked of ['.git/worktrees', '.git/worktrees/tree']) {
					const root = project()
					put(root, 'notes.txt', 'uncommitted\n')
					const b = start(root)
					const again = () => (spike ? clean(b.build, { spike }) : approve(b.build))
					const listed = () => git(root, 'worktree', 'list').trim().split('\n')
					chmodSync(join(root, locked), 0o500)
					try {
						// the second try is of a tree whose files git has already deleted
						for (let i = 0; i < (locked.endsWith('tree') ? 2 : 1); i++) {
							expect(refused(again).refused).toMatch(/could not remove.*may already be gone.*where \.git is writable/)
							expect(existsSync(join(b.build, 'build.json'))).toBe(true)
						}
						expect(listed()).toHaveLength(locked.endsWith('tree') ? 2 : 1)
						expect(get(root, 'notes.txt')).toBe('uncommitted\n')
						expect(git(root, 'status', '--porcelain')).toBe(' M notes.txt\n')
					} finally {
						chmodSync(join(root, locked), 0o700)
					}
					again()
					expect(existsSync(b.build)).toBe(false)
					expect(listed()).toHaveLength(1)
				}
		},
	)
	it('E29: only a build this command made is removed', () => {
		const root = project()
		expect(refused(() => clean(root)).refused).toMatch(/not a build/)
		expect(existsSync(root)).toBe(true)
	})
	it('E31: list names the standing builds of this project alone', () => {
		const root = project()
		const b = start(root)
		start(project())
		put(b.tree, 'x', 'x\n')
		expect(list(root)).toMatchObject({ builds: [{ build: b.build, notBroughtOver: ['x'] }] })
	})
	it('E32: is run as the built script, which prints JSON and fails when it refuses', () => {
		const script = resolve(import.meta.dirname, '../../skills/sdd/scripts/build.mjs')
		const root = project()
		const run = (...args: string[]) => spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' })
		const { build, tree } = JSON.parse(run('start').stdout)
		put(tree, 'x', 'x\n')
		const kept = run('clean', '--build', build)
		expect(kept.status).toBe(1)
		const { notBroughtOver, token } = JSON.parse(kept.stdout)
		expect(notBroughtOver).toEqual(['x'])
		expect(run('bring').status).toBe(2)
		expect(run('clean', '--build', build, '--approved', build, '--as-of', token).status).toBe(0)
	})
})

describe('nothing is written or removed through a symbolic link', () => {
	const outside = () => mkdtempSync(join(home, 'o-'))
	it('E33: start keeps the files a linked folder points to, outside the project or inside it', () => {
		for (const inside of [false, true]) {
			const root = project({ 'd/f': 'one\n' })
			put(root, 'd/f', 'uncommitted\n')
			const target = inside ? join(root, 'newd') : join(outside(), 'd')
			renameSync(join(root, 'd'), target)
			symlinkSync(target, join(root, 'd'))
			const b = start(root)
			expect(readFileSync(join(target, 'f'), 'utf8')).toBe('uncommitted\n')
			expect(b.linksDropped).toEqual(inside ? [] : ['d'])
			expect(existsSync(join(b.tree, 'd'))).toBe(inside)
			if (inside) expect(realpathSync(join(b.tree, 'd'))).toBe(join(b.tree, 'newd'))
		}
	})
	it('E33: --copy through a linked folder is refused and removes nothing', () => {
		const root = project()
		const o = outside()
		put(o, '.env', 'S\n')
		symlinkSync(o, join(root, 'conf'))
		expect(refused(() => start(root, ['conf/.env'])).refused).toMatch(/symbolic link/)
		expect(get(o, '.env')).toBe('S\n')
	})
	it('E33: a folder the build turns into a link brings nothing through it, and clean leaves its target', () => {
		const root = project({ 'd/f': 'one\n' })
		const o = outside()
		put(o, 'f', 'theirs\n')
		const b = start(root)
		rmSync(join(b.tree, 'd'), { recursive: true })
		symlinkSync(o, join(b.tree, 'd'))
		bring(b.build)
		expect(lstatSync(join(root, 'd')).isSymbolicLink()).toBe(true)
		expect(get(o, 'f')).toBe('theirs\n')
		approve(b.build)
		expect(get(o, 'f')).toBe('theirs\n')
	})
})

describe('a judge broke these', () => {
	it('E34: a token does not stand once the build changed what bringing it over removes', () => {
		const root = project({ f: 'base\n' })
		put(root, 'f', 'base\nmine1\nmine2\n')
		const b = start(root)
		put(b.tree, 'f', 'base\nmine2\n')
		const asked = check(b.build) as { token: string }
		put(b.tree, 'f', 'wipe\n')
		expect(refused(() => bring(b.build, { approve: ['f'], asOf: asked.token })).refused).toMatch(/--as-of/)
		expect(get(root, 'f')).toBe('base\nmine1\nmine2\n')
	})
	it('E34: a token stands when only --leave is added', () => {
		const root = project()
		edit(root, 'a.txt', 'two', 'mine')
		const b = start(root)
		edit(b.tree, 'a.txt', 'mine', 'built')
		put(b.tree, 'x', 'x\n')
		const asked = check(b.build) as { token: string }
		bring(b.build, { approve: ['a.txt'], leave: ['x'], asOf: asked.token })
		expect(get(root, 'a.txt')).toContain('built')
	})
	it('E35: an uncommitted line-ending conversion, or end-of-file newline, is not rewritten unasked', () => {
		for (const [mine, built] of [
			[lines.replaceAll('\n', '\r\n'), lines],
			[lines.slice(0, -1), lines],
		] as const) {
			const root = project()
			put(root, 'a.txt', mine)
			const b = start(root)
			put(b.tree, 'a.txt', built)
			expect(refused(() => bring(b.build)).needsApproval).toHaveLength(1)
			expect(get(root, 'a.txt')).toBe(mine)
		}
	})
	it('E37: a file that became a folder, or a folder a file, is brought over', () => {
		const root = project({ f: 'f\n', 'd/x': 'x\n' })
		const b = start(root)
		rmSync(join(b.tree, 'f'))
		put(b.tree, 'f/y', 'y\n')
		rmSync(join(b.tree, 'd'), { recursive: true })
		put(b.tree, 'd', 'now a file\n')
		bring(b.build)
		expect(get(root, 'f/y')).toBe('y\n')
		expect(get(root, 'd')).toBe('now a file\n')
	})
	it('E37: a folder holding a file of the Council stays in the way', () => {
		const root = project({ 'd/x': 'x\n' })
		const b = start(root)
		rmSync(join(b.tree, 'd'), { recursive: true })
		put(b.tree, 'd', 'file\n')
		put(root, 'd/mine', 'm\n')
		expect(refused(() => bring(b.build)).overlaps).toEqual(['d'])
		expect(get(root, 'd/x')).toBe('x\n')
	})
	it('E38: a spike keeps a build holding the only copy of a changed local file', () => {
		for (const repo of [true, false]) {
			const root = project({ '.gitignore': '.env\n', 'a.txt': 'a\n' }, repo)
			put(root, '.env', 'KEY=1\n')
			const b = start(root, repo ? ['.env'] : [])
			put(b.tree, '.env', 'KEY=2\n')
			put(b.tree, 'made.js', 'm\n')
			expect(refused(() => clean(b.build, { spike: true })).wouldLose).toEqual(['.env'])
			clean(b.build, { spike: true, drop: ['.env'] })
			expect(existsSync(b.build)).toBe(false)
		}
	})
	it('E40: a link leading into the project is repointed to the build copy, so writing through it stays there', () => {
		for (const repo of [true, false]) {
			const root = project({ 'a.txt': 'a\n' }, repo)
			put(root, 'data/f', 'mine\n')
			symlinkSync(join(root, 'data'), join(root, 'cfg'))
			symlinkSync('cfg', join(root, 'again'))
			if (repo) {
				git(root, 'add', 'cfg', 'again')
				git(root, 'commit', '-qm', 'links')
			}
			const b = start(root)
			writeFileSync(join(b.tree, 'cfg/f'), 'built\n')
			writeFileSync(join(b.tree, 'again/f'), 'again\n')
			expect(get(root, 'data/f')).toBe('mine\n')
			expect(get(b.tree, 'data/f')).toBe('again\n')
			// data/f was never committed, so the build rewriting it asks
			expect(check(b.build)).toMatchObject({ needsApproval: [{ path: 'data/f' }] })
		}
	})
	it('E40: a link leading outside, also through a chain, is dropped unless it is named to keep', () => {
		const o = mkdtempSync(join(home, 'o-'))
		put(o, 'f', 'theirs\n')
		const root = project()
		symlinkSync(o, join(root, 'b'))
		symlinkSync('b', join(root, 'a'))
		const b = start(root)
		expect(b.linksDropped).toEqual(['a', 'b'])
		expect(existsSync(join(b.tree, 'a'))).toBe(false)
		expect(check(b.build)).toMatchObject({ brings: [] })
		expect(start(root, [], ['b']).linksDropped).toEqual(['a'])
	})
	it('E35: an uncommitted turn of a file into a link, or removal of a blank line, is not undone unasked', () => {
		const root = project({ 'a.txt': lines, 't.txt': 'x', 'b.txt': 'one\n\ntwo\n' })
		rmSync(join(root, 't.txt'))
		symlinkSync('x', join(root, 't.txt'))
		put(root, 'b.txt', 'one\ntwo\n')
		const b = start(root)
		rmSync(join(b.tree, 't.txt'))
		put(b.tree, 't.txt', 'x')
		put(b.tree, 'b.txt', 'one\n\ntwo\n')
		expect(refused(() => bring(b.build)).needsApproval.map((n: any) => n.path)).toEqual(['b.txt', 't.txt'])
	})
	it('E18: a file edited while the bring writes is kept, and the rest is put back', () => {
		const root = project()
		const b = start(root)
		edit(b.tree, 'a.txt', 'one', 'built')
		edit(b.tree, 'notes.txt', 'notes', 'built')
		expect(() => bring(b.build, {}, { written: () => put(root, 'notes.txt', 'mine\n') })).toThrow(/changed/)
		expect(get(root, 'a.txt')).toBe(lines)
		expect(get(root, 'notes.txt')).toBe('mine\n')
	})
	it('E37: a folder in the way of --overwrite is named as in the way', () => {
		const root = project({ 'a.txt': 'a\n' })
		const b = start(root)
		put(b.tree, 'n', 'file\n')
		put(root, 'n/mine', 'm\n')
		expect(refused(() => bring(b.build)).refused).toMatch(/inTheWay/)
		expect(get(root, 'n/mine')).toBe('m\n')
	})
})
