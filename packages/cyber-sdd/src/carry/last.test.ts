import { describe, expect, it } from 'vitest'
import { updateStatement } from '../spec/statement-update.js'
import { readerDue } from '../verdicts/reader.js'
import { writeRow } from '../verdicts/record.js'
import {
	built,
	code,
	codeOnly,
	commitAll,
	derived,
	edit,
	get,
	git,
	inRepository,
	judged,
	judgeRow,
	put,
	READY,
	READY_CHANGES,
	report,
	root,
	SPEC,
	same,
	spec,
	stmt,
	test_,
	update,
	verdict,
	write,
} from './carry.fixture.js'
import { done, drop, next, report as reportOnce, start } from './carry.js'

inRepository()

const FOLDER = '.agents/spec/archive'
const none = { findings: [] }
const codeSpec = (...items: string[]) =>
	`---\nmetadata:\n  ail: "1.0"\n  ail.implements.archive: ../${SPEC}\n---\n${spec(...items)}`

/** A question about how something is built, in a code spec whose E2 comes from R1, judged. */
const deferring = () => {
	put(SPEC, READY)
	put(`${FOLDER}/changes.md`, READY_CHANGES)
	put(
		'src/archive.spec.md',
		codeSpec(
			stmt('E1', 'tentative', 'a loop is used.'),
			'- **E2** (derived) a note is restored.\n  <!-- ail sdd.from: archive#R1 -->\n',
		),
	)
	commitAll('code spec')
	edit()
	start(root, ['archive'])
	done(root, 'derive', codeOnly())
	done(root, 'compare', { 'src/archive.spec.md#E1': { old: true, new: true } })
	put('src/archive.verdicts.md', '| row |\n')
	return done(root, 'judge', none)
}
/** A conservative edit, judged, at the review. */
const reviewing = () => {
	edit()
	same()
	done(root, 'judge', none)
	verdict('R3')
	return done(root, 'verdicts')
}
/** An edit whose new statement R4 is placed, built, and judged, up to the review. */
const placed = () => {
	built()
	test_('R4')
	done(root, 'build')
	done(root, 'judge', none)
	verdict('R4')
	return done(root, 'verdicts')
}

describe('the steps after the judge (carry.spec.md)', () => {
	it('E47: the report comes after every step and says that nothing is left to do', () => {
		reviewing()
		expect(() => reportOnce(root)).toThrow('open: review, commit, report')
		const out = report(root)
		expect(out.tell).toMatch(/end of the job.*Start no review, Write, or `Ready:` after it/s)
		expect(out.reply).toMatch(/The Oracle reviewed the change and found nothing\.\n\nThe work is committed \(\w+\)/)
	})
	it('E56: the verdict of a criterion the code spec beside the code comes from is asked for, and read from the record', () => {
		expect(deferring()).toMatchObject({
			step: 'verdicts',
			do: expect.stringMatching(/verdicts of archive#R1, .*gate --spec \.agents\/spec\/archive/),
		})
		expect(() => done(root, 'verdicts')).toThrow('not recorded yet')
		verdict('R1', 'unevaluated')
		expect(done(root, 'verdicts')).toMatchObject({ step: 'review' })
	})
	it('E56: a verdict of the statement as it read before does not count, and a held statement is named', () => {
		put(`${FOLDER}/for-code.md`, '# For the code spec\n\n- held R7 (derived) names are cached.\n')
		deferring()
		expect(next(root).do).toContain('R7 (derived) names are cached.')
		put(`${FOLDER}/for-code.md`, '# For the code spec\n')
		verdict('R1')
		put(SPEC, get(SPEC).replace('it is restored', 'it comes back'))
		expect(() => done(root, 'verdicts')).toThrow('archive#R1')
	})
	it('E56: a criterion the run placed passes, or the answers say why it cannot', () => {
		built()
		test_('R4')
		done(root, 'build')
		done(root, 'judge', none)
		verdict('R4', 'strained')
		expect(() => done(root, 'verdicts')).toThrow('archive#R4 is strained, and this run placed it')
		expect(done(root, 'verdicts', { standing: 'the Council took the test out' })).toMatchObject({ step: 'review' })
		expect(report(root).reply).toContain(
			'The gate does not pass, because of archive#R4: the Council took the test out.',
		)
	})
	it('E68: a statement of a code spec that waits on the Council is not reworded, on no one’s word', () => {
		deferring()
		const reword = (decided?: string[]) =>
			updateStatement(
				root,
				{ statement: 'src/archive.spec.md#E1', cwd: root, text: 'a sort is used.', addDecidedBy: decided },
				{ history: () => [] },
			)
		for (const refused of [reword(), reword(['Council 2026-01-01'])])
			expect(refused).toMatchObject({
				updated: false,
				reason: 'carry',
				message: expect.stringContaining('asks the Council'),
			})
		verdict('R1')
		put('src/archive.spec.md', get('src/archive.spec.md').replace('a loop is used.', 'a sort is used.'))
		expect(() => done(root, 'verdicts')).toThrow(/E1 waits on the Council.*put back “a loop is used\.”/)
		put('src/archive.spec.md', get('src/archive.spec.md').replace('a sort is used.', 'a loop is used.'))
		expect(done(root, 'verdicts')).toMatchObject({ step: 'review' })
	})
	it('E70: the independent reader is not called for by an edit that leaves the goals as they were', () => {
		put(SPEC, READY)
		put(`${FOLDER}/changes.md`, READY_CHANGES)
		commitAll('a ready spec')
		const target = { root, file: `${FOLDER}/verdicts.md`, spec: SPEC }
		expect(readerDue(target)).toBe(true)
		edit()
		start(root, ['archive'])
		expect(readerDue(target)).toBe(false)
		put(SPEC, get(SPEC).replace('gets a deleted note back.', 'gets any note back.'))
		expect(readerDue(target)).toBe(true)
	})
	it('E69: a check that fails since the spec was recorded ready is named, and asks for no review', () => {
		built()
		test_('R4')
		const record = `${FOLDER}/changes.md`
		const whole = get(record)
		put(record, whole.replace(/\n## R4\n[\s\S]*$/, '\n'))
		expect(() => done(root, 'build')).toThrow(/fails a check.*R4 has no entry.*send no Ready call/)
		put(record, whole)
		expect(done(root, 'build')).toMatchObject({ step: 'judge' })
	})
	it('E57: a question only the report holds comes after the line that the work did not wait for it', () => {
		deferring()
		verdict('R1')
		expect(done(root, 'verdicts').do).toContain('already: the question on src/archive.spec.md#E1.')
		expect(report(root).reply).toMatch(
			/^The edit is carried through and nothing was held back\. One question is left, and the work did not wait for it\.\n\nQuestion src\/archive\.spec\.md#E1/,
		)
	})
	it('E58: findings that are older or a choice are reported, and nothing is written for them', () => {
		reviewing()
		expect(() => done(root, 'review')).toThrow('review takes')
		expect(() => done(root, 'review', { findings: ['R1 is untested'] })).toThrow('opens with the Oracle’s mark')
		expect(
			done(root, 'review', {
				findings: [
					'older: no criterion covers an empty list',
					'choice: G2 reads two ways. Recommend: say which order, since the code sorts by character code',
				],
			}),
		).toMatchObject({ step: 'commit' })
		const { reply } = report(root)
		expect(reply).toContain('- It was there before your edit: no criterion covers an empty list.')
		expect(reply).toContain('- Its fix needs your choice: G2 reads two ways. Recommend: say which order')
		expect(reply).toContain('The Oracle reviewed the change and found nothing it brought.')
	})
	it('E58: where no Oracle can be started, the reply says that none reviewed the change', () => {
		reviewing()
		expect(done(root, 'review', { unreviewed: 'this harness has no subagents' })).toMatchObject({ step: 'commit' })
		expect(report(root).reply).toContain('The Oracle did not review the change: this harness has no subagents.')
	})
	it('E58: a spec, code, or test file changed during the review is refused, and nothing else is', () => {
		reviewing()
		put('notes.md', 'mine\n')
		expect(update('R3', 'one each, sorted.')).toMatchObject({ updated: false })
		put(SPEC, get(SPEC).replace('one each.', 'one each, sorted.'))
		put('test/more.test.js', '')
		expect(() => done(root, 'review', none)).toThrow(/README\.md.*test\/more\.test\.js changed since it began/)
		git('checkout', '--', SPEC)
		git('clean', '-fdq', 'test')
		expect(done(root, 'review', none)).toMatchObject({ step: 'commit' })
	})
	describe('E59: what the Oracle found about the change goes back once', () => {
		const back = (...findings: string[]) => {
			placed()
			return done(root, 'review', { findings })
		}
		it('E59: names only those findings, and takes the work when all that was proved still holds', () => {
			const step = back('unsure: R4 says nothing of ties', 'older: G1 is wide')
			expect(step).toMatchObject({ step: 'reconcile', do: expect.stringContaining('R4 says nothing of ties') })
			expect(step.do).not.toContain('G1 is wide')
			expect(() => done(root, 'reconcile')).toThrow('no file changed')
			update('R4', 'names come sorted, ties as given.')
			expect(() => done(root, 'reconcile')).toThrow(/recorded ready.*verdicts of archive#R4/s)
			judged()
			writeRow({ root, file: `${FOLDER}/verdicts.md`, kind: 'ready', spec: SPEC, judge: 'haiku', statements: ['R4'] })
			verdict('R4')
			expect(done(root, 'reconcile')).toMatchObject({ step: 'commit' })
			const out = report(root)
			expect(out.reply).toContain('and it was acted on: R4 says nothing of ties.')
			expect(out.reply).toContain(
				'archive#R4 (derived), taken from your code, is new: “names come sorted, ties as given.”',
			)
		})
		it('a test that no longer cites the statement is refused', () => {
			back('sure: the test title is unclear')
			put('test/R4.test.js', "import { test } from 'node:test'\ntest('E2: sorted', () => {})\n")
			expect(() => done(root, 'reconcile')).toThrow('no test cites archive#R4 any more')
		})
		it('a settled statement changed for one is refused', () => {
			back('sure: R1 is vague')
			expect(JSON.stringify(update('R1', 'it comes back.'))).toMatch(/Council/)
			put(SPEC, get(SPEC).replace('it is restored', 'it comes back'))
			expect(() => done(root, 'reconcile')).toThrow('archive#R1 is settled and changed')
		})
		it.each([
			[{ unfixed: 'no use case needs it' }, 'no use case needs it'],
			[{ changesBehavior: true }, 'it would change what your edit does'],
		])('%j undoes what was changed for it', (answers, why) => {
			back('sure: the sort is unclear')
			edit('names.reverse()')
			expect(done(root, 'reconcile', answers)).toMatchObject({ step: 'commit' })
			expect(get('src/archive.js')).toBe(code('[...names].sort()'))
			expect(report(root).reply).toContain(`the sort is unclear: not changed, because ${why}.`)
		})
		it('a thin collaboration is done when its mark is recorded', () => {
			placed()
			expect(() => done(root, 'review', { findings: ['thin: the graph has no edge'] })).toThrow(
				'opens with the criterion',
			)
			expect(done(root, 'review', { findings: ['thin: R4 its graph has no edge'] }).do).toContain('coverage mark')
			put('test/x.test.js', '')
			expect(() => done(root, 'reconcile')).toThrow('holds no coverage mark of R4')
		})
		it('a judge row that stood is judged again when the text it judged changed', () => {
			put('src/archive.spec.md', codeSpec(stmt('E1', 'derived', 'names come sorted.')))
			commitAll('code spec')
			edit()
			start(root, ['archive'])
			done(root, 'derive', derived('same', 'src/archive.spec.md#E1'))
			judgeRow('holds')
			done(root, 'judge')
			done(root, 'review', { findings: ['sure: the name is unclear'] })
			edit('[...names].toSorted()')
			expect(() => done(root, 'reconcile')).toThrow(
				/judge’s verdict in src\/archive\.verdicts\.md is of text that changed/,
			)
			judgeRow('holds')
			expect(done(root, 'reconcile')).toMatchObject({ step: 'commit' })
		})
	})
	describe('E60: the run’s work is committed before the report', () => {
		it('E60: names its own files alone, and is refused until a commit holds them', () => {
			put('notes.md', 'mine\n')
			reviewing()
			const step = done(root, 'review', none)
			expect(step).toMatchObject({ step: 'commit', do: expect.stringContaining('src/archive.js') })
			expect(step.do).not.toContain('notes.md')
			expect(() => done(root, 'commit')).toThrow(/no commit holds .*src\/archive\.js yet/)
			put('meanwhile.md', 'theirs\n')
			git('add', 'src', '.agents')
			git('commit', '-q', '-m', 'work')
			expect(done(root, 'commit')).toMatchObject({ step: 'report' })
			expect(reportOnce(root).reply).toMatch(/The work is committed \(\w+\), and nothing is pushed\.$/)
		})
		it('says so when the commit holds more, or there is none', () => {
			put('notes.md', 'mine\n')
			reviewing()
			done(root, 'review', none)
			commitAll('all of it')
			expect(reportOnce(root).reply).toContain('Committed with it, and not this run’s work: notes.md.')
			edit('names.toSorted()')
			same()
			done(root, 'judge', none)
			done(root, 'review', none)
			done(root, 'commit', { uncommitted: 'the Council commits by hand' })
			expect(reportOnce(root).reply).toContain('The work is not committed: the Council commits by hand.')
		})
	})
	it('E61: a statement changed at the verdict or the commit step is refused, with how to put it back', () => {
		placed()
		done(root, 'review', none)
		put(SPEC, get(SPEC).replace('names come sorted.', 'names come sorted, ties as given.'))
		commitAll('more than asked')
		expect(() => done(root, 'commit')).toThrow(/archive#R4 changed at a step that changes no statement.*git restore/)
	})
	it('E62: an empty derive, or one that names nothing of it, is refused with the statements of the code spec beside the code', () => {
		put('src/archive.spec.md', codeSpec(stmt('D1', 'tentative', 'names are copied, then sorted.')))
		commitAll('code spec')
		edit()
		start(root, ['archive'])
		const named = /src\/archive\.spec\.md#D1 \(tentative\) “names are copied, then sorted\.”/
		expect(() => done(root, 'derive', { statements: [] })).toThrow(named)
		expect(() => done(root, 'derive', derived('same', 'archive#R3'))).toThrow(named)
		expect(
			done(root, 'derive', { statements: [], unaffected: { 'src/archive.spec.md': 'only a comment changed' } }),
		).toMatchObject({ step: 'judge' })
	})
	it('E65: a fault of form in a statement the run wrote is refused at ready, and does not hold the run', () => {
		put(SPEC, READY)
		put(`${FOLDER}/changes.md`, READY_CHANGES)
		commitAll('a ready spec')
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		write()
		done(root, 'place')
		judged()
		expect(() => done(root, 'ready')).toThrow(/R4 cites no use case.*spec-controller's Write/)
	})
	it('E64: a change that does what only a goal says is placed as a criterion, and one a criterion says too is not', () => {
		put(SPEC, READY)
		put(`${FOLDER}/changes.md`, READY_CHANGES)
		commitAll('a ready spec')
		edit()
		start(root, ['archive'])
		const same_ = (...refs: string[]) => ({
			statements: [
				{
					text: 'names come sorted.',
					source: 'src/archive.js',
					matches: Object.fromEntries(refs.map((r) => [r, 'same'])),
				},
			],
		})
		expect(done(root, 'derive', same_('archive#G1'))).toMatchObject({
			step: 'place',
			do: expect.stringContaining('new, the criterion archive#G1 lacks: names come sorted.'),
		})
		drop(root, ['archive'])
		start(root, ['archive'])
		expect(done(root, 'derive', same_('archive#G1', 'archive#R1'))).toMatchObject({ step: 'judge' })
	})
	it('E63: the text gives each statement, the verdicts, and the review, and keeps an older gap apart', () => {
		placed()
		const { reply } = report(root)
		expect(reply).toMatch(/Statements the change added or touched\. The edit: commit \w+\./)
		expect(reply).toContain('- archive#R4 (derived), taken from your code, is new: “names come sorted.”\n')
		expect(reply).toContain('No statement was overridden.')
		expect(reply).toContain('Verdicts: archive#R4 is `holds`. The gate passes for what your edit changed.')
	})
	it('E63: a criterion nothing traced before the edit is said to be older, and blocks nothing', () => {
		deferring()
		verdict('R1', 'unevaluated')
		expect(report(root).reply).toContain(
			'Nothing traces archive#R1 to a check yet. That is older than your edit and held nothing back. The gate passes',
		)
	})
})
