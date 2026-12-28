// The path of a finding (spec-controller.spec.md, A finding of a review): one step of the skill decides it, in the order
// of the graph, and the other files only point there.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'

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
