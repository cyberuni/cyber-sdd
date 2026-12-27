import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { COMPARE, ROUND } from '../build.mjs'
import { here, temp } from './shared.mjs'

// Saves a result as cyber-agentkit does. Its plan gives each run by its number, in the order in which they start.
const FAKE = `import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const dir = import.meta.dirname
const [, , , , folder, , base, , name] = process.argv
let n = 0
for (;; n++) {
	try {
		mkdirSync(join(dir, 'n-' + n))
		break
	} catch {}
}
const from = Date.now()
const plan = JSON.parse(readFileSync(join(dir, 'plan.json'), 'utf8'))
const { outcome = 'pass', cost = 0.2, why, wait = 0 } = plan[n] ?? {}
await new Promise((done) => setTimeout(done, wait))
const out = join(base, '.agents/skill-design/results', folder.split('/').at(-1))
mkdirSync(out, { recursive: true })
const ran = outcome === 'pass' || outcome === 'fail'
const criteria = { [folder.endsWith('/sdd') ? 'C70' : 'C1']: { pass: outcome === 'pass', detail: 'a miss' }, C2: { pass: false, detail: '+- **R4** the line' } }
const cases = ran ? [{ case: name, ran: 1, passed: 0 }] : []
const notRun = ran ? [] : [{ case: name, reason: why }]
writeFileSync(join(out, 'r.json'), JSON.stringify(ran ? [{ case: name, reply: 'R4 follows.\\nIn export, R1 fails.', criteria }] : []))
if (outcome !== 'none')
	writeFileSync(
		join(out, 'latest.json'),
		JSON.stringify({ at: new Date().toISOString(), cost, replies: 'r.json', cases, notRun }),
	)
writeFileSync(join(dir, 'time-' + n + '.json'), JSON.stringify([from, Date.now()]))
`

describe('the round, on a stand-in for the paid command', () => {
	function round(plan, ...args) {
		const dir = mkdtempSync(join(temp, 'round-'))
		const fake = join(dir, 'fake.mjs')
		writeFileSync(fake, FAKE)
		writeFileSync(join(dir, 'plan.json'), JSON.stringify(plan))
		const run = (...more) =>
			spawnSync(process.execPath, [join(here, 'round.mjs'), ...more], {
				encoding: 'utf8',
				env: { ...process.env, AGENTKIT: fake, ROUND_DIR: join(dir, 'round') },
			})
		/** The most runs that went on at the same time. */
		const most = () => {
			const times = readdirSync(dir)
				.filter((f) => f.startsWith('time-'))
				.map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')))
			return Math.max(...times.map(([start]) => times.filter(([a, b]) => a <= start && start < b).length))
		}
		const log = () => JSON.parse(readFileSync(join(dir, 'round/log.json'), 'utf8'))
		return { ...run(...args), again: run, most, log }
	}
	const ONE = ['--at-once', '1']
	const ALL = ROUND.length * 3

	test('every case three times, up to 6 at a time', () => {
		const it = round(Array(200).fill({ wait: 200 }))
		assert.equal(it.status, 0, it.stdout + it.stderr)
		assert.equal(it.log().length, ALL)
		assert.match(it.stdout, /^h5-non-goal: 3 of 3\nexport-excel: 3 of 3\n/m)
		assert.equal(it.stdout.match(/^ {3}\+- \*\*R4\*\* the line$/gm).length, ALL)
		assert.equal(it.stdout.match(/the reply says:\n {3}In export, R1 fails\./g).length, 3)
		assert.equal(it.stdout.match(/the reply says:\n {3}\(nothing of it\)/g).length, 3)
		assert.ok(it.most() > 1 && it.most() <= 6, `${it.most()} at a time`)
	})
	test('the limit holds while several run, and a higher one goes on from there', () => {
		const it = round(Array(200).fill({ cost: 1.4, wait: 50 }), '--limit', '10')
		assert.match(it.stdout, /stopped: the next run could pass the limit of \$10/)
		const spent = it.log().reduce((sum, r) => sum + r.cost, 0)
		assert.ok(spent <= 10 && spent > 8, `$${spent}`)
		assert.equal(it.again('--limit', '500').status, 0)
		assert.equal(it.log().length, ALL)
	})
	test('more runs of a case count in its total', () => {
		const it = round([{}, { outcome: 'fail' }], ...ONE, '--only', 'explained', '--only', 'explained')
		assert.match(it.stdout, /explained: 1 of 2/)
		assert.equal(it.log().length, 2)
		const again = it.again(...ONE)
		assert.match(again.stdout, /explained: 4 of 5/)
		assert.equal(it.log().length, ALL + 2)
	})
	test('inside SDD: the four cases three times, and alone until one run has worked', () => {
		const it = round([{ outcome: 'none' }, { wait: 300 }, ...Array(20).fill({ wait: 300 })], '--inside', 'skill')
		assert.equal(it.log().length, 1)
		assert.equal(it.again('--inside', 'skill', '--only', 'edit-sorted', '--only', 'explained').status, 0)
		assert.equal(it.most(), 1)
		assert.equal(it.again('--inside', 'skill').status, 0)
		assert.equal(it.log().filter((run) => run.outcome === 'pass').length, 2 + COMPARE.length * 3)
		assert.equal(round([], '--inside', 'other').status, 2)
	})
	test('a broken first run costs one run, and a broken one later starts no more', () => {
		const first = round([{ outcome: 'none' }])
		assert.match(first.stdout, /the test itself is broken/)
		assert.equal(first.log().length, 1)
		const capped = { outcome: 'not run', why: 'Exceeded the run cost cap: about $1.3' }
		const later = round([{}, capped, { outcome: 'not run', why: 'setup script failed' }], ...ONE)
		assert.deepEqual(
			later.log().map((r) => r.outcome),
			['pass', 'capped', 'broken'],
		)
	})
})
