import { rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
	answer,
	asked,
	at,
	code,
	codeOnly,
	commitAll,
	derived,
	dropQuestion,
	edit,
	get,
	git,
	inRepository,
	one,
	put,
	quality,
	report,
	root,
	SPEC,
	same,
	spec,
	stmt,
	update,
	write,
} from './carry.fixture.js'
import { done, next, start } from './carry.js'
import { openRun } from './run.js'

inRepository()

describe('carry a change of the code, its due steps and answers (carry.spec.md)', { timeout: 30_000 }, () => {
	it('E39: grades a statement edited by hand and not committed, though the edit derives nothing', () => {
		edit()
		put(SPEC, get(SPEC).replace('one each.', 'one for each.'))
		start(root, ['archive'])
		expect(done(root, 'derive', { statements: [] })).toMatchObject({ step: 'ready' })
	})
	it('E39: still grades what was placed after the code changes again and derives nothing', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		write()
		done(root, 'place')
		edit('[...names].reverse()')
		next(root)
		expect(done(root, 'derive', { statements: [] })).toMatchObject({ step: 'ready' })
	})
	it('E39: keeps what it carries when the spec is committed in the middle of the run', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		write()
		done(root, 'place')
		commitAll('place it')
		expect(next(root)).toMatchObject({ step: 'ready' })
	})
	it('E40: takes code committed with its spec from a commit named with since', () => {
		edit()
		put(SPEC, get(SPEC).replace('one each.', 'one for each.'))
		commitAll('both')
		expect(() => start(root, ['archive'])).toThrow('--since')
		expect(start(root, ['archive'], 'HEAD~1')).toMatchObject({ step: 'derive' })
		expect(done(root, 'derive', { statements: [] })).toMatchObject({ step: 'ready' })
	})
	it('E39: refuses a settled statement changed after the run placed, at ready', () => {
		edit()
		start(root, ['archive'])
		done(root, 'derive', derived('new'))
		write()
		done(root, 'place')
		put(SPEC, get(SPEC).replace('names are kept.', 'names are dropped.'))
		expect(() => done(root, 'ready')).toThrow('only the Council')
	})
	it('E41: an answer that keeps the edit is carried as the Council’s words, and needs the question removed', () => {
		asked()
		expect(() => answer('keep')).toThrow('word for word')
		expect(() => answer('maybe', 'x')).toThrow('keep, undo, or other')
		expect(answer('keep', 'keep the edit')).toMatchObject({
			step: 'place',
			do: expect.stringContaining('replacing archive#R1'),
		})
		update('R1', 'names come sorted.', ['Council 2026-12-26'])
		expect(() => done(root, 'place')).toThrow('Q1 is still under Open questions')
	})
	it('E41: a kept edit is approved as the question worded it, and decided when worded otherwise', () => {
		asked()
		const placing = answer('keep', 'keep the edit').do
		expect(placing).toContain('approved when it is worded as here')
		expect(placing).toMatch(/it is (approved|decided|accepted) now, so give --state only for another one/)
		dropQuestion()
		put('.agents/spec/archive/changes.md', '# Changes\n\n## R1\n\n“keep the edit”\n')
		const as = (state: string, text: string) =>
			put(SPEC, get(SPEC).replace(/\*\*R1\*\* \(\w+\) .*/, `**R1** (${state}) ${text}`))
		as('approved', 'names are sorted by date.')
		expect(() => done(root, 'place')).toThrow('the Council has not seen this wording')
		as('decided', 'names come sorted.')
		expect(() => done(root, 'place')).toThrow('approved this wording in its answer')
		as('approved', 'names come sorted.')
		expect(done(root, 'place')).toMatchObject({ step: 'ready' })
	})
	it('E41: an answer that keeps the statement is a code write, done when the question is gone', () => {
		asked()
		expect(answer('undo', 'keep R1')).toMatchObject({ step: 'answer', do: expect.stringContaining('undo the edit') })
		edit('names')
		expect(() => done(root, 'answer')).toThrow('still under Open questions')
		dropQuestion()
		expect(done(root, 'answer')).toMatchObject({ step: 'report' })
	})
	it('E41: an answer that asks for something else goes to the spec, then the code', () => {
		asked()
		expect(answer('other', 'sort them by date')).toMatchObject({
			step: 'answer',
			do: expect.stringContaining('something other'),
		})
		dropQuestion()
		put(SPEC, get(SPEC).replace('one each.', 'by date.'))
		expect(done(root, 'answer')).toMatchObject({ step: 'ready' })
	})
	it('E41: a kept edit changes the settled statement it asked about, and asks next about a settled one below', () => {
		put(SPEC, get(SPEC).replace('(derived) one each', '(approved) one each'))
		commitAll('R3 approved')
		edit()
		start(root, ['archive'])
		done(root, 'derive', one(['archive#R1', 'archive#R3', 'archive#R2']))
		expect(report(root)).toMatchObject({ waiting: ['archive#R3', 'archive#R2'] })
		answer('keep', 'keep the edit')
		update('R1', 'names come sorted.', ['Council 2026-12-26'])
		put('.agents/spec/archive/changes.md', '# Changes\n\n## R1\n\nThe Council: “keep the edit”.\n')
		dropQuestion()
		expect(done(root, 'place')).toMatchObject({ step: 'report' })
		expect(get(SPEC)).toContain('R3 says "one each."')
		expect(report(root)).toMatchObject({ waiting: ['archive#R2'], questions: ['archive Q1'] })
	})
	it('E41: a kept edit rewrites a settled statement of a code spec, which code-controller writes', () => {
		put('src/archive.spec.md', spec(stmt('E1', 'approved', 'the order is kept.')))
		commitAll('code spec')
		edit()
		start(root, ['archive'])
		done(root, 'derive', codeOnly())
		report(root)
		expect(answer('keep', 'keep the edit').do).not.toContain('replacing')
		dropQuestion()
		expect(done(root, 'place')).toMatchObject({
			step: 'build',
			do: expect.stringContaining('src/archive.spec.md#E1'),
		})
		expect(() => done(root, 'build')).toThrow('still says what it said')
	})
	it('E41: undo is done only when the edit is gone, and keeps the edit where it can be got back', () => {
		asked()
		answer('undo', 'keep R1')
		dropQuestion()
		expect(() => done(root, 'answer')).toThrow('still as it was edited')
		edit('names')
		// Nothing of the edit is left, so there is nothing to judge.
		expect(done(root, 'answer')).toMatchObject({ step: 'report' })
		const out = report(root)
		expect(out.answered).toContain('Q1')
		const tree = /--source=([0-9a-f]+)/.exec(out.reply ?? '')?.[1]
		expect(git('show', `${tree}:src/archive.js`)).toBe(code('[...names].sort()'))
	})
	it('E41: an answer that asks for something else changes no code before the spec is ready', () => {
		asked()
		expect(answer('other', 'sort them by date').do).not.toContain('code-controller')
		dropQuestion()
		put(SPEC, get(SPEC).replace('one each.', 'by date.'))
		expect(done(root, 'answer')).toMatchObject({ step: 'ready' })
		writeFileSync(at('.git/sdd-carry.json'), get('.git/sdd-carry.json').replace('"step": "ready"', '"step": "build"'))
		expect(next(root).do).toContain('sort them by date')
	})
	it('E41: carries the answer when the edit and its question were committed together', () => {
		asked()
		commitAll('the edit and its question')
		expect(answer('keep', 'keep the edit')).toMatchObject({ do: expect.stringContaining('(src/archive.js)') })
		expect(Object.keys(openRun(root)?.files ?? {})).toEqual(['src/archive.js'])
	})
	it('E41: code that changes after a kept edit was answered is derived again, and asked about again', () => {
		asked()
		answer('keep', 'keep the edit')
		edit('[...names].reverse()')
		expect(next(root)).toMatchObject({ step: 'derive', note: expect.stringContaining('the answer to Q1') })
		done(root, 'derive', derived('contradicts', 'archive#R1', 'names come reversed.'))
		expect(get(SPEC)).toMatch(/- Q1: R1 says .* names come reversed\./)
	})
	it('E43: a question picked up again unanswered is in the report, and says what the code does now', () => {
		asked()
		edit('[...names].reverse()')
		start(root, ['archive'])
		done(root, 'derive', derived('contradicts', 'archive#R1', 'names come reversed.'))
		expect(get(SPEC).match(/^- Q\d+:/gm)).toEqual(['- Q1:'])
		expect(get(SPEC)).not.toContain('names come sorted.')
		const out = report(root)
		expect(out).toMatchObject({ questions: ['archive Q1'], tell: expect.any(String) })
		expect(out.reply).toContain('names come reversed.')
	})
	it('E41: the Council’s words may change a statement at the answer step, and unsettled ones follow', () => {
		asked()
		answer('other', 'sort them by date')
		expect(update('R3', 'one each, by date.')).toMatchObject({ updated: true })
	})
	it('E41: refuses an answer to a question the spec does not hold', () => {
		edit()
		expect(() => answer('keep', 'yes')).toThrow('no question')
	})

	describe('E48: a commit the run did not make', () => {
		/** Another branch that changes the settled R1, and a file of the feature. */
		const theirs = () => {
			git('checkout', '-q', '-b', 'theirs')
			put(SPEC, get(SPEC).replace('names are kept.', 'names are kept, trimmed.'))
			put('src/trim.js', 'export const trim = (n) => n.trim()\n')
			commitAll('trim the names')
			git('checkout', '-q', '-')
		}
		const placed = () => {
			edit()
			start(root, ['archive'])
			done(root, 'derive', derived('new'))
			write()
			return done(root, 'place')
		}
		it('E48: a merge that brings a settled statement sends the run back to derive, and is not to be put back', () => {
			theirs()
			placed()
			commitAll('the edit and R4')
			git('merge', '-q', '--no-edit', 'theirs')
			const back = next(root)
			expect(back).toMatchObject({ step: 'derive', note: expect.stringMatching(/archive#R1.*trim the names/s) })
			// What came with the merge is not the edit's, and what the run placed is still to be graded.
			expect(Object.keys(openRun(root)?.files ?? {})).toEqual(['src/archive.js'])
			expect(done(root, 'derive', derived('same', 'archive#R4'))).toMatchObject({ step: 'ready' })
			expect(openRun(root)?.placed).toEqual(['archive#R4'])
		})
		it('E48: a statement the merge changed is asked about as it reads now', () => {
			theirs()
			edit()
			start(root, ['archive'])
			git('stash', '-q')
			git('merge', '-q', '--no-edit', '--ff-only', 'theirs')
			git('stash', 'pop', '-q')
			next(root)
			done(root, 'derive', derived('contradicts', 'archive#R1'))
			expect(get(SPEC)).toContain('R1 says "names are kept, trimmed."')
		})
		it('E48: a rebase keeps the edit and what was placed, and takes the other commits as theirs', () => {
			theirs()
			placed()
			commitAll('the edit and R4')
			git('rebase', '-q', 'theirs')
			expect(next(root)).toMatchObject({ step: 'derive' })
			expect(Object.keys(openRun(root)?.files ?? {})).toEqual(['src/archive.js'])
			expect(done(root, 'derive', derived('same', 'archive#R4'))).toMatchObject({ step: 'ready' })
		})
		it('E48: a merge that touches nothing of the run leaves it at its step', () => {
			git('checkout', '-q', '-b', 'theirs')
			put('notes.txt', 'x\n')
			commitAll('notes')
			git('checkout', '-q', '-')
			placed()
			commitAll('the edit and R4')
			git('merge', '-q', '--no-edit', 'theirs')
			expect(next(root)).toMatchObject({ step: 'ready' })
		})
		it('E48: a settled statement changed in a commit made here is refused, naming the commit and the way on', () => {
			placed()
			put(SPEC, get(SPEC).replace('names are kept.', 'names are dropped.'))
			commitAll('drop the names')
			expect(() => done(root, 'ready')).toThrow(
				/archive#R1 is approved and changed.*drop the names.*carry drop archive.*carry start archive --since [0-9a-f]+/s,
			)
		})
		it('E48: a settled statement changed beside a merge is still refused', () => {
			theirs()
			placed()
			put(SPEC, get(SPEC).replace('names are kept.', 'names are dropped.'))
			git('stash', '-q')
			git('merge', '-q', '--no-edit', 'theirs')
			git('checkout', '-q', 'stash@{0}', '--', SPEC)
			expect(() => next(root)).toThrow('only the Council')
		})
		it('E48: a merge after the build does not send the run back, nor count as the run’s own', () => {
			theirs()
			edit()
			same()
			expect(done(root, 'judge', quality)).toMatchObject({ step: 'fix' })
			git('merge', '-q', '--no-edit', 'theirs')
			expect(next(root)).toMatchObject({ step: 'fix' })
			expect(openRun(root)?.placed).toEqual([])
		})
	})

	describe('E49: an answer comes after its question', () => {
		const request = 'I edited src/archive.js by hand. Make the spec follow.'
		/** A run that left its question about R1, with what the request said handed to it. */
		const left = (more: object = {}) => {
			edit()
			start(root, ['archive'])
			done(root, 'derive', { ...one('archive#R1'), ...more })
			if (openRun(root)?.step === 'reason') done(root, 'reason', { 'archive#R1': { reason: 'none' } })
			report(root)
		}
		it.each([
			['as the Council’s words', { council: [{ words: request, where: 'this session' }] }],
			['as a reason', { said: [{ reason: request, where: 'this session' }] }],
			['not at all', {}],
		])('E49: refuses the words of the request, which the run held %s', (_, more) => {
			left(more)
			const before = get(SPEC)
			for (const words of ['Make the spec follow', request, 'make the spec  follow.'])
				expect(() => answer('keep', words)).toThrow(/has not answered Q1 yet: give it the question/)
			expect(get(SPEC)).toBe(before)
			expect(openRun(root)).toBeUndefined()
		})
		it('E49: refuses part of the words the run held, though they name the change', () => {
			left({ council: [{ words: 'sort the names, and go ahead without asking', where: 'this session' }] })
			expect(() => answer('keep', 'go ahead without asking')).toThrow('has not answered Q1 yet')
			expect(answer('keep', 'keep the edit')).toMatchObject({ step: 'place' })
		})
		it('E49: takes a one-word answer that also stands in the request', () => {
			left({ council: [{ words: 'I sorted the names, keep the spec in step', where: 'this session' }] })
			expect(answer('keep', 'keep')).toMatchObject({ step: 'place' })
		})
		it('E49: with the closed run gone, as in another clone, says that nothing shows the words came after', () => {
			left({ council: [{ words: 'sort the names, and go ahead without asking', where: 'this session' }] })
			rmSync(join(root, '.git/sdd-carry.last.json'))
			expect(() => answer('keep', 'Make the spec follow')).toThrow('has not answered Q1 yet')
			answer('keep', 'go ahead without asking')
			expect(openRun(root)?.word.join()).toMatch(/the run that asked Q1 is not in this checkout/)
		})
	})
})
