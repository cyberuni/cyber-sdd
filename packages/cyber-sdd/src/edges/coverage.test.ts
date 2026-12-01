import { expect, it } from 'vitest'
import { compare, evalsCoverage, isClean, testTitleCoverage } from './coverage.js'

const evals = `
trigger:
  - id: t
    prompt: p
    expect: fire
outcome:
  - id: a
    prompt: p
    edges: [E1, E2]
  - id: b
    prompt: p
    edges: [E9]
  - id: c
    prompt: p
`

it('collects edges named by outcome cases', () => {
	expect(evalsCoverage(evals)).toEqual(['E1', 'E2', 'E9'])
})

it('lists uncovered and unknown edges', () => {
	const r = compare(['E1', 'E2', 'E3'], evalsCoverage(evals))
	expect(r.uncovered).toEqual(['E3'])
	expect(r.unknown).toEqual(['E9'])
	expect(isClean(r)).toBe(false)
})

it('is clean when every edge is covered and none is unknown', () => {
	expect(isClean(compare(['E1'], ['E1']))).toBe(true)
	expect(isClean(compare([], []))).toBe(true)
})

it('reads test titles as a coverage source', () => {
	expect(testTitleCoverage('it(\'E4: a\', () => {})\ntest("E5: b", () => {})')).toEqual(['E4', 'E5'])
})
