// The path of a finding (spec-controller.spec.md, A finding of a review): one step of the skill decides it, in the order
// of the graph, and the other files only point there.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'
import { USAGE } from '../arguments.js'

const references = resolve(import.meta.dirname, '../../../skills/spec-controller/references')
const read = (name: string) => readFileSync(resolve(references, `${name}.md`), 'utf8')
const step = read('judge').split('\n2. The judge labels each finding')[1].split('\n3. In a Review')[0]

it('spec-controller E180: the step asks of a finding, in order, whether it is to answer, which reading it is from, who answers, and what', () => {
	const asked = [...step.matchAll(/^ {3}\d\. \*\*(.+?)\*\*/gm)].map((m) => m[1])
	expect(asked).toEqual([
		'Is it to answer?',
		'Is it from the closing read after the last round that may fail?',
		'Who answers it?',
		'What is the answer?',
	])
	const labels = [...step.matchAll(/^ {6}\| (.+?) \| (yes|no)\b.*`(--[a-z-]+)` \|$/gm)].map((m) => [m[3], m[2]])
	expect(labels).toEqual([
		['--case', 'yes'],
		['--data-case', 'yes'],
		['--fault', 'yes'],
		['--unmet', 'no'],
		['--inside', 'no'],
		['--wording', 'no'],
	])
})

it('spec-controller E181: a program fault against a settled statement goes to the build, and the statement stays', () => {
	expect(step).toMatch(/against a settled statement \| no: return it for the build .* leave the statement/)
})

it('no other file of the skill says what happens to a finding of a review', () => {
	for (const name of ['ready', 'review', 'controller']) {
		const text = read(name).split('## Done when')[0]
		expect(text).toMatch(/[Ss]tep 2\s+(there|of\s+(the\s+rounds|Rounds))/)
		expect(text).not.toMatch(/yours to (answer|fix)|--(data-)?case|--wording|--fault/)
	}
})

it('spec-controller E186: the step gives a removal each of its grounds, by the flags the script takes', () => {
	const answer = step.split('**What is the answer?**')[1]?.replace(/\s+/g, ' ')
	expect(answer).toMatch(/another statement keeps the outcome, `remove` .* `--successor`/)
	expect(answer).toMatch(/finding itself says that no goal needs the outcome, with `--successor none --unneeded/)
	expect(answer).toMatch(/Council said that this statement goes, with `--successor none --decided-by/)
	expect(answer).toMatch(/only for words the Council said about that statement/)
	expect(USAGE.remove?.[0]).toMatch(/--successor .*--unneeded .*--decided-by/)
})

it('spec-controller E187: a request to act on what a review recorded is sent to the rounds, by one row of the commands', () => {
	const skill = readFileSync(resolve(references, '../SKILL.md'), 'utf8')
	const rows = skill.split('\n').filter((l) => l.startsWith('| ') && l.includes('judge.md#rounds'))
	expect(rows).toHaveLength(1)
	expect(rows[0]).toMatch(/findings, a rethink that is due, or the Council's answers/)
})
