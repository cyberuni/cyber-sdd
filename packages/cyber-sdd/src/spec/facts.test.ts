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
			'  <!-- ail id: K1 -->',
			'- K10 (assumed) ten',
			'  <!-- ail id: K10 -->',
			'- K2 (tentative) two',
			'  <!-- ail id: K2; sdd.from: Council 2026-12-01 -->',
			'- K3 (induced) three',
			'  <!-- ail id: K3; sdd.from: a.ts, G1; sdd.serves: K1; sdd.why: read off the code -->',
			'- K5 (directed) five',
			'  <!-- ail id: K5 -->',
			'- K6 (induced; from a.ts) malformed',
			'  <!-- ail id: K6 -->',
			'- K7 (induced, from a.ts) the old form',
			'- K8 (approved) no annotation',
			'',
			'## Criteria',
			'',
			'- R1 (approved) cites [other](../other.md), [gone](../gone.md), [site](https://x.dev/a), [here](#criteria)',
			'  <!-- ail id: R1 -->',
			'',
		].join('\n'),
	)
})
afterEach(() => rmSync(root, { recursive: true, force: true }))
const f = () => facts(join(root, 'feature/README.md'))

describe('the facts of a spec', () => {
	it('E1: IDs are listed under their prefix in number order, once each', () => {
		expect(f().ids).toMatchObject({ K: ['K1', 'K2', 'K3', 'K5', 'K6', 'K7', 'K8', 'K10'], R: ['R1'] })
	})
	it('E2: each statement is listed with its state and line, and each state is counted', () => {
		const r = f()
		expect(r.statements[0]).toEqual({ id: 'K1', state: 'approved', line: 5, from: [], serves: [] })
		expect(r.states).toEqual({ approved: 2, assumed: 1, tentative: 1, induced: 1, directed: 1 })
	})
	it('E3: a tentative, induced, or assumed statement is listed as unsettled', () => {
		expect(f().unsettled.map((u) => u.id)).toEqual(['K10', 'K2', 'K3'])
	})
	it('E5: each heading is listed with its level, title, and line', () => {
		expect(f().sections).toEqual([
			{ level: 1, title: 'Feature', line: 1 },
			{ level: 2, title: 'Key terms', line: 3 },
			{ level: 2, title: 'Criteria', line: 20 },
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
	it('E7: a malformed statement line, in the old form or with no annotation, is counted, not listed', () => {
		const r = f()
		expect(r.malformed).toBe(3)
		expect(r.statements.map((s) => s.id)).not.toContain('K6')
		expect(r.statements.map((s) => s.id)).not.toContain('K7')
		expect(r.statements.map((s) => s.id)).not.toContain('K8')
	})
	it('E10: the annotation under a statement is listed with it: its sources, upward links, and reason', () => {
		expect(f().statements.find((s) => s.id === 'K3')).toEqual({
			id: 'K3',
			state: 'induced',
			line: 11,
			from: ['a.ts', 'G1'],
			serves: ['K1'],
			why: 'read off the code',
		})
		expect(f().statements.find((s) => s.id === 'K2')).toMatchObject({ from: ['Council 2026-12-01'], serves: [] })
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
