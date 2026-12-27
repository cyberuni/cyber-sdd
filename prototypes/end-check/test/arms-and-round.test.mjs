import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { pageOf } from '../build.mjs'
import { arms, here, temp } from './shared.mjs'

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

describe('the round, on a stand-in for the paid command', () => {
	/** Runs round.mjs with a stand-in that saves a result as cyber-agentkit does. */
	function round(plan, ...args) {
		const dir = mkdtempSync(join(temp, 'round-'))
		const fake = join(dir, 'fake.mjs')
		writeFileSync(
			fake,
			`import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const [, , , , folder, , name] = process.argv
const n = existsSync('${dir}/n') ? Number(readFileSync('${dir}/n', 'utf8')) : 0
writeFileSync('${dir}/n', String(n + 1))
const { outcome = 'pass', cost = 0.8, why } = ${JSON.stringify(plan)}[n] ?? {}
const out = '${dir}/results/' + folder.split('/').at(-1)
mkdirSync(out, { recursive: true })
const ran = outcome === 'pass' || outcome === 'fail'
if (outcome !== 'none') writeFileSync(out + '/latest.json', JSON.stringify({ at: new Date().toISOString(), cost, replies: 'r.json', cases: ran ? [{ case: name, ran: 1, passed: outcome === 'pass' ? 1 : 0 }] : [], notRun: ran ? [] : [{ case: name, reason: why }] }))
writeFileSync(out + '/r.json', JSON.stringify(ran ? [{ case: name, criteria: { C1: { pass: outcome === 'pass', detail: 'a miss' }, C2: { pass: false, detail: '+- **R4** the line' } } }] : []))
`,
		)
		const run = (...more) =>
			spawnSync(process.execPath, [join(here, 'round.mjs'), ...more], {
				encoding: 'utf8',
				env: { ...process.env, AGENTKIT: fake, ROUND_DIR: join(dir, 'round'), RESULTS_DIR: join(dir, 'results') },
			})
		return { ...run(...args), again: run, log: () => JSON.parse(readFileSync(join(dir, 'round/log.json'), 'utf8')) }
	}
	test('18 runs that fit, 11 in arm A and 7 in arm B, each with the changed lines printed', () => {
		const it = round([])
		assert.equal(it.status, 0, it.stdout + it.stderr)
		assert.match(
			it.stdout,
			/a:edit-again: 3 of 3\na:edit-conflict: 2 of 2\na:edit-sorted: 3 of 3\na:export-code-spec: 3 of 3\nb:edit-again: 2 of 2\nb:edit-conflict: 1 of 1\nb:edit-sorted: 2 of 2\nb:export-code-spec: 2 of 2/,
		)
		assert.equal(it.stdout.match(/^ {3}\+- \*\*R4\*\* the line$/gm).length, 18)
	})
	test('it stops before a run could pass the limit, and goes on from there with a higher one', () => {
		const it = round(Array(18).fill({ cost: 1.5 }))
		assert.match(it.stdout, /stopped: the next run could pass the limit of \$16. Spent \$15.00 in 10 runs/)
		assert.deepEqual(
			it
				.log()
				.slice(0, 8)
				.map((r) => r.step.slice(0, 1))
				.join(''),
			'abababab',
		)
		assert.equal(it.again('--limit', '40').status, 0)
		assert.equal(it.log().length, 18)
	})
	test('a first run that fails stops the round; --go-on goes on', () => {
		const it = round([{ outcome: 'fail' }])
		assert.match(it.stdout, /the first run did not pass/)
		assert.equal(it.log().length, 1)
		assert.equal(it.again('--go-on').status, 0)
	})
	test('a run that did not start stops the round, and one that reached its cap does not', () => {
		const it = round([
			{},
			{ outcome: 'not run', why: 'Exceeded the run cost cap: about $2.1' },
			{ outcome: 'not run', why: 'setup script failed' },
		])
		assert.match(it.stdout, /the test itself is broken/)
		assert.deepEqual(
			it.log().map((r) => r.outcome),
			['pass', 'capped', 'broken'],
		)
	})
	test('one case of one arm runs alone', () => {
		const it = round([], '--only', 'b:edit-conflict')
		assert.equal(it.status, 0)
		assert.deepEqual(
			it.log().map((r) => r.step),
			['b:edit-conflict'],
		)
	})
})
