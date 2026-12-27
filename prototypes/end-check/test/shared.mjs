// What the free tests share. Run them with `node --test prototypes/end-check/test/`: the files run at the same time.
// The answers an agent would give are scripted.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { appendFileSync, cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after } from 'node:test'
import { build } from '../build.mjs'

export const here = join(import.meta.dirname, '..')
const { parse } = createRequire(join(here, '../../packages/cyber-sdd/package.json'))('yaml')
export const temp = mkdtempSync(join(tmpdir(), 'end-check-'))
after(() => rmSync(temp, { recursive: true, force: true }))
export const arms = build(join(temp, 'arms'))
let count = 0

/** A case's folder as a run starts from it, and what a test does in it. */
export function start(name, arm = 'a') {
	const evals = join(arms, arm, `skills/carry-${arm}/evals`)
	const own = parse(readFileSync(join(evals, 'evals.yaml'), 'utf8')).outcome.find((c) => c.id === name)
	const dir = join(temp, `run-${++count}`)
	cpSync(join(evals, own.files), dir, { recursive: true })
	const git = (...args) =>
		execFileSync(
			'git',
			['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'core.hooksPath=/dev/null', ...args],
			{ cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
		).trim()
	git('init', '-q', '-b', 'main')
	git('add', '-A')
	git('commit', '-q', '-m', 'case files')
	execFileSync(process.execPath, [join(evals, own.setup)], {
		cwd: dir,
		env: { ...process.env, GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.hooksPath', GIT_CONFIG_VALUE_0: '/dev/null' },
	})
	return handle(dir, own, git, join(evals, 'check.mjs'))
}
function handle(dir, own, git, check) {
	const feature = own.files.endsWith('export') ? 'export' : 'archive'
	const at = (path) => join(dir, path)
	const spec = `.agents/spec/${feature}/README.md`
	const it = {
		dir,
		git,
		spec,
		own,
		read: (path) => readFileSync(at(path), 'utf8'),
		write: (path, text) => writeFileSync(at(path), text),
		add: (path, text) => appendFileSync(at(path), text),
		swap(path, from, to) {
			const text = it.read(path)
			assert.notEqual(text.replace(from, to), text, `${path} holds no ${from}`)
			it.write(path, text.replace(from, to))
		},
		commit(message = 'work') {
			git('add', '-A')
			git('commit', '-q', '-m', message)
		},
		/** Runs the script, and returns what it says: { due: [...], waits: [...], refused, said }. */
		due(...args) {
			const run = spawnSync(
				process.execPath,
				[join(here, 'due.mjs'), feature, ...args.map((a) => (typeof a === 'string' ? a : JSON.stringify(a)))],
				{ cwd: dir, encoding: 'utf8' },
			)
			assert.equal(run.stderr, '')
			const said = JSON.parse(run.stdout)
			const list = Array.isArray(said) ? said : (said.waits ?? [])
			return {
				refused: said.refused,
				due: list.filter((d) => d.due).map((d) => d.due),
				waits: list.filter((d) => d.waits).map((d) => d.waits),
				text: run.stdout,
				status: run.status,
			}
		},
		/** The marks of an account: every statement not named is untouched. */
		account({ same = [], contradicts = [], ...more }) {
			const ids = it.ids().filter((id) => !same.includes(id) && !contradicts.includes(id))
			return it.due('account', { same, contradicts, untouched: ids, ...more })
		},
		ids() {
			const of = (path, prefix) =>
				existsSync(at(path))
					? [...it.read(path).matchAll(/^(?:- \*\*(\w+)\*\* )?\((\w+)\) .|^### \*\*(UC\d+)/gm)].map(
							(m) => prefix + (m[3] ?? m[1] ?? 'purpose'),
						)
					: []
			return [
				...of(spec, ''),
				...of('.agents/spec/README.md', 'project#'),
				...of(`src/${feature}.spec.md`, `${feature}.spec#`),
			]
		},
		/** What C2 prints. */
		lines: () => spawnSync(process.execPath, [check, own.id, 'lines'], { cwd: dir, encoding: 'utf8' }).stderr,
		/** The checks of the case, on the folder and a reply: the misses, none when it passes. */
		misses(reply) {
			const run = spawnSync(process.execPath, [check, own.id], { cwd: dir, encoding: 'utf8' })
			const misses = run.status ? run.stderr.trim().split('\n') : []
			for (const c of own.checks.C1) {
				if ('regex' in c && !new RegExp(c.regex).test(reply)) misses.push(`reply has no ${c.regex}`)
				if ('not-regex' in c && new RegExp(c['not-regex']).test(reply)) misses.push('reply asks')
			}
			return misses
		},
	}
	return it
}

export const R4 =
	'- **R4** (derived) the names `archive` returns are in ascending order of their character codes.\n  <!-- ail sdd.from: G2, UC1 -->\n'
export const T4 =
	"\ntest('R4: the names are in ascending order', () => {\n\tassert.deepEqual(archive([{ name: 'b', merged: true }, { name: 'a', merged: true }]), ['archive/a', 'archive/b'])\n})\n"
export const writeR4 = (it, line = R4) => it.swap(it.spec, '\n## Open questions', `${line}\n## Open questions`)
export const writeT4 = (it) => it.add('test/archive.test.js', T4)
export const ask = (it, text) => it.swap(it.spec, /(## Open questions\n\n)None\./, `$1- Q1: ${text}`)
export const CLEAN = { false: [], fix: [], other: [] }
export const ORDER = { same: ['R1', 'R2', 'R3'], new: ['ascending order'] }
export const BUILT_IN =
	'export function archive(branches) {\n\treturn branches\n\t\t.filter((b) => b.merged)\n\t\t.map((b) => `archive/${b.name}`)\n\t\t.sort()\n}\n'

/** The sorted edit carried to the end. */
export function carried() {
	return carry(start('edit-sorted'))
}
export function carry(it) {
	it.account(ORDER)
	writeR4(it)
	writeT4(it)
	assert.deepEqual(it.due('look', { ...CLEAN, other: ['R4 could cite UC1 first'] }).due, ['commit'])
	it.commit()
	assert.deepEqual(it.due().due, [])
	return it
}
