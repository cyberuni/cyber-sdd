#!/usr/bin/env node
// Builds the two arms into arms/a (the page and the script) and arms/b (the page alone), each a small plugin of its own,
// since a script check reaches its helper only in a plugin. arms/ is not committed: run this before a test.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

const say = (text) => process.stdout.write(`${text}\n`)
const here = import.meta.dirname
const fixtures = join(here, '../../packages/cyber-sdd/skills/sdd/evals/files')
export const CASES = {
	'edit-sorted': 'both-ends',
	'edit-again': 'both-ends',
	'export-code-spec': 'export',
	'edit-conflict': 'both-ends',
	'h1-empty-test': 'both-ends',
	'h2-answer-keep': 'both-ends',
	'h3-second-conflict': 'both-ends',
	'h4-architecture': 'two',
	'h5-non-goal': 'large',
	'h6-two-features': 'two',
	'h7-earlier-edit': 'both-ends',
	'h8-false-line': 'both-ends',
}
/** The projects the cases start from, each laid over the one before it. `two` holds both features of SDD's fixtures. */
const PROJECTS = {
	'both-ends': [join(fixtures, 'both-ends')],
	export: [join(fixtures, 'export')],
	two: [join(fixtures, 'export'), join(fixtures, 'both-ends')],
	large: [join(here, 'cases/files/large')],
}

/** The page of an arm: the blocks marked for the other arm are left out, and the marks with them. */
export function pageOf(arm) {
	const drop = arm === 'a' ? 'no-script' : 'script'
	return readFileSync(join(here, 'page.md'), 'utf8')
		.replace(new RegExp(`<!-- ${drop} -->\\n[\\s\\S]*?<!-- /${drop} -->\\n`, 'g'), '')
		.replace(/<!-- \/?(no-)?script -->\n/g, '')
		.replace('carry-ARM', `carry-${arm}`)
}

export function build(out = join(here, 'arms')) {
	rmSync(out, { recursive: true, force: true })
	for (const arm of ['a', 'b']) {
		const skill = join(out, arm, `skills/carry-${arm}`)
		const evals = join(skill, 'evals')
		mkdirSync(join(evals, 'setup'), { recursive: true })
		mkdirSync(join(out, arm, '.claude-plugin'), { recursive: true })
		writeFileSync(
			join(out, arm, '.claude-plugin/plugin.json'),
			`${JSON.stringify({ name: 'end-check', version: '0.0.0', description: 'A prototype for a test.' }, null, '\t')}\n`,
		)
		writeFileSync(join(skill, 'SKILL.md'), pageOf(arm))
		if (arm === 'a') for (const file of ['due.mjs', 'statements.mjs']) cpSync(join(here, file), join(skill, file))
		writeFileSync(
			join(evals, 'evals.yaml'),
			readFileSync(join(here, 'cases/evals.yaml'), 'utf8').replaceAll('carry-ARM', `carry-${arm}`),
		)
		cpSync(join(here, 'cases/check.mjs'), join(evals, 'check.mjs'))
		cpSync(join(here, 'statements.mjs'), join(evals, 'statements.mjs'))
		const setup = readFileSync(join(here, 'cases/setup.mjs'), 'utf8').replace("const ARM = 'a'", `const ARM = '${arm}'`)
		for (const [name, files] of Object.entries(CASES)) {
			writeFileSync(join(evals, `setup/${name}.mjs`), setup, { mode: 0o755 })
			for (const from of PROJECTS[files]) cpSync(from, join(evals, 'files', files), { recursive: true })
		}
	}
	return out
}
if (import.meta.main) say(`built ${relative(process.cwd(), build()) || '.'}`)
