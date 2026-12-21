import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { conservative, conservativeOf } from './conservative.js'

/** A spec of statements, each given its annotation line unless it carries one (parent R199). */
const spec = (...lines: string[]) =>
	`${lines
		.map((l) => {
			const id = /^- ([A-Z]+\d+) \(/.exec(l)?.[1]
			return id && !l.includes('<!--')
				? `${l}\n  <!-- ail id: ${id}${l.includes('(induced)') ? '; sdd.from: a.ts' : ''} -->`
				: l
		})
		.join('\n')}\n`
const base = spec('- R1 (approved) one', '- R2 (directed) two', '- R3 (assumed) three')

describe('whether a spec change is conservative', () => {
	it('E1: every settled statement keeping its ID, state, and text is conservative', () => {
		expect(conservative(base, base)).toEqual({ decision: 'conservative', settled: 2, reasons: [] })
		const swapped = spec('- R2 (approved) two', '- R1 (directed) one', '- R3 (assumed) three')
		expect(conservative(base, swapped).decision).toBe('conservative')
	})
	it('E2: a settled statement that is gone is not conservative, and is named', () => {
		const gone = spec('- R1 (approved) one', '- R3 (assumed) three')
		expect(conservative(base, gone)).toMatchObject({
			decision: 'not-conservative',
			reasons: [{ edge: 'E2', id: 'R2' }],
		})
	})
	it('E3: a settled statement that is unsettled after is not conservative', () => {
		const weaker = spec('- R1 (assumed) one', '- R2 (directed) two')
		expect(conservative(base, weaker)).toMatchObject({
			decision: 'not-conservative',
			reasons: [{ edge: 'E3', id: 'R1' }],
		})
	})
	it('E4: adding, removing, rewording, or settling an unsettled statement does not count', () => {
		const before = spec('- R1 (approved) one', '- R3 (assumed) three', '- R4 (tentative) four')
		const after = spec('- R1 (approved) one', '- R3 (induced) three, reworded', '- R5 (assumed) new')
		expect(conservative(before, after).decision).toBe('conservative')
		expect(
			conservative(before, spec('- R1 (approved) one', '- R3 (approved) three', '- R4 (directed) four')).decision,
		).toBe('conservative')
	})
	it('E5: a settled statement with other words is undecided and asks whether it is the same statement', () => {
		const reworded = spec('- R1 (approved) one, reworded', '- R2 (directed) two', '- R3 (assumed) three')
		const r = conservative(base, reworded)
		expect(r).toMatchObject({ decision: 'undecided', reasons: [{ edge: 'E5', id: 'R1' }] })
		expect((r as { question: string }).question).toContain('same statement')
	})
	it('E5: spaces, line breaks, and a changed annotation are not other words, and a continuation line counts', () => {
		const before = spec('- R1 (approved) one\n  and more\n  <!-- ail id: R1; sdd.from: Q1 -->', '- R2 (induced) two')
		expect(
			conservative(before, spec('- R1 (approved)   one and\n  more\n  <!-- ail id: R1; sdd.from: Q9; sdd.why: x -->'))
				.decision,
		).toBe('conservative')
		expect(conservative(before, spec('- R1 (approved) one\n  and different')).decision).toBe('undecided')
	})
	it('E5: a statement that stops parsing, or starts, with only its annotation changed has the same words', () => {
		const annotated = spec('- R1 (approved) one\n  <!-- ail id: R1; sdd.from: Q1 -->')
		const bare = '- R1 (approved) one\n'
		expect(conservative(annotated, bare).decision).toBe('conservative')
		expect(conservative(bare, annotated).decision).toBe('conservative')
		expect(conservative(bare, '- R1 (approved) other\n').decision).toBe('undecided')
	})
	it('E5: a line that does not parse keeps its parenthesis in the text, and its first state word', () => {
		const odd = spec('- K1 (approved; revised by the Council) one')
		expect(conservative(odd, odd)).toMatchObject({ decision: 'conservative', settled: 1 })
		expect(conservative(odd, spec('- K1 (approved; revised again) one')).decision).toBe('undecided')
	})
	it('E5: a change to the state word of a line that does not parse is other words', () => {
		const bare = (state: string) => `- R1 (${state}) one\n`
		const annotated = (state: string) => `- R1 (${state}) one\n  <!-- ail id: R1 -->\n`
		expect(conservative(bare('approved'), bare('directed')).decision).toBe('undecided')
		expect(conservative(bare('approved'), annotated('directed')).decision).toBe('undecided')
		expect(conservative(annotated('approved'), bare('directed')).decision).toBe('undecided')
		expect(conservative(bare('approved'), annotated('approved')).decision).toBe('conservative')
	})
	it('E6: a gone settled statement decides not conservative even with a question pending', () => {
		const after = spec('- R1 (approved) one, reworded', '- R3 (assumed) three')
		expect(conservative(base, after)).toMatchObject({
			decision: 'not-conservative',
			reasons: [{ id: 'R2', edge: 'E2' }],
		})
	})
	it('E8: an ID that labels two statements is undecided, unless a statement is gone', () => {
		const twice = `${base}- R3 (assumed) again\n`
		expect(conservative(base, twice)).toMatchObject({ decision: 'undecided', reasons: [{ edge: 'E8', id: 'R3' }] })
		expect(conservative(`${base}- R9 (approved) nine\n`, twice).decision).toBe('not-conservative')
		// the same ID twice in the version before the change asks as well
		expect(conservative(twice, base)).toMatchObject({ decision: 'undecided', reasons: [{ edge: 'E8', id: 'R3' }] })
	})
	it('E9: a settled use-case heading that is gone or weakened is not conservative, and reworded is undecided', () => {
		const uc = (state: string, title = 'Decide it') => `### UC1 (${state}) — ${title} (A1)\n<!-- ail id: UC1 -->\n`
		const before = `${uc('approved')}\n${base}`
		expect(conservative(before, before)).toMatchObject({ decision: 'conservative', settled: 3 })
		expect(conservative(before, base)).toMatchObject({
			decision: 'not-conservative',
			reasons: [{ edge: 'E2', id: 'UC1' }],
		})
		expect(conservative(before, `${uc('assumed')}\n${base}`)).toMatchObject({
			decision: 'not-conservative',
			reasons: [{ edge: 'E3', id: 'UC1' }],
		})
		expect(conservative(before, `${uc('approved', 'Decide something else')}\n${base}`)).toMatchObject({
			decision: 'undecided',
			reasons: [{ edge: 'E5', id: 'UC1' }],
		})
		// an unsettled heading counts for nothing (E4)
		expect(conservative(`${uc('assumed')}\n${base}`, base).decision).toBe('conservative')
		expect(conservative(`${uc('assumed')}\n${base}`, `${uc('tentative', 'Other')}\n${base}`).decision).toBe(
			'conservative',
		)
	})
	it('E1: statements inside code fences and front matter are not statements of the spec', () => {
		const fenced = spec('```', '- R1 (approved) shown', '```')
		expect(conservative(fenced, spec('')).decision).toBe('conservative')
	})
	it('E7: two files or a revision give the answer, and nothing is written', () => {
		const dir = mkdtempSync(join(tmpdir(), 'conservative-'))
		try {
			const git = (...a: string[]) => execFileSync('git', ['-C', dir, ...a], { stdio: 'ignore' })
			git('init', '-q')
			git('config', 'user.email', 'a@b.c')
			git('config', 'user.name', 'a')
			writeFileSync(join(dir, 'README.md'), base)
			git('add', '.')
			git('commit', '-qm', 'base')
			writeFileSync(join(dir, 'README.md'), spec('- R1 (approved) one', '- R3 (assumed) three'))
			expect(conservativeOf({ after: dir, rev: 'HEAD' })).toMatchObject({ decision: 'not-conservative' })
			writeFileSync(join(dir, 'before.md'), base)
			expect(conservativeOf({ before: join(dir, 'before.md'), after: join(dir, 'before.md') }).decision).toBe(
				'conservative',
			)
			expect(() => conservativeOf({ after: dir, rev: 'nope' })).toThrow('no version at nope')
			expect(() => conservativeOf({ after: join(dir, 'x.md') })).toThrow('no spec at')
			expect(() => conservativeOf({ after: dir })).toThrow('--before')
			const script = resolve(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
			const r = spawnSync(process.execPath, [script, 'conservative', 'before.md', 'README.md'], {
				cwd: dir,
				encoding: 'utf8',
			})
			expect(JSON.parse(r.stdout)).toMatchObject({ decision: 'not-conservative' })
			expect(execFileSync('git', ['-C', dir, 'status', '--porcelain'], { encoding: 'utf8' })).toBe(
				' M README.md\n?? before.md\n',
			)
		} finally {
			rmSync(dir, { recursive: true, force: true })
		}
	})
})
