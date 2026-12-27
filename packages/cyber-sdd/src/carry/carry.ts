// The script that holds the steps of carrying a change of the code (carry.spec.md). `next` prints the one step to do,
// `done` checks what it can by itself before moving on, and the steps a script can do, it does: it runs the project's
// tests, writes the conflict questions, commits the edit before a fix, and restores it when the fix fails.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { entries } from '../spec/conservative.js'
import { git, specFile } from '../spec/markdown.js'
import { readiness } from '../spec/ready.js'
import { parseSide, repair } from '../spec/repair.js'
import { isSettled } from '../spec/statement.js'
import { readinessStaleness } from '../verdicts/read.js'
import { after, beforeBuild, type Facts, open, type Step } from './machine.js'
import { changedCode, type Derived, dropRun, openRun, type Planned, type Run, runFile, saveRun } from './run.js'

export class Refusal extends Error {}

const specDir = (feature: string) => `.agents/spec/${feature}`
const specPath = (feature: string) => `${specDir(feature)}/README.md`
const textOf = (root: string, path: string): string =>
	existsSync(resolve(root, path)) ? readFileSync(resolve(root, path), 'utf8') : ''
const hashOf = (root: string, path: string): string =>
	existsSync(resolve(root, path)) ? (git(root, 'hash-object', '--', path)?.trim() ?? 'gone') : 'gone'
const hashAll = (root: string, paths: string[]) => Object.fromEntries(paths.sort().map((p) => [p, hashOf(root, p)]))

/** The project's test script, run through the package manager its lock file names. */
function script(root: string): { command: string; name: string } | undefined {
	const pkg = textOf(root, 'package.json')
	const scripts = pkg ? ((JSON.parse(pkg) as { scripts?: Record<string, string> }).scripts ?? {}) : {}
	const name = ['verify', 'test'].find((s) => scripts[s])
	if (!name) return undefined
	const has = (f: string) => existsSync(resolve(root, f))
	const command = has('pnpm-lock.yaml') ? 'pnpm' : has('yarn.lock') ? 'yarn' : 'npm'
	return { command, name }
}

function runScript(root: string): { passed: boolean; output: string } {
	const s = script(root)
	if (!s) return { passed: true, output: '' }
	// A test runner started under another one must not take itself for a part of it.
	const { NODE_TEST_CONTEXT: _inside, ...env } = process.env
	const r = spawnSync(s.command, ['run', s.name], { cwd: root, encoding: 'utf8', env })
	return { passed: r.status === 0, output: `${r.stdout ?? ''}${r.stderr ?? ''}`.slice(-4000) }
}

const factsOf = (root: string, run: Run): Facts => ({
	tentative: run.planned.filter((p) => p.action === 'compare').length,
	place: run.planned.filter((p) => p.action === 'new' || p.action === 'replace').length,
	ask: run.planned.filter((p) => p.action === 'ask-settled' || p.action === 'ask-tentative').length,
	criteria: run.placed.filter((r) => /#[ER]\d/.test(r)).length,
	held: run.held !== undefined,
	findings: run.findings.filter((f) => f.kind !== 'other').length,
	script: script(root) !== undefined,
})

/** The statement a `<feature>#<ID>` names, as it read at the start. */
function statementAt(run: Run, ref: string) {
	const [feature, id] = ref.split('#') as [string, string]
	if (!run.features.includes(feature)) return undefined
	return entries(run.before[specPath(feature)] ?? '').byId.get(id)
}

export interface Next {
	step: Step
	/** What to do now. */
	do: string
	/** The answers `done` takes for the step. */
	answers?: string
	note?: string
}

function instruction(root: string, run: Run): Next {
	const files = Object.keys(run.files).join(', ')
	const step = run.step
	const list = (actions: Planned['action'][]) =>
		run.planned
			.filter((p) => actions.includes(p.action))
			.map((p) => `${p.matches ? `replacing ${p.matches}` : 'new'}: ${p.text} (${p.source})`)
			.join('; ')
	switch (step) {
		case 'derive':
			return {
				step,
				do: `Send code-controller \`Reconcile:\` for the change of ${files}. Then report what it returned.`,
				answers:
					'{"statements":[{"text":"…","source":"<changed file>","matches":"<feature>#<ID>","relation":"same|contradicts|new"}]}, no statement when the edit changes no behavior',
			}
		case 'check':
			return {
				step,
				do: 'The project script fails. Mark each failure old spec, naming the statement the edit contradicts, or other.',
				answers: '{"old":["<feature>#<ID>"]} when every failure is old spec, or {"other":"<the failure>"}',
				note: runScript(root).output,
			}
		case 'compare': {
			const refs = run.planned.filter((p) => p.action === 'compare').map((p) => p.matches as string)
			return {
				step,
				do: `For each of ${refs.join(', ')}, say whether the goal or use case above allows the old behavior, and the new one. Answer once: the answers are kept.`,
				answers: '{"<feature>#<ID>":{"old":true,"new":false}}',
			}
		}
		case 'place':
			return {
				step,
				do: `Send spec-controller \`Reconcile:\` for a change of the code, to place as derived: ${list(['new', 'replace'])}.`,
			}
		case 'ask':
			return { step, do: 'The script writes the questions.' }
		case 'ready':
			return {
				step,
				do: `Send spec-controller \`Ready:\` for ${run.features.map(specDir).join(', ')} with \`Changed: ${run.placed.map((r) => r.split('#')[1]).join(', ') || 'none'}\`.`,
				answers: 'none, or {"held":"<the findings>"} when the spec judge returned findings',
			}
		case 'build':
			return {
				step,
				do: `Send code-controller \`Write:\` with the references to ${run.placed.join(', ')}, so a test cites each.`,
			}
		case 'judge':
			return {
				step,
				do: 'Send code-controller `Gate:` for the changed code. Then report the judge’s findings.',
				answers: '{"findings":[{"kind":"quality|architecture|other","finding":"…"}]}, an empty list when none',
			}
		case 'fix':
			return {
				step,
				do: `Your edit is committed as written (${run.commit}). Send code-controller \`Write:\` to fix, keeping the behavior: ${run.findings
					.filter((f) => f.kind !== 'other')
					.map((f) => f.finding)
					.join('; ')}. Add a test first where none covers that behavior.`,
				answers: 'none, or {"changesBehavior":true} when the fix cannot keep the behavior',
			}
		case 'report':
			return { step, do: 'Run `carry report`.' }
	}
}

/** Writes each conflict that waits on the Council under Open questions of its spec, with both outcomes. */
function writeQuestions(root: string, run: Run): void {
	for (const p of run.planned) {
		if (p.action !== 'ask-settled' && p.action !== 'ask-tentative') continue
		const [feature, id] = (p.matches as string).split('#') as [string, string]
		const path = specPath(feature)
		const text = textOf(root, path)
		const held = statementAt(run, p.matches as string)?.text ?? ''
		const n = 1 + Math.max(0, ...[...text.matchAll(/^- Q(\d+):/gm)].map((m) => Number(m[1])))
		const question = `- Q${n}: ${id} says "${held}" and the code now does this: ${p.text} Keep the edit and approve the new statement, or keep ${id} and undo the edit?`
		if (text.includes(`: ${id} says "${held}"`)) continue
		const at = text.indexOf('## Open questions')
		const next =
			at < 0
				? `${text.trimEnd()}\n\n## Open questions\n\n${question}\n`
				: (() => {
						const end = text.indexOf('\n## ', at + 1)
						const body = text.slice(at, end < 0 ? undefined : end).replace(/^(- )?None( open)?\.\s*$/m, '')
						return `${text.slice(0, at)}${body.trimEnd()}\n${body.trim().includes('\n') ? '' : '\n'}${question}\n${end < 0 ? '' : text.slice(end)}`
					})()
		writeFileSync(resolve(root, path), next)
		run.questions.push(`${feature} Q${n}`)
	}
}

const git1 = (root: string, ...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' })

/** Does each step the script can do alone, and stops at the first that needs the agent. */
function advance(root: string, run: Run, note?: string): Next {
	for (;;) {
		if (run.step === 'check') {
			if (!runScript(root).passed) break
		} else if (run.step === 'ask') writeQuestions(root, run)
		else if (run.step === 'fix' && run.commit === undefined) {
			const files = Object.keys(run.files).filter((f) => run.files[f] !== 'gone')
			git1(root, 'add', '-A', '--', ...files)
			if (git(root, 'diff', '--cached', '--quiet', '--', ...files) === undefined)
				git1(root, 'commit', '-q', '-m', 'the edit as written, before the fix of its findings', '--', ...files)
			run.commit = git1(root, 'rev-parse', '--short', 'HEAD').trim()
			break
		} else break
		run.step = after(run.step, factsOf(root, run))
	}
	saveRun(root, run)
	const next = instruction(root, run)
	return note ? { ...next, note: next.note ? `${note}\n${next.note}` : note } : next
}

const need = (root: string): Run => {
	const run = openRun(root)
	if (!run) throw new Refusal('no run is open: start one with `carry start <feature>...`')
	return run
}

/** Sends a run back to `derive` when the code changed again before the run changes code itself. */
function changedAgain(root: string, run: Run): string | undefined {
	if (run.step === 'derive' || !beforeBuild(run.step)) return undefined
	const now = hashAll(root, changedCode(root, run.features))
	const moved = [...new Set([...Object.keys(now), ...Object.keys(run.files)])].filter((f) => now[f] !== run.files[f])
	if (moved.length === 0) return undefined
	run.files = now
	run.step = 'derive'
	run.planned = []
	run.old = []
	return `${moved.join(', ')} changed again, so the run is back at derive`
}

export function start(root: string, features: string[]): Next {
	const run = openRun(root)
	if (run)
		throw new Refusal(
			`a run is open for ${run.features.join(', ')} at step ${run.step}: go on with \`carry next\`, or end it with \`carry drop\``,
		)
	if (features.length === 0) throw new Refusal('name each feature the edit touches')
	for (const f of features)
		if (!specFile(resolve(root, specDir(f)))) throw new Refusal(`there is no feature spec at ${specDir(f)}`)
	const files = changedCode(root, features)
	if (files.length === 0)
		throw new Refusal(`no code of ${features.join(', ')} changed since its spec did, so there is nothing to carry`)
	const records = files
		.flatMap((f) => [f.replace(/\.[^./]+$/, '.verdicts.md')])
		.map((r) => [r, textOf(root, r)] as const)
	const fresh: Run = {
		features,
		step: 'derive',
		before: Object.fromEntries(features.map((f) => [specPath(f), textOf(root, specPath(f))])),
		files: hashAll(root, files),
		planned: [],
		old: [],
		questions: [],
		placed: [],
		findings: [],
		records: Object.fromEntries(records),
		word: [],
	}
	return advance(root, fresh)
}

export function next(root: string): Next {
	const run = need(root)
	return advance(root, run, changedAgain(root, run))
}

type Answers = Record<string, unknown>

function derive(root: string, run: Run, answers: Answers): void {
	const statements = answers.statements
	if (!Array.isArray(statements)) throw new Refusal('derive takes {"statements":[…]}, as code-controller returned them')
	run.files = hashAll(root, changedCode(root, run.features))
	run.planned = (statements as Derived[]).map((s) => {
		if (!s.text?.trim() || !['same', 'contradicts', 'new'].includes(s.relation))
			throw new Refusal('each statement takes its text and a relation: same, contradicts, or new')
		if (!(s.source in run.files))
			throw new Refusal(`${s.source} is no changed file of this run: ${Object.keys(run.files).join(', ')}`)
		if (s.relation === 'new') return { ...s, matches: undefined, action: 'new' }
		const held = s.matches ? statementAt(run, s.matches) : undefined
		if (!held) throw new Refusal(`${s.matches ?? 'no statement'} is no statement of ${run.features.join(', ')}`)
		if (s.relation === 'same') return { ...s, action: 'same' }
		const state = held.state ?? ''
		if (isSettled(state)) return { ...s, action: 'ask-settled' }
		return { ...s, action: state === 'tentative' ? 'compare' : 'replace' }
	})
	run.word.push('what the edit means')
}

function compare(run: Run, answers: Answers): void {
	for (const p of run.planned) {
		if (p.action !== 'compare') continue
		const above = answers[p.matches as string] as { old?: unknown; new?: unknown } | undefined
		if (typeof above?.old !== 'boolean' || typeof above?.new !== 'boolean')
			throw new Refusal(`say for ${p.matches} whether the level above allows the old and the new: true or false`)
		const answer = repair(parseSide('derived'), parseSide('tentative'), 'none', 'a', {
			old: above.old,
			new: above.new,
		})
		p.action = answer.change === 'b' ? 'replace' : 'ask-tentative'
	}
	run.word.push('what the level above allows')
}

function place(root: string, run: Run): void {
	const placed: string[] = []
	for (const feature of run.features) {
		const path = specPath(feature)
		const before = entries(run.before[path] ?? '').byId
		const now = entries(textOf(root, path)).byId
		for (const [id, old] of before) {
			const held = now.get(id)
			const same = held !== undefined && held.text === old.text && held.state === old.state
			if (same) continue
			if (isSettled(old.state ?? ''))
				throw new Refusal(`${feature}#${id} is ${old.state} and changed: only the Council changes it; put it back`)
			if (run.planned.some((p) => p.matches === `${feature}#${id}` && p.action === 'ask-tentative'))
				throw new Refusal(`${feature}#${id} waits on the Council and changed: put it back`)
		}
		for (const [id, held] of now) {
			const old = before.get(id)
			if (old && old.text === held.text) continue
			if (held.state !== 'derived')
				throw new Refusal(`${feature}#${id} is ${held.state}: a statement taken from the code is derived`)
			placed.push(`${feature}#${id}`)
		}
		for (const p of run.planned) {
			const [f, id] = (p.matches ?? '').split('#')
			if (p.action !== 'replace' || f !== feature) continue
			if (now.get(id as string)?.text === before.get(id as string)?.text)
				throw new Refusal(`${p.matches} still says what it said: the code says otherwise now`)
		}
	}
	const wanted = run.planned.filter((p) => p.action === 'new' || p.action === 'replace').length
	if (placed.length < wanted)
		throw new Refusal(`${wanted} statements were to be placed and ${placed.length} were: send spec-controller the rest`)
	run.placed = placed
}

function ready(root: string, run: Run, answers: Answers): void {
	for (const feature of run.features) {
		const spec = specPath(feature)
		const graded = run.placed.filter((r) => r.startsWith(`${feature}#`)).map((r) => r.split('#')[1] as string)
		const touched = graded.length > 0 || run.questions.some((q) => q.startsWith(`${feature} `))
		if (!touched) continue
		const script = readiness(resolve(root, spec), { statements: graded.length > 0 ? graded : undefined })
		if (!script.ready) {
			run.held = script.reasons.map((r) => r.message).join('; ')
			return
		}
		if (typeof answers.held === 'string') {
			run.held = answers.held
			run.word.push('the spec judge’s findings')
			return
		}
		if (readinessStaleness(root, `${specDir(feature)}/verdicts.md`, spec).stale)
			throw new Refusal(`${specDir(feature)} has no standing readiness record: send the Ready call`)
	}
}

/** The test files of the worktree, tracked or new. */
function testFiles(root: string): string[] {
	const all = git(root, 'ls-files', '-co', '--exclude-standard') ?? ''
	return all
		.split('\n')
		.filter((f) => /(\.(test|spec)\.[cm]?[jt]sx?|evals?\.ya?ml)$|(^|\/)(test|tests|evals)\//.test(f))
}

const passes = (root: string): void => {
	const r = runScript(root)
	if (!r.passed) throw new Refusal(`the project script fails:\n${r.output}`)
}

function build(root: string, run: Run): void {
	passes(root)
	const tests = testFiles(root).map((f) => textOf(root, f))
	const uncited = run.placed
		.filter((r) => /#[ER]\d/.test(r))
		.filter((r) => !tests.some((t) => new RegExp(`\\b${(r.split('#')[1] as string).replace('.', '\\.')}\\b`).test(t)))
	if (uncited.length > 0) throw new Refusal(`no test cites ${uncited.join(', ')}`)
	run.word.push('that each test checks the criterion it cites')
}

function judge(root: string, run: Run, answers: Answers): void {
	const findings = answers.findings
	if (!Array.isArray(findings)) throw new Refusal('judge takes {"findings":[…]}, an empty list when none')
	for (const f of findings as Run['findings'])
		if (!['quality', 'architecture', 'other'].includes(f.kind) || !f.finding?.trim())
			throw new Refusal('each finding takes its kind, quality, architecture, or other, and its words')
	const specified = Object.keys(run.files).filter((f) => existsSync(resolve(root, f.replace(/\.[^./]+$/, '.spec.md'))))
	for (const f of specified) {
		const record = f.replace(/\.[^./]+$/, '.verdicts.md')
		if (textOf(root, record) === (run.records[record] ?? ''))
			throw new Refusal(`${record} holds no new row: send the Gate call, which records the judge’s verdict`)
	}
	if (specified.length === 0) run.word.push('the judge’s findings, which no verdict row records')
	run.findings = findings as Run['findings']
}

function fix(root: string, run: Run, answers: Answers): void {
	const changes = answers.changesBehavior === true
	const result = changes ? undefined : runScript(root)
	if (changes || !result?.passed) {
		const files = Object.keys(run.files).filter((f) => run.files[f] !== 'gone')
		git1(root, 'checkout', run.commit as string, '--', ...files)
		run.restored = changes ? 'the fix would change behavior' : 'the fix did not pass the project script'
		return
	}
	run.fixed = run.findings
		.filter((f) => f.kind !== 'other')
		.map((f) => f.finding)
		.join('; ')
	run.word.push('that the fix keeps the behavior beyond what the tests cover')
}

export function done(root: string, step: string, answers: Answers = {}): Next {
	const run = need(root)
	const note = changedAgain(root, run)
	if (note) return advance(root, run, note)
	if (step !== run.step)
		throw new Refusal(`the run is at step ${run.step}, not ${step}: run \`carry next\` and do what it prints`)
	if (step === 'derive') derive(root, run, answers)
	else if (step === 'check') {
		if (typeof answers.other === 'string') {
			dropRun(root)
			return {
				step: 'report',
				do: `Give the Council this failure and run no workflow: ${answers.other}. The run is ended.`,
			}
		}
		const old = answers.old
		const contradicted = run.planned.filter((p) => p.relation === 'contradicts').map((p) => p.matches)
		if (!Array.isArray(old) || old.length === 0 || !old.every((r) => contradicted.includes(r as string)))
			throw new Refusal(
				`a failure is old spec only when a statement the edit contradicts is named: ${contradicted.join(', ') || 'none here'}; otherwise answer {"other":"…"}`,
			)
		run.old = old as string[]
		run.word.push('that each script failure is old spec')
	} else if (step === 'compare') compare(run, answers)
	else if (step === 'place') place(root, run)
	else if (step === 'ready') ready(root, run, answers)
	else if (step === 'build') build(root, run)
	else if (step === 'judge') judge(root, run, answers)
	else if (step === 'fix') fix(root, run, answers)
	else throw new Refusal(`${step} takes no answer: run \`carry next\``)
	run.step = after(run.step, factsOf(root, run))
	return advance(root, run)
}

export interface Report {
	features: string[]
	placed: string[]
	questions: string[]
	held?: string
	commit?: string
	fixed?: string
	restored?: string
	/** The findings neither of quality nor of architecture, which the run did not fix. */
	left: string[]
	/** What rests on the agent's word, which the script did not check. */
	onTheAgentsWord: string[]
}

/** UC4: closes the run and says what it did, only when every step is closed. */
export function report(root: string): Report {
	const run = need(root)
	const note = changedAgain(root, run)
	if (note || run.step !== 'report') {
		saveRun(root, run)
		throw new Refusal(
			`${note ? `${note}; ` : ''}the edit is not carried yet, with these steps open: ${open(run.step, factsOf(root, run)).join(', ')}; run \`carry next\``,
		)
	}
	// Kept beside the run's file, so what a closed run did can still be read.
	writeFileSync(runFile(root).replace(/\.json$/, '.last.json'), `${JSON.stringify(run, null, '\t')}\n`)
	dropRun(root)
	const { features, placed, questions, held, commit, fixed, restored } = run
	return {
		features,
		placed,
		questions,
		held,
		commit,
		fixed,
		restored,
		left: run.findings.filter((f) => f.kind === 'other').map((f) => f.finding),
		onTheAgentsWord: [...new Set(run.word)],
	}
}

export function drop(root: string): { dropped: string[] } {
	const run = need(root)
	dropRun(root)
	return { dropped: run.features }
}
