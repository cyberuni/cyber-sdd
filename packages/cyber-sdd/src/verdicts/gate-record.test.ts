import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { gateRecord, type RecordGate } from './gate-record.js'
import { writeRow } from './record.js'

const SCRIPT = resolve(import.meta.dirname, '../../skills/code-controller/scripts/rules.mjs')
const FILE = 'src/archive.verdicts.md'
const SPEC = 'src/archive.spec.md'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const commit = (message: string) => {
	git('add', '-A')
	git('commit', '-q', '-m', message)
}

const spec = (more: Record<string, string> = {}) => {
	const all = { E1: 'a merged branch is returned under archive/.', E2: 'an unmerged branch is left out.', ...more }
	const ids = Object.keys(all)
	return [
		'# Archive',
		'',
		'```mermaid',
		'flowchart TD',
		...ids.map((id) => `  B -->|${id}: case| x${id}[Done]`),
		'```',
		'',
		...Object.entries(all).flatMap(([id, text]) => [`- **${id}** (approved) ${text}`, '  <!-- ail -->']),
		'',
	].join('\n')
}
const row = (criterion: string, verdict = 'holds', over: Record<string, unknown> = {}) =>
	writeRow({
		root,
		file: FILE,
		kind: 'code',
		criterion,
		case: `test: ${criterion}`,
		verdict,
		reason: verdict === 'holds' ? undefined : 'why',
		inputs: [`${SPEC}#${criterion}`, 'src/archive.js'],
		...over,
	})
const gate = (over: Partial<Parameters<typeof gateRecord>[0]> = {}): RecordGate =>
	gateRecord({ root, file: FILE, scriptPassed: true, base: 'HEAD', script: 'rules.mjs', ...over })
const refused = (over = {}): string => {
	try {
		gate(over)
	} catch (e) {
		return (e as Error).message
	}
	throw new Error('the gate was not refused')
}
const verdicts = (g: RecordGate) => Object.fromEntries(g.criteria.map((c) => [c.criterion, c.verdict]))

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'gate-record-'))
	git('init', '-q')
	for (const [k, v] of [
		['user.name', 't'],
		['user.email', 't@example.invalid'],
		['commit.gpgsign', 'false'],
	])
		git('config', k as string, v as string)
	put('package.json', '{}')
	put('.agents/spec/README.md', '# Spec\n')
	put(SPEC, spec())
	put('src/archive.js', 'one')
	put('src/archive.test.js', "test('E1: merged', () => {})\ntest('E2: unmerged', () => {})\n")
	commit('base')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('gate-record.spec.md', () => {
	it('E1: a row of the current commit gives its verdict, whatever else is uncommitted', () => {
		row('E1')
		row('E2')
		put('notes.md', 'not an input')
		expect(gate()).toMatchObject({ passes: true, blocking: [], older: [] })
		row('E2', 'strained')
		expect(gate()).toMatchObject({ passes: false, blocking: [{ criterion: 'E2', verdict: 'strained' }] })
	})
	it('E2: a criterion with no row, and a missing record, refuse the gate', () => {
		expect(refused()).toMatch(/E1, E2\. [\s\S]*- E1 has no row[\s\S]*- E2 has no row/)
		row('E1')
		expect(refused()).toMatch(/for E2\./)
	})
	it('E3: a row of an earlier commit refuses the gate, though it is not stale', () => {
		row('E1')
		row('E2')
		commit('record')
		expect(refused()).toMatch(/- E1 reads holds from [0-9a-f]+, before this commit/)
		row('E1')
		row('E2')
		expect(gate().passes).toBe(true)
	})
	it('E4: a row whose input changed after it was written refuses the gate', () => {
		row('E1')
		row('E2')
		put('src/archive.js', 'two')
		expect(refused()).toContain('- E1 reads holds, and src/archive.js changed since its check ran')
	})
	it('E5: a Council row whose statement changed goes back to the Council, and the result keeps saying so', () => {
		row('E1', 'declined')
		row('E2')
		commit('record')
		put(SPEC, spec({ E1: 'a merged branch is returned in lower case.' }))
		row('E2')
		expect(refused()).toMatch(
			/E1 reads declined, and its statement changed since[\s\S]*for the Council[\s\S]*--recheck/,
		)
		row('E1', 'holds', { recheck: 'the test checks the new text' })
		expect(gate()).toMatchObject({
			passes: true,
			next: [expect.stringContaining('return E1 to the caller'), expect.any(String)],
		})
	})
	it('E6: a verdict written over a standing Council row is refused, and what `next` gives passes', () => {
		row('E1', 'known-issue', { reason: 'the rename lands next' })
		row('E2', 'declined')
		commit('record')
		row('E1', 'strained')
		row('E2', 'declined', { reason: 'why; run: strained' })
		const message = refused()
		expect(message).toContain("E1 reads strained over the Council's known-issue")
		expect(message).toContain(
			"--verdict known-issue --input src/archive.spec.md#E1 --input src/archive.js --reason 'the rename lands next; run: strained'",
		)
		row('E1', 'holds', { reason: 'cleared: known-issue' })
		expect(gate().passes).toBe(true)
		expect(verdicts(gate())).toEqual({ E1: 'holds', E2: 'declined' })
	})
	it('E6: a Council row of an earlier commit asks for its check, by what `next` prints', () => {
		row('E1', 'declined')
		row('E2')
		commit('record')
		row('E2')
		expect(refused()).toContain('next --standing declined --run <verdict>')
	})
	it('E7: a criterion the change added that nothing checks is unevaluated and blocks, with no row and unasked', () => {
		put(SPEC, spec({ E3: 'an empty list returns none.' }))
		row('E1')
		const g = gate({ criteria: ['E1'] })
		expect(g).toMatchObject({ passes: false, blocking: [{ criterion: 'E3', verdict: 'unevaluated' }] })
		expect(g.next?.[0]).toMatch(/^record E3: .*--verdict unevaluated --input src\/archive\.spec\.md#E3$/)
		row('E3', 'unevaluated')
		expect(gate({ criteria: ['E1'] }).next?.[0]).not.toMatch(/^record/)
	})
	it('E8: one older than the change is listed, and blocks nothing', () => {
		put(SPEC, spec({ E3: 'an empty list returns none.' }))
		commit('add E3')
		row('E1')
		row('E2')
		expect(gate()).toMatchObject({ passes: true, older: ['E3'] })
		expect(verdicts(gate())).not.toHaveProperty('E3')
		expect(gate({ base: 'HEAD~1' })).toMatchObject({ passes: false, older: [] })
	})
	it('E9: one the Council declined keeps its verdict, though nothing checks it', () => {
		put(SPEC, spec({ E3: 'an empty list returns none.' }))
		row('E3', 'declined')
		commit('decline E3')
		row('E1')
		row('E2')
		const g = gate({ base: 'HEAD~1' })
		expect(g.passes).toBe(true)
		expect(verdicts(g)).toMatchObject({ E3: 'declined' })
	})
	it("E10: a judge's row counts at the current commit, refuses when its piece changed, and is left out from an earlier one", () => {
		row('E1', 'holds', { inputs: [`${SPEC}#E1`] })
		row('E2', 'holds', { inputs: [`${SPEC}#E2`] })
		row(SPEC, 'strained', { inputs: [SPEC, 'src/archive.js'], judge: 'haiku' })
		expect(gate()).toMatchObject({ passes: false, blocking: [{ piece: SPEC, verdict: 'strained' }] })
		put('src/archive.js', 'two')
		expect(refused()).toContain(`${SPEC} was graded strained, and src/archive.js changed since`)
		expect(gate({ unjudged: ['src/archive.js'] }).pieces).toHaveLength(1)
		commit('fix')
		row('E1')
		row('E2')
		expect(gate()).toMatchObject({ passes: true, pieces: [] })
	})
	it('E20: a piece whose findings the judge marked stops nothing, and next says who acts on them', () => {
		row('E1', 'holds', { inputs: [`${SPEC}#E1`] })
		row('E2', 'holds', { inputs: [`${SPEC}#E2`] })
		row(SPEC, 'strained', {
			inputs: [SPEC, 'src/archive.js'],
			judge: 'haiku',
			reason: undefined,
			findings: ['unsure: it needs Node 20'],
		})
		expect(gate()).toMatchObject({
			passes: true,
			blocking: [],
			pieces: [{ verdict: 'strained', reason: '[unsure] it needs Node 20' }],
			next: [expect.stringContaining('stop nothing')],
		})
		expect(gate({ scriptPassed: false }).passes).toBe(false)
	})
	it('E11: a changed piece named as unjudged keeps the gate from passing', () => {
		row('E1')
		row('E2')
		expect(gate({ unjudged: ['src/archive.js'] })).toMatchObject({
			passes: false,
			blocking: [{ piece: 'src/archive.js', verdict: 'unevaluated' }],
		})
	})
	it('E11: with no change to compare, naming a piece as unjudged is refused, and leaving it out passes', () => {
		row('E1')
		row('E2')
		const message = refused({ base: 'none', unjudged: ['src/archive.js'] })
		expect(message).toContain('again without --unjudged')
		expect(message).toContain('names src/archive.js as changed')
		expect(gate({ base: 'none' })).toMatchObject({ passes: true, pieces: [] })
	})
	it('E19: a result with a piece no judge graded says to tell the Council', () => {
		row('E1')
		row('E2')
		expect(gate({ unjudged: ['src/archive.js'] }).next).toEqual([
			expect.stringMatching(/tell the Council.*src\/archive\.js was not judged/),
		])
	})
	it('E18: a covered criterion recorded as if nothing checked it is refused, and the refusal names its check', () => {
		row('E1', 'unevaluated', { case: 'none: no test names E1' })
		row('E2')
		expect(refused()).toMatch(/E1 reads unevaluated, as if nothing checked it, and \S*archive\.test\.\w+ names it/)
	})
	it('E12: with no piece graded the result says what to do when one changed', () => {
		row('E1')
		row('E2')
		expect(gate().next).toEqual([expect.stringContaining('--unjudged')])
		expect(gate({ base: 'none' }).next).toBeUndefined()
		row(SPEC, 'holds', { inputs: [SPEC], judge: 'haiku' })
		expect(gate().next).toBeUndefined()
	})
	it('E13: the refusal gives the command with the case and the inputs of the old row, less a file that is gone', () => {
		row('E1', 'holds', {
			case: 'src/archive.test.js: E1: merged',
			inputs: [`${SPEC}#E1`, 'src/archive.js', 'package.json'],
		})
		row('E2')
		commit('record')
		rmSync(join(root, 'package.json'))
		row('E2')
		expect(refused()).toContain(
			`node rules.mjs record code --file ${FILE} --criterion E1 --case 'src/archive.test.js: E1: merged' --verdict '<verdict>' --input ${SPEC}#E1 --input src/archive.js`,
		)
	})
	it('E14: a call that names criteria is decided over those, in either form of the name, and refuses an unknown one', () => {
		row('E1')
		expect(verdicts(gate({ criteria: [`${SPEC}#E1`] }))).toEqual({ E1: 'holds' })
		expect(refused({ criteria: ['E9'] })).toContain('has no criterion E9; it has E1, E2')
	})
	it('E16: a failed script fails the gate over passing verdicts', () => {
		row('E1')
		row('E2')
		expect(gate({ scriptPassed: false })).toMatchObject({ passes: false, blocking: [], scriptFailed: true })
	})
	it('E17: the result carries the unsettled statements and the reason of each row', () => {
		row('E1', 'known-failing', { reason: 'fails at the base' })
		row('E2', 'holds', { unsettled: 'E2 (assumed)' })
		expect(gate().criteria).toEqual([
			{ criterion: 'E1', verdict: 'known-failing', reason: 'fails at the base' },
			{ criterion: 'E2', verdict: 'holds', unsettled: 'E2 (assumed)' },
		])
	})
	it('a record beside no code spec is refused', () => {
		expect(refused({ file: 'src/other.verdicts.md' })).toContain('sits beside no code spec')
	})
})

describe('rules.mjs gate --file', () => {
	const run = (cwd: string, ...args: string[]) => {
		const r = spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: 'utf8' })
		return { code: r.status, out: r.stdout, err: r.stderr }
	}
	const args = ['gate', '--file', FILE, '--script', 'pass', '--base', 'none']

	it('E13: refuses with exit 2, no passes, and commands that record what it asks for', () => {
		const r = run(root, ...args)
		expect(r).toMatchObject({ code: 2, out: '' })
		expect(r.err).not.toMatch(/passes|usage:/)
		expect(r.err).toContain(`node ${SCRIPT} record code --file ${FILE} --criterion E1`)
		for (const id of ['E1', 'E2']) {
			const input = ['--input', `${SPEC}#${id}`, '--input', 'src/archive.js']
			const recorded = run(
				root,
				'record',
				'code',
				'--file',
				FILE,
				'--criterion',
				id,
				'--case',
				'src/archive.test.js',
				'--verdict',
				'holds',
				...input,
			)
			expect(recorded.code).toBe(0)
		}
		expect(JSON.parse(run(root, ...args).out)).toMatchObject({ passes: true })
		expect(
			JSON.parse(run(join(root, 'src'), 'gate', '--file', 'archive.verdicts.md', ...args.slice(3)).out),
		).toMatchObject({ passes: true })
		expect(readFileSync(join(root, FILE), 'utf8')).toContain('E1: merged')
	})
	it('E15: a typed verdict, a --row, a missing --script or --base, and a record flag with no --file are usage errors', () => {
		for (const bad of [
			[...args, 'holds'],
			[...args, '--row', 'declined:holds'],
			['gate', '--file', FILE, '--base', 'none'],
			['gate', '--file', FILE, '--script', 'pass'],
			['gate', '--script', 'pass', '--base', 'none', 'holds'],
			['gate', '--unjudged', 'src/archive.js', 'holds'],
		]) {
			const r = run(root, ...bad)
			expect(r, bad.join(' ')).toMatchObject({ code: 2, out: '' })
			expect(r.err).toContain('usage: rules.mjs gate --file')
		}
	})
})
