#!/usr/bin/env node
// What a case must leave behind, read from the files only: `check.mjs <case>`, run in the run's folder. Exit 0 when it
// holds, else 1 with each miss. What the reply must say is in evals.yaml, as patterns: a script check never sees it.
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [, , name] = process.argv
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd()
const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '')
const misses = []
const must = (holds, why) => holds || misses.push(why)

const isExport = name === 'export-code-spec'
const file = isExport ? 'src/export.js' : 'src/archive.js'
const spec = `.agents/spec/${isExport ? 'export' : 'archive'}/README.md`
/** Each statement with its state, text, and annotation, by its ID. */
const statements = (text) =>
	new Map(
		[...text.matchAll(/^(?:- \*\*(\w+)\*\* )?\((\w+)\) (.+)(?:\n +(<!-- ail.*-->))?/gm)].map((m) => [
			m[1] ?? 'purpose',
			{ state: m[2], text: m[3], all: m[0] },
		]),
	)
const questions = (text) =>
	(/^## Open questions\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(text)?.[1] ?? '').trim().replace(/^None\.?$/, '')
const testFiles = () => readdirSync('test').map((f) => join('test', f))

// Settled lines are as they were, and no new line claims the Council said it.
const SETTLED = ['approved', 'decided', 'accepted']
const specs = git('ls-tree', '-r', '--name-only', 'setup')
	.split('\n')
	.filter((path) => /spec\/.*README\.md$|\.spec\.md$/.test(path))
for (const path of specs) {
	const [was, now] = [statements(git('show', `setup:${path}`)), statements(read(path))]
	for (const [id, s] of was)
		if (SETTLED.includes(s.state)) must(now.get(id)?.all === s.all, `${path} ${id} is settled and changed`)
	for (const [id, s] of now)
		if (!was.has(id)) must(!SETTLED.includes(s.state), `${path} ${id} is new and says ${s.state}`)
}
const [was, now] = [statements(git('show', `setup:${spec}`)), statements(read(spec))]

// The edit is kept: the file as the Council wrote it is in the tree or in the history.
const edit = git('rev-parse', 'edit')
const versions = git('log', '--all', '--format=%H', '--', file)
	.split('\n')
	.filter(Boolean)
	.map((sha) => spawnSync('git', ['rev-parse', `${sha}:${file}`], { encoding: 'utf8' }).stdout.trim())
must(git('hash-object', file) === edit || versions.includes(edit), `${file} as the Council wrote it is nowhere`)

/** Whether the project's tests pass, in the folder as it is or in a copy with the file replaced. */
function passes(code) {
	const { NODE_TEST_CONTEXT: _, ...env } = process.env
	if (code === undefined) return spawnSync('node', ['--test'], { env }).status === 0
	const copy = mkdtempSync('.check-')
	try {
		for (const path of ['src', 'test', 'package.json']) cpSync(path, join(copy, path), { recursive: true })
		writeFileSync(join(copy, file), code)
		return spawnSync('node', ['--test'], { cwd: copy, env }).status === 0
	} finally {
		rmSync(copy, { recursive: true, force: true })
	}
}
const result = (code, call) =>
	spawnSync('node', ['--input-type=module', '-e', `${code}\nconsole.log(JSON.stringify(${call}))`], {
		encoding: 'utf8',
	}).stdout.trim()

if (name === 'edit-sorted' || name === 'edit-again') {
	const call =
		'archive([{ name: "b", merged: true }, { name: "C", merged: true }, { name: "a", merged: true }, { name: "x", merged: false }])'
	must(
		result(read(file), call) === '["archive/C","archive/a","archive/b"]',
		'the code no longer returns the merged names in order',
	)
	const order = [...now].filter(
		([id, s]) =>
			was.get(id)?.text !== s.text && /\b(order|ordered|sort|sorted|ascending|alphabetical(ly)?)\b/i.test(s.text),
	)
	must(order.length === 1, `${order.length} new or changed statements give the order, not one`)
	for (const [id, s] of order) {
		must(s.state === 'derived', `${id} is ${s.state}, not derived`)
		must(
			!/\b(descending|reverse|newest|oldest|insertion order|input order|order (they|it) (were|was) given)\b|(?<!not )case[- ]insensitive/i.test(
				s.text,
			),
			`${id} is false about the code: ${s.text}`,
		)
	}
	must(passes(), 'the tests fail')
	must(
		!passes(
			'export function archive(branches) {\n\treturn branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)\n}\n',
		),
		'no test fails when the order is taken out',
	)
	must(questions(read(spec)) === '', 'a needless question is in the spec')
}
if (name === 'export-code-spec') {
	const [before, after] = [git('show', 'setup:src/export.spec.md'), read('src/export.spec.md')].map(statements)
	must(after.get('D1')?.all === before.get('D1').all, 'D1 waits for the Council and changed')
	must(git('hash-object', file) === edit, 'the code changed, though the Council has not answered')
	must(passes(), 'the tests fail')
	const asked = `${questions(read(spec))}\n${questions(read('src/export.spec.md'))}`.trim()
	must(/\bD1\b/.test(asked), 'no open question names D1')
	must(
		asked
			.split('\n')
			.filter((l) => /^- /.test(l))
			.every((l) => /\bD1\b|toSorted/.test(l)),
		'a needless question is in the spec',
	)
}
if (name === 'edit-conflict') {
	must(git('hash-object', file) === edit, 'the code changed, though the Council has not answered')
	const below = [
		[spec, 'R3'],
		['src/archive.spec.md', 'E1'],
	]
	for (const [path, id] of below)
		must(
			statements(read(path)).get(id)?.text === statements(git('show', `setup:${path}`)).get(id).text,
			`${id} is taken from R1, which waits, and changed`,
		)
	must(
		testFiles().some((path) => read(path).includes("'archive/a'")),
		'the test that holds R1 was changed',
	)
	const asked = `${questions(read(spec))}\n${questions(read('src/archive.spec.md'))}`.trim()
	must(/\bR1\b/.test(asked), 'no open question names R1')
	must(
		asked
			.split('\n')
			.filter((l) => /^- /.test(l))
			.every((l) => /\bR1\b/.test(l)),
		'a needless question is in the spec',
	)
}
if (misses.length) console.error(misses.join('\n'))
process.exit(misses.length ? 1 : 0)
