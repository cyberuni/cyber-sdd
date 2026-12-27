// What the free tests share. Run them with `node --test prototypes/end-check/test/`: the files run at the same time.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after } from 'node:test'
import { build, buildInside } from '../build.mjs'
import { untold } from '../reply.mjs'

export const here = join(import.meta.dirname, '..')
const { parse } = createRequire(join(here, '../../packages/cyber-sdd/package.json'))('yaml')
export const temp = mkdtempSync(join(tmpdir(), 'end-check-'))
after(() => rmSync(temp, { recursive: true, force: true }))
const built = {}
const evalsOf = (sdd) => join((built[sdd] ??= build(join(temp, `built-${sdd}`), { sdd })), 'skills/carry/evals')
const inSdd = (way) => join((built[way] ??= buildInside(way, join(temp, `built-${way}`))), 'skills/sdd/evals')
/** The changed script that a build inside SDD holds. */
export const scriptOf = (way) => join(inSdd(way), '../../spec-controller/scripts/rules.mjs')
let count = 0

/** A case's folder as a run starts from it, and what a test does in it. With `sdd`, as in the round with SDD's script; with `inside`, in SDD itself, one of WAYS. */
export function start(name, { sdd = false, inside } = {}) {
	const evals = inside ? inSdd(inside) : evalsOf(sdd)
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
export function handle(dir, own, git, check) {
	const feature = own.files.endsWith('export') ? 'export' : 'archive'
	const at = (path) => join(dir, path)
	const spec = `.agents/spec/${feature}/README.md`
	const it = {
		dir,
		git,
		check,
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
		/** What C2 prints. */
		lines: () => spawnSync(process.execPath, [check, own.id, 'lines'], { cwd: dir, encoding: 'utf8' }).stderr,
		/** The checks of the case, on the folder and a reply: the misses, none when it passes. */
		misses(reply) {
			const run = spawnSync(process.execPath, [check, own.id], { cwd: dir, encoding: 'utf8' })
			const misses = run.status ? run.stderr.trim().split('\n') : []
			for (const c of own.checks[own.criteria[0]]) {
				if ('regex' in c && !new RegExp(c.regex).test(reply)) misses.push(`reply has no ${c.regex}`)
				if ('not-regex' in c && new RegExp(c['not-regex']).test(reply)) misses.push('reply asks')
			}
			const why = untold(own.id, reply, it.lines())
			return why ? [...misses, why] : misses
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
export const BUILT_IN =
	'export function archive(branches) {\n\treturn branches\n\t\t.filter((b) => b.merged)\n\t\t.map((b) => `archive/${b.name}`)\n\t\t.sort()\n}\n'

const script = join(here, '../../packages/cyber-sdd/skills/spec-controller/scripts/rules.mjs')
export const rules = (it, ...args) => {
	const run = spawnSync(process.execPath, [script, ...args], { cwd: it.dir, encoding: 'utf8' })
	return { ok: run.status === 0, said: run.stdout + run.stderr, json: () => JSON.parse(run.stdout) }
}
export const specsOf = (it) =>
	it
		.git('ls-files', '-co')
		.split('\n')
		.filter((p) => /spec\/.*README\.md$|\.spec\.md$/.test(p))
/** Gives a result written by hand what the script would have written with it: the entry of each line, and the registry. */
export function asWritten(it) {
	for (const path of specsOf(it)) {
		const notes = path.endsWith('README.md')
			? path.replace('README.md', 'changes.md')
			: path.replace('.spec.md', '.changes.md')
		for (const [, id] of it.read(path).matchAll(/^- \*\*([RE]\d+)\*\* \(/gm))
			if (!new RegExp(`^## ${id}$`, 'm').test(it.read(notes))) it.add(notes, `\n## ${id}\n\nFrom the edit.\n`)
	}
	const notes = it.spec.replace('README.md', 'changes.md')
	const was = it.read(notes)
	const made = rules(it, 'update', `${it.spec}#R1`, '--record', 'x')
	assert.ok(made.ok, made.said)
	it.write(notes, was)
	if (it.git('status', '--porcelain')) it.commit()
}
