#!/usr/bin/env node
// Runs a paid round of the page, each case three times, up to 6 runs at a time. PAID: each run makes model calls, on the
// harness's mid tier (Sonnet). Rounds 1 and 2 compared the page with a script; what ran them is at 171d251f.
//   round.mjs                  the runs of round 3, going on from its log when it was stopped
//   round.mjs --only <case>    one more run of a case; repeat it for more. They count in the totals
//   round.mjs --plan           prints the order and what was spent, and runs nothing
//   --limit <usd>              the most to spend in all that the log holds, 20 by default
//   --at-once <n>              how many runs at a time, 6 by default
// It keeps each run in round-3/log.json, and its reply and tool calls in round-3/<n>-<case>.json.
import { spawn, spawnSync } from 'node:child_process'
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { build, CASES } from './build.mjs'

const say = (text) => process.stdout.write(`${text}\n`)
const { values: given } = parseArgs({
	options: {
		only: { type: 'string', multiple: true },
		plan: { type: 'boolean' },
		limit: { type: 'string', default: '20' },
		'at-once': { type: 'string', default: '6' },
	},
})

const names = Object.keys(CASES)
const here = import.meta.dirname
const root = join(here, '../..')
const out = process.env.ROUND_DIR ?? join(here, 'round-3')
const agentkit = process.env.AGENTKIT ?? join(root, 'node_modules/cyber-agentkit/bin/cyber-agentkit.mjs')
const limit = Number(given.limit)
const atOnce = Number(given['at-once'])
// The most one run is taken to cost: the cases' cap, and a little for a subagent's last call, which can pass it.
const RESERVE = 1.4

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
async function runOnce(name, slot) {
	const base = join(out, 'slots', String(slot))
	rmSync(base, { recursive: true, force: true })
	mkdirSync(base, { recursive: true })
	spawnSync('git', ['init', '-q', base])
	cpSync(join(out, 'built'), join(base, 'plugin'), { recursive: true })
	const args = ['skill', 'test', join(base, 'plugin/skills/carry'), '--root', base, '--case', name]
	const child = spawn(process.execPath, [agentkit, ...args, '--runs', '1', '--no-baseline'], { cwd: root })
	let said = ''
	for (const stream of [child.stdout, child.stderr]) stream.on('data', (text) => (said += text))
	await new Promise((done) => child.on('close', done))

	const from = join(base, '.agents/skill-design/results/carry')
	const run = { case: name, cost: RESERVE }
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
	// A run that reached a cap of its own is an answer about the page. Any other that did not run is a fault of the test.
	return {
		...run,
		replies,
		outcome: /cost cap|time limit|maximum number of turns/.test(why) ? 'capped' : 'broken',
		why,
	}
}

const todo = given.only ?? [...names, ...names, ...names]
const unknown = todo.filter((name) => !names.includes(name))
if (unknown.length) {
	say(`no case ${unknown.join(', ')}; there are ${names.join(', ')}`)
	process.exit(2)
}
if (!given.only)
	for (const run of log)
		if (run.outcome !== 'broken' && !run.only && todo.includes(run.case)) todo.splice(todo.indexOf(run.case), 1)
if (given.plan) {
	say(
		`${todo.map((name, i) => `${i + 1}. ${name}`).join('\n')}\nSpent $${spent().toFixed(2)} in ${log.length} runs; limit $${limit}, ${atOnce} at a time.`,
	)
	process.exit(0)
}

mkdirSync(out, { recursive: true })
build(join(out, 'built'))
let stopped
const running = new Map()
function keep({ replies, ...run }) {
	log.push({ ...run, ...(given.only ? { only: true } : {}) })
	writeFileSync(logFile, `${JSON.stringify(log, null, '\t')}\n`)
	if (replies) copyFileSync(replies, join(out, `${log.length}-${run.case}.json`))
	const more = [run.why, run.lines, run.said].map((text) =>
		text ? `\n   ${String(text).trim().replaceAll('\n', '\n   ')}` : '',
	)
	say(
		`${log.length}. ${run.case}: ${run.outcome}, $${run.cost.toFixed(2)}, ${run.minutes ?? '?'} min, ${run.model ?? 'no model'}${more.join('')}`,
	)
	if (run.outcome === 'broken') stopped ??= 'the test itself is broken'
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

for (const name of names) {
	const ran = log.filter((run) => run.case === name && run.outcome !== 'broken')
	if (ran.length) say(`${name}: ${ran.filter((run) => run.outcome === 'pass').length} of ${ran.length}`)
}
say(`stopped: ${stopped ?? 'every run asked for is done'}. Spent $${spent().toFixed(2)} in ${log.length} runs.`)
process.exit(stopped ? 1 : 0)
