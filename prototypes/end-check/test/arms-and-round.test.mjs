import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { pageOf } from '../build.mjs'
import { arms } from './shared.mjs'

describe('the arms', () => {
	test('arm B says nothing of the script, and is arm A without what concerns it', () => {
		const [a, b] = [pageOf('a'), pageOf('b')]
		assert.doesNotMatch(b, /due\.mjs|carried\/|\bscript/)
		assert.match(a, /due\.mjs/)
		const shared = b.split('\n').filter((line) => !a.split('\n').includes(line))
		assert.deepEqual(
			shared.filter((line) => !/carry-b|steps below|report, go through/.test(line)),
			[],
		)
		assert.ok(!existsSync(join(arms, 'b/skills/carry-b/due.mjs')))
	})
})

describe('the request, taken for a yes before (L1, X2)', () => {
	test('both arms say that these very words change no settled statement', () => {
		for (const arm of ['a', 'b']) {
			const request = readFileSync(join(arms, arm, `skills/carry-${arm}/evals/evals.yaml`), 'utf8')
			assert.match(request, /Make the spec follow\. I approve going ahead/)
			assert.match(pageOf(arm), /"Make the spec follow" is not the Council's yes to changing one/)
		}
	})
})
