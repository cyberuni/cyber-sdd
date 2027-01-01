import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { workspacePackages } from './workspace.js'

let top: string
const put = (path: string, text = '{}\n') => {
	mkdirSync(dirname(join(top, path)), { recursive: true })
	writeFileSync(join(top, path), text)
}
const pkg = (...at: string[]) => {
	for (const p of at) put(`${p}/package.json`)
}
const found = () => workspacePackages(top)

beforeEach(() => {
	top = mkdtempSync(join(tmpdir(), 'workspace-'))
})
afterEach(() => rmSync(top, { recursive: true, force: true }))

describe('the packages a repository’s workspace settings name (init#R3, init#R11)', () => {
	it('E1: the pnpm workspace file names them', () => {
		put('pnpm-workspace.yaml', 'packages:\n  - packages/*\n')
		pkg('packages/apex', 'packages/other', 'code/ts')
		expect(found()).toEqual({ ok: true, packages: ['packages/apex', 'packages/other'] })
	})
	it('E2: the workspaces of the root package.json name them, as a list or as an object', () => {
		pkg('packages/apex', 'code/ts')
		put('package.json', '{"workspaces":["packages/*"]}')
		expect(found()).toEqual({ ok: true, packages: ['packages/apex'] })
		put('package.json', '{"workspaces":{"packages":["code/*"]}}')
		expect(found()).toEqual({ ok: true, packages: ['code/ts'] })
	})
	it('E3: a pnpm file that lists patterns is followed, and one that lists none is not', () => {
		pkg('packages/apex', 'code/ts')
		put('package.json', '{"workspaces":["code/*"]}')
		put('pnpm-workspace.yaml', 'catalog: {}\n')
		expect(found()).toEqual({ ok: true, packages: ['code/ts'] })
		put('pnpm-workspace.yaml', 'packages:\n  - none/*\n')
		expect(found()).toEqual({ ok: true, packages: [] })
	})
	it('E4: deep patterns, choices, and exclusions are read, and only a folder with a package.json counts', () => {
		put('pnpm-workspace.yaml', 'packages:\n  - "./{packages,apps}/**"\n  - "!**/test"\n')
		pkg('packages/group/apex', 'apps/web', 'packages/group/test')
		put('packages/notes/readme.md', '')
		expect(found()).toEqual({ ok: true, packages: ['apps/web', 'packages/group/apex'] })
	})
	it('E5: installed dependencies and other checkouts are never packages', () => {
		put('pnpm-workspace.yaml', 'packages:\n  - "**"\n')
		pkg('a', 'a/node_modules/dep', 'clone', '.claude/worktrees/w')
		put('clone/.git/HEAD', '')
		expect(found()).toEqual({ ok: true, packages: ['a'] })
	})
	it('E6: settings that cannot be read are named', () => {
		put('pnpm-workspace.yaml', 'packages: [\n')
		expect(found()).toEqual({ ok: false, file: join(top, 'pnpm-workspace.yaml') })
		rmSync(join(top, 'pnpm-workspace.yaml'))
		put('package.json', '{')
		expect(found()).toEqual({ ok: false, file: join(top, 'package.json') })
	})
})
