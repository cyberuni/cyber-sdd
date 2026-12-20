import { describe, expect, it } from 'vitest'
import { declaredLabels, optsIn } from './labels.js'

describe('the labels a file declares (R532, R533, R534)', () => {
	it('E1: only front matter metadata.ail "1.0" opts a file in', () => {
		expect(optsIn('metadata:\n  ail: "1.0"\n')).toBe(true)
		expect(optsIn('metadata:\n  ail: 1.0\n')).toBe(false)
		expect(optsIn('metadata:\n  ail: "2.0"\n')).toBe(false)
		expect(optsIn(undefined)).toBe(false)
		expect(optsIn('a: [')).toBe(false)
	})
	it('E2: a label at a heading start, a table row first cell, or a list item start declares', () => {
		const text =
			'# T\n\n## E07 — a finding\n\n| ID | Text |\n|---|---|\n| E08 | x |\n\n- E09: x\n- **E10** x\n- **E11:** x\n- `E12` x\n'
		expect(declaredLabels(text)).toEqual(['E07', 'E08', 'E09', 'E10', 'E11', 'E12'])
	})
	it('E3: a paragraph that starts with a bold label declares, and an inline label does not', () => {
		expect(declaredLabels('**E07.** text\n\nsee E08 here\n\nE09 bare paragraph\n')).toEqual(['E07'])
		expect(declaredLabels('first\n**E07** continues the paragraph\n')).toEqual([])
	})
	it('E4: a follower is an end of line, a space, `.`, `:`, `)`, `|`, or an em dash, never `,` or `;`', () => {
		expect(declaredLabels('- E1\n- E2 x\n- E3. x\n- E4: x\n- E5) x\n- E6| x\n- E7— x\n')).toEqual([
			'E1',
			'E2',
			'E3',
			'E4',
			'E5',
			'E6',
			'E7',
		])
		expect(declaredLabels('- E1, E2\n- E3; x\n- E4-E5\n- E6x\n')).toEqual([])
	})
	it('E5: fenced code and front matter declare nothing', () => {
		expect(declaredLabels('---\n- E1\n---\n\n```\n- E2\n```\n\n- E3\n')).toEqual(['E3'])
	})
	it('E6: digits are kept as written, and a label declared twice is listed twice', () => {
		expect(declaredLabels('- E01\n- E1\n- E1\n')).toEqual(['E01', 'E1', 'E1'])
	})
})
