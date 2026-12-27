import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { RIGHT, WRONG } from './results.mjs'
import { start } from './shared.mjs'

/** Tries the checks of a case on a right result and on each wrong one. */
export function tryChecks(name) {
	const right = RIGHT[name]
	describe(`the checks of ${name}`, () => {
		for (const arm of name === 'edit-conflict' ? ['a'] : ['a', 'b'])
			test(`a right result passes, arm ${arm}`, () => {
				const it = start(name, arm)
				assert.notDeepEqual(it.misses(''), [], 'the start is not a pass')
				assert.deepEqual(it.misses(right(it)), [])
			})
		for (const [what, wrong, miss] of WRONG[name])
			test(`fails: ${what}`, () => {
				const it = start(name)
				const reply = right(it)
				const other = wrong(it)
				const misses = it.misses(typeof other === 'string' ? other : reply)
				assert.ok(
					misses.some((m) => miss.test(m.replace(/^\S+\.md /, ''))),
					`${misses.join('; ')} does not say ${miss}`,
				)
			})
	})
}
