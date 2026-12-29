import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parseInstructionFile } from 'cyber-agentkit/instruction-language'
import { afterAll, describe, expect, it } from 'vitest'
import { read } from './markdown.js'
import {
	headingStateAt,
	isStateLine,
	isStatementLine,
	lint,
	lowestWeight,
	parseAt,
	parseStatement,
	readAnnotation,
	splitItems,
	statementSpan,
	WEIGHT_ORDER,
	withOptIn,
	writeAnnotation,
} from './statement.js'

// Temp dirs made by these tests; removed once the file's tests are done.
const tempDirs: string[] = []
const makeTemp = (prefix: string): string => {
	const dir = mkdtempSync(join(tmpdir(), prefix))
	tempDirs.push(dir)
	return dir
}
afterAll(() => {
	for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true })
})

const script = resolve(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
const cli = (...args: string[]) => {
	const r = spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' })
	return { code: r.status, out: r.stdout.trim() }
}

const ok = (line: string, annotation?: string, state?: string) => {
	const p = parseStatement(line, annotation, state)
	if (!p.ok) throw new Error(p.message)
	return p
}
const reason = (line: string, annotation?: string, state?: string) => {
	const p = parseStatement(line, annotation, state)
	return p.ok ? 'ok' : p.reason
}
/** Runs `lint` over a text written to a file. */
const lintCli = (text: string) => {
	const path = join(makeTemp('lint-'), 'spec.md')
	writeFileSync(path, text)
	return cli('lint', path)
}
const file = (...lines: string[]) => ['<!-- ail 0.1 -->', '', '# T', '', ...lines, ''].join('\n')

describe('statement lines and their annotations (project-spec#R199)', () => {
	it('E1: a statement reads as its ID, state, text, and the values of its annotation', () => {
		expect(ok('- **R12** (derived) the text of it.', '<!-- ail from: UC1, parent K2 -->')).toEqual({
			ok: true,
			id: 'R12',
			state: 'derived',
			text: 'the text of it.',
			from: ['UC1', 'parent K2'],
			decidedBy: [],
			serves: [],
		})
		// the bold ID, with no `id` in the annotation, reads the same statement
		expect(ok('- **R12** (derived) the text of it.', '<!-- ail from: UC1, parent K2 -->')).toEqual({
			ok: true,
			id: 'R12',
			state: 'derived',
			text: 'the text of it.',
			from: ['UC1', 'parent K2'],
			decidedBy: [],
			serves: [],
		})
		expect(ok('  - **UC1.1** (assumed) an extension', '<!-- ail -->')).toMatchObject({ id: 'UC1.1' })
		expect(ok('- **R102.7** (derived) code -> script', '<!-- ail from: a.ts -->')).toMatchObject({
			id: 'R102.7',
		})
	})
	it('E2: a word that is not a state is refused', () => {
		expect(reason('- R1 (maybe) text', '<!-- ail -->')).toBe('unknown-state')
		expect(reason('- R1 (Approved) text', '<!-- ail -->')).toBe('unknown-state')
		for (const s of ['approved', 'decided', 'accepted', 'tentative', 'assumed'])
			expect(reason(`- **R1** (${s}) text`, '<!-- ail -->')).toBe('ok')
		for (const s of ['derived', 'borrowed']) expect(reason(`- **R1** (${s}) text`, '<!-- ail from: R2 -->')).toBe('ok')
	})
	it('E34: an old state word is refused, and the message names the new one', () => {
		for (const [old, now] of [
			['directed', 'decided'],
			['induced', 'derived'],
		]) {
			const p = parseStatement(`- **R1** (${old}) text`, '<!-- ail from: R2 -->')
			expect(p).toMatchObject({ ok: false, reason: 'unknown-state' })
			expect(p.ok ? '' : p.message).toContain(`"${old}" is not a state; it is now "${now}"`)
			expect(lintCli(file(`- **R1** (${old}) text`, '  <!-- ail from: R2 -->')).out).toContain(`it is now \\"${now}`)
			expect(isStateLine(read(`(${old}) text`), 0)).toBe(true)
		}
	})
	it('E3: retired is not a state, and the reason says a statement that no longer holds is removed (cyber-sdd#289)', () => {
		const p = parseStatement('- R186 (retired) Retired.', '<!-- ail sdd.why: replaced by R65 -->')
		expect(p).toMatchObject({ ok: false, reason: 'unknown-state' })
		expect(p.ok ? '' : p.message).toContain('removed')
	})
	it('E5: the words of a sdd.why are never read as a state', () => {
		const p = ok('- **R1** (tentative) text', '<!-- ail sdd.why: once approved, then decided -->')
		expect(p).toMatchObject({ state: 'tentative', why: 'once approved, then decided' })
	})
	it('E6: a derived statement with no sdd.from is refused', () => {
		expect(reason('- **R1** (derived) text', '<!-- ail -->')).toBe('derived-no-source')
		expect(reason('- **R1** (derived) text', '<!-- ail sdd.serves: G1 -->')).toBe('derived-no-source')
		expect(reason('- **R1** (derived) text', '<!-- ail from: R2 -->')).toBe('ok')
		expect(reason('- **R1** (borrowed) text', '<!-- ail -->')).toBe('borrowed-no-source')
		expect(reason('- **R1** (borrowed) text', '<!-- ail from: https://x.test/a -->')).toBe('ok')
	})
	it('E6: a derived statement whose only source is a sdd.decided-by item is not refused (spec-integrity#R501)', () => {
		expect(reason('- **R1** (derived) text', '<!-- ail sdd.decided-by: cyber-sdd#289 Q1 -->')).toBe('ok')
		expect(reason('- **R1** (derived) text', '<!-- ail sdd.removing: yes -->')).toBe('derived-no-source')
		expect(reason('### **UC1** — T (A1)', '<!-- ail sdd.decided-by: Council 2026-12-19 -->', '(derived)')).toBe('ok')
	})
	it('E6: a use case heading that is derived names its sources in sdd.from like any derived statement (project-spec#K5)', () => {
		expect(reason('### **UC1** — Title (A1)', '<!-- ail -->', '(derived)')).toBe('derived-no-source')
		expect(reason('### **UC1** — Title (A1)', '<!-- ail from: G1 -->', '(derived)')).toBe('ok')
	})
	it('E7: an extension written with a colon in place of its state is refused (project-spec#R199)', () => {
		expect(reason('  - UC1.1: the note is empty', '<!-- ail -->')).toBe('no-state')
		const r = lint(
			'<!-- ail 0.1 -->\n### **UC1** — T (A1)\n<!-- ail -->\n\n(approved)\n\n- Extensions (approved):\n  - UC1.1: x\n  <!-- ail -->\n',
		)
		expect(r.malformed.map((m) => [m.id, m.reason])).toEqual([['UC1.1', 'no-state']])
	})
	it('E7: no state, an unclosed parenthesis, or no text is refused', () => {
		expect(reason('- R1 the text with no state', '<!-- ail -->')).toBe('no-state')
		expect(reason('- **R1** (approved text', '<!-- ail -->')).toBe('unclosed')
		expect(reason('- **R1** (approved)', '<!-- ail -->')).toBe('no-text')
	})
	it('E8: anything after the state word in the parenthesis is refused', () => {
		expect(reason('- **R1** (derived; from R2) text', '<!-- ail -->')).toBe('bad-separator')
		expect(reason('- **R1** (derived from R2) text', '<!-- ail -->')).toBe('bad-separator')
		expect(reason('- **R1** (tentative: "likely") text', '<!-- ail -->')).toBe('bad-separator')
	})
	it('E27: a colon after the state is refused, on a statement and on a field bullet; a colon alone is not', () => {
		expect(reason('- **R1** (approved): the text', '<!-- ail -->')).toBe('bad-separator')
		expect(reason('- Trigger (assumed): the text', '<!-- ail -->')).toBe('bad-separator')
		expect(parseStatement('- Extensions (assumed):', '<!-- ail -->')).toMatchObject({ ok: true })
		expect(parseStatement('- **R1** (approved) a text: with a colon later', '<!-- ail -->')).toMatchObject({
			ok: true,
		})
		const r = lint(file('- **R1** (approved):', '  the text on the next line', '  <!-- ail -->'))
		expect(r.malformed.map((m) => [m.id, m.reason])).toEqual([['R1', 'bad-separator']])
	})
	it('E9: lint reports each malformed statement with its line, ID, reason, and the line', () => {
		const r = lint(
			file(
				'- **R1** (approved) fine',
				'  <!-- ail -->',
				'- **R2** (derived; from R1) bad',
				'  <!-- ail -->',
				'- R3 no state',
			),
		)
		expect(r.statements).toBe(3)
		expect(r.malformed.map((m) => [m.line, m.id, m.reason, m.text])).toEqual([
			[7, 'R2', 'bad-separator', '- **R2** (derived; from R1) bad'],
			[9, 'R3', 'no-state', '- R3 no state'],
		])
	})
	it('E10: a list item that starts with an ID, or a field bullet, is read, outside fences and front matter', () => {
		const text = [
			'---',
			'metadata:',
			'  ail: "0.1"',
			'  list:',
			'    - R9 front matter',
			'---',
			'| R1 | table |',
			'## R2 heading',
			'- **Trigger:** bold label',
			'- plain item',
			'prose R3 (x)',
			'```',
			'- R4 in a fence',
			'```',
			'- **R5** (approved) the only statement',
			'  <!-- ail -->',
			'- Trigger (approved) a field bullet',
			'  <!-- ail -->',
		].join('\n')
		expect(lint(text)).toEqual({ statements: 2, malformed: [] })
		// a bold ID opens a statement line as a bare one does, and a bold label that is no ID does not
		expect(lint(file('- **R5** (approved) bold', '  <!-- ail -->', '- **Note** (approved) not an ID'))).toEqual({
			statements: 1,
			malformed: [],
		})
		expect(isStatementLine('- R5 x')).toBe(true)
		expect(isStatementLine('- Rx x')).toBe(false)
	})
	it('E11: lint and statement fail with exit 1 on a malformed line, and print JSON either way', () => {
		const bad = cli('statement', '- R1 no state\n  <!-- ail -->')
		expect(bad.code).toBe(1)
		expect(JSON.parse(bad.out)).toMatchObject({ ok: false, reason: 'no-state' })
		const good = cli('statement', '- **R1** (approved) fine', '  <!-- ail from: Q1 O2 -->')
		expect(good.code).toBe(0)
		expect(JSON.parse(good.out)).toMatchObject({ ok: true, state: 'approved', from: ['Q1 O2'] })
		const lintBad = lintCli(file('- **R1** (approved) no annotation'))
		expect(lintBad.code).toBe(1)
		expect(JSON.parse(lintBad.out)).toMatchObject({ malformed: [{ reason: 'no-annotation' }] })
	})
	it('E12: a statement wrapped onto indented lines reads as one, and its annotation is the last line of its item', () => {
		const text = [
			'- **R1** (decided) the text',
			'  goes on',
			'  - a nested item',
			'  <!-- ail from: Q1 -->',
			'- **R2** (derived) a loose item, as ail reads it, takes its annotation after a blank line',
			'',
			'  <!-- ail from: R1 -->',
			'- **R3** (decided) the annotation is amid its content',
			'  <!-- ail -->',
			'  - a nested item',
		].join('\n')
		const doc = read(text)
		expect(statementSpan(doc, 0)).toEqual({
			text: '- **R1** (decided) the text goes on',
			annotation: '<!-- ail from: Q1 -->',
			end: 2,
		})
		expect(parseAt(doc, 0)).toMatchObject({ ok: true, text: 'the text goes on', from: ['Q1'] })
		const r = lint(`<!-- ail 0.1 -->\n${text}`)
		expect(r.statements).toBe(3)
		expect(r.malformed.map((m) => [m.line, m.id, m.reason])).toEqual([[9, 'R3', 'no-annotation']])
	})
	it('E13: sources after the state are refused as an old form, and the reason gives the line and the annotation to write', () => {
		const p = parseStatement('- **R1** (derived, from a.ts) text', '<!-- ail from: a.ts -->')
		expect(p).toMatchObject({ ok: false, reason: 'old-form' })
		expect(p.ok ? '' : p.message).toContain('on the line `- **R1** (derived, from a.ts) text`')
		expect(p.ok ? '' : p.message).toContain(
			'write the line as `- **R1** (derived) text`, with `<!-- ail from: a.ts -->`',
		)
	})
	it('E13: a source no list takes goes to the record, and leaves a derived statement assumed when nothing is left', () => {
		const p = parseStatement('- **R1** (derived, from design) text', '<!-- ail -->')
		expect(p.ok ? '' : p.message).toContain('write the line as `- **R1** (assumed) text`, with `<!-- ail -->`')
		expect(p.ok ? '' : p.message).toContain(
			"`design` names no item, file, URL, commit, or decision, so write it in the statement's entry",
		)
		const kept = parseStatement('- **R1** (derived, from design, Council 2026-12-01) text', '<!-- ail -->')
		expect(kept.ok ? '' : kept.message).toContain(
			'`- **R1** (derived) text`, with `<!-- ail sdd.decided-by: Council 2026-12-01 -->`',
		)
	})
	it('E13: the annotation to write holds what the old one and the parenthesis held, under the current state word', () => {
		const p = parseStatement('- R1 (induced, from a.ts; serves R2) text', '<!-- ail sdd.why: y -->')
		expect(p.ok ? '' : p.message).toContain('its ID not in bold')
		expect(p.ok ? '' : p.message).toContain(
			'write the line as `- **R1** (derived) text`, with `<!-- ail from: a.ts; sdd.serves: R2; sdd.why: y -->`',
		)
	})
	it('E14: a statement with no annotation line under it is refused; one with no source still has one', () => {
		expect(reason('- **R1** (approved) text')).toBe('no-annotation')
		expect(reason('- **R1** (approved) text', '<!-- ail -->')).toBe('ok')
		expect(reason('- Trigger (approved) text', '<!-- ail -->')).toBe('ok')
		const doc = read('- **R1** (approved) text\n<!-- ail -->\n')
		expect(parseAt(doc, 0)).toMatchObject({ ok: false, reason: 'no-annotation' })
	})
	it('E15: an id in the annotation is refused as an old form, wherever it stands and on any line, and the reason gives the annotation to write', () => {
		expect(reason('- **R1** (approved) text', '<!-- ail from: Q1 -->')).toBe('ok')
		for (const annotation of ['<!-- ail id: R1 -->', '<!-- ail id: R2 -->', '<!-- ail from: Q1; id: R1 -->'])
			expect(reason('- **R1** (approved) text', annotation)).toBe('old-form')
		expect(reason('- Inputs (approved) text', '<!-- ail id: R1 -->')).toBe('old-form')
		expect(reason('(approved) text', '<!-- ail id: R1 -->')).toBe('old-form')
		const p = parseStatement('- **R1** (approved) text', '<!-- ail id: R1 -->')
		expect(p.ok ? '' : p.message).toContain('on the line `<!-- ail id: R1 -->`: write it as `<!-- ail -->`')
		expect(p.ok ? '' : p.message).toContain('write the ID in bold')
	})
	it('E16: sdd.from and sdd.serves are lists, each item trimmed and kept in order', () => {
		const p = ok('- **R1** (decided) text', '<!-- ail from: Q230 O354,  R245 to R253 , UC*; sdd.serves: R190, K9 -->')
		expect(p.from).toEqual(['Q230 O354', 'R245 to R253', 'UC*'])
		expect(p.serves).toEqual(['R190', 'K9'])
	})
	it('E17: sdd.why holds one value, its pieces rejoined with a comma and a space', () => {
		expect(ok('- **R1** (assumed) text', '<!-- ail sdd.why: a, b,c -->').why).toBe('a, b, c')
		expect(readAnnotation('<!-- ail sdd.why: one, two -->')).toMatchObject({
			ok: true,
			annotation: { why: 'one, two' },
		})
	})
	it('E18: a semicolon inside a value is refused, and lint reports it', () => {
		expect(reason('- **R1** (assumed) text', '<!-- ail sdd.why: because a; then b -->')).toBe('semicolon')
		const r = lint(file('- **R1** (assumed) text', '  <!-- ail sdd.why: because a; then b -->'))
		expect(r.malformed.map((m) => m.reason)).toEqual(['semicolon'])
		expect(() => writeAnnotation({ why: 'a; b' })).toThrow()
	})
	it('E35: an annotation that opens with no key and value is refused with its own reason, not as a semicolon', () => {
		expect(reason('- **R1** (assumed) text', '<!-- ail oops -->')).toBe('bad-annotation')
		expect(reason('- **R1** (assumed) text', '<!-- ail oops; id: R1 -->')).toBe('bad-annotation')
	})
	it('E19: an sdd key SDD does not know is refused, and a key that is not SDD’s is read past', () => {
		for (const key of ['sdd.state', 'sdd.history', 'sdd.decided', 'sdd.remove'])
			expect(reason('- **R1** (approved) text', `<!-- ail ${key}: x -->`)).toBe('unknown-key')
		for (const key of ['seal', 'depends', 'acme.note'])
			expect(ok('- **R1** (approved) text', `<!-- ail from: Q1; ${key}: x -->`)).toMatchObject({ from: ['Q1'] })
		expect(reason('- **R1** (approved) text', '<!-- ail id: R1 -->')).toBe('old-form')
	})

	it('E32: a key SDD does not use keeps its values and its place when an annotation is written again', () => {
		const line = '<!-- ail from: R4; seal: 78545d4a; depends: a.md, b.md; acme.note: x; sdd.serves: G1 -->'
		const read = readAnnotation(line)
		if (!read.ok) throw new Error(read.message)
		expect(writeAnnotation(read.annotation)).toBe(line)
		expect(writeAnnotation({ ...read.annotation, from: ['R5'] })).toBe(line.replace('R4', 'R5'))
		expect(writeAnnotation({ ...read.annotation, from: [] })).toBe(line.replace('from: R4; ', ''))
	})

	it('E16: a value the library cannot write back is refused, naming the key and what to change', () => {
		expect(() => writeAnnotation({ why: 'a; b' })).toThrow(/sdd\.why cannot hold: a; b \(take out any semicolon/)
		expect(() => writeAnnotation({ why: 'an open { brace, and more' })).toThrow(/sdd\.why cannot hold/)
	})

	it('E36: `from` is read into the list `sdd.from` is read into, and is what an annotation is written with', () => {
		const read = (annotation: string) => parseStatement('- **R2** (derived) text', annotation)
		expect(read('<!-- ail from: R1, UC1 -->')).toEqual(read('<!-- ail sdd.from: R1, UC1 -->'))
		expect(read('<!-- ail from: R1, UC1 -->')).toMatchObject({ ok: true, from: ['R1', 'UC1'] })
		expect(read('<!-- ail from: R1; sdd.from: R1, UC1 -->')).toMatchObject({ ok: true, from: ['R1', 'UC1'] })
		expect(read('<!-- ail sdd.from: UC1; from: R1, UC1 -->')).toMatchObject({ ok: true, from: ['UC1', 'R1'] })
		expect(reason('- **R2** (derived) text', '<!-- ail from: R1; from: R1 -->')).toBe('key-twice')
		expect(reason('- **R2** (derived) text', '<!-- ail from: -->')).toBe('empty-value')
		expect(writeAnnotation({ from: ['R1'], decidedBy: ['Council'] })).toBe(
			'<!-- ail from: R1; sdd.decided-by: Council -->',
		)
	})
	it('E20: a file with a statement and no ail opt-in is reported once, and fails', () => {
		const text = '# T\n\n- **R1** (approved) a\n  <!-- ail -->\n- **R2** (approved) b\n  <!-- ail -->\n'
		const r = lint(text)
		expect(r.malformed.map((m) => m.reason)).toEqual(['no-opt-in'])
		expect(lint(`<!-- ail 0.1 -->\n\n${text}`).malformed).toEqual([])
		expect(lint('# T\n\nno statements\n').malformed).toEqual([])
		expect(lintCli(text).code).toBe(1)
	})
	it('E20: a file with front matter is opted in only by metadata.ail "0.1", the YAML string', () => {
		const text = '# T\n\n- **R1** (approved) a\n  <!-- ail -->\n'
		const front = (meta: string) => `---\nimplements: x\n${meta}---\n${text}`
		const reasons = (t: string) => lint(t).malformed.map((m) => m.reason)
		expect(reasons(front('metadata:\n  ail: "0.1"\n'))).toEqual([])
		expect(reasons(front("metadata:\n  ail: '0.1'\n  other: 1\n"))).toEqual([])
		// the comment alone, wherever it stands, does not opt in a file with front matter
		expect(reasons(`---\nimplements: x\n---\n<!-- ail 0.1 -->\n\n${text}`)).toEqual(['no-opt-in'])
		expect(reasons(front('<!-- ail 0.1 -->\n'))).toEqual(['no-opt-in'])
		// an unquoted 0.1 is a number, and any other value or place is no opt-in
		expect(reasons(front('metadata:\n  ail: 0.1\n'))).toEqual(['no-opt-in'])
		expect(reasons(front('metadata:\n  ail: "2.0"\n'))).toEqual(['no-opt-in'])
		expect(reasons(front('ail: "0.1"\n'))).toEqual(['no-opt-in'])
		expect(reasons(front('metadata: x\n'))).toEqual(['no-opt-in'])
		expect(reasons(front('metadata: [\n'))).toEqual(['no-opt-in'])
		const bad = lint(front('metadata:\n  ail: 0.1\n')).malformed[0]
		expect(bad?.message).toContain('metadata.ail: "0.1"')
		expect(lintCli(front('metadata:\n  ail: 0.1\n')).code).toBe(1)
		expect(lintCli(front('metadata:\n  ail: "0.1"\n')).code).toBe(0)
	})
	it('E26: withOptIn writes the key into the front matter, in an existing metadata map, and removes the comment', () => {
		const text = '# T\n\n- **R1** (approved) a\n  <!-- ail -->\n'
		expect(withOptIn(`---\nimplements: x\n---\n<!-- ail 0.1 -->\n\n${text}`)).toBe(
			`---\nimplements: x\nmetadata:\n  ail: "0.1"\n---\n\n${text}`,
		)
		expect(withOptIn(`---\n# kept\nmetadata:\n  version: 2\n  ail: 0.1\nz: 1\n---\n\n${text}`)).toBe(
			`---\n# kept\nmetadata:\n  version: 2\n  ail: "0.1"\nz: 1\n---\n\n${text}`,
		)
		expect(withOptIn(`---\n---\n${text}`)).toBe(`---\nmetadata:\n  ail: "0.1"\n---\n${text}`)
		expect(withOptIn(text)).toBe(`<!-- ail 0.1 -->\n\n${text}`)
		const done = `---\nmetadata:\n  ail: "0.1"\n---\n${text}`
		expect(withOptIn(done)).toBe(done)
		expect(() => withOptIn(`---\nmetadata: x\n---\n${text}`)).toThrow('not a map')
		expect(() => withOptIn(`---\nmetadata: [\n---\n${text}`)).toThrow('not valid YAML')
		// a sequence, or an empty metadata, is no map either: the refusal is E26's, not the YAML library's
		expect(() => withOptIn(`---\nmetadata: [a]\n---\n${text}`)).toThrow('not a map')
		expect(() => withOptIn(`---\nmetadata:\n---\n${text}`)).toThrow('not a map')
		// a fenced comment before the first heading is no opt-in and is not removed
		const fenced = `---\nimplements: x\n---\n\`\`\`\n<!-- ail 0.1 -->\n\`\`\`\n\n${text}`
		expect(withOptIn(fenced)).toBe(fenced.replace('implements: x\n', 'implements: x\nmetadata:\n  ail: "0.1"\n'))
		expect(lint(`---\nmetadata: [\n---\n${text}`).malformed[0]?.message).toContain('not valid YAML')
	})
	it('E21: a use-case field bullet reads with no id, needs its annotation, and a bold bullet is not read', () => {
		expect(ok('- Trigger (approved) the Council asks', '<!-- ail sdd.serves: G1 -->')).toEqual({
			ok: true,
			field: 'Trigger',
			state: 'approved',
			text: 'the Council asks',
			from: [],
			decidedBy: [],
			serves: ['G1'],
		})
		expect(ok('- Entry points (decided) skill', '<!-- ail from: R227 -->')).toMatchObject({ from: ['R227'] })
		expect(reason('- Success (approved) done')).toBe('no-annotation')
		const r = lint(file('- **Trigger:** bold', '- Extensions: none yet.', '- **serves:** parent#R6'))
		expect(r).toEqual({ statements: 0, malformed: [] })
	})
	it('E22: sdd.why is optional on every state', () => {
		expect(reason('- **R1** (decided) kept', '<!-- ail sdd.why: a reason -->')).toBe('ok')
		expect(reason('- **R1** (decided) kept', '<!-- ail -->')).toBe('ok')
	})
	it('E23: a line with a state and no ID opens with its state, and its annotation follows its last line (cyber-sdd#289)', () => {
		const text = file('(approved) Each human gets an outcome.', '  <!-- ail from: Council 2026-12-18 -->')
		expect(lint(text)).toEqual({ statements: 1, malformed: [] })
		expect(ok('(assumed) A prose line.', '<!-- ail -->')).toMatchObject({ bare: true, state: 'assumed' })
		// the list-item form reads as the bare one does, and needs its annotation
		expect(ok('- (approved) An item.', '<!-- ail from: Q1 -->')).toMatchObject({
			bare: true,
			state: 'approved',
			from: ['Q1'],
		})
		expect(lint(file('- (approved) An item.', '  <!-- ail from: Q1 -->'))).toEqual({ statements: 1, malformed: [] })
		expect(lint(file('- (approved) An item.')).malformed[0]?.reason).toBe('no-annotation')
		expect(lint(file('(assumed) A prose line.')).malformed[0]?.reason).toBe('no-annotation')
		// a colon straight after the state is reported, and parseStatement never throws on what lint passes
		for (const line of ['(assumed): text', '- (assumed): text', '- (assumed):']) {
			expect(isStateLine(read(line), 0)).toBe(true)
			const r = lint(file(line, '<!-- ail -->'))
			expect(r.malformed).toHaveLength(1)
			expect(() => parseStatement(line, '<!-- ail -->')).not.toThrow()
		}
		expect(reason('(assumed): text', '<!-- ail -->')).toBe('bad-separator')
		expect(reason('- (assumed):', '<!-- ail -->')).toBe('no-text')
		const wrapped = read(file('(approved) A paragraph', 'on two lines.', '  <!-- ail -->'))
		expect(
			statementSpan(
				wrapped,
				wrapped.lines.findIndex((l) => l.startsWith('(approved)')),
			).text,
		).toBe('(approved) A paragraph on two lines.')
	})
	it("E24: a use case's state stands on its own line under its heading and annotation", () => {
		const heading = '### **UC1** — Keep a note (A1)'
		expect(ok(heading, '<!-- ail sdd.serves: G1 -->', '(approved)')).toMatchObject({
			id: 'UC1',
			state: 'approved',
			text: '— Keep a note (A1)',
		})
		const under = ['<!-- ail -->', '', '(approved)']
		expect(lint(file(heading, ...under))).toEqual({ statements: 1, malformed: [] })
		expect(lint(file(heading, '', '(approved)')).malformed[0]?.reason).toBe('no-annotation')
		// a heading with no title after its ID and a dash is refused
		expect(reason('### **UC1** Keep a note', '<!-- ail -->', '(approved)')).toBe('no-text')
		expect(() => ok('### **UC1** Keep a note', '<!-- ail -->', '(approved)')).toThrow('has no title after its ID')
		// text that follows the state with no blank line may be joined to it
		const joined = lint(file(heading, ...under, '- **Trigger:** x.')).malformed[0]
		expect(joined).toMatchObject({ reason: 'bad-separator', line: 5 })
		expect(joined?.message).toContain('leave a blank line after the state on line 8')
		// at any heading level; a heading with no state under it, such as the group heading, is no statement
		expect(lint(file('## **UC1** — T (A1)', ...under))).toEqual({ statements: 1, malformed: [] })
		expect(lint(file(heading, ...under, '', '### UC1', '', '### **UC2**'))).toEqual({ statements: 1, malformed: [] })
	})
	it('E31: a use-case heading that holds its state is refused, with its line and where the state goes', () => {
		const old = '### **UC1** (approved) — Keep a note (A1)'
		const r = lint(file(old, '<!-- ail -->'))
		expect(r.malformed).toHaveLength(1)
		expect(r.malformed[0]).toMatchObject({ line: 5, id: 'UC1', reason: 'old-form' })
		expect(r.malformed[0]?.message).toContain(old)
		expect(r.malformed[0]?.message).toContain('move `(approved)` out of the heading to its own line under it')
		expect(r.malformed[0]?.message).not.toContain('0.7.0')
	})
	it('E14, E23: the annotation of a paragraph is at the margin, and an indented one reads the same (cyber-sdd#352)', () => {
		for (const indent of ['', '  ']) {
			const text = file('(approved) A paragraph', 'on two lines.', `${indent}<!-- ail from: Q1 -->`, '', 'After.')
			expect(lint(text)).toEqual({ statements: 1, malformed: [] })
			const doc = read(text)
			const at = doc.lines.findIndex((l) => l.startsWith('(approved)'))
			expect(statementSpan(doc, at)).toEqual({
				text: '(approved) A paragraph on two lines.',
				annotation: '<!-- ail from: Q1 -->',
				end: at + 3,
			})
		}
		// a blank line ends a paragraph, so an annotation after it is not the paragraph's
		expect(lint(file('(approved) A paragraph.', '', '<!-- ail -->')).malformed[0]?.reason).toBe('no-annotation')
		// a list item's annotation stays indented
		expect(lint(file('- **R1** (approved) An item.', '<!-- ail -->')).malformed[0]?.reason).toBe('no-annotation')
	})
	it('E24: a blank line may stand between a use-case heading and its annotation (cyber-sdd#352)', () => {
		const heading = '### **UC1** — Keep a note (A1)'
		for (const gap of [[], [''], ['', '']]) {
			const text = file(
				heading,
				...gap,
				'<!-- ail sdd.serves: G1 -->',
				...gap,
				'(approved)',
				'',
				'- **Trigger:** a note.',
			)
			expect(lint(text)).toEqual({ statements: 1, malformed: [] })
			const doc = read(text)
			const at = doc.lines.findIndex((l) => l.startsWith('###'))
			expect(statementSpan(doc, at)).toEqual({
				text: heading,
				annotation: '<!-- ail sdd.serves: G1 -->',
				state: { line: '(approved)', index: at + 2 * gap.length + 2, alone: true },
				end: at + 2 * gap.length + 3,
			})
		}
		// text between them ends the search, so the state is no use case's and stands as a line with no text
		const apart = lint(file(heading, '', 'Text.', '', '(approved)'))
		expect(apart.statements).toBe(1)
		expect(apart.malformed.map((m) => m.reason)).toEqual(['no-text'])
	})
	it('E7: a colon alone is no text after the state, except under a field bullet that opens its list', () => {
		expect(reason('- **R1** (assumed) :', '<!-- ail -->')).toBe('no-text')
		expect(reason('(assumed) :', '<!-- ail -->')).toBe('no-text')
		expect(ok('- Extensions (assumed):', '<!-- ail -->')).toMatchObject({ field: 'Extensions', text: ':' })
	})
	it('E25: the weight order is approved, decided, accepted, tentative, derived, borrowed, assumed, and a set takes its lightest', () => {
		expect(WEIGHT_ORDER).toEqual(['approved', 'decided', 'accepted', 'tentative', 'derived', 'borrowed', 'assumed'])
		expect(lowestWeight(['decided', 'derived', 'approved'])).toBe('derived')
		expect(lowestWeight(['assumed', 'tentative'])).toBe('assumed')
		expect(lowestWeight([])).toBeUndefined()
	})
})

describe('a braced item holds commas (spec-integrity#R481)', () => {
	it('E28: a comma inside braces does not split an item, and one outside still does', () => {
		const r = readAnnotation('<!-- ail from: spec#{R195, R286}, Q1 O2, ctl#{E60, E61} -->')
		expect(r).toMatchObject({ ok: true, annotation: { from: ['spec#{R195, R286}', 'Q1 O2', 'ctl#{E60, E61}'] } })
		expect(splitItems('a, {b, c}, d')).toEqual(['a', '{b, c}', 'd'])
	})
	it('E28: writes a braced item as one item, and refuses a comma outside braces or an unbalanced brace', () => {
		const line = writeAnnotation({ from: ['spec#{R195, R286}', 'Q1'] })
		expect(line).toBe('<!-- ail from: spec#{R195, R286}, Q1 -->')
		expect(readAnnotation(line)).toMatchObject({ ok: true, annotation: { from: ['spec#{R195, R286}', 'Q1'] } })
		expect(() => writeAnnotation({ from: ['a, b'] })).toThrow()
		expect(() => writeAnnotation({ from: ['spec#{R1, R2'] })).toThrow()
	})
})

describe('sdd.decided-by and sdd.removing (spec-integrity#R501, spec-integrity#R502, spec-integrity#R405, spec-integrity#R406)', () => {
	it('E29: sdd.decided-by reads as a list with a braced item whole, and writes after sdd.from', () => {
		const line =
			'<!-- ail from: R2; sdd.decided-by: cyber-sdd#289 {Q97, O245}, Council 2026-12-08, research#D8; sdd.serves: G1 -->'
		const p = ok('- **R1** (approved) text', line)
		expect(p).toMatchObject({
			from: ['R2'],
			decidedBy: ['cyber-sdd#289 {Q97, O245}', 'Council 2026-12-08', 'research#D8'],
			serves: ['G1'],
		})
		expect(writeAnnotation({ serves: ['G1'], decidedBy: p.decidedBy, from: ['R2'] })).toBe(line)
		expect(ok('- **R1** (approved) text', '<!-- ail -->')).toMatchObject({ decidedBy: [] })
		expect(writeAnnotation({})).toBe('<!-- ail -->')
	})
	it('E29: an empty value, a semicolon, an empty item, a comma outside braces, or an unbalanced brace is refused', () => {
		expect(reason('- **R1** (approved) text', '<!-- ail sdd.decided-by: -->')).toBe('empty-value')
		expect(reason('- **R1** (approved) text', '<!-- ail sdd.decided-by: a#1; sdd.decided-by: b#2 -->')).toBe(
			'key-twice',
		)
		expect(reason('- **R1** (approved) text', '<!-- ail sdd.decided-by: a#1; b#2 -->')).toBe('semicolon')
		expect(() => writeAnnotation({ decidedBy: ['a#1; b#2'] })).toThrow()
		expect(() => writeAnnotation({ decidedBy: [''] })).toThrow()
		expect(() => writeAnnotation({ decidedBy: ['a#1 {Q1, Q2'] })).toThrow()
		expect(() => writeAnnotation({ decidedBy: ['a#1, b#2'] })).toThrow()
		expect(writeAnnotation({ decidedBy: ['a#1 {Q1, Q2}'] })).toBe('<!-- ail sdd.decided-by: a#1 {Q1, Q2} -->')
	})
	it('E30: sdd.removing reads as one value, keeps the state, and writes last', () => {
		const line = '<!-- ail from: R2; sdd.why: w; sdd.removing: marked -->'
		const p = ok('- **R1** (approved) text', line)
		expect(p).toMatchObject({ state: 'approved', removing: 'marked', why: 'w' })
		expect(writeAnnotation({ removing: 'marked', why: 'w', from: ['R2'] })).toBe(line)
		expect(ok('- **R1** (approved) text', '<!-- ail -->')).not.toHaveProperty('removing')
	})
	it('E30: sdd.removing is allowed on a field bullet and a line with a state and no ID, and an empty value is refused', () => {
		expect(ok('- Success (approved) text', '<!-- ail sdd.removing: marked -->')).toMatchObject({ removing: 'marked' })
		expect(ok('(approved) text', '<!-- ail sdd.removing: marked -->')).toMatchObject({ removing: 'marked' })
		expect(reason('- **R1** (approved) text', '<!-- ail sdd.removing: -->')).toBe('empty-value')
	})
})

describe('the bold ID (project-spec#R199, spec-integrity#R546)', () => {
	it('E31: an ID that is not in bold is refused as an old form, and a bold label with a follower is no statement line', () => {
		for (const line of ['- E65 (derived) text', '  - UC1.1 (derived) text']) {
			const p = parseStatement(line, '<!-- ail from: a.ts -->')
			expect(p, line).toMatchObject({ ok: false, reason: 'old-form' })
			expect(p.ok ? '' : p.message).toContain(`on the line \`${line.trim()}\``)
			expect(p.ok ? '' : p.message).toContain(`write the line as \`${line.trim().replace(/(E65|UC1\.1)/, '**$1**')}\``)
		}
		for (const line of ['- **E65**: text', '- **E65:** text', '- **E65 (derived) text', '- **e65** (derived) text'])
			expect(isStatementLine(line)).toBe(false)
		expect(isStatementLine('- **E65** (derived) text')).toBe(true)
		expect(isStatementLine('  - **E65** (derived) text')).toBe(true)
		// a statement wrapped onto lines keeps its bold ID's annotation
		const doc = read(file('- **E1** (derived) one', '  two', '  <!-- ail from: a -->'))
		const p = parseAt(doc, 4)
		expect(p).toMatchObject({ ok: true, id: 'E1', text: 'one two', from: ['a'] })
	})
})

describe('the annotation a command writes (project-spec#R199, project-spec#R280)', () => {
	it('E32: an annotation a command writes holds no id, and one it reads comes back as it was', () => {
		expect(writeAnnotation({ from: ['Q1'], why: 'w' })).toBe('<!-- ail from: Q1; sdd.why: w -->')
		const line = '<!-- ail from: Q1 O2, R3; sdd.serves: G1; sdd.why: a, b; sdd.removing: m -->'
		const a = readAnnotation(line)
		expect(a.ok && writeAnnotation(a.annotation)).toBe(line)
	})
})

describe('writing an annotation (project-spec#R199, project-spec#R281)', () => {
	it('E16: writes the keys in order, lists joined by a comma and a space, and reads back as written', () => {
		const line = writeAnnotation({ from: ['Q1 O2', 'parent R3'], serves: ['G1'], why: 'a, b' })
		expect(line).toBe('<!-- ail from: Q1 O2, parent R3; sdd.serves: G1; sdd.why: a, b -->')
		expect(readAnnotation(line)).toMatchObject({ ok: true, annotation: { from: ['Q1 O2', 'parent R3'], why: 'a, b' } })
		expect(writeAnnotation({})).toBe('<!-- ail -->')
	})
})

describe('a label close to a statement ID (project-spec#R199, spec-integrity#R373)', () => {
	const file = (...lines: string[]) => ['<!-- ail 0.1 -->', '', '# T', '', ...lines].join('\n')
	const near = (line: string) => lint(file(line)).malformed.map((m) => [m.line, m.reason, m.id])
	it('E33: a list item whose label is close to a statement ID is reported with its line', () => {
		expect(near('- E19a (derived, R1) text.')).toEqual([[5, 'near-label', 'E19a']])
		expect(near('- **K1. Aspect.** text.')).toEqual([[5, 'near-label', 'K1']])
		for (const line of [
			'- E19a (derived) text.',
			'  * **E19a** (approved) text.',
			'- `E19a` (assumed): text.',
			'- **E1**: (decided) text.',
			'- **E1:** (tentative) text.',
			'- **UC1.2: A title** text.',
			'- **E19a. Aspect.** text.',
			'- **K1. *Aspect*.** text.',
			'1. E19a (derived) text.',
			'1. **K1. Aspect.** text.',
		])
			expect(near(line), line).toMatchObject([[5, 'near-label', expect.any(String)]])
		expect(lint(file('- E19a (derived) text.')).malformed[0]?.message).toContain('- **<ID>** (<state>) <text>')
		expect(lint(file('- E19a (derived) text.')).statements).toBe(0)
	})
	it('E33: a label that does not start as an ID does, or a bold label that holds the ID alone, is not reported', () => {
		for (const line of [
			'- Trigger (derived) a field bullet.\n  <!-- ail from: a -->',
			'- Outcome (derived) text.',
			'- **E65**: text',
			'- **E65:** text',
			'- **Q1. Which?** a question.',
			'- **R1, R2:** a note.',
			'- E19a (see R1) text.',
			'E19a (derived) prose.',
			'```\n- E19a (derived) fenced.\n```',
		])
			expect(near(line), line).toEqual([])
		expect(lint('# T\n\n- E19a (derived) not opted in.').malformed).toEqual([])
	})
})

describe('the state of a use case, read by cyber-agentkit (cyber-sdd#412)', () => {
	const repository = resolve(import.meta.dirname, '../../../..')

	it('E24: cyber-agentkit reads, for every use case in the specs of this repository, the ID and state SDD reads', () => {
		const files = execFileSync('git', ['ls-files', '*.md'], { cwd: repository, encoding: 'utf8' })
			.split('\n')
			.filter((f) => f !== '' && !/(^|[./])changes\.md$/.test(f))
		const ours: string[] = []
		const theirs: string[] = []
		for (const file of files) {
			const text = readFileSync(join(repository, file), 'utf8')
			// Both readers take a use case's ID from its bold label.
			if (!text.includes('**UC')) continue
			const doc = read(text)
			doc.lines.forEach((_, i) => {
				if (doc.skip[i] || headingStateAt(doc, i) === undefined) return
				const p = parseAt(doc, i)
				ours.push(p.ok ? `${file} ${p.id} ${p.state}` : `${file}:${i + 1} ${p.message}`)
			})
			for (const s of parseInstructionFile(text, file)?.sections ?? [])
				if (/^UC\d+$/.test(s.id ?? '') && s.state) theirs.push(`${file} ${s.id} ${s.state}`)
		}
		expect(ours.length).toBeGreaterThan(200)
		expect(theirs).toEqual(ours)
	}, 60_000)
})

describe('a sealed use case (statement.spec.md E24)', () => {
	it('E24: a use case whose comment the instruction language sealed passes lint', () => {
		const text = [
			'<!-- ail 0.1 -->',
			'',
			'## Use cases',
			'',
			'### **UC1** — Do the thing (A1)',
			'',
			'<!-- ail sdd.decided-by: Council 2026-12-28; seal: 6bfe06d4 -->',
			'',
			'(decided)',
			'',
			'- Trigger (decided) a person asks',
			'  <!-- ail sdd.decided-by: Council 2026-12-28 -->',
			'',
		].join('\n')
		expect(lint(text)).toEqual({ statements: 2, malformed: [] })
	})
})
