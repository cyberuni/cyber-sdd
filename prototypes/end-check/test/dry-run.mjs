// Stands in for the paid command, to try a whole round for free. The runner starts each case in its sandbox, as in a paid
// run. In place of an agent, this leaves the case's first right result, written by hand, and runs the case's own checks:
//   ROUND_DIR=<an empty folder> AGENTKIT=prototypes/end-check/test/dry-run.mjs node prototypes/end-check/round.mjs
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, join } from 'node:path'
import { HARD } from './hard-results.mjs'
import { OLDER } from './older-results.mjs'
import { RIGHT } from './results.mjs'
import { asWritten, handle, here } from './shared.mjs'

const [, , , , skill, , base, , name] = process.argv
const { parse } = createRequire(join(here, '../../packages/cyber-sdd/package.json'))('yaml')
const own = parse(readFileSync(join(skill, 'evals/evals.yaml'), 'utf8')).outcome.find((c) => c.id === name)
const kit = join(here, '../../node_modules/cyber-agentkit/bin/cyber-agentkit.mjs')
const said = execFileSync(process.execPath, [kit, 'skill', 'case', 'try', skill, name, '--root', base], {
	encoding: 'utf8',
})
if (/^failed: true/m.test(said)) throw new Error(said)
const dir = /^folder: (.*)$/m.exec(said)[1].replaceAll('"', '')
const git = (...args) =>
	execFileSync(
		'git',
		['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'core.hooksPath=/dev/null', ...args],
		{
			cwd: dir,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'pipe'],
		},
	).trim()
const it = handle(dir, own, git, join(skill, 'evals/check.mjs'))
const start = it.misses('')
const carry = (HARD[name] ?? OLDER[name])?.right[0][1] ?? RIGHT[name]
const reply = carry(it)
asWritten(it)
const misses = start.length ? it.misses(reply) : ['the start is a pass']
const out = join(base, '.agents/skill-design/results', basename(skill))
mkdirSync(out, { recursive: true })
const results = [
	{ pass: !misses.length, detail: misses.join('\n') },
	{ pass: false, detail: it.lines() },
]
// As the runner does, leave out a criterion that the skill does not list.
const listed = readFileSync(join(skill, 'SKILL.md'), 'utf8')
const criteria = Object.fromEntries(
	own.criteria.map((id, i) => [id, results[i]]).filter(([id]) => listed.includes(`- **${id}.**`)),
)
writeFileSync(join(out, 'r.json'), JSON.stringify([{ case: name, reply, criteria }]))
writeFileSync(
	join(out, 'latest.json'),
	JSON.stringify({ at: new Date().toISOString(), cost: 0.0001, replies: 'r.json', cases: [{ case: name, ran: 1 }] }),
)
