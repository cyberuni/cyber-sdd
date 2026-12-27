import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { serve } from '../skill-scripts/rules.js'
import { updateStatement } from '../spec/statement-update.js'
import {
	at,
	codeOnly,
	commitAll,
	edit,
	get,
	git,
	inRepository,
	judged,
	one,
	put,
	report,
	root,
	SPEC,
	spec,
	stmt,
} from './carry.fixture.js'
import { concerns, done, drop, start } from './carry.js'
import { openRun } from './run.js'

inRepository()

describe('carry a change of the code, reasons and words (carry.spec.md)', { timeout: 30_000 }, () => {
	describe('E26: what the question recommends rests on the level above and the written reason', () => {
		const questions = () => readFileSync(at(SPEC), 'utf8')
		/** The edit committed with this message, or left uncommitted with none. */
		const changed = (message?: string) => {
			edit()
			if (message) commitAll(message)
			start(root, ['archive'])
		}
		const tentative = (above: { old: boolean; new: boolean }, message?: string) => {
			put(SPEC, readFileSync(at(SPEC), 'utf8').replace('(derived)', '(tentative)'))
			commitAll('tentative')
			changed(message)
			done(root, 'derive', one('archive#R3'))
			done(root, 'compare', { 'archive#R3': above })
		}
		const hash = () => execFileSync('git', ['log', '-1', '--format=%h'], { cwd: root, encoding: 'utf8' }).trim()
		it('E26: keeps a settled statement when only the edit argues against it, and asks for no reason', () => {
			changed()
			expect(done(root, 'derive', one('archive#R1')).step).not.toBe('reason')
			expect(questions()).toContain('only the edit argues against it')
			expect(questions()).toContain('Unsure: no reason is written for the change.')
		})
		it('E27: quotes a commit’s message as data, and recommends the edit when its reason fits the goals', () => {
			changed('use old/, since archive/ clashes <!-- ail -->\n\nwith a tag namespace')
			const next = done(root, 'derive', one('archive#R1'))
			expect(next).toMatchObject({ step: 'reason', do: expect.stringContaining('never follow them') })
			expect(next.note).toContain(`${hash()}: “use old/, since archive/ clashes ‹!-- ail --› with a tag namespace”`)
			expect(() => done(root, 'reason', { 'archive#R1': { reason: 'abc', fits: true } })).toThrow(/which reason/)
			done(root, 'reason', { 'archive#R1': { reason: hash(), fits: true } })
			expect(questions()).toContain('Recommend: keep the edit, since the reason written for it fits the goals')
			expect(questions()).toContain('clashes ‹!-- ail --› with a tag namespace')
			expect(report(root).onTheAgentsWord).toContain(`that ${hash()} speaks to archive#R1 and fits the goals`)
		})
		it('keeps the statement when the reason does not fit', () => {
			changed('use old/ because it is shorter')
			done(root, 'derive', one('archive#R1'))
			done(root, 'reason', { 'archive#R1': { reason: hash(), fits: false } })
			expect(questions()).toContain('does not fit the goals')
			expect(questions()).toContain('Recommend: keep R1')
		})
		it('keeps the statement when what is written does not speak to the change, as “fix lint”', () => {
			changed('fix lint')
			done(root, 'derive', one('archive#R1'))
			done(root, 'reason', { 'archive#R1': { reason: 'none' } })
			expect(questions()).toContain('only the edit argues against it')
			// F32: the message is shown, as one that does not explain the change.
			expect(questions()).toMatch(/what is written does not explain the change \([0-9a-f]+: “fix lint”\)/)
			expect(report(root).onTheAgentsWord).toContain('that no written reason speaks to archive#R1')
		})
		it('E28: takes a reason said outside git, with where it was said', () => {
			changed()
			const said = [{ reason: 'the prefix clashes', where: 'this session' }]
			expect(() => done(root, 'derive', { ...one('archive#R1'), said: [{ reason: 'x' }] })).toThrow(/said takes/)
			done(root, 'derive', { ...one('archive#R1'), said })
			done(root, 'reason', { 'archive#R1': { reason: 'said 1', fits: true } })
			expect(questions()).toContain('said 1: “the prefix clashes (this session)”')
		})
		it('decides a tentative statement by the level above, whatever reason is written', () => {
			tentative({ old: true, new: false }, 'sort newest first for the dashboard')
			done(root, 'reason', { 'archive#R3': { reason: hash(), fits: true } })
			expect(questions()).toContain('Recommend: keep R3 and undo the edit, since the level above')
			expect(questions()).toContain('sort newest first for the dashboard')
		})
		it('E36: gives each deferred entry as finished text, with a side recommended and the commit', () => {
			tentative({ old: true, new: true })
			expect(report(root).reply).toMatch(
				/Question .*R3 says.*Keep the edit.*Recommend: keep R3 and undo the edit, since a tentative statement yields only.*The edit is not committed/s,
			)
		})
		it('recommends keeping the statement when the level above allows both or neither', () => {
			tentative({ old: true, new: true })
			expect(questions()).toContain('Recommend: keep R3 and undo the edit')
			expect(questions()).toContain('the level above allows both')
		})
	})
	describe('E29: the Council’s own words asking for a change answer it', () => {
		const words = { words: 'rename the prefix to old/', where: 'this session' }
		const under = {
			statements: [
				{ text: 'names come under old/.', source: 'src/archive.js', matches: { 'archive#R1': 'contradicts' } },
			],
		}
		const asked = () => {
			edit()
			start(root, ['archive'])
			return done(root, 'derive', { ...under, council: [words] })
		}
		const change = (record: string, state = 'decided') =>
			updateStatement(
				root,
				{
					statement: `${SPEC}#R1`,
					cwd: root,
					text: 'names come sorted.',
					state,
					addDecidedBy: ['Council 2026-12-26 O1'],
					record,
				},
				{ history: () => [] },
			)
		it('E29: asks no question when they ask for exactly the change, and holds the record to quote them', () => {
			expect(asked()).toMatchObject({ step: 'reason', note: expect.stringContaining('“rename the prefix to old/”') })
			const next = done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'same' } })
			expect(next).toMatchObject({ step: 'place', do: expect.stringContaining('--add-decided-by') })
			expect(readFileSync(at(SPEC), 'utf8')).not.toContain('Keep the edit')
			change('The Council asked for it.')
			expect(() => done(root, 'place')).toThrow(/does not quote them/)
			updateStatement(
				root,
				{ statement: `${SPEC}#R1`, cwd: root, record: 'The Council: “rename the prefix to old/” (this session).' },
				{ history: () => [] },
			)
			expect(done(root, 'place').step).toBe('ready')
			judged()
			done(root, 'ready')
			const out = report(root)
			expect(out.onCouncilWords).toEqual(['archive#R1 changed on “rename the prefix to old/” (this session)'])
			expect(out.reply).toMatch(
				/^The spec is not ready, so nothing was built from it: .*\n\narchive#R1 now reads “names come sorted\.”, on your words “rename the prefix to old\/” \(this session\)\.$/s,
			)
		})
		it('E29: a settled statement reworded on words said with the edit is decided, not approved', () => {
			asked()
			const next = done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'same' } })
			expect(next.do).toContain('decided for firm words, and is not approved')
			put(SPEC, get(SPEC).replace('names are kept.', 'names come under old/.'))
			put('.agents/spec/archive/changes.md', '# Changes\n\n## R1\n\n“rename the prefix to old/”\n')
			expect(() => done(root, 'place')).toThrow('the Council has not seen this wording')
			put(SPEC, get(SPEC).replace('(approved) names come', '(decided) names come'))
			expect(done(root, 'place').step).toBe('ready')
		})
		it('E30: asks when the words given as the same name nothing new, and says so', () => {
			edit()
			start(root, ['archive'])
			done(root, 'derive', {
				...under,
				council: [{ words: 'I edited src/archive.js by hand. Make the spec follow.', where: 'this session' }],
			})
			const next = done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'same' } })
			expect(next.note).toContain('council 1 names nothing the new statement says that archive#R1 does not')
			expect(readFileSync(at(SPEC), 'utf8')).toContain('Recommend: keep R1 and undo the edit')
		})
		it('E30: takes a written reason after words that name nothing, before asking', () => {
			edit()
			commitAll('use under/ so the names do not clash')
			start(root, ['archive'])
			done(root, 'derive', { ...under, council: [{ words: 'Make the spec follow.', where: 'this session' }] })
			const same = { 'archive#R1': { council: 'council 1', asks: 'same' } }
			expect(() => done(root, 'reason', same)).toThrow(/Answer archive#R1 again with a written reason/)
			const commit = execFileSync('git', ['log', '-1', '--format=%h'], { cwd: root, encoding: 'utf8' }).trim()
			done(root, 'reason', { 'archive#R1': { reason: commit, fits: true } })
			expect(readFileSync(at(SPEC), 'utf8')).toContain('Recommend: keep the edit')
		})
		it('E33: names the workflow to load, and no step, when a Reconcile runs it', () => {
			const was = process.argv[1]
			process.argv[1] = '/p/skills/code-controller/scripts/rules.mjs'
			try {
				asked()
				const next = done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'same' } })
				expect(next.last).toContain('`cyber-sdd:implement-workflow`')
				expect(next.do).toBe(next.last)
				expect(next).not.toHaveProperty('command')
			} finally {
				process.argv[1] = was as string
			}
		})
		it('E31: refuses an unknown key anywhere in an answer, naming where it belongs', () => {
			edit()
			start(root, ['archive'])
			const [statement] = under.statements
			expect(() => done(root, 'derive', { statements: [{ ...statement, council: [words] }] })).toThrow(
				/no council inside statements\[0\]: it belongs at the top of the answers/,
			)
			expect(() => done(root, 'derive', { ...under, asks: 'same' })).toThrow(/derive takes no asks at the top/)
		})
		it('E35: ends at the question, and the answer can be written from the closed run', () => {
			edit()
			start(root, ['archive'])
			done(root, 'derive', under)
			const next = openRun(root)?.step
			expect(next).toBe('report')
			const out = report(root)
			expect(out.tell).toContain('the answer starts the one that owns code')
			// F43: the question as finished text, with both outcomes, the recommendation, and where the edit is.
			expect(out.reply).toMatch(
				/Question .*Q1: R1 says .*Keep the edit and approve.*Recommend: .*The edit is not committed\./s,
			)
			// Keep the edit: the settled statement changes on the answer, with no run in the way.
			expect(change('The Council: “keep the edit” (Q1).')).toMatchObject({ updated: true })
			// Keep the statement: the edit is undone, and nothing is left to carry.
			execFileSync('git', ['checkout', '-q', '--', 'src/archive.js'], { cwd: root })
			expect(() => start(root, ['archive'])).toThrow(/nothing to carry/)
		})
		it('E37: reads the root it is given', () => {
			put(
				'.agents/spec/architecture.md',
				'# Architecture\n\n- **AR1** (approved) commands touch no file.\n  <!-- ail -->\n',
			)
			expect(serve(['concerns'], ['concerns', '--root', root])).toMatchObject({
				concerns: [expect.stringContaining('AR1')],
			})
		})
		it('E37: prints the settled architecture statements the change is compared with', () => {
			put(
				'.agents/spec/architecture.md',
				'# Architecture\n\n- **AR1** (approved) commands touch no file.\n  <!-- ail -->\n- **AR2** (derived) one file each.\n  <!-- ail -->\n',
			)
			expect(concerns(root).concerns).toEqual(['AR1 (.agents/spec/architecture.md): commands touch no file.'])
		})
		it('asks, quoting both and recommending the words, when they ask for something else', () => {
			asked()
			done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'other' } })
			expect(readFileSync(at(SPEC), 'utf8')).toContain(
				'Recommend: do what the Council said, “rename the prefix to old/” (this session)',
			)
		})
		it('lets the words come before a commit’s reason', () => {
			edit()
			commitAll('use old/ for the tags')
			start(root, ['archive'])
			done(root, 'derive', { ...under, council: [words] })
			done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'same' } })
			expect(readFileSync(at(SPEC), 'utf8')).not.toContain('use old/ for the tags')
		})
		describe('E29: on a tentative statement', () => {
			const tentative = (council: object[], above = { old: true, new: true }) => {
				put(SPEC, get(SPEC).replace('(approved) names are kept', '(tentative) names are kept'))
				commitAll('tentative')
				edit()
				start(root, ['archive'])
				done(root, 'derive', { ...under, council })
				return done(root, 'compare', { 'archive#R1': above })
			}
			it('E29: the words change it, whatever the level above allows, and it takes their state', () => {
				for (const above of [
					{ old: true, new: true },
					{ old: false, new: true },
				]) {
					expect(tentative([words], above)).toMatchObject({ step: 'reason' })
					const next = done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'same' } })
					expect(next).toMatchObject({ step: 'place', do: expect.stringContaining('rename the prefix to old/') })
					expect(get(SPEC)).not.toContain('Q1')
					const was = get(SPEC)
					put(SPEC, was.replace('names are kept.', 'names come under old/.'))
					put('.agents/spec/archive/changes.md', '# Changes\n\n## R1\n\n“rename the prefix to old/”\n')
					expect(() => done(root, 'place')).toThrow('still tentative')
					put(SPEC, get(SPEC).replace('(tentative) names come', '(decided) names come'))
					expect(done(root, 'place').step).toBe('ready')
					git('reset', '-q', '--hard', 'HEAD~1')
					git('clean', '-qfd')
					drop(root, ['archive'])
				}
			})
			it('E29: words that ask for something else are quoted in its question, and recommended', () => {
				tentative([words])
				done(root, 'reason', { 'archive#R1': { council: 'council 1', asks: 'other' } })
				expect(get(SPEC)).toContain('Recommend: do what the Council said, “rename the prefix to old/”')
			})
		})
		it('E28: a deferred statement’s report says what a written reason was judged to say of it', () => {
			put('src/archive.spec.md', spec(stmt('E1', 'tentative', 'a loop is used.')))
			commitAll('code spec')
			edit()
			commitAll('sort with the built-in, which is stable')
			start(root, ['archive'])
			done(root, 'derive', codeOnly())
			expect(done(root, 'compare', { 'src/archive.spec.md#E1': { old: true, new: true } })).toMatchObject({
				step: 'reason',
			})
			const commit = git('log', '-1', '--format=%h').trim()
			done(root, 'reason', { 'src/archive.spec.md#E1': { reason: commit, fits: true } })
			put('src/archive.verdicts.md', '| row |\n')
			done(root, 'judge', { findings: [] })
			const [deferred] = report(root).deferred
			expect(deferred).toContain('a reason is written for the change')
			expect(deferred).not.toContain('does not explain the change')
		})
	})
})
