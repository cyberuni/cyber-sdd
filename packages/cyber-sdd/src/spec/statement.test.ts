import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { read } from './markdown.js'
import { isStatementLine, lint, parseStatement, statementAt } from './statement.js'

const script = resolve(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
const cli = (...args: string[]) => {
	const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' })
	return { code: r.status, out: r.stdout.trim() }
}

const ok = (line: string) => {
	const p = parseStatement(line)
	if (!p.ok) throw new Error(p.message)
	return p
}
const reason = (line: string) => {
	const p = parseStatement(line)
	return p.ok ? 'ok' : p.reason
}

describe('statement lines (R199)', () => {
	it('E1: a statement line reads as its ID, state, sources, and text', () => {
		expect(ok('- R12 (induced, from UC1, parent K2) the text of it.')).toEqual({
			ok: true,
			id: 'R12',
			state: 'induced',
			sources: ['from UC1', 'parent K2'],
			text: 'the text of it.',
		})
		expect(ok('  - UC1.1 (assumed) an extension')).toMatchObject({ id: 'UC1.1', state: 'assumed', sources: [] })
		expect(ok('- R102-E7 (induced, from a.ts) code -> script')).toMatchObject({ id: 'R102-E7' })
	})
	it('E2: a word that is not a state is refused', () => {
		expect(reason('- R1 (maybe) text')).toBe('unknown-state')
		expect(reason('- R1 (Approved) text')).toBe('unknown-state')
		for (const s of ['approved', 'directed', 'tentative', 'assumed']) expect(reason(`- R1 (${s}) text`)).toBe('ok')
	})
	it('E3: retired stands in the place of a state', () => {
		expect(ok('- R186 (retired, the Council 2026-12-03, was: roll-up) Retired.')).toMatchObject({ state: 'retired' })
	})
	it('E4: a comma inside quotes or brackets does not split a source', () => {
		const p = ok('- R5 (tentative, "likely, I think", the Council [Q1, Q2]) text')
		expect(p).toMatchObject({ sources: ['"likely, I think"', 'the Council [Q1, Q2]'] })
		expect(ok('- R5 (directed, the Council (2026-12-01, Q5)) text')).toMatchObject({
			sources: ['the Council (2026-12-01, Q5)'],
		})
	})
	it('E5: a second state among the sources is refused', () => {
		expect(reason('- R1 (approved, directed) text')).toBe('two-states')
	})
	it('E6: an induced statement with no source is refused', () => {
		expect(reason('- R1 (induced) text')).toBe('induced-no-source')
		expect(reason('- R1 (induced, from R2) text')).toBe('ok')
	})
	it('E7: no state, an unclosed parenthesis, or no text is refused', () => {
		expect(reason('- R1 the text with no state')).toBe('no-state')
		expect(reason('- R1 (approved text')).toBe('unclosed')
		expect(reason('- R1 (approved)')).toBe('no-text')
		expect(reason('- R1 (approved,, x) text')).toBe('empty-source')
	})
	it('E8: the state followed by a semicolon, a colon, or words is refused', () => {
		expect(reason('- R1 (induced; from R2) text')).toBe('bad-separator')
		expect(reason('- R1 (induced from R2) text')).toBe('bad-separator')
		expect(reason('- R1 (tentative: "likely") text')).toBe('bad-separator')
	})
	it('E9: lint reports each malformed statement with its line, ID, and reason', () => {
		const text = '# T\n\n- R1 (approved) fine\n- R2 (induced; from R1) bad\n- R3 no state\n'
		const r = lint(text)
		expect(r.statements).toBe(3)
		expect(r.malformed.map((m) => [m.line, m.id, m.reason])).toEqual([
			[4, 'R2', 'bad-separator'],
			[5, 'R3', 'no-state'],
		])
	})
	it('E10: only a list item that starts with an ID is a statement line, outside fences and front matter', () => {
		const text = [
			'---',
			'- R9 front matter',
			'---',
			'| R1 | table |',
			'## R2 heading',
			'- **Trigger:** bold label',
			'- plain item',
			'prose R3 (x)',
			'```',
			'- R4 in a fence',
			'```',
			'- R5 (approved) the only one',
		].join('\n')
		expect(lint(text).statements).toBe(1)
		expect(isStatementLine('- R5 x')).toBe(true)
		expect(isStatementLine('- Rx x')).toBe(false)
	})
	it('E12: a statement wrapped onto indented lines reads as one, up to a blank line, a nested item, or the next statement', () => {
		const text = [
			'- R1 (directed, the Council; revised by an agent; was:',
			'  the old words) the text',
			'  goes on',
			'  - a nested item',
			'- R2 (induced, from R1',
			'',
			'  ) never closed before the blank line',
		].join('\n')
		expect(statementAt(read(text), 0)).toBe(
			'- R1 (directed, the Council; revised by an agent; was: the old words) the text goes on',
		)
		const r = lint(text)
		expect(r.statements).toBe(2)
		expect(r.malformed.map((m) => [m.line, m.id, m.reason])).toEqual([[5, 'R2', 'unclosed']])
		expect(ok(statementAt(read(text), 0)).text).toBe('the text goes on')
	})
	it('E11: statement fails with exit 1 on a malformed line, and prints JSON either way', () => {
		const bad = cli('statement', '- R1 no state')
		expect(bad.code).toBe(1)
		expect(JSON.parse(bad.out)).toMatchObject({ ok: false, reason: 'no-state' })
		const good = cli('statement', '- R1 (approved) fine')
		expect(good.code).toBe(0)
		expect(JSON.parse(good.out)).toMatchObject({ ok: true, state: 'approved' })
	})
})
