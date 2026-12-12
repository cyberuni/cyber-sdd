import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { facts } from './facts.js'

let root: string
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'facts-'))
	mkdirSync(join(root, 'feature'))
	writeFileSync(join(root, 'other.md'), 'x')
	writeFileSync(
		join(root, 'feature/README.md'),
		[
			'# Feature',
			'',
			'## Key terms',
			'',
			'- K1 (approved) one',
			'- K10 (assumed) ten',
			'- K2 (tentative, "likely") two',
			'- K3 (induced, from a.ts) three',
			'- K4 (retired, the Council) Retired.',
			'- K5 (directed) five',
			'- K6 (induced; from a.ts) malformed',
			'',
			'## Criteria',
			'',
			'- R1 (approved) cites [other](../other.md), [gone](../gone.md), [site](https://x.dev/a), [here](#criteria)',
			'',
		].join('\n'),
	)
})
afterEach(() => rmSync(root, { recursive: true, force: true }))
const f = () => facts(join(root, 'feature/README.md'))

describe('the facts of a spec', () => {
	it('E1: IDs are listed under their prefix in number order, once each', () => {
		expect(f().ids).toMatchObject({ K: ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K10'], R: ['R1'] })
	})
	it('E2: each statement is listed with its state and line, and each state is counted', () => {
		const r = f()
		expect(r.statements[0]).toEqual({ id: 'K1', state: 'approved', line: 5 })
		expect(r.states).toEqual({ approved: 2, assumed: 1, tentative: 1, induced: 1, retired: 1, directed: 1 })
	})
	it('E3: a tentative, induced, or assumed statement is listed as unsettled', () => {
		expect(f().unsettled.map((u) => u.id)).toEqual(['K10', 'K2', 'K3'])
	})
	it('E4: a retired statement is listed as retired and is not unsettled', () => {
		const r = f()
		expect(r.retired).toEqual(['K4'])
		expect(r.unsettled.map((u) => u.id)).not.toContain('K4')
	})
	it('E5: each heading is listed with its level, title, and line', () => {
		expect(f().sections).toEqual([
			{ level: 1, title: 'Feature', line: 1 },
			{ level: 2, title: 'Key terms', line: 3 },
			{ level: 2, title: 'Criteria', line: 13 },
		])
		expect(f().title).toBe('Feature')
	})
	it('E6: each link is listed with its kind, and a relative one says whether it resolves', () => {
		expect(f().links.map((l) => [l.text, l.kind, l.resolves])).toEqual([
			['other', 'relative', true],
			['gone', 'relative', false],
			['site', 'external', null],
			['here', 'anchor', null],
		])
	})
	it('E7: a malformed statement line is counted, not listed', () => {
		const r = f()
		expect(r.malformed).toBe(1)
		expect(r.statements.map((s) => s.id)).not.toContain('K6')
	})
	it('E8: a folder is read through its README.md, and a path with no spec is refused', () => {
		expect(facts(join(root, 'feature')).file).toBe(join(root, 'feature/README.md'))
		expect(() => facts(join(root, 'nowhere'))).toThrow('no spec')
	})
	it('E9: the command changes no file', () => {
		const before = readFileSync(join(root, 'feature/README.md'), 'utf8')
		f()
		expect(readFileSync(join(root, 'feature/README.md'), 'utf8')).toBe(before)
	})
})
