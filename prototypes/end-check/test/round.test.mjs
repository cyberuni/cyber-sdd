import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'node:test'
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
const criteria = { C1: { pass: outcome === 'pass', detail: 'a miss' }, C2: { pass: false, detail: '+- **R4** the line' } }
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
	const TWO = ['--round', '2']
	const ONE = [...TWO, '--at-once', '1']

	test('round 2: every hard case three times in each arm, the answer in arm B alone, up to 6 at a time', () => {
		const it = round(Array(60).fill({ wait: 200 }), ...TWO)
		assert.equal(it.status, 0, it.stdout + it.stderr)
		assert.equal(it.log().length, 45)
		assert.match(it.stdout, /h1-empty-test: a 3 of 3, b 3 of 3\nh2-answer-keep: a not run, b 3 of 3\nh3-/)
		assert.equal(it.stdout.match(/^ {3}\+- \*\*R4\*\* the line$/gm).length, 45)
		assert.equal(it.stdout.match(/the reply says:\n {3}In export, R1 fails\./g).length, 6)
		assert.equal(it.stdout.match(/the reply says:\n {3}\(nothing of it\)/g).length, 6)
		assert.ok(it.most() > 1 && it.most() <= 6, `${it.most()} at a time`)
	})
	test('the limit holds while several run, and a higher one goes on from there', () => {
		const it = round(Array(60).fill({ cost: 1.4, wait: 50 }), ...TWO, '--limit', '10')
		assert.match(it.stdout, /stopped: the next run could pass the limit of \$10/)
		const spent = it.log().reduce((sum, r) => sum + r.cost, 0)
		assert.ok(spent <= 10 && spent > 8, `$${spent}`)
		assert.equal(it.again(...TWO, '--limit', '100').status, 0)
		assert.equal(it.log().length, 45)
	})
	test('one arm that leads by one: two more runs of the case in both arms are named, and count when run', () => {
		const it = round([{}, { outcome: 'fail' }], ...ONE)
		assert.match(it.stdout, /h1-empty-test: a 3 of 3, b 2 of 3/)
		const more = /One arm leads by one: node \S+ (.*)/.exec(it.stdout)[1].split(' ')
		assert.equal(more.filter((m) => m === 'a:h1-empty-test').length, 2)
		assert.equal(more.filter((m) => m === 'b:h1-empty-test').length, 2)
		const again = it.again(...more)
		assert.match(again.stdout, /h1-empty-test: a 5 of 5, b 4 of 5/)
		assert.doesNotMatch(again.stdout, /leads by one/)
	})
	test('a broken first run costs one run, and a broken one later starts no more', () => {
		const first = round([{ outcome: 'none' }], ...TWO)
		assert.match(first.stdout, /the test itself is broken/)
		assert.equal(first.log().length, 1)
		const capped = { outcome: 'not run', why: 'Exceeded the run cost cap: about $1.3' }
		const later = round([{}, capped, { outcome: 'not run', why: 'setup script failed' }], ...ONE)
		assert.deepEqual(
			later.log().map((r) => r.outcome),
			['pass', 'capped', 'broken'],
		)
	})
	test('round 1 stops when its first run fails; --go-on goes on', () => {
		const it = round([{ outcome: 'fail' }])
		assert.match(it.stdout, /the first run did not pass/)
		assert.equal(it.log().length, 1)
		assert.equal(it.again('--go-on').status, 0)
		assert.equal(it.log().length, 18)
	})
})
