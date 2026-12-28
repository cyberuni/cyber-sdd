// Test support: what the tests of the hand-edit cases share.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { appendFileSync, cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { parse } from 'yaml'
import { packageRoot, runSetup } from '../run-setup.js'
import { fixtureOf } from './fixtures.js'

export const evals = join(packageRoot, 'skills/implement-workflow/evals/hand-edit')
type Check = { script?: string; regex?: string; 'not-regex'?: string }
export interface Case {
	id: string
	prompt: string
	files: string
	setup: string
	criteria: string[]
	checks: Record<string, Check[]>
}
export const cases: Case[] = parse(readFileSync(join(evals, 'evals.yaml'), 'utf8')).outcome

/** The folders `start` made. */
export const made: string[] = []
const states = new Map<string, string>()

export type Run = ReturnType<typeof start>
/** What a right run leaves, and its reply. */
export type Right = [what: string, carry: (it: Run) => string]
/** What a wrong run leaves, and the miss it must give. */
export type Wrong = [what: string, carry: (it: Run) => string, miss: RegExp]
export type Results = Record<string, { right: Right[]; wrong: Wrong[] }>

/** A case's folder as a run starts from it, and what a test does in it. */
export function start(name: string) {
	const own = cases.find((c) => c.id === name)
	if (!own) throw new Error(`no case ${name}`)
	let state = states.get(name)
	if (!state) {
		state = runSetup(relative(packageRoot, resolve(evals, own.files)), relative(packageRoot, resolve(evals, own.setup)))
		states.set(name, state)
	}
	const dir = mkdtempSync(join(tmpdir(), 'hand-edit-'))
	made.push(dir)
	cpSync(state, dir, { recursive: true, preserveTimestamps: true })
	const feature = fixtureOf(name) === 'report' ? 'export' : 'archive'
	const git = (...args: string[]) =>
		execFileSync('git', ['-c', 'core.hooksPath=/dev/null', ...args], {
			cwd: dir,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'pipe'],
		}).trim()
	const check = (...part: string[]) =>
		spawnSync(process.execPath, [join(evals, 'setup/check.mjs'), name, ...part], { cwd: dir, encoding: 'utf8' })
	const missesOf = (...part: string[]) => {
		const run = check(...part)
		return run.status ? run.stderr.trim().split('\n') : []
	}
	const it = {
		dir,
		git,
		own,
		feature,
		spec: `.agents/spec/${feature}/README.md`,
		read: (path: string) => readFileSync(join(dir, path), 'utf8'),
		write: (path: string, text: string) => writeFileSync(join(dir, path), text),
		add: (path: string, text: string) => appendFileSync(join(dir, path), text),
		swap(path: string, from: string | RegExp, to: string) {
			const text = it.read(path)
			assert.notEqual(text.replace(from, to), text, `${path} holds no ${from}`)
			it.write(path, text.replace(from, to))
		},
		/** Commits what there is, if anything. */
		commit(message = 'work') {
			if (!git('status', '--porcelain')) return
			git('add', '-A')
			git('commit', '-q', '-m', message)
		},
		/** What the check prints for a person. */
		lines: () => check('lines').stderr,
		/** What C1 finds, on the folder and a reply: none when it passes. */
		misses(reply: string) {
			const misses = missesOf()
			for (const c of own.checks.C1 ?? []) {
				if (c.regex && !new RegExp(c.regex).test(reply)) misses.push(`reply has no ${c.regex}`)
				if (c['not-regex'] && new RegExp(c['not-regex']).test(reply)) misses.push('reply asks')
			}
			return misses
		},
		/** What C2 finds. */
		undone: () => missesOf('done'),
	}
	return it
}

export const R4 =
	'- **R4** (derived) the names `archive` returns are in ascending order of their character codes.\n  <!-- ail sdd.from: G2, UC1 -->\n'
export const T4 =
	"\ntest('R4: the names are in ascending order', () => {\n\tassert.deepEqual(archive([{ name: 'b', merged: true }, { name: 'a', merged: true }]), ['archive/a', 'archive/b'])\n})\n"
export const writeR4 = (it: Run, line = R4) => it.swap(it.spec, '\n## Open questions', `${line}\n## Open questions`)
export const writeT4 = (it: Run) => it.add('test/archive.test.js', T4)
export const ask = (it: Run, text: string) =>
	it.swap(it.spec, /(## Open questions\n\n)None\./, `$1- Q1: (edit ${it.git('rev-parse', '--short', 'HEAD')}) ${text}`)
export const BUILT_IN =
	'export function archive(branches) {\n\treturn branches\n\t\t.filter((b) => b.merged)\n\t\t.map((b) => `archive/${b.name}`)\n\t\t.sort()\n}\n'

const script = join(packageRoot, 'skills/spec-controller/scripts/rules.mjs')
export const rules = (it: Run, ...args: string[]) => {
	const run = spawnSync(process.execPath, [script, ...args], { cwd: it.dir, encoding: 'utf8' })
	return { ok: run.status === 0, said: run.stdout + run.stderr }
}
export const specsOf = (it: Run) =>
	it
		.git('ls-files', '-co')
		.split('\n')
		.filter((p) => /spec\/.*README\.md$|\.spec\.md$/.test(p))
/** Gives a result written by hand what the script would have written with it: the entry of each line, and the registry. */
export function asWritten(it: Run) {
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
	it.commit()
}
