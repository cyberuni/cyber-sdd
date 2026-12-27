#!/usr/bin/env node
// Builds the page and its cases into built/, a small plugin of its own, since a script check reaches its helper only in a
// plugin. built/ is not committed: round.mjs and the tests build it themselves.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const say = (text) => process.stdout.write(`${text}\n`)
const here = import.meta.dirname
const fixtures = join(here, '../../packages/cyber-sdd/skills/sdd/evals/files')
/** Each case, and the project it starts from. The round runs them in this order. */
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

export function build(out = join(here, 'built')) {
	rmSync(out, { recursive: true, force: true })
	const skill = join(out, 'skills/carry')
	const evals = join(skill, 'evals')
	mkdirSync(join(evals, 'setup'), { recursive: true })
	mkdirSync(join(out, '.claude-plugin'), { recursive: true })
	writeFileSync(
		join(out, '.claude-plugin/plugin.json'),
		`${JSON.stringify({ name: 'end-check', version: '0.0.0', description: 'A prototype for a test.' }, null, '\t')}\n`,
	)
	cpSync(join(here, 'page.md'), join(skill, 'SKILL.md'))
	cpSync(join(here, 'cases/evals.yaml'), join(evals, 'evals.yaml'))
	cpSync(join(here, 'cases/check.mjs'), join(evals, 'check.mjs'))
	cpSync(join(here, 'statements.mjs'), join(evals, 'statements.mjs'))
	for (const [name, files] of Object.entries(CASES)) {
		writeFileSync(join(evals, `setup/${name}.mjs`), readFileSync(join(here, 'cases/setup.mjs')), { mode: 0o755 })
		for (const from of PROJECTS[files]) cpSync(from, join(evals, 'files', files), { recursive: true })
	}
	return out
}
if (import.meta.main) say(`built ${relative(process.cwd(), build()) || '.'}`)
