#!/usr/bin/env node
// Runs the paid round one run at a time, in an order that compares the arms however early it stops. PAID: each run
// makes model calls, on the harness's mid tier (Sonnet), as the cases run today.
//   round.mjs                      the 18 runs of the first round, going on from the log when it was stopped
//   round.mjs --only a:edit-again  one more run of one case of one arm, also after the round
//   round.mjs --plan               prints the order and what was spent, and runs nothing
//   --limit <usd>                  the most to spend in all that the log holds, 16 by default
//   --go-on                        go on after the first run failed its checks
// It keeps each run in round/log.json, and its reply and tool calls in round/<n>-<arm>-<case>.json.
import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { build, CASES } from './build.mjs'

const say = (text) => process.stdout.write(`${text}\n`)
const here = import.meta.dirname
const root = join(here, '../..')
const out = process.env.ROUND_DIR ?? join(here, 'round')
// The tests build beside their own log, so they never touch the arms of a round that is running.
const arms = join(process.env.ROUND_DIR ?? here, 'arms')
const results = process.env.RESULTS_DIR ?? join(root, '.agents/skill-design/results')
const agentkit = process.env.AGENTKIT ?? join(root, 'node_modules/cyber-agentkit/bin/cyber-agentkit.mjs')
// The most one run is taken to cost: the cases' cap is $2, and a subagent's last call can pass it.
const RESERVE = 2.25

const both = [
	'a:export-code-spec',
	'b:export-code-spec',
	'a:edit-sorted',
	'b:edit-sorted',
	'a:edit-again',
	'b:edit-again',
	'a:edit-conflict',
]
export const ORDER = [...both, 'b:edit-conflict', ...both, 'a:export-code-spec', 'a:edit-sorted', 'a:edit-again']

const { values: given } = parseArgs({
	options: {
		only: { type: 'string' },
		plan: { type: 'boolean' },
		'go-on': { type: 'boolean' },
		limit: { type: 'string', default: '16' },
	},
})
const logFile = join(out, 'log.json')
const log = existsSync(logFile) ? JSON.parse(readFileSync(logFile, 'utf8')) : []
const spent = () => log.reduce((sum, run) => sum + run.cost, 0)
const stop = (why, code = 1) => {
	say(`stopped: ${why}. Spent $${spent().toFixed(2)} in ${log.length} runs.`)
	process.exit(code)
}

function runOnce(step) {
	const [arm, name] = step.split(':')
	const folder = join(arms, arm, 'skills', `carry-${arm}`)
	const from = join(results, `carry-${arm}`)
	const saved = () =>
		existsSync(join(from, 'latest.json')) ? JSON.parse(readFileSync(join(from, 'latest.json'), 'utf8')) : undefined
	const before = saved()?.at
	const done = spawnSync(
		process.execPath,
		[agentkit, 'skill', 'test', folder, '--case', name, '--runs', '1', '--no-baseline'],
		{ cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
	)
	const latest = saved()
	const run = { step, at: latest?.at, cost: RESERVE }
	if (!latest || latest.at === before)
		return { ...run, outcome: 'broken', why: `no result was saved: ${done.stdout.trim().split('\n').at(-1)}` }
	const row = latest.cases.find((c) => c.case === name)
	const replies = latest.replies && existsSync(join(from, latest.replies)) ? join(from, latest.replies) : undefined
	const reply = replies && JSON.parse(readFileSync(replies, 'utf8')).find((r) => r.case === name)
	run.model = latest.actualModel
	// A result with no cost is counted at the most a run may cost, so the limit holds.
	run.cost = latest.cost || RESERVE
	run.minutes = Math.round((latest.durationMs ?? 0) / 6000) / 10
	if (replies) copyFileSync(replies, join(out, `${log.length + 1}-${arm}-${name}.json`))
	const { C1, C2 } = reply?.criteria ?? {}
	// C1 is the answer. C2 always fails, and holds the changed lines of the specs, for a person to read.
	if (row?.ran && C1)
		return { ...run, outcome: C1.pass ? 'pass' : 'fail', ...(C1.pass ? {} : { why: C1.detail }), lines: C2?.detail }
	const why = JSON.stringify(
		latest.notRun?.find((n) => n.case === name) ?? latest.sandboxFailures ?? 'the case did not run',
	)
	// A run that reached a cap of its own is an answer about the arm. Any other that did not run is a fault of the test.
	return { ...run, outcome: /cost cap|time limit|maximum number of turns/.test(why) ? 'capped' : 'broken', why }
}

const todo = given.only ? [given.only] : [...ORDER]
const single = ['a', 'b'].flatMap((arm) => Object.keys(CASES).map((name) => `${arm}:${name}`))
if (given.only && !single.includes(given.only)) stop(`no run ${given.only}; there are ${single.join(', ')}`, 2)
if (!given.only)
	for (const run of log)
		if (run.outcome !== 'broken' && !run.only && todo.includes(run.step)) todo.splice(todo.indexOf(run.step), 1)
if (given.plan) {
	say(
		`${todo.map((step, i) => `${i + 1}. ${step}`).join('\n')}\nSpent $${spent().toFixed(2)} in ${log.length} runs; limit $${given.limit}.`,
	)
	process.exit(0)
}
mkdirSync(out, { recursive: true })
build(arms)
for (const step of todo) {
	if (spent() + RESERVE > Number(given.limit)) stop(`the next run could pass the limit of $${given.limit}`)
	const run = { ...runOnce(step), ...(given.only ? { only: true } : {}) }
	log.push(run)
	writeFileSync(logFile, `${JSON.stringify(log, null, '\t')}\n`)
	say(
		`${log.length}. ${step}: ${run.outcome}, $${run.cost.toFixed(2)}, ${run.minutes ?? '?'} min, ${run.model ?? 'no model'}${[run.why, run.lines].map((text) => (text ? `\n   ${String(text).trim().replaceAll('\n', '\n   ')}` : '')).join('')}`,
	)
	if (run.outcome === 'broken') stop('the test itself is broken')
	if (log.length === 1 && run.outcome !== 'pass' && !given['go-on'])
		stop('the first run did not pass; read its reply, then go on with --go-on')
}
const cases = [...new Set(log.map((run) => run.step))].sort()
say(
	cases
		.map(
			(step) =>
				`${step}: ${log.filter((r) => r.step === step && r.outcome === 'pass').length} of ${log.filter((r) => r.step === step && r.outcome !== 'broken').length}`,
		)
		.join('\n'),
)
stop('every run asked for is done', 0)
