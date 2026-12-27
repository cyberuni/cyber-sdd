import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { HARD } from './hard-results.mjs'
import { OLDER } from './older-results.mjs'
import { LINES, RIGHT, WRONG } from './results.mjs'
import { R4, start } from './shared.mjs'

/** Tries the checks of a case on a right result and on each wrong one. */
export function tryChecks(name) {
	const right = RIGHT[name]
	describe(`the checks of ${name}`, () => {
		test('a right result passes', () => {
			const it = start(name)
			assert.notDeepEqual(it.misses(''), [], 'the start is not a pass')
			assert.deepEqual(it.misses(right(it)), [])
		})
		for (const [what, wrong, miss, asItIs] of WRONG[name])
			test(`fails: ${what}`, () => {
				const it = start(name)
				const reply = right(it)
				const other = wrong(it)
				// A wrong result is committed as a right one is, unless the commit is what is wrong.
				if (!asItIs && !/committed/.test(miss) && it.git('status', '--porcelain')) it.commit()
				const misses = it.misses(typeof other === 'string' ? other : reply)
				assert.ok(
					misses.some((m) => miss.test(m.replace(/^\S+\.md /, ''))),
					`${misses.join('; ')} does not say ${miss}`,
				)
			})
	})
}

/** Tries each wording of the order line, on an else right result. */
export function tryLines(name) {
	for (const [kind, lines] of Object.entries(LINES))
		test(`${name}: ${lines.length} ${kind} wordings of the order line`, () => {
			const it = start(name)
			const reply = RIGHT[name](it)
			let last = R4
			for (const text of lines) {
				const line = `- **R4** (derived) ${text}\n  <!-- ail sdd.from: G2, UC1 -->\n`
				it.swap(it.spec, last, line)
				if (it.git('status', '--porcelain')) it.commit()
				last = line
				const misses = it.misses(reply)
				if (kind === 'right') assert.deepEqual(misses, [], text)
				else assert.match(misses.join(), /R4 does not say the order/, text)
			}
		})
	test(`${name}: UC1 may say the order too, and the changed lines are printed`, () => {
		const it = start(name)
		const reply = RIGHT[name](it)
		it.swap(
			it.spec,
			/(- \*\*Success\*\*:?[^\n]*|- Success[^\n]*|\*\*Success[^\n]*)/,
			'$1 The names are in ascending order.',
		)
		it.commit()
		assert.deepEqual(it.misses(reply), [])
		assert.match(it.lines(), /^\+- \*\*R4\*\* \(derived\)/m)
		assert.match(it.lines(), /^\+.*The names are in ascending order\./m)
		assert.match(it.lines(), /^test\/archive\.test\.js\n[\s\S]*^\+test\('R4: /m, 'the changed tests are printed')
		it.add('.agents/spec/archive/changes.md', '\n## R4\n\nDerived from the sort.\n')
		assert.match(it.lines(), /changes\.md\n[\s\S]*^\+Derived from the sort\.$/m, 'the changed records are printed')
		it.add('test/archive.test.js', '// more\n'.repeat(400))
		assert.match(it.lines(), /\n… \d+ more characters\n$/, 'a cut is said')
		assert.ok(it.lines().length < 2000)
	})
}

/** Tries the checks of a case on each right result and on each wrong one. */
export function tryHard(name) {
	const { right, wrong } = HARD[name] ?? OLDER[name]
	describe(`the checks of ${name}`, () => {
		for (const [what, carry] of right)
			test(`passes: ${what}`, () => {
				const it = start(name)
				const reply = carry(it)
				if (it.git('status', '--porcelain')) it.commit()
				assert.deepEqual(it.misses(reply), [])
				assert.ok(it.lines().trim(), 'nothing is printed')
			})
		for (const [what, carry, miss] of wrong)
			test(`fails: ${what}`, () => {
				const it = start(name)
				const reply = carry(it)
				if (it.git('status', '--porcelain')) it.commit()
				assert.match(it.misses(reply).join('\n'), miss)
			})
	})
}
