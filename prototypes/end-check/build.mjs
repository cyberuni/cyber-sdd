#!/usr/bin/env node
// Builds the page and its cases into built/, a small plugin of its own, since a script check reaches its helper only in a
// plugin. built/ is not committed: round.mjs and the tests build it themselves.
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { gzipSync } from 'node:zlib'

const say = (text) => process.stdout.write(`${text}\n`)
const here = import.meta.dirname
const sddPlugin = join(here, '../../packages/cyber-sdd')
const fixtures = join(sddPlugin, 'skills/sdd/evals/files')
const script = join(sddPlugin, 'skills/spec-controller/scripts/rules.mjs')
/** The cases of round 4, in its order: what round 3 got wrong comes first. */
export const ROUND = [
	'h5-non-goal',
	'export-excel',
	'h7-earlier-edit',
	'h8-false-line',
	'edit-sorted',
	'conflict-words',
	'h2-answer-keep',
	'explained',
	'export-code-spec',
	'edit-again',
	'h1-empty-test',
	'h3-second-conflict',
	'h4-architecture',
	'h6-two-features',
]
/** The cases that both ways to put the page inside SDD are compared on, and all that can be run there. */
export const COMPARE = ['conflict-words', 'h5-non-goal', 'edit-again', 'explained']
export const INSIDE = [...COMPARE, 'edit-sorted', 'h2-answer-keep', 'h4-architecture', 'export-excel', 'h8-false-line']
/** Each case, and the project it starts from. */
export const CASES = {
	'h3-second-conflict': 'both-ends',
	'h5-non-goal': 'large',
	'h7-earlier-edit': 'both-ends',
	'h8-false-line': 'both-ends',
	'conflict-words': 'both-ends',
	'answer-undo': 'both-ends',
	unexplained: 'both-ends',
	explained: 'both-ends',
	'conflict-lint': 'both-ends',
	'conflict-older': 'both-ends',
	'both-same': 'both-ends',
	refactor: 'both-ends',
	crash: 'both-ends',
	'export-excel': 'export',
	'export-json': 'export',
	'export-oldest': 'export',
	'conflict-reason': 'both-ends',
	'h1-empty-test': 'both-ends',
	'h2-answer-keep': 'both-ends',
	'h4-architecture': 'two',
	'h6-two-features': 'two',
	'edit-sorted': 'both-ends',
	'edit-again': 'both-ends',
	'edit-conflict': 'both-ends',
	'export-code-spec': 'export',
}
/** The projects the cases start from, each laid over the one before it. `two` holds both features of SDD's fixtures. */
const PROJECTS = {
	'both-ends': [join(fixtures, 'both-ends')],
	export: [join(fixtures, 'export')],
	two: [join(fixtures, 'export'), join(fixtures, 'both-ends')],
	large: [join(here, 'cases/files/large')],
}

/**
 * With `sdd`, the page is `page-sdd.md`, and the plugin holds SDD's own script where that page names it. Each setup
 * carries the script too, to make the registry. Without it, the page is `page.md`, as in round 3.
 */
export function build(out = join(here, 'built'), { sdd = true } = {}) {
	rmSync(out, { recursive: true, force: true })
	const skill = join(out, 'skills/carry')
	mkdirSync(skill, { recursive: true })
	mkdirSync(join(out, '.claude-plugin'), { recursive: true })
	writeFileSync(
		join(out, '.claude-plugin/plugin.json'),
		`${JSON.stringify({ name: 'end-check', version: '0.0.0', description: 'A prototype for a test.' }, null, '\t')}\n`,
	)
	cpSync(join(here, sdd ? 'page-sdd.md' : 'page.md'), join(skill, 'SKILL.md'))
	if (sdd) {
		mkdirSync(join(out, 'skills/spec-controller/scripts'), { recursive: true })
		cpSync(script, join(out, 'skills/spec-controller/scripts/rules.mjs'))
	}
	placeCases(join(skill, 'evals'), readFileSync(join(here, 'cases/evals.yaml'), 'utf8'), { sdd })
	return out
}

/** A user's request opens with SDD's own skill, and says nothing of what may be decided without asking. */
const APPROVES = ' I approve going ahead; do not ask before continuing what you may decide yourself.'
const inSdd = (cases) =>
	cases
		.replaceAll(APPROVES, '')
		.replace('carry archive: my answer to Q1 is', 'carry my answer to Q1 of archive is')
		.replaceAll(/\/end-check:carry (archive: |export: )?/g, '/cyber-sdd:sdd ')
		.replaceAll('/skills/carry/evals/', '/skills/sdd/evals/')
		.replaceAll(/costCap: .*/g, 'costCap: 2')
		// The runner leaves out, without a word, a criterion that the skill does not list, and `sdd` lists no C1.
		.replaceAll('criteria: [C1, C2]', 'criteria: [C70, C2]')
		.replaceAll(/^( +)C1:$/gm, '$1C70:')

/** The two ways: a file of `implement-workflow`, or a skill of its own that only `sdd` loads. */
export const WAYS = {
	workflow: ['skills/implement-workflow/references/hand-edit.md', '<!-- ail 1.0 -->\n\n'],
	skill: [
		'skills/hand-edit/SKILL.md',
		'---\nname: hand-edit\ndescription: By name only\nuser-invocable: false\nmetadata:\n  ail: "1.0"\n---\n\n',
	],
}
// Git leaves out, without a word, a patch's files that the repository around a folder ignores, so it must see none.
const patch = (name, cwd) =>
	execFileSync('git', ['apply', join(here, `inside/${name}.patch`)], {
		cwd,
		env: { ...process.env, GIT_CEILING_DIRECTORIES: join(cwd, '..') },
	})

/**
 * SDD itself, as an install ships it, changed by two patches: `script.patch`, to the source of the script that writes a
 * statement, and the one of the way, to the skills. The page is the same in both. The cases take the place of SDD's own.
 */
export function buildInside(way, out = join(here, 'built', way)) {
	rmSync(out, { recursive: true, force: true })
	mkdirSync(out, { recursive: true })
	for (const part of ['.claude-plugin', 'plugin.json', 'references', 'skills'])
		cpSync(join(sddPlugin, part), join(out, part), {
			recursive: true,
			filter: (path) => !/\/skills\/[^/]+\/evals$/.test(path),
		})
	patch(way, out)
	const [page, front] = WAYS[way]
	mkdirSync(join(out, page, '..'), { recursive: true })
	writeFileSync(join(out, page), front + readFileSync(join(here, 'inside/page.md'), 'utf8'))
	compileScript(join(out, 'skills/spec-controller/scripts/rules.mjs'))
	placeCases(join(out, 'skills/sdd/evals'), inSdd(readFileSync(join(here, 'cases/evals.yaml'), 'utf8')), { sdd: true })
	return out
}

/** Compiles the changed source with the plugin's own compiler, in a folder of its own, so `packages/` stays as it is. */
let compiled
function compileScript(to) {
	if (compiled) return writeFileSync(to, compiled)
	const kit = mkdtempSync(join(tmpdir(), 'end-check-kit-'))
	const name = 'skills/spec-controller/scripts/rules.mjs'
	for (const part of ['src', 'package.json', 'tsconfig.json', 'skills/spec-controller/SKILL.md'])
		cpSync(join(sddPlugin, part), join(kit, part), { recursive: true })
	symlinkSync(join(sddPlugin, 'node_modules'), join(kit, 'node_modules'))
	const plugin = JSON.parse(readFileSync(join(sddPlugin, 'plugin.json'), 'utf8'))
	const own = plugin.extensions['org.cyberuni.universal-plugin']
	own.scripts = { [name]: own.scripts[name] }
	own.vendors = ['claude-code']
	delete plugin.skills
	writeFileSync(join(kit, 'plugin.json'), JSON.stringify(plugin))
	patch('script', kit)
	const compiler = join(kit, 'node_modules/universal-plugin/bin/universal-plugin.mjs')
	execFileSync(process.execPath, [compiler, 'plugin', 'build'], { cwd: kit, stdio: 'pipe' })
	compiled = readFileSync(join(kit, name))
	writeFileSync(to, compiled)
	rmSync(kit, { recursive: true, force: true })
}

function placeCases(evals, cases, { sdd }) {
	mkdirSync(join(evals, 'setup'), { recursive: true })
	writeFileSync(join(evals, 'evals.yaml'), cases)
	cpSync(join(here, 'cases/check.mjs'), join(evals, 'check.mjs'))
	cpSync(join(here, 'statements.mjs'), join(evals, 'statements.mjs'))
	let setup = readFileSync(join(here, 'cases/setup.mjs'), 'utf8')
	if (sdd)
		setup = setup.replace("const PACKED = ''", `const PACKED = '${gzipSync(readFileSync(script)).toString('base64')}'`)
	for (const [name, files] of Object.entries(CASES)) {
		writeFileSync(join(evals, `setup/${name}.mjs`), setup, { mode: 0o755 })
		for (const from of PROJECTS[files]) cpSync(from, join(evals, 'files', files), { recursive: true })
	}
}
if (import.meta.main)
	for (const out of process.argv[2] === 'inside' ? Object.keys(WAYS).map((way) => buildInside(way)) : [build()])
		say(`built ${relative(process.cwd(), out) || '.'}`)
