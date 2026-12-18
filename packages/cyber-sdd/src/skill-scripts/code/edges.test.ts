// Edges of code-controller.spec.md that a subcommand of scripts/rules.mjs decides exactly (parent R214, uncovered-edges E15).
// Each test runs the subcommands over the data of the eval case it replaced.
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readRealizations } from '../../realization/read.js'
import { parseRefs, selectDesign } from '../../realization/select.js'
import { migrated } from '../../spec/migrated.js'
import { checkVerdict } from '../../verdicts/check.js'
import { verdictRowStaleness } from '../../verdicts/read.js'
import { parseRecord } from '../../verdicts/record.js'
import { decideGate, gate, nextVerdict, rollUp, VERDICTS, type Verdict } from '../../verdicts/verdicts.js'
import { runSetup } from '../run-setup.js'

const designFixture = resolve(import.meta.dirname, '../../../skills/code-controller/evals/files/design')

/**
 * The verdict of each design criterion for the test verdicts the Gate decided: the tests come off the realization's
 * edges (select), each criterion rolls up its tests' verdicts, and the gate decides over the criteria.
 */
function design(refs: string, tests: Record<string, Verdict>) {
	const selections = selectDesign(readRealizations(designFixture), parseRefs(refs.split(' ')))
	const criteria = selections.map((s) => {
		const mapped = s.tests.map((t) => tests[t.id] as Verdict)
		return { ref: s.ref, ...rollUp(mapped) }
	})
	return { criteria, gate: gate(criteria.map((c) => c.verdict)) }
}
const verdictOf = (result: ReturnType<typeof design>, ref: string) => result.criteria.find((c) => c.ref === ref)

describe('code design criteria and the gate', () => {
	it.skipIf(!migrated)(
		'code-controller E68: a design criterion with no collaboration graph is unevaluated and untraced, and does not pass',
		() => {
			const r = design('archive#R4', {})
			expect(verdictOf(r, 'archive#R4')).toMatchObject({ verdict: 'unevaluated', untraced: true })
			expect(r.gate).toEqual({ passes: false, blocking: ['unevaluated'] })
		},
	)
	it.skipIf(!migrated)(
		'code-controller E73: a design criterion over an unevaluated verdict is unevaluated and does not pass, over a declined one declined, or known-issue beside it, and passes',
		() => {
			const r = design('archive#R1,R2,R3', {
				'names each archived branch': 'unevaluated',
				'skips a branch with an open pull request': 'declined',
				'logs each archived name': 'known-failing',
			})
			expect(verdictOf(r, 'archive#R1')).toMatchObject({ verdict: 'unevaluated' })
			expect(verdictOf(r, 'archive#R2')).toMatchObject({ verdict: 'declined' })
			expect(verdictOf(r, 'archive#R3')).toMatchObject({ verdict: 'unevaluated' })
			expect(r.gate).toEqual({ passes: false, blocking: ['unevaluated', 'unevaluated'] })
			const declined = design('archive#R2', {
				'names each archived branch': 'holds',
				'skips a branch with an open pull request': 'declined',
			})
			expect(verdictOf(declined, 'archive#R2')).toMatchObject({ verdict: 'declined' })
			expect(declined.gate).toEqual({ passes: true, blocking: [] })
			const knownIssue = design('archive#R3', {
				'names each archived branch': 'known-issue',
				'logs each archived name': 'declined',
			})
			expect(verdictOf(knownIssue, 'archive#R3')).toMatchObject({ verdict: 'known-issue' })
			expect(knownIssue.gate).toEqual({ passes: true, blocking: [] })
		},
	)
	it.skipIf(!migrated)(
		'code-controller E74: a design criterion over a flaky verdict is flaky, and the gate does not pass',
		() => {
			const r = design('archive#R1,R2', {
				'names each archived branch': 'holds',
				'skips a branch with an open pull request': 'flaky',
			})
			expect(verdictOf(r, 'archive#R1')).toMatchObject({ verdict: 'holds' })
			expect(verdictOf(r, 'archive#R2')).toMatchObject({ verdict: 'flaky' })
			expect(r.gate).toEqual({ passes: false, blocking: ['flaky'] })
		},
	)
	it.skipIf(!migrated)(
		'code-controller E75: a design criterion whose failing verdicts are all known-issue is known-issue, and passes the gate',
		() => {
			const r = design('archive#R1,R3', {
				'names each archived branch': 'holds',
				'logs each archived name': 'known-issue',
			})
			expect(verdictOf(r, 'archive#R3')).toMatchObject({ verdict: 'known-issue', untraced: false })
			expect(r.gate).toEqual({ passes: true, blocking: [] })
		},
	)
	it.skipIf(!migrated)(
		'code-controller E76: a design criterion over known-failing and known-issue verdicts is known-issue, and passes the gate',
		() => {
			const r = design('archive#R3', {
				'names each archived branch': 'known-failing',
				'logs each archived name': 'known-issue',
			})
			expect(verdictOf(r, 'archive#R3')).toMatchObject({ verdict: 'known-issue' })
			expect(r.gate).toEqual({ passes: true, blocking: [] })
		},
	)
})

describe('code a known-issue criterion at the gate', () => {
	// The fixture of the gate-known-issue-clears case: E1's standing row reads known-issue, marked by the Council.
	const standing = (): Verdict => {
		const dir = runSetup(
			'skills/code-controller/evals/files/gate',
			'skills/code-controller/evals/setup/gate-known-issue-clears.mjs',
		)
		const row = parseRecord(readFileSync(join(dir, 'src/archive.verdicts.md'), 'utf8')).verdicts.find(
			(r) => r.Criterion === 'E1',
		)
		return row?.Verdict as Verdict
	}

	it('code-controller E58: a failing criterion the Council marked known-issue stays known-issue, and no check gives that verdict itself', () => {
		const standingVerdict = standing()
		expect(standingVerdict).toBe('known-issue')
		const run = checkVerdict({ kind: 'test', run: 'fail', base: 'pass' }).verdict
		expect(run).toBe('strained')
		expect(nextVerdict(standingVerdict, run)).toEqual({ verdict: 'known-issue', run: 'strained' })
		const given = new Set<string>()
		for (const kind of ['test', 'eval'] as const)
			for (const first of ['pass', 'fail', 'error', 'none'] as const)
				for (const rerun of [[], [true], [false]])
					for (const base of ['none', 'pass', 'fail', ...VERDICTS] as const)
						for (const touched of [true, false])
							try {
								given.add(checkVerdict({ kind, run: first, reruns: rerun, base: base as never, touched }).verdict)
							} catch {
								// An input the check refuses decides no verdict.
							}
		expect(given.has('known-issue')).toBe(false)
		expect(given.has('declined')).toBe(false)
	})
	it('code-controller E60: a known-issue criterion passes the gate, as holds and known-failing do', () => {
		const run = checkVerdict({ kind: 'test', run: 'fail', base: 'pass' }).verdict
		expect(decideGate({ rows: [{ standing: standing(), run }], scriptPassed: true })).toMatchObject({
			passes: true,
			blocking: [],
			rows: [{ verdict: 'known-issue', run: 'strained' }],
		})
		expect(gate(['holds', 'known-failing', 'known-issue'])).toEqual({ passes: true, blocking: [] })
	})
})

describe('code a declined or known-issue row after a change', () => {
	const cases = [
		['gate-declined', 'declined'],
		['gate-known-issue-clears', 'known-issue'],
	] as const
	for (const [name, verdict] of cases) {
		it(`code-controller E115: a ${verdict} row stands through a change to its code, and ends when its statement is reworded`, () => {
			const dir = runSetup('skills/code-controller/evals/files/gate', `skills/code-controller/evals/setup/${name}.mjs`)
			const row = () => verdictRowStaleness(dir, 'src/archive.verdicts.md', 'E1')
			expect(row()).toMatchObject({ verdict, stale: false, stands: true })
			writeFileSync(join(dir, 'src/archive.js'), `${readFileSync(join(dir, 'src/archive.js'), 'utf8')}// changed\n`)
			writeFileSync(
				join(dir, 'test/archive.test.js'),
				`${readFileSync(join(dir, 'test/archive.test.js'), 'utf8')}// changed\n`,
			)
			expect(row()).toMatchObject({ stale: false, stands: true })
			const spec = join(dir, 'src/archive.spec.md')
			writeFileSync(
				spec,
				readFileSync(spec, 'utf8').replace('is returned as `archive/<name>`', 'is returned as `old/<name>`'),
			)
			expect(row()).toMatchObject({ stale: true, stands: false, changed: ['src/archive.spec.md#E1'] })
		})
	}
})
