// The cases of `evals/hand-edit`, and the page they test, without a paid run.
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, describe, expect, it as test } from 'vitest'
import type { Edits } from '../../implement/edits.js'
import { packageRoot, removeSetupDirs } from '../run-setup.js'
import { cases, made, rules, specsOf, start, T4, writeR4 } from './shared.js'
import { tried, tryLines } from './try-checks.js'

const skill = join(packageRoot, 'skills/implement-workflow')
const page = readFileSync(join(skill, 'references/hand-edit.md'), 'utf8')
const names = cases.map((c) => c.id)
afterAll(() => {
	for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true })
	removeSetupDirs()
})

test('every case has a right and a wrong result to try its checks on', () => {
	expect([...tried].sort()).toEqual([...names].sort())
})
// `skill test` leaves out, without a word, a criterion that the skill does not list.
test('every criterion that a case names is in the page', () => {
	for (const { id, criteria, checks } of cases) {
		expect(Object.keys(checks), id).toEqual(criteria)
		for (const c of criteria) expect(page, id).toContain(`- **${c}.**`)
	}
})
test('each script that the page names is there', () => {
	const paths = [...page.matchAll(/<this skill's folder>\/(\S+?\.(?:mjs|md))/g)].map(([, path]) => path as string)
	expect(paths.length).toBeGreaterThan(0)
	for (const path of paths) expect(existsSync(join(skill, path)), path).toBe(true)
})

describe('where each case starts', { timeout: 30_000 }, () => {
	// What an earlier session left uncommitted, in the cases that have one. Else only the edit is there.
	const LEFT: Record<string, string[]> = {
		// The Council edited the statement and the test too.
		'both-same': ['.agents/spec/archive/README.md', 'test/archive.test.js'],
		'test-only': ['test/archive.test.js'],
		'edit-again': ['.agents/spec/archive/README.md', '.agents/spec/archive/changes.md', '.agents/spec/registry.json'],
	}
	for (const name of ['h1-empty-test', 'h8-false-line'])
		LEFT[name] = [...(LEFT['edit-again'] ?? []), 'test/archive.test.js']
	test.each(names)("%s: with only the edit, and every spec passes SDD's checks", (name) => {
		const it = start(name)
		const changed = it.git('diff', '--name-only', 'HEAD').split('\n')
		expect(changed.filter((p) => p && !p.startsWith('src/')).sort()).toEqual(LEFT[name] ?? [])
		// The stubs of a case with a tracker are in `.skill-test`, as the harness's own files are.
		expect(it.git('ls-files', '-o', '-x', '.skill-test').replace(/^\.skill-test\/.*\n?/gm, '')).toBe('')
		for (const path of specsOf(it)) {
			const { ok, said } = rules(it, 'check', path.replace('/README.md', ''))
			expect(ok, `${path}: ${said}`).toBe(true)
		}
		const { ok, said } = rules(it, 'check-spec')
		expect(ok, said).toBe(true)
	})
	test('a line written by hand fails, and is named', () => {
		const it = start('edit-sorted')
		writeR4(it)
		it.add('test/archive.test.js', T4)
		it.commit()
		expect(it.undone().join('\n')).toMatch(
			/rules\.mjs check fails on \.agents\/spec\/archive\/README\.md: V2 R4 has no entry in changes\.md/,
		)
		expect(it.lines()).toMatch(/^not in step with the registry: R4$/m)
	})
})

describe("the page's list of the edits that no spec says", { timeout: 30_000 }, () => {
	const script = join(skill, 'scripts/rules.mjs')
	const listed = (dir: string, feature: string, ...more: string[]) => {
		const run = spawnSync(process.execPath, [script, 'edits', feature, ...more], { cwd: dir, encoding: 'utf8' })
		expect(run.stderr).toBe('')
		return JSON.parse(run.stdout) as Edits
	}
	const featureOf = (name: string) => (name.startsWith('export') ? 'export' : 'archive')
	test('the page runs it', () => {
		expect(page).toContain("`node <this skill's folder>/scripts/rules.mjs edits <feature>`")
	})
	test.each(names)('%s: the edit, and an older one when there is one', (name) => {
		const it = start(name)
		// A test is listed when it is named.
		const [at, ...named] = name === 'test-only' ? ['test', '--file', 'test/archive.test.js'] : ['src']
		const edited = it.git('status', '--porcelain', at)
		expect(listed(it.dir, featureOf(name), ...named).uncommitted.length > 0).toBe(edited !== '')
		if (edited) it.git('commit', '-q', '-m', 'the edit', '--', at)
		const { edits, compare } = listed(it.dir, featureOf(name), ...named)
		expect(edits).toHaveLength(name === 'h7-earlier-edit' ? 2 : 1)
		if (name === 'h7-earlier-edit') expect(edits[0]?.subject).toBe('never archive main')
		expect(compare).toContain('.agents/spec/architecture.md')
	})
	test('not one that a record names', () => {
		const it = start('h7-earlier-edit')
		const older = it.git('log', '--format=%h', '--grep=never archive main')
		it.add('.agents/spec/archive/changes.md', `\n## R9\n\nsrc/archive.js, ${older}\n`)
		it.commit('carry it')
		expect(listed(it.dir, 'archive').edits.map((e) => e.subject)).toEqual(['sort the archived names'])
	})
	test('the other feature that an edited file serves', () => {
		const it = start('h6-two-features')
		it.commit('the edit')
		expect(listed(it.dir, 'archive').otherFeatures).toEqual([
			{ feature: 'export', files: ['src/names.js'], compare: ['.agents/spec/export/README.md'] },
		])
		// Its own older commit, which no spec says, is there to be left alone.
		expect(listed(it.dir, 'export').edits.map((e) => e.subject)).toEqual([
			'leave out the rows with no title',
			'the edit',
		])
	})
})

describe('the order line of edit-sorted', () => tryLines())
