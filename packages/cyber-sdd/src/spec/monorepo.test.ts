import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { commands } from '../skill-scripts/rules.js'
import { pathsFrom } from '../verdicts/paths.js'
import { defaultRoot, projectPlaces } from './root.js'

let top: string
let was: string
const put = (path: string, text = '') => {
	mkdirSync(dirname(join(top, path)), { recursive: true })
	writeFileSync(join(top, path), text)
}
const dir = (...at: string[]) => {
	for (const p of at) mkdirSync(join(top, p), { recursive: true })
}
const spec = (at: string) =>
	put(
		join(at, '.agents/spec/README.md'),
		'---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n(assumed) One.\n  <!-- ail -->\n',
	)
const git = (...args: string[]) => execFileSync('git', ['-C', top, ...args], { stdio: 'ignore' })
const at = (folder: string) => join(top, folder)
const from = (folder: string) => defaultRoot(at(folder))
const call = (name: keyof typeof commands, args: string[], cwd: string) => {
	process.chdir(at(cwd))
	return (commands[name] as (a: string[]) => unknown)(args)
}

/** The reported repository: a pnpm workspace of `packages/*` beside `code/ts`, which is outside it. */
const monorepo = () => {
	put('package.json', '{}\n')
	put('pnpm-workspace.yaml', 'packages:\n  - packages/*\n')
	put('packages/apex/package.json', '{}\n')
	put('code/ts/package.json', '{}\n')
}

beforeEach(() => {
	was = process.cwd()
	top = realpathSync(mkdtempSync(join(tmpdir(), 'monorepo-')))
	git('init')
})
afterEach(() => {
	process.chdir(was)
	rmSync(top, { recursive: true, force: true })
})

describe('the project of a command in a monorepo (init#R5)', () => {
	const folders = ['.', 'packages/apex', 'code', 'code/ts']

	it('E11: with no project above or below, the one project of the rest of the repository is used', () => {
		monorepo()
		spec('packages/apex')
		for (const folder of folders) expect(from(folder), folder).toEqual({ ok: true, root: at('packages/apex') })
	})
	it('E11: the script commands and the verdict paths read that project from each folder', () => {
		monorepo()
		spec('packages/apex')
		for (const folder of folders) {
			expect(call('check-spec', [], folder), folder).toMatchObject({ valid: true })
			expect(pathsFrom(at(folder)).root, folder).toBe(at('packages/apex'))
		}
	})
	it('E3: several projects the folder is inside none of are listed, and nothing is written', () => {
		monorepo()
		spec('packages/apex')
		spec('packages/other')
		expect(from('code/ts')).toMatchObject({ ok: false, candidates: ['../../packages/apex', '../../packages/other'] })
		expect(() => call('create-spec', ['project', 'feature', '--title', 'T', '--outcome', 'One.'], 'code/ts')).toThrow(
			/2 projects/,
		)
		expect(existsSync(at('packages/apex/.agents/spec/feature'))).toBe(false)
		expect(existsSync(at('code/ts/.agents'))).toBe(false)
	})
	it('E1: a repository with a root spec behaves as before', () => {
		monorepo()
		spec('.')
		for (const folder of folders) expect(from(folder), folder).toEqual({ ok: true, root: top })
	})
	it('E4: a repository with no spec is refused, with a single package and no workspace too', () => {
		put('package.json', '{}\n')
		dir('src')
		expect(from('src')).toMatchObject({ ok: false, candidates: [] })
		expect(projectPlaces(top)).toMatchObject({ projects: [], place: top })
	})
	it('E18: the search enters no nested clone, submodule, or linked worktree', () => {
		monorepo()
		spec('clone')
		put('clone/.git/HEAD')
		spec('sub')
		put('sub/.git', 'gitdir: elsewhere\n')
		spec('.claude/worktrees/w')
		expect(from('code/ts')).toMatchObject({ ok: false, candidates: [] })
		expect(from('.')).toMatchObject({ ok: false, candidates: [] })
	})
	it('E12: the search never leaves the repository', () => {
		spec('.')
		dir('inner/src')
		execFileSync('git', ['init', at('inner')], { stdio: 'ignore' })
		expect(from('inner/src')).toMatchObject({ ok: false, candidates: [] })
	})
	it('E13: a folder git ignores, and installed dependencies, are never searched', () => {
		monorepo()
		spec('packages/apex')
		put('.gitignore', 'out/\n')
		spec('out/copy')
		spec('node_modules/dep')
		expect(from('code/ts')).toEqual({ ok: true, root: at('packages/apex') })
		expect(from('.')).toEqual({ ok: true, root: at('packages/apex') })
	})
	it('E14: outside a git repository only the folders at, above, and below are read', () => {
		rmSync(at('.git'), { recursive: true, force: true })
		spec('a')
		dir('b')
		expect(from('b')).toMatchObject({ ok: false, candidates: [] })
		expect(from('.')).toEqual({ ok: true, root: at('a') })
	})
})

describe('where a new project spec may go (init#R19 to init#R22)', () => {
	const create = (root: string, cwd = '.') =>
		call('create-spec', ['project', '--title', 'T', '--outcome', 'One.', '--root', root], cwd)

	const proposed = (cwd: string, named?: string) => projectPlaces(at(cwd), named)

	it('E15: a named project is matched to a workspace package or a project that has specs', () => {
		monorepo()
		put('packages/apex/package.json', '{"name":"@acme/apex-app"}\n')
		spec('tools/gen')
		for (const name of ['apex', 'packages/apex/', 'apex-app', '@acme/apex-app'])
			expect(proposed('code/ts', name), name).toMatchObject({ place: at('packages/apex') })
		expect(proposed('code/ts', 'gen')).toMatchObject({ root: at('tools/gen'), place: at('tools/gen') })
	})
	it('E19: with no project named, the one the current folder is in is proposed', () => {
		monorepo()
		spec('packages/apex')
		put('packages/web/package.json', '{}\n')
		dir('packages/web/src')
		expect(proposed('packages/web/src')).toMatchObject({ root: at('packages/apex'), place: at('packages/web') })
		expect(proposed('code/ts')).toMatchObject({ place: at('packages/apex') })
	})
	it('E19: with no spec anywhere and no package around, the repository root is proposed', () => {
		monorepo()
		expect(proposed('code/ts')).toMatchObject({ projects: [], place: top })
	})
	it('E20: a name that matches no one project proposes nothing', () => {
		monorepo()
		put('libs/apex/package.json', '{}\n')
		put('pnpm-workspace.yaml', 'packages:\n  - packages/*\n  - libs/*\n')
		expect(proposed('.', 'apex')).toMatchObject({ projects: ['libs/apex', 'packages/apex'] })
		expect(proposed('.', 'apex')).not.toHaveProperty('place')
		expect(proposed('.', 'none')).toMatchObject({ projects: [] })
		expect(proposed('.', 'none')).not.toHaveProperty('place')
	})
	it('E20: several projects and the current folder in none of them proposes nothing', () => {
		monorepo()
		spec('packages/apex')
		spec('tools/gen')
		expect(proposed('code/ts')).toMatchObject({ projects: expect.any(Array) })
		expect(proposed('code/ts')).not.toHaveProperty('place')
	})
	it('E21: no project of another worktree or clone is proposed or found', () => {
		monorepo()
		spec('packages/apex')
		git('add', '-A')
		git('-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-m', 'x')
		git('worktree', 'add', '.worktrees/x')
		rmSync(at('.worktrees/x/packages/apex/.agents'), { recursive: true })
		expect(proposed('.worktrees/x')).toMatchObject({ projects: [], place: at('.worktrees/x') })
		expect(proposed('.worktrees/x', 'apex')).toMatchObject({ place: at('.worktrees/x/packages/apex') })
		expect(proposed('.', 'apex')).toMatchObject({ place: at('packages/apex') })
		expect(() => create(at('packages/apex'), '.worktrees/x')).toThrow(/outside the repository/)
		expect(() => create('.worktrees/x/packages/apex')).toThrow(/another checkout/)
	})
	it('E16: the spec is created in the folder confirmed, and found from the other folders', () => {
		monorepo()
		create('packages/apex')
		expect(existsSync(at('packages/apex/.agents/spec/spec.md'))).toBe(true)
		expect(existsSync(at('.agents'))).toBe(false)
		expect(from('code/ts')).toEqual({ ok: true, root: at('packages/apex') })
	})
	it('E16: a folder that does not exist or is outside the repository takes no spec', () => {
		monorepo()
		expect(() => create('packages/none')).toThrow(/no folder that exists/)
		expect(() => create(tmpdir())).toThrow(/outside the repository/)
		expect(existsSync(at('packages/none'))).toBe(false)
	})
	it('E17: workspace settings that cannot be read are named, and projects with specs still match', () => {
		put('pnpm-workspace.yaml', 'packages: [\n')
		spec('tools/gen')
		expect(proposed('.', 'gen')).toMatchObject({ place: at('tools/gen'), unreadable: at('pnpm-workspace.yaml') })
	})
})
