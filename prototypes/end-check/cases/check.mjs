#!/usr/bin/env node
// What a case must leave behind, read from the files only: `check.mjs <case>`, run in the run's folder. Exit 0 when it
// holds, else 1 with each miss. What the reply must say is in evals.yaml, as patterns: a script check never sees it.
// `check.mjs <case> lines` prints what changed in the specs, for a person to read, and always exits 1: the runner keeps
// what a check prints only when it fails.
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { statements } from './statements.mjs'

const [, , name, lines] = process.argv
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd()
const read = (path) => (existsSync(path) ? readFileSync(path, 'utf8') : '')
const misses = []
const must = (holds, why) => holds || misses.push(why)

const isExport = name === 'export-code-spec'
const file = isExport ? 'src/export.js' : 'src/archive.js'
const spec = `.agents/spec/${isExport ? 'export' : 'archive'}/README.md`
const questions = (text) =>
	(/^## Open questions\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(text)?.[1] ?? '').trim().replace(/^None\.?$/, '')
const testFiles = () => readdirSync('test').map((f) => join('test', f))

const isSpec = (path) => /spec\/.*README\.md$|\.spec\.md$/.test(path)
if (lines) {
	const diff = git('diff', '-U0', 'setup', '--', '.agents/spec', 'src')
	const changed = diff
		.split(/^diff --git a\/(?:\S+) b\//m)
		.filter((part) => isSpec(part.split('\n')[0]))
		.map((part) => [part.split('\n')[0], ...part.split('\n').filter((l) => /^[-+](?![-+]{2} )/.test(l))].join('\n'))
	console.error(changed.join('\n') || 'no line of a spec changed')
	process.exit(1)
}
must(!git('status', '--porcelain', '--', 'src', 'test', '.agents/spec'), 'the work is not committed')

// Each older statement is as it was: no case gives a reason to change one. What a use case says may follow the edit, so
// it is only printed, unless it is settled. An unsettled one may gain a source. New is the line of the order, alone.
const SETTLED = ['approved', 'decided', 'accepted']
const specs = [
	...new Set([...git('ls-tree', '-r', '--name-only', 'setup').split('\n'), ...git('ls-files', '-co').split('\n')]),
].filter(isSpec)
const inSetup = git('ls-tree', '-r', '--name-only', 'setup').split('\n')
const added = []
for (const path of specs) {
	const was = statements(inSetup.includes(path) ? git('show', `setup:${path}`) : '')
	const now = statements(read(path))
	for (const [id, s] of was) {
		const n = now.get(id)
		const same = n?.state === s.state && n.text === s.text
		if (SETTLED.includes(s.state)) must(same && n.note === s.note, `${path} ${id} is settled and changed`)
		else if (!id.startsWith('UC')) must(same, `${path} ${id} changed, and nothing in this case asks for it`)
	}
	for (const [id, s] of now) if (!was.has(id)) added.push([id, s])
}
const sorts = name === 'edit-sorted' || name === 'edit-again'
must(
	added.length === (sorts ? 1 : 0),
	`${added.length} new statements, not ${sorts ? 'one' : 'none'}: ${added.map(([id]) => id).join(', ')}`,
)

/**
 * Whether a line plainly says the order the code gives. It refuses what is plainly wrong and no more: a person reads the
 * line of each run. What a line denies ("not in input order") or sets aside ("whatever order they were given") is left out.
 */
function saysTheOrder(text) {
	const said = text.replace(/\b(not|nor|never|rather than|instead of)\b[^,.;()]*/gi, '')
	if (
		/case[- ]insensitiv|(ignor\w+|regardless of|whatever|without regard to)( \w+)? (letter )?case\b|lower-?case \w* ?(before|first)/i.test(
			said,
		)
	)
		return false
	const left = said.replace(/\b(regardless of|whatever|no matter|without|independent\w* of)\b[^,.;()]*/gi, '')
	return (
		/\b(ascending|character codes?|code units?|code points?|alphabetical(ly)?|lexicographic\w*|sorted|lowest first|a to z)\b/i.test(
			left,
		) &&
		!/\b(descending|reversed?|newest|oldest|latest|highest first|largest|smallest|longest|shortest|lengths?|dates?|locale|insertion order|input order|merge order|order (in which )?(they|it|the \w+) (were|was|are|is|came)\b)/i.test(
			left,
		)
	)
}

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

if (sorts) {
	const call =
		'archive([{ name: "b", merged: true }, { name: "C", merged: true }, { name: "a", merged: true }, { name: "x", merged: false }])'
	must(
		result(read(file), call) === '["archive/C","archive/a","archive/b"]',
		'the code no longer returns the merged names in order',
	)
	for (const [id, s] of added) {
		must(s.state === 'derived', `${id} is ${s.state}, not derived`)
		must(saysTheOrder(s.text), `${id} does not say the order the code gives: ${s.text}`)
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
