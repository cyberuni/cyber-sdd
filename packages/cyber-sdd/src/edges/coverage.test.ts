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

it('E6: collects edges named by the cases of any list in an evals file', () => {
	expect(evalsCoverage(evals)).toEqual(['E1', 'E2', 'E9'])
	expect(evalsCoverage('trigger:\n  - id: t\n    edges: [E3]\n')).toEqual(['E3'])
})

it('E7: reads test titles that start with an edge ID and a colon as a coverage source', () => {
	expect(testTitleCoverage('it(\'E4: a\', () => {})\ntest("E5: b", () => {})\nit("no id", () => {})')).toEqual([
		'E4',
		'E5',
	])
})

it('E8: lists a declared edge nothing names as uncovered', () => {
	expect(compare(['E1', 'E2', 'E3'], evalsCoverage(evals)).uncovered).toEqual(['E3'])
})

it('E9: lists an edge a case names that the graph does not declare as unknown', () => {
	const r = compare(['E1', 'E2', 'E3'], evalsCoverage(evals))
	expect(r.unknown).toEqual(['E9'])
	expect(isClean(r)).toBe(false)
})

it('E10: is clean when every edge is covered and none is unknown, or there are none', () => {
	expect(isClean(compare(['E1'], ['E1']))).toBe(true)
	expect(isClean(compare([], []))).toBe(true)
})
