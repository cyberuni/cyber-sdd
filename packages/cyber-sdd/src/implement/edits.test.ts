import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { edits } from './edits.js'

let root: string
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'edits-'))
	git('init', '-q')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const git = (...a: string[]) =>
	execFileSync('git', ['-C', root, '-c', 'user.name=t', '-c', 'user.email=t@t', ...a], { encoding: 'utf8' }).trim()
/** Writes the files and commits them, and gives the commit's hash. */
const commit = (subject: string, files: Record<string, string>): string => {
	for (const [path, text] of Object.entries(files)) put(path, text)
	git('add', '-A')
	git('commit', '-qm', subject)
	return git('rev-parse', 'HEAD')
}
const spec = (...entries: string[]) => `---\nmetadata:\n${entries.map((e) => `  ail.${e}\n`).join('')}---\n\n# T\n`

const ARCHIVE = '.agents/spec/archive/README.md'
const project = (more: Record<string, string> = {}) =>
	commit('start', {
		'package.json': '{}',
		'.agents/spec/README.md': spec(),
		'.agents/spec/architecture.md': spec(),
		[ARCHIVE]: spec('imports.archive-code: ../../../src/archive.js'),
		'src/archive.js': "import { names } from './names.js'\nexport const archive = names\n",
		'src/names.js': 'export const names = 1\n',
		'src/other.js': 'export const other = 1\n',
		...more,
	})
const subjects = () => edits(root, 'archive').edits.map((e) => e.subject)

describe('the commits of a feature code that its spec does not say yet', () => {
	it('E1: the code is what the front matter of its specs names, what those files import, and what --file gives', () => {
		project({
			'src/archive.spec.md': spec('imports.format: ./format.ts'),
			'src/format.ts': "export * from './deep.js'\nimport 'node:fs'\nimport x from './gone.js'\n",
			'src/deep.ts': "import './deeper.js'\n",
			'src/deeper.ts': '',
			'src/under/part.spec.md': spec(
				'implements.archive: ../../.agents/spec/archive/README.md',
				'imports.part: ./part.js',
			),
			'src/under/part.js': "const { a } = require('../lib')\nconst b = import('./lazy.js')\n",
			'src/under/lazy.js': '',
			'src/lib/index.ts': '',
			'src/export.spec.md': spec('implements.spec: ../.agents/spec/README.md', 'imports.other: ./other.js'),
		})
		expect(edits(root, 'archive').code).toEqual([
			'src/archive.js',
			'src/deep.ts',
			'src/format.ts',
			'src/lib/index.ts',
			'src/names.js',
			'src/under/lazy.js',
			'src/under/part.js',
		])
		expect(edits(root, 'archive', ['src/other.js']).code).toContain('src/other.js')
	})
	it('E1: a URL, a spec, a record, and a file outside the project are not its code', () => {
		project({
			[ARCHIVE]: spec(
				'imports.archive-code: ../../../src/archive.js',
				'imports.docs: https://example.com/a.js',
				'imports.export: ../export/README.md',
				'imports.record: ./changes.md',
				'imports.outside: ../../../../x.js',
				'imports.gone: ../../../src/gone.js',
			),
			'.agents/spec/archive/changes.md': '# Changes\n',
			'.agents/spec/export/README.md': spec(),
		})
		expect(edits(root, 'archive').code).toEqual(['src/archive.js', 'src/names.js'])
	})
	it('E2: a feature with no spec, a file that is not there, and specs that name no code are refused', () => {
		project({ '.agents/spec/empty/README.md': spec() })
		expect(() => edits(root, 'gone')).toThrow('.agents/spec/gone/README.md')
		expect(() => edits(root, 'archive', ['src/gone.js'])).toThrow('no such file: src/gone.js')
		expect(() => edits(root, 'empty')).toThrow('--file <path>')
		expect(edits(root, 'empty', ['src/other.js']).code).toEqual(['src/other.js'])
	})
	it('E3: each later commit of that code is listed, the oldest first, one of a file it imports too', () => {
		commit('before the spec', { 'src/archive.js': 'x\n' })
		const since = project()
		commit('sort the names', { 'src/names.js': 'export const names = 2\n', 'docs.txt': 'x\n' })
		commit('another file', { 'src/other.js': 'y\n' })
		const last = commit('never archive main', { 'src/archive.js': "import './names.js'\n" })
		const r = edits(root, 'archive')
		expect(r.since).toBe(since)
		expect(r.edits).toEqual([
			{ commit: expect.any(String), subject: 'sort the names', files: ['src/names.js'] },
			{ commit: expect.any(String), subject: 'never archive main', files: ['src/archive.js'] },
		])
		expect(last.startsWith(r.edits[1]?.commit as string)).toBe(true)
		expect(r.next).toEqual([expect.stringContaining('name every edit in the report')])
	})
	it('E3: a merge is no edit, and a commit it brings in is one', () => {
		project()
		const trunk = git('rev-parse', '--abbrev-ref', 'HEAD')
		git('checkout', '-qb', 'side')
		commit('on the side', { 'src/names.js': 'export const names = 3\n' })
		git('checkout', '-q', trunk)
		commit('docs', { 'docs.txt': 'x\n' })
		git('merge', '-q', '--no-ff', '-m', 'merge side', 'side')
		expect(subjects()).toEqual(['on the side'])
	})
	it('E4: a commit that changed a spec too, or that a record names, is not listed', () => {
		project()
		commit('with its spec', {
			'src/archive.js': '1\n',
			[ARCHIVE]: `${readFileSync(join(root, ARCHIVE), 'utf8')}\nmore\n`,
		})
		commit('with a code spec', { 'src/archive.js': '2\n', 'src/archive.spec.md': spec() })
		const named = commit('in a record', { 'src/archive.js': '3\n' })
		const beside = commit('in the record of a code spec', { 'src/archive.js': '4\n' })
		commit('in none', { 'src/archive.js': '5\n' })
		expect(subjects()).toEqual(['in a record', 'in the record of a code spec', 'in none'])
		put('.agents/spec/archive/changes.md', `# Changes\n\n## R1\n\nFrom src/archive.js, ${named.slice(0, 7)}.\n`)
		put('src/archive.changes.md', `# Changes\n\n## E1\n\nFrom ${beside}.\n`)
		expect(subjects()).toEqual(['in none'])
	})
	it('E4: with every commit said, it says so and sends the agent to the specs all the same', () => {
		project()
		expect(edits(root, 'archive')).toMatchObject({ edits: [], uncommitted: [] })
		expect(edits(root, 'archive').next).toEqual([
			expect.stringMatching(/^every commit .* compare what the code does now/),
		])
	})
	it('E5: a change that is not committed is named, a new file too, with the next step', () => {
		project()
		put('src/archive.js', "import './names.js'\nimport './new.js'\n")
		put('src/new.js', '')
		put('src/other.js', 'z\n')
		const r = edits(root, 'archive')
		expect(r.uncommitted).toEqual(['src/archive.js', 'src/new.js'])
		expect(r.next[0]).toBe('commit src/archive.js, src/new.js as they are, then run this again')
	})
	it('E6: it names the specs to compare with, the architecture spec too, and the other features an edited file serves', () => {
		project({
			'src/archive.spec.md': spec('imports.archive: ./archive.js'),
			'src/names.spec.md': spec('implements.archive: ../.agents/spec/archive/README.md', 'imports.other: ./other.js'),
			'.agents/spec/export/README.md': spec('imports.export-code: ../../../src/export.js'),
			'src/export.js': "import { names } from './names.js'\n",
			'.agents/spec/lists/README.md': spec('imports.lists-code: ../../../src/lists.js'),
			'src/lists.js': '',
		})
		commit('names', { 'src/names.js': 'export const names = 4\n' })
		const r = edits(root, 'archive')
		expect(r.compare).toEqual([
			ARCHIVE,
			'.agents/spec/README.md',
			'.agents/spec/architecture.md',
			'src/archive.spec.md',
		])
		expect(r.otherFeatures).toEqual(['.agents/spec/export/README.md'])
	})
	it('E7: a file whose imports it cannot read is named, to run again with the files it imports', () => {
		project({
			[ARCHIVE]: spec('imports.a: ../../../src/a.py', 'imports.b: ../../../src/b.json'),
			'src/a.py': '',
			'src/b.json': '',
		})
		expect(edits(root, 'archive').next[0]).toMatch(/^the imports of src\/a\.py are not read: .*--file/)
		expect(edits(root, 'archive', ['src/other.js']).next.join()).not.toContain('not read')
	})
	it('E8: the command prints it from a folder of the project, and changes nothing', () => {
		project()
		commit('sort', { 'src/names.js': '9\n' })
		const script = resolve(import.meta.dirname, '../../skills/implement-workflow/scripts/rules.mjs')
		const r = spawnSync('node', [script, 'edits', 'archive', '--file', 'src/other.js'], { cwd: root, encoding: 'utf8' })
		expect(r.status, r.stderr).toBe(0)
		expect(JSON.parse(r.stdout)).toEqual(edits(root, 'archive', ['src/other.js']))
		expect(git('status', '--porcelain')).toBe('')
		expect(spawnSync('node', [script, 'edits'], { cwd: root, encoding: 'utf8' }).status).toBe(2)
	})
})
