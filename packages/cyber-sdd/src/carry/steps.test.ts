import { describe, expect, it } from 'vitest'
import { readiness } from '../spec/ready.js'
import { removeStatement } from '../spec/statement-remove.js'
import { updateStatement } from '../spec/statement-update.js'
import { writeRow } from '../verdicts/record.js'
import {
	asked,
	at,
	code,
	codeOnly,
	commitAll,
	derived,
	edit,
	get,
	git,
	inRepository,
	judgeRow,
	one,
	PROJECT,
	project,
	put,
	READY,
	READY_CHANGES,
	report,
	root,
	SPEC,
	same,
	spec,
	stmt,
	update,
	write,
} from './carry.fixture.js'
import { done, drop, next, report as reportOnce, start } from './carry.js'
import { openRun, type Report } from './run.js'

inRepository()

describe('carry a change of the code, what each step takes (carry.spec.md)', { timeout: 30_000 }, () => {
	it('E32: drops a placed statement that was removed since, and reports it', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		const made = write()
		if (!made.created) throw new Error(made.message)
		done(root, 'place')
		removeStatement(
			root,
			{ statement: `${SPEC}#${made.id}`, cwd: root, successor: 'none', record: 'A repeat of R1.' },
			{},
		)
		// Nothing the run placed is left to grade, so no Ready call holds it.
		expect(done(root, 'ready')).toMatchObject({ step: 'judge' })
		expect(openRun(root)).toMatchObject({ placed: [], gone: [`archive#${made.id}`] })
	})
	it('E14: an asked tentative statement holds readiness beside a placed one', () => {
		put(SPEC, READY)
		put('.agents/spec/archive/changes.md', READY_CHANGES)
		put(SPEC, get(SPEC).replace('(decided) when the note', '(tentative) when the note'))
		commitAll('a tentative criterion')
		edit()
		start(root, ['archive'])
		done(root, 'derive', {
			statements: [
				{ text: 'newest first.', source: 'src/archive.js', matches: { 'archive#R1': 'contradicts' } },
				{ text: 'names come sorted.', source: 'src/archive.js' },
			],
		})
		done(root, 'compare', { 'archive#R1': { old: true, new: true } })
		write('derived', 'UC1')
		expect(done(root, 'place')).toMatchObject({ step: 'report' })
		expect(openRun(root)?.held).toBeDefined()
	})
	it('E15: a goal of the project spec is taken and asked', () => {
		project()
		edit()
		start(root, ['archive'])
		done(root, 'derive', one('project-spec#G1'))
		expect(get(PROJECT)).toContain('G1 says "names keep their order."')
	})
	it('E15: a tentative statement of a code spec the level above does not settle goes to the report only', () => {
		put('src/archive.spec.md', spec(stmt('E1', 'tentative', 'a loop is used.')))
		commitAll('code spec')
		edit()
		start(root, ['archive'])
		done(root, 'derive', codeOnly())
		done(root, 'compare', { 'src/archive.spec.md#E1': { old: true, new: true } })
		expect(openRun(root)?.step).toBe('judge')
		expect(get(SPEC)).not.toContain('Q1')
		put('src/archive.verdicts.md', '| row |\n')
		done(root, 'judge', { findings: [] })
		expect(report(root)).toMatchObject({ deferred: [expect.stringContaining('archive.spec.md#E1')] })
	})
	it('E16: one question, at the highest level contradicted, and the lower ones wait', () => {
		project()
		edit()
		start(root, ['archive'])
		expect(done(root, 'derive', one(['archive#R2', 'project-spec#G1']))).toMatchObject({ step: 'report' })
		expect(get(PROJECT)).toContain('G1 says')
		expect(get(SPEC)).not.toContain('R2 says')
		expect(report(root)).toMatchObject({ waiting: ['archive#R2'] })
	})
	it('E16: a run that asks changes only the Open questions section of the spec', () => {
		const rest = () => get(SPEC).split('## Open questions')[0]?.trimEnd()
		const before = rest()
		edit()
		start(root, ['archive'])
		done(root, 'derive', one('archive#R1'))
		expect(get(SPEC)).toContain('- Q1: R1 says')
		expect(rest()).toBe(before)
	})
	it('E1: one run covers two features', () => {
		put('.agents/spec/other/README.md', spec(stmt('R1', 'approved', 'sizes are kept.')))
		commitAll('a second feature')
		edit()
		start(root, ['archive', 'other'])
		done(root, 'derive', one(['other#R1']))
		expect(get('.agents/spec/other/README.md')).toContain('R1 says "sizes are kept."')
	})
	it('E6: a write that would leave a statement anything but derived is refused', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		const r = updateStatement(root, { statement: `${SPEC}#R3`, cwd: root, state: 'assumed' }, { history: () => [] })
		expect(r).toMatchObject({ updated: false, reason: 'carry' })
	})
	it('E4: the question the script writes passes readiness’s check of its form', () => {
		put(SPEC, READY)
		put('.agents/spec/archive/changes.md', READY_CHANGES)
		commitAll('a ready spec')
		edit()
		start(root, ['archive'])
		done(root, 'derive', one('archive#R1'))
		expect(readiness(at(SPEC)).reasons.map((r) => r.check)).not.toContain('V15')
		expect(openRun(root)?.held).toContain('open')
	})
	it('E2: a refused report prints the open step and how to hand it back', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		write()
		done(root, 'place')
		expect(() => report(root)).toThrow(/Ready:.*carry done ready/s)
	})
	it('E25: derive ends the call it sends with the command to run next', () => {
		edit()
		expect(start(root, ['archive']).last).toMatch(/carry done derive --answers .*not your reply/)
	})

	it('E44: a second start says whose run may be open, and drop takes its features by name and keeps it', () => {
		edit()
		start(root, ['archive'])
		expect(() => start(root, ['archive'])).toThrow(
			/open for archive at step derive, last touched \d{4}-.*only if this session.*worktree/s,
		)
		expect(next(root).run).toMatch(/^archive, last touched \d{4}-/)
		expect(() => drop(root, [])).toThrow('name each')
		expect(openRun(root)).toBeDefined()
		expect(drop(root, ['archive'])).toMatchObject({ dropped: ['archive'] })
		expect(JSON.parse(get('.git/sdd-carry.dropped.json')).features).toEqual(['archive'])
	})
	it('E45: a run of a newer version is refused, not read, by each command and by a write', () => {
		edit()
		start(root, ['archive'])
		put('.git/sdd-carry.json', get('.git/sdd-carry.json').replace(/"version": \d+/, '"version": 99'))
		for (const call of [() => next(root), () => start(root, ['archive']), () => drop(root, ['archive'])])
			expect(call).toThrow('newer')
		expect(update('R3', 'two each.')).toMatchObject({ updated: false, message: expect.stringContaining('newer') })
	})
	it('E33: only the workflow’s own copy is told to do a step that makes a call', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		const was = process.argv[1]
		try {
			for (const skill of ['sdd', 'spec-controller', 'code-controller', 'config-sdd']) {
				process.argv[1] = `/p/skills/${skill}/scripts/rules.mjs`
				const over = next(root)
				expect(over.do).toContain('`cyber-sdd:implement-workflow`')
				expect(over).not.toHaveProperty('command')
			}
			process.argv[1] = '/p/skills/implement-workflow/scripts/rules.mjs'
			expect(next(root).do).toContain('spec-controller `Reconcile:`')
		} finally {
			process.argv[1] = was as string
		}
	})
	it('E25: each step that sends a call gives the line its return ends with', () => {
		edit()
		start(root, ['archive'])
		const placing = done(root, 'derive', derived('new'))
		expect(placing.last).toMatch(/not the reply.*carry done place/)
		expect(placing.do).toContain(`“${placing.last}”`)
	})
	describe('a statement the edit may contradict and no entry names', () => {
		const from = (source: string) => put('src/archive.spec.md', codeSpec(source))
		const codeSpec = (source: string) =>
			`---\nmetadata:\n  ail: "1.0"\n  ail.implements.archive: ../.agents/spec/archive/README.md\n---\n\n${spec(
				`- **E1** (derived) the order is kept.\n  <!-- ail sdd.from: ${source} -->\n`,
			)}`
		it('E50: refuses the feature statement a contradicted code-spec statement comes from', () => {
			from('archive#R2')
			commitAll('code spec')
			edit()
			start(root, ['archive'])
			expect(() => done(root, 'derive', one('src/archive.spec.md#E1'))).toThrow(
				/archive#R2 .*since src\/archive\.spec\.md#E1, which the edit contradicts, comes from it/,
			)
			expect(openRun(root)).toMatchObject({ step: 'derive', planned: [] })
			done(root, 'derive', codeOnly(['archive#R2', 'src/archive.spec.md#E1']))
			expect(openRun(root)?.planned[0]?.matches).toBe('archive#R2')
		})
		it('E50: takes why one still stands, and reports it as the agent\u2019s word', () => {
			from('archive#R2')
			commitAll('code spec')
			edit()
			start(root, ['archive'])
			const answers = one('src/archive.spec.md#E1')
			expect(() => done(root, 'derive', { ...answers, unaffected: { 'archive#R2': ' ' } })).toThrow('say why')
			expect(() => done(root, 'derive', { ...answers, unaffected: { 'archive#R99': 'x' } })).toThrow('no statement')
			const unaffected = { 'archive#R2': 'it speaks of the names only' }
			expect(() => done(root, 'derive', { ...answers, unaffected })).toThrow('nothing settled')
			done(root, 'derive', { ...answers, unaffected: { ...unaffected, archive: 'none speaks of order' } })
			expect(openRun(root)?.word).toContain('that the edit leaves archive#R2 standing: it speaks of the names only')
		})
		it('E51: an edit against the code spec alone is shown each settled statement of the feature not named', () => {
			from('archive#R3')
			commitAll('code spec')
			edit()
			start(root, ['archive'])
			const answers = { ...one('src/archive.spec.md#E1') }
			const cleared = { 'archive#R3': 'it speaks of the names only' }
			expect(() => done(root, 'derive', { ...answers, unaffected: cleared })).toThrow(
				/contradicts src\/archive\.spec\.md#E1.*nothing settled\. Read each .*archive#R1 \(approved\) “names are kept\.”/,
			)
			expect(openRun(root)).toMatchObject({ step: 'derive', planned: [] })
			// The one the list brought up is asked about.
			done(root, 'derive', { ...one(['archive#R1', 'src/archive.spec.md#E1']), unaffected: cleared })
			expect(openRun(root)?.planned[0]).toMatchObject({ action: 'ask-settled', matches: 'archive#R1' })
		})
		it('E51: shows no list when a settled statement is contradicted, or no code spec is', () => {
			edit()
			start(root, ['archive'])
			expect(done(root, 'derive', one('archive#R3')).step).not.toBe('derive')
			drop(root, ['archive'])
			start(root, ['archive'])
			expect(done(root, 'derive', one('archive#R1')).step).not.toBe('derive')
		})
		it('E50: refuses a settled statement that holds words the edit took out of the code', () => {
			put('src/archive.js', 'export const archive = (names) => names.map((n) => `archive/${n}`)\n')
			put(
				SPEC,
				get(SPEC).replace(
					'\n## Open questions',
					`${stmt('R7', 'approved', 'a name comes back as `archive/<name>`.')}${stmt('R8', 'derived', 'the prefix is `archive/`.')}\n## Open questions`,
				),
			)
			commitAll('a prefix')
			put('src/archive.js', 'export const archive = (names) => names.map((n) => `old/${n}`)\n')
			start(root, ['archive'])
			expect(() => done(root, 'derive', derived('new'))).toThrow(
				/archive#R7 \(approved\).*names "archive\/", which the edit took out of src\/archive\.js/,
			)
			expect(() => done(root, 'derive', derived('new'))).not.toThrow('archive#R8')
			expect(done(root, 'derive', derived('contradicts', 'archive#R7'))).toMatchObject({ step: 'report' })
		})
	})
	describe('E54: the judge’s findings are read from its row, with the marks the judge gave', () => {
		const atJudge = () => {
			put('src/archive.spec.md', spec(stmt('E1', 'derived', 'names come sorted.')))
			commitAll('code spec')
			edit()
			same()
		}
		it('E12: a judge row that reads strained is not passed over with no finding', () => {
			atJudge()
			judgeRow('strained')
			expect(() => done(root, 'judge')).toThrow(/strained.*cold judge.*--finding/s)
		})
		it('E54: fixes only what the judge is sure of, whatever the answers say, and reports the rest', () => {
			atJudge()
			judgeRow(
				'strained',
				'sure: a hand sort',
				'unsure: `toSorted` may need Node 20',
				'choice: the module also logs. Recommend: move the log out, since AR1 asks for pure functions',
				'older: no test covers an empty list',
			)
			expect(() => done(root, 'judge', { findings: ['sure: `toSorted` may need Node 20'] })).toThrow('hand none back')
			const fix = done(root, 'judge')
			expect(fix).toMatchObject({ step: 'fix', do: expect.stringContaining('a hand sort. Add') })
			expect(fix.do).not.toContain('Node 20')
			edit('names.toSorted()')
			expect(done(root, 'fix')).toMatchObject({
				step: 'judge',
				do: expect.stringContaining('a fix, to be judged as one, of: a hand sort'),
			})
			judgeRow('holds')
			expect(done(root, 'judge')).toMatchObject({ step: 'report' })
			const { reply, left, fixed } = report(root)
			expect(fixed).toBe('a hand sort')
			expect(left).toHaveLength(3)
			expect(reply).toMatch(/Fixed after your edit was committed as written \(\w+\): a hand sort\./)
			expect(reply).toContain('- The judge is not sure of it: `toSorted` may need Node 20.')
			expect(reply).toMatch(/- Its fix needs your choice: .*Recommend: move the log out/)
			expect(reply).toContain('- It was there before your edit: no test covers an empty list.')
		})
		it('E54: with nothing the judge is sure of, nothing is fixed or committed', () => {
			atJudge()
			judgeRow('strained', 'unsure: `toSorted` may need Node 20')
			const head = git('rev-parse', 'HEAD')
			expect(done(root, 'judge')).toMatchObject({ step: 'report' })
			expect(git('rev-parse', 'HEAD')).toBe(head)
			expect(report(root)).toMatchObject({ fixed: undefined, left: [expect.stringContaining('Node 20')] })
		})
		it.each([
			['rejected: the sort is no longer stable', false],
			['sure: a hand sort', false],
			['sure: a name is unclear', true],
		])('E17: after a fix, the judge’s “%s” keeps the fix: %s', (second, kept) => {
			atJudge()
			judgeRow('strained', 'sure: a hand sort')
			done(root, 'judge')
			edit('names.toSorted()')
			done(root, 'fix')
			judgeRow('strained', second)
			expect(done(root, 'judge')).toMatchObject({ step: 'report' })
			expect(get('src/archive.js')).toBe(code(kept ? 'names.toSorted()' : '[...names].sort()'))
			expect(report(root).reply).toContain(
				kept
					? '- Found after the fix: a name is unclear.'
					: 'a hand sort: not fixed, because the judge rejected the fix',
			)
		})
	})
	it('E46: an edit carried to the end is not taken again, and a further edit of it is', () => {
		edit()
		same()
		done(root, 'judge', { findings: [] })
		report(root)
		expect(() => start(root, ['archive'])).toThrow('already carried')
		commitAll('a refactor')
		expect(() => start(root, ['archive'])).toThrow('already carried')
		expect(start(root, ['archive'], 'HEAD~1')).toMatchObject({ step: 'derive' })
		drop(root, ['archive'])
		edit('[...names].reverse()')
		expect(start(root, ['archive'])).toMatchObject({ step: 'derive' })
	})
	it('E46: an edit whose question waits is taken again', () => {
		asked()
		expect(start(root, ['archive'])).toMatchObject({ step: 'derive' })
	})
	it('E47: the report of what was built says what is left of the change', () => {
		edit()
		same()
		done(root, 'judge', { findings: [] })
		expect(report(root).tell).toMatch(/Oracle.*commit.*verdicts.*gate/s)
	})

	const FOLDER = '.agents/spec/archive'
	/** A question about how something is built, in a code spec whose E2 comes from R1, up to the report. */
	const deferring = () => {
		put(SPEC, READY)
		put(`${FOLDER}/changes.md`, READY_CHANGES)
		put(
			'src/archive.spec.md',
			`---\nmetadata:\n  ail: "1.0"\n  ail.implements.archive: ../${SPEC}\n---\n${spec(
				stmt('E1', 'tentative', 'a loop is used.'),
				'- **E2** (derived) a note is restored.\n  <!-- ail sdd.from: archive#R1 -->\n',
			)}`,
		)
		commitAll('code spec')
		edit()
		start(root, ['archive'])
		done(root, 'derive', codeOnly())
		done(root, 'compare', { 'src/archive.spec.md#E1': { old: true, new: true } })
		put('src/archive.verdicts.md', '| row |\n')
		done(root, 'judge', { findings: [] })
	}
	const recordR1 = () =>
		writeRow({
			root,
			file: `${FOLDER}/verdicts.md`,
			kind: 'project',
			criterion: 'R1',
			verdict: 'holds',
			judged: 'E2 holds',
			inputs: [`${SPEC}#R1`],
		})

	it('E56: a verdict left out is named by the first report, which gives no text; the next gives it', () => {
		deferring()
		const first = reportOnce(root)
		expect(first).toEqual({
			features: ['archive'],
			owed: [expect.stringMatching(/verdict of archive#R1: .*gate --spec \.agents\/spec\/archive/)],
			tell: expect.stringContaining('run `carry report` again'),
		})
		recordR1()
		const again = reportOnce(root) as Report
		expect(again.owed).toBeUndefined()
		expect(again.reply).toMatch(/^The edit is carried through and nothing was held back\. One question is left/)
	})
	it('E56: a step still left out at the next report opens the text for the reply', () => {
		deferring()
		reportOnce(root)
		expect((reportOnce(root) as Report).reply).toMatch(
			/^Not done yet for this edit: the recorded verdict of archive#R1\./,
		)
	})
	it('E56: a verdict of the statement as it read before counts as left out, and so does a held statement', () => {
		deferring()
		recordR1()
		put(SPEC, get(SPEC).replace('when the note exists it is restored', 'when the note exists it comes back'))
		put(`${FOLDER}/for-code.md`, '# For the code spec\n\n- held R7 (derived) names are cached.\n')
		expect(reportOnce(root).owed).toEqual([
			expect.stringContaining('R7 (derived) names are cached.'),
			expect.stringContaining('archive#R1'),
		])
	})
	it('E57: a question only the report holds comes after the line that the work did not wait for it', () => {
		deferring()
		recordR1()
		expect((reportOnce(root) as Report).reply).toMatch(
			/^The edit is carried through and nothing was held back\. One question is left, and the work did not wait for it\.\n\nQuestion src\/archive\.spec\.md#E1/,
		)
	})

	it('E8: a statement to be replaced may be removed instead, when what replaced it says the same', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', one(['archive#R3', 'archive#R2']))
		update('R3', 'names come sorted.')
		expect(() => done(root, 'place')).toThrow('archive#R2 still says')
		put(SPEC, get(SPEC).replace(/- \*\*R2\*\*.*\n.*\n/, ''))
		expect(done(root, 'place')).toMatchObject({ step: 'ready' })
	})

	it('E10: a statement of a code spec that follows a replaced one is code-controller’s to write, with what the code does now', () => {
		put(SPEC, READY.replace('\n## Open questions', `${stmt('R2', 'derived', 'names are kept.')}\n## Open questions`))
		put('.agents/spec/archive/changes.md', `${READY_CHANGES}\n## R2\n\nRecord: (derived)\n`)
		put('src/archive.spec.md', spec(stmt('E1', 'derived', 'the order is kept.')))
		commitAll('a ready spec')
		edit()
		start(root, ['archive'])
		expect(done(root, 'derive', codeOnly(['archive#R2', 'src/archive.spec.md#E1'])).do).not.toContain(
			'src/archive.spec.md#E1',
		)
		update('R2', 'names come sorted.')
		expect(done(root, 'place')).toMatchObject({ step: 'ready' })
		writeRow({
			root,
			file: '.agents/spec/archive/verdicts.md',
			kind: 'ready',
			spec: SPEC,
			judge: 'haiku',
			statements: ['R2'],
		})
		expect(done(root, 'ready')).toMatchObject({
			step: 'build',
			do: expect.stringMatching(/replace src\/archive\.spec\.md#E1 with what the code does now: names come sorted\./),
		})
	})
})
