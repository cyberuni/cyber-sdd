import { expect, it } from 'vitest'
import { compare, evalsCoverage, isClean, namedTestCoverage, testTitleCoverage } from './coverage.js'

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

it('E7: does not count a title that starts with a spec name as a piece-spec edge', () => {
	expect(testTitleCoverage('it(\'fixture E4: a\', () => {})\ntest("fixtureb E5: b", () => {})')).toEqual([])
	expect(namedTestCoverage("it('E4: a', () => {})", 'fixture')).toEqual([])
})

it('E15: reads titles that start with the given spec name, an edge ID, and a colon', () => {
	const source = 'it(\'fixture E4: a\', () => {})\ntest("fixture E5: b", () => {})\nit("fixtureb E6: c", () => {})'
	expect(namedTestCoverage(source, 'fixture')).toEqual(['E4', 'E5'])
	expect(namedTestCoverage(source, 'fixtureb')).toEqual(['E6'])
	expect(namedTestCoverage('it("my.fx E1: a")\nit("myXfx E2: b")', 'my.fx')).toEqual(['E1'])
	expect(compare(['E4'], namedTestCoverage('it("fixture E9: a")', 'fixture')).unknown).toEqual(['E9'])
})

it('E16: ignores a title that starts with a name no checked spec has', () => {
	expect(namedTestCoverage('it("other E4: a")', 'fixture')).toEqual([])
})

it('E7: a title after each or skipIf counts, on a later line too, and a skipped one does not', () => {
	const source =
		"it.each([1])('E4: a %i', () => {})\ntest.skipIf(x)(\n\t'E5: b',\n)\nit.skip('E6: c')\nit.todo('E7: d')"
	expect(testTitleCoverage(source)).toEqual(['E4', 'E5'])
	expect(namedTestCoverage("it.each([1])('fixture E4: a', () => {})", 'fixture')).toEqual(['E4'])
})
