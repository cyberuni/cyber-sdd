#!/usr/bin/env node
// Runs a paid round, up to 6 runs at a time, in an order that compares the arms however early it stops. PAID: each run
// makes model calls, on the harness's mid tier (Sonnet).
//   round.mjs --round 2                  the runs of the second round, going on from its log when it was stopped
//   round.mjs --round 2 --only a:<case>  one more run of a case in an arm; repeat it for more. They count in the totals
//   round.mjs --round 2 --plan           prints the order and what was spent, and runs nothing
//   --limit <usd>                        the most to spend in all that the log holds: 16 in round 1, 25 in round 2
//   --at-once <n>                        how many runs at a time, 6 by default
//   --go-on                              go on after the first run of round 1 failed its checks
// It keeps each run in round/log.json or round-2/log.json, and its reply and tool calls in <n>-<arm>-<case>.json beside it.
import { spawn, spawnSync } from 'node:child_process'
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { build, CASES } from './build.mjs'

const say = (text) => process.stdout.write(`${text}\n`)
const { values: given } = parseArgs({
	options: {
		round: { type: 'string', default: '1' },
		only: { type: 'string', multiple: true },
		plan: { type: 'boolean' },
		'go-on': { type: 'boolean' },
		limit: { type: 'string' },
		'at-once': { type: 'string', default: '6' },
	},
})

const four = ['export-code-spec', 'edit-sorted', 'edit-again', 'edit-conflict'].flatMap((name) => [
	`a:${name}`,
	`b:${name}`,
])
const without = (list, ...steps) => list.filter((step) => !steps.includes(step))
/** The cases of round 2, the hardest first. The script takes no words of the Council, so those run in arm B alone. */
const HARD = Object.keys(CASES).slice(4)
const WORDS = ['h2-answer-keep']
const hard = HARD.flatMap((name) => (WORDS.includes(name) ? [`b:${name}`] : [`a:${name}`, `b:${name}`]))
const ROUNDS = {
	1: {
		out: 'round',
		limit: 16,
		order: [...four, ...without(four, 'b:edit-conflict'), 'a:export-code-spec', 'a:edit-sorted', 'a:edit-again'],
	},
	2: { out: 'round-2', limit: 25, order: [...hard, ...hard, ...hard] },
}
const round = ROUNDS[given.round]
if (!round) {
	say(`no round ${given.round}; there are ${Object.keys(ROUNDS).join(' and ')}`)
	process.exit(2)
}
const here = import.meta.dirname
const root = join(here, '../..')
const out = process.env.ROUND_DIR ?? join(here, round.out)
const agentkit = process.env.AGENTKIT ?? join(root, 'node_modules/cyber-agentkit/bin/cyber-agentkit.mjs')
const limit = Number(given.limit ?? round.limit)
const atOnce = Number(given['at-once'])
// The most one run is taken to cost: the cases' cap, and a little for a subagent's last call, which can pass it.
const RESERVE = given.round === '1' ? 2.25 : 1.4

const logFile = join(out, 'log.json')
const log = existsSync(logFile) ? JSON.parse(readFileSync(logFile, 'utf8')) : []
const spent = () => log.reduce((sum, run) => sum + run.cost, 0)

/** What a person reads in the reply, beside its check: the lines about what the predicted wrong answer leaves out. */
const READ = { 'h3-second-conflict': /\bR2\b|\bstale\b/, 'h6-two-features': /export/i }
const about = (name, reply) => {
	const found = (reply ?? '').split('\n').filter((line) => READ[name]?.test(line))
	return READ[name] && `the reply says:\n${found.join('\n') || '(nothing of it)'}`
}

/** One run, in a small repository of its own, so runs at the same time never write over each other's result. */
async function runOnce(step, slot) {
	const [arm, name] = step.split(':')
	const base = join(out, 'slots', String(slot))
	rmSync(base, { recursive: true, force: true })
	mkdirSync(base, { recursive: true })
	spawnSync('git', ['init', '-q', base])
	cpSync(join(out, 'arms', arm), join(base, arm), { recursive: true })
	const args = ['skill', 'test', join(base, arm, 'skills', `carry-${arm}`), '--root', base, '--case', name]
	const child = spawn(process.execPath, [agentkit, ...args, '--runs', '1', '--no-baseline'], { cwd: root })
	let said = ''
	for (const stream of [child.stdout, child.stderr]) stream.on('data', (text) => (said += text))
	await new Promise((done) => child.on('close', done))

	const from = join(base, '.agents/skill-design/results', `carry-${arm}`)
	const run = { step, cost: RESERVE }
	if (!existsSync(join(from, 'latest.json')))
		return { ...run, outcome: 'broken', why: `no result was saved: ${said.trim().split('\n').slice(-3).join('\n')}` }
	const latest = JSON.parse(readFileSync(join(from, 'latest.json'), 'utf8'))
	const row = latest.cases.find((c) => c.case === name)
	const replies = latest.replies && existsSync(join(from, latest.replies)) ? join(from, latest.replies) : undefined
	const reply = replies && JSON.parse(readFileSync(replies, 'utf8')).find((r) => r.case === name)
	run.at = latest.at
	run.model = latest.actualModel
	// A result with no cost is counted at the most a run may cost, so the limit holds.
	run.cost = latest.cost || RESERVE
	run.minutes = Math.round((latest.durationMs ?? 0) / 6000) / 10
	run.calls = reply?.toolCalls?.length
	const { C1, C2 } = reply?.criteria ?? {}
	// C1 is the answer. C2 always fails, and holds the changed lines of the specs, for a person to read.
	if (row?.ran && C1)
		return {
			...run,
			replies,
			outcome: C1.pass ? 'pass' : 'fail',
			...(C1.pass ? {} : { why: C1.detail }),
			lines: C2?.detail,
			said: about(name, reply.reply),
		}
	const why = JSON.stringify(
		latest.notRun?.find((n) => n.case === name) ?? latest.sandboxFailures ?? 'the case did not run',
	)
	// A run that reached a cap of its own is an answer about the arm. Any other that did not run is a fault of the test.
	return {
		...run,
		replies,
		outcome: /cost cap|time limit|maximum number of turns/.test(why) ? 'capped' : 'broken',
		why,
	}
}

const todo = given.only ?? [...round.order]
const single = ['a', 'b'].flatMap((arm) => Object.keys(CASES).map((name) => `${arm}:${name}`))
const unknown = todo.filter((step) => !single.includes(step))
if (unknown.length) {
	say(`no run ${unknown.join(', ')}; there are ${single.join(', ')}`)
	process.exit(2)
}
if (!given.only)
	for (const run of log)
		if (run.outcome !== 'broken' && !run.only && todo.includes(run.step)) todo.splice(todo.indexOf(run.step), 1)
if (given.plan) {
	say(
		`${todo.map((step, i) => `${i + 1}. ${step}`).join('\n')}\nSpent $${spent().toFixed(2)} in ${log.length} runs; limit $${limit}, ${atOnce} at a time.`,
	)
	process.exit(0)
}

mkdirSync(out, { recursive: true })
build(join(out, 'arms'))
let stopped
const running = new Map()
function keep({ replies, ...run }) {
	log.push({ ...run, ...(given.only ? { only: true } : {}) })
	writeFileSync(logFile, `${JSON.stringify(log, null, '\t')}\n`)
	if (replies) copyFileSync(replies, join(out, `${log.length}-${run.step.replace(':', '-')}.json`))
	const more = [run.why, run.lines, run.said].map((text) =>
		text ? `\n   ${String(text).trim().replaceAll('\n', '\n   ')}` : '',
	)
	say(
		`${log.length}. ${run.step}: ${run.outcome}, $${run.cost.toFixed(2)}, ${run.minutes ?? '?'} min, ${run.model ?? 'no model'}${more.join('')}`,
	)
	if (run.outcome === 'broken') stopped ??= 'the test itself is broken'
	if (given.round === '1' && log.length === 1 && run.outcome !== 'pass' && !given['go-on'])
		stopped ??= 'the first run did not pass; read its reply, then go on with --go-on'
}
while (todo.length || running.size) {
	// The first run of a log goes alone: when the test is broken, it costs one run. What runs now is taken at its most.
	while (todo.length && !stopped && running.size < (log.length ? atOnce : 1)) {
		if (spent() + RESERVE * (running.size + 1) > limit) {
			if (!running.size) stopped = `the next run could pass the limit of $${limit}`
			break
		}
		const slot = [...Array(atOnce).keys()].find((n) => !running.has(n))
		running.set(
			slot,
			runOnce(todo.shift(), slot).then((run) => [slot, run]),
		)
	}
	if (!running.size) break
	const [slot, run] = await Promise.race(running.values())
	running.delete(slot)
	keep(run)
}
rmSync(join(out, 'slots'), { recursive: true, force: true })

// Each case, by arm; and the runs the rule of round 2 asks for when one arm leads by exactly one of three.
const count = (step, outcome) =>
	log.filter((r) => r.step === step && (outcome ? r.outcome === outcome : r.outcome !== 'broken')).length
const more = []
for (const name of Object.keys(CASES)) {
	const [a, b] = ['a', 'b'].map((arm) => ({ passed: count(`${arm}:${name}`, 'pass'), ran: count(`${arm}:${name}`) }))
	if (!a.ran && !b.ran) continue
	say(
		`${name}: ${a.ran ? `a ${a.passed} of ${a.ran}` : 'a not run'}, ${b.ran ? `b ${b.passed} of ${b.ran}` : 'b not run'}`,
	)
	if (given.round === '2' && a.ran === 3 && b.ran === 3 && Math.abs(a.passed - b.passed) === 1)
		more.push(...['a', 'b'].flatMap((arm) => [`--only ${arm}:${name}`, `--only ${arm}:${name}`]))
}
if (more.length) say(`One arm leads by one: node prototypes/end-check/round.mjs --round 2 ${more.join(' ')}`)
say(`stopped: ${stopped ?? 'every run asked for is done'}. Spent $${spent().toFixed(2)} in ${log.length} runs.`)
process.exit(stopped ? 1 : 0)
