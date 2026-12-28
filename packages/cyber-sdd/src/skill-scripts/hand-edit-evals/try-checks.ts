// Test support: tries the checks of a hand-edit case on a right result and on each wrong one.

import { rmSync } from 'node:fs'
import { afterAll, describe, expect, it as test } from 'vitest'
import { markCompared } from '../../implement/edits.js'
import { removeSetupDirs } from '../run-setup.js'
import { HARD } from './hard-results.js'
import { OLDER } from './older-results.js'
import { LINES, RIGHT, WRONG } from './results.js'
import { asWritten, made, R4, type Right, start, type Wrong } from './shared.js'

/** The right and wrong results of every case. A wrong one is a right one with one thing changed, or written on its own. */
const results: Record<string, { right: Right[]; wrong: (Wrong | [...Wrong, asItIs: boolean])[] }> = {
	...HARD,
	...OLDER,
}
for (const [name, right] of Object.entries(RIGHT))
	results[name] = {
		right: [['a right result', right]],
		wrong: (WRONG[name] ?? []).map(([what, wrong, miss, asItIs]) => [
			what,
			(it) => {
				const reply = right(it)
				const other = wrong(it)
				return typeof other === 'string' ? other : reply
			},
			miss,
			// A wrong result is committed as a right one is, unless the commit is what is wrong.
			!!asItIs || /committed/.test(miss.source),
		]),
	}
export const tried = Object.keys(results)

const cleanUp = () =>
	afterAll(() => {
		for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true })
		removeSetupDirs()
	})

/** Tries the checks of the cases of one share of the list: the test files run at the same time, each on its own share. */
export function tryShare(share: number, of: number) {
	cleanUp()
	for (const name of tried.filter((_, i) => i % of === share)) tryChecks(name)
}

function tryChecks(name: string) {
	const { right = [], wrong = [] } = results[name] ?? {}
	describe(`the checks of ${name}`, { timeout: 30_000 }, () => {
		test('the start is not a pass', () => {
			const it = start(name)
			expect([...it.misses(''), ...it.undone()]).not.toEqual([])
		})
		test.each(right)('passes: %s', (_, carry) => {
			const it = start(name)
			const reply = carry(it)
			markCompared(it.dir, it.feature)
			it.commit()
			asWritten(it)
			expect(it.misses(reply)).toEqual([])
			expect(it.undone()).toEqual([])
			expect(it.lines().trim(), 'nothing is printed').not.toBe('')
		})
		for (const [what, carry, miss, asItIs] of wrong)
			test(`fails: ${what}`, () => {
				const it = start(name)
				const reply = carry(it)
				if (!asItIs) it.commit()
				const says = new RegExp(miss, 'm')
				const told = (misses: string[]) => misses.map((m) => m.replace(/^\S+\.md /, '')).join('\n')
				const misses = told(it.misses(reply))
				// C2 is slower, so it runs only when C1 did not find the miss.
				expect(says.test(misses) ? misses : told(it.undone())).toMatch(says)
			})
	})
}

/** Tries each wording of the order line, on an else right result. */
export function tryLines() {
	cleanUp()
	const right = () => {
		const it = start('edit-sorted')
		return { it, reply: RIGHT['edit-sorted']?.(it) ?? '' }
	}
	test.each(Object.entries(LINES))('the %s wordings of the order line', { timeout: 60_000 }, (kind, lines) => {
		const { it, reply } = right()
		let last = R4
		for (const text of lines) {
			const line = `- **R4** (derived) ${text}\n  <!-- ail sdd.from: G2, UC1 -->\n`
			if (line !== last) it.swap(it.spec, last, line)
			last = line
			const misses = it.misses(reply)
			if (kind === 'right') expect(misses, text).toEqual([])
			else expect(misses.join(), text).toMatch(/R4 does not say the order/)
		}
	})
	test('UC1 may say the order too, and the changed lines are printed', { timeout: 30_000 }, () => {
		const { it, reply } = right()
		it.swap(it.spec, /([^\n]*Success[^\n]*)/, '$1 The names are in ascending order.')
		it.commit()
		expect(it.misses(reply)).toEqual([])
		expect(it.lines()).toMatch(/^\+- \*\*R4\*\* \(derived\)/m)
		expect(it.lines()).toMatch(/^\+.*The names are in ascending order\./m)
		expect(it.lines()).toMatch(/^test\/archive\.test\.js\n[\s\S]*^\+test\('R4: /m)
		it.add('.agents/spec/archive/changes.md', '\n## R4\n\nDerived from the sort.\n')
		expect(it.lines()).toMatch(/changes\.md\n[\s\S]*^\+Derived from the sort\.$/m)
		it.add('test/archive.test.js', '// more\n'.repeat(400))
		expect(it.lines()).toMatch(/\n… \d+ more characters\n$/)
		expect(it.lines().length).toBeLessThan(2000)
	})
}
