// TDD mode's cycle (cycle.spec.md): the script runs the tests itself, commits each step with what it saw, and replays
// the red and green steps, so a step counts by what the tests did and not by what the builder says.
import { execFileSync } from 'node:child_process'
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	realpathSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, posix, relative, resolve, sep } from 'node:path'
import { testPattern } from '../realization/test-titles.js'

export class TddError extends Error {}

export const PHASES = ['red', 'green', 'refactor', 'kept'] as const
export type Phase = (typeof PHASES)[number]
export type Step = {
	commit: string
	phase: Phase
	name?: string
	files: string[]
	stubs: string[]
	held: string[]
	reason?: string
}
export type StepInput = { phase: Phase; name?: string; files?: string[]; stubs?: string[]; reason?: string }
type Named = { title: string; result: 'pass' | 'fail' | 'error' }
export type Run = { result: 'pass' | 'fail' | 'error'; why: string; tests: Named[] }
export type CycleCheck = { passes: boolean; problems: string[]; steps: number; held: string[]; last?: string }
export type OpenCycle = { marker: string; problems: string[] }

const MARKER = 'tdd.json'
const toPosix = (p: string) => p.split(sep).join('/')
const markerOf = (feature: string) => `.agents/spec/${feature}/${MARKER}`

const git = (cwd: string, ...args: string[]): string =>
	execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 }).toString('utf8')

/** E1: a test file by its name or its folder, as the runners find one. */
export const isTestFile = (file: string): boolean =>
	/(^|\/)(test|tests|__tests__)\//.test(file) || /[._-](test|spec)\.[cm]?[jt]sx?$/.test(file)

/** E1: specs, records, seals, changesets, and Markdown are not part of a step. */
const isStepFile = (file: string) => !/(^|\/)\.(agents|changeset)\//.test(file) && !/\.mdx?$/.test(file)

const lines = (text: string) => text.split('\n').filter((l) => l !== '')

/** The project's files that differ between a commit and another, or the working tree, untracked ones included. */
function changedFiles(root: string, from: string, to?: string): string[] {
	const diff = git(root, 'diff', '--name-only', '--relative', '--no-renames', from, ...(to ? [to] : []), '--', '.')
	const untracked = to ? '' : git(root, 'ls-files', '--others', '--exclude-standard', '--', '.')
	return [...new Set([...lines(diff), ...lines(untracked)])].filter(isStepFile)
}

type Runner = { kind: 'vitest' | 'jest' } | { kind: 'node'; flags: string[] }

/** E2: only a runner whose report tells an assertion failure from a load error is read. */
function runnerOf(root: string): Runner {
	let pkg: Record<string, Record<string, string>>
	try {
		pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
	} catch {
		throw new TddError(`TDD mode needs vitest, jest, or node:test, and ${root} has no readable package.json`)
	}
	const script = pkg.scripts?.test ?? ''
	const uses = (dep: string) => Boolean(pkg.dependencies?.[dep] ?? pkg.devDependencies?.[dep])
	if (/\bvitest\b/.test(script)) return { kind: 'vitest' }
	if (/\bjest\b/.test(script)) return { kind: 'jest' }
	if (/\bnode\b.*\s--test\b/.test(script)) {
		// The loaders the test script gives node, so a TypeScript project loads its tests the same way.
		const flags = script.match(/--(?:import|loader|require|experimental-[\w-]+)(?:[= ](?!-)[^\s*]+)?/g) ?? []
		return { kind: 'node', flags: flags.flatMap((f) => f.split(' ')) }
	}
	if (uses('vitest')) return { kind: 'vitest' }
	if (uses('jest')) return { kind: 'jest' }
	throw new TddError(
		`TDD mode needs vitest, jest, or node:test, whose reports tell an assertion failure from a load error; the test script is "${script}"`,
	)
}

const ASSERTION = /AssertionError|ERR_ASSERTION|expect\(received\)|not implemented/

/** E3: run the named tests of the files. A load error, or no test collected, is `error` and never a red. */
export function runNamed(root: string, files: readonly string[], name: string): Run {
	const runner = runnerOf(root)
	const env = { ...process.env, NODE_TEST_CONTEXT: undefined }
	// A failing run exits nonzero, and its report is still on stdout.
	const stdoutOf = (command: string, args: string[]): string => {
		try {
			return execFileSync(command, args, { cwd: root, env, stdio: 'pipe', maxBuffer: 64 * 1024 * 1024 }).toString(
				'utf8',
			)
		} catch (e) {
			return String((e as { stdout?: Buffer }).stdout ?? '')
		}
	}
	const pattern = testPattern(name)
	const named = new RegExp(pattern)
	const tests: Named[] = []
	const read = (title: string, ok: boolean, detail: string) =>
		tests.push({ title, result: ok ? 'pass' : ASSERTION.test(detail) ? 'fail' : 'error' })
	const none = (why: string): Run => ({ result: 'error', why, tests })
	for (const file of files) {
		const before = tests.length
		if (runner.kind === 'node') {
			const args = [...runner.flags, '--test', '--test-reporter=tap', `--test-name-pattern=${pattern}`, file]
			const out = lines(stdoutOf(process.execPath, args))
			for (const [i, line] of out.entries()) {
				const m = /^\s*(not )?ok \d+ - (.*?)(\s+# (SKIP|TODO).*)?$/.exec(line)
				if (!m || m[3]) continue
				const title = (m[2] as string).replace(/\\([#\\])/g, '$1')
				if (!named.test(title)) continue
				const end = out.findIndex((l, j) => j > i && l.trim() === '...')
				read(title, !m[1], out.slice(i + 1, end).join('\n'))
			}
		} else {
			const json =
				runner.kind === 'vitest' ? ['run', file, '-t', pattern, '--reporter=json'] : [file, '-t', pattern, '--json']
			const out = stdoutOf('npx', ['--no-install', runner.kind, ...json])
			let report: {
				testResults?: Array<{ assertionResults?: Array<{ title: string; status: string; failureMessages?: string[] }> }>
			}
			try {
				report = JSON.parse(out.slice(out.indexOf('{')))
			} catch {
				return none(`${runner.kind} printed no report`)
			}
			for (const t of (report.testResults ?? []).flatMap((r) => r.assertionResults ?? [])) {
				if ((t.status === 'passed' || t.status === 'failed') && named.test(t.title)) {
					read(t.title, t.status === 'passed', (t.failureMessages ?? []).join('\n'))
				}
			}
		}
		if (tests.length === before) return none(`no test named "${name}" ran in ${file}`)
	}
	const errors = tests.filter((t) => t.result === 'error')
	if (errors.length > 0) {
		return none(`not by an assertion or "not implemented": ${errors.map((t) => t.title).join(', ')}`)
	}
	const failed = tests.filter((t) => t.result === 'fail')
	if (failed.length === 0) return { result: 'pass', why: 'every named test passed', tests }
	return { result: 'fail', why: `${failed.length} of ${tests.length} named tests failed by an assertion`, tests }
}

function runSuite(root: string): boolean {
	const env = { ...process.env, NODE_TEST_CONTEXT: undefined }
	try {
		execFileSync('npm', ['test', '--silent'], { cwd: root, env, stdio: 'ignore' })
		return true
	} catch {
		return false
	}
}

function commitStep(root: string, subject: string, trailers: string[]): string {
	git(root, 'add', '-A', '--', '.')
	git(root, 'commit', '--allow-empty', '-qm', subject, '-m', trailers.join('\n'))
	return git(root, 'rev-parse', 'HEAD').trim()
}

/** E3: open the cycle of a feature, so that the gate replays it until it is ended. */
export function start(root: string, feature: string): { marker: string; commit: string } {
	runnerOf(root)
	const marker = markerOf(feature)
	const path = join(root, marker)
	if (existsSync(path)) throw new TddError(`a cycle is already open: ${marker}`)
	const dirty = changedFiles(root, 'HEAD')
	if (dirty.length > 0) throw new TddError(`commit or remove these before the first step: ${dirty.join(', ')}`)
	mkdirSync(dirname(path), { recursive: true })
	writeFileSync(path, '{}\n')
	git(root, 'add', '--', marker)
	git(root, 'commit', '-qm', `chore(${feature}): start TDD`, '-m', `Sdd-Tdd: start ${feature}`, '--', marker)
	return { marker, commit: git(root, 'rev-parse', 'HEAD').trim() }
}

/** The start commit and the steps after it, oldest first. A commit between two steps belongs to the next one. */
function history(root: string, feature: string): { start: string; steps: Step[] } {
	const marker = markerOf(feature)
	const first = git(root, 'log', '-1', '--format=%H', '--', marker).trim()
	if (first === '') throw new TddError(`no cycle is open: ${marker} is not committed`)
	const opened = git(root, 'show', '-s', '--format=%B', first).includes(`Sdd-Tdd: start ${feature}`)
	if (!opened || changedFiles(root, `${first}~1`, first).length > 0) {
		throw new TddError(`the step commits of ${marker} are gone, as after a squash merge, so the cycle cannot replay`)
	}
	const steps = lines(git(root, 'rev-list', '--reverse', `${first}..HEAD`)).flatMap((commit): Step[] => {
		const body = git(root, 'show', '-s', '--format=%B', commit)
		const all = (key: string) => [...body.matchAll(new RegExp(`^${key}: (.+)$`, 'gm'))].map((m) => m[1] as string)
		const [phase, of] = (all('Sdd-Tdd')[0] ?? '').split(' ')
		if (of !== feature || !(PHASES as readonly string[]).includes(phase as string)) return []
		return [
			{
				commit,
				phase: phase as Phase,
				name: all('Sdd-Tdd-Name')[0],
				files: all('Sdd-Tdd-File'),
				stubs: all('Sdd-Tdd-Stub'),
				held: all('Sdd-Tdd-Held'),
				reason: all('Sdd-Tdd-Reason')[0],
			},
		]
	})
	return { start: first, steps }
}

/** E5 to E8: why a step's order, or the files changed since the step before it, do not fit. */
function misplaced(previous: Step | undefined, step: Omit<Step, 'commit'>, changed: string[]): string | undefined {
	const tests = changed.filter(isTestFile)
	const code = changed.filter((f) => !isTestFile(f) && !step.stubs.includes(f))
	const after = previous?.phase
	if (step.phase === 'green') {
		if (after !== 'red') return 'green follows a red step'
		if (step.name !== previous?.name) return 'green names the criterion its red step named'
		const dropped = (previous?.files ?? []).filter((f) => !step.files.includes(f))
		if (dropped.length > 0) return `green drops the test files of red: ${dropped.join(', ')}`
		return tests.length > 0 ? `the tests changed after red: ${tests.join(', ')}` : undefined
	}
	if (step.phase === 'refactor') {
		if (after !== 'green') return 'refactor follows a green step'
		if (tests.length > 0) return `the tests changed in a refactor: ${tests.join(', ')}`
		return changed.length === 0 && !step.reason ? 'a refactor that changes nothing records why' : undefined
	}
	if (after === 'red') return `${step.phase} cannot follow red: make it green first`
	if (after === 'green') return `${step.phase} cannot follow green: refactor first`
	return code.length > 0 ? `${step.phase} changes only tests and named stubs, not ${code.join(', ')}` : undefined
}

/** E9, E10: check a step by running the tests, and commit it only when it holds. */
export function step(root: string, feature: string, input: StepInput): Step & { why: string } {
	const { start: first, steps } = history(root, feature)
	const previous = steps.at(-1)
	const next: Omit<Step, 'commit'> = {
		phase: input.phase,
		name: input.phase === 'refactor' ? previous?.name : input.name,
		files: input.phase === 'refactor' ? (previous?.files ?? []) : (input.files ?? []),
		stubs: input.stubs ?? [],
		held: [],
		reason: input.reason?.replace(/\s+/g, ' ').trim() || undefined,
	}
	if (next.phase !== 'refactor' && (!next.name || next.files.length === 0)) {
		throw new TddError(`${next.phase} takes --name and --file`)
	}
	const wrong = misplaced(previous, next, changedFiles(root, previous?.commit ?? first))
	if (wrong) throw new TddError(wrong)
	let why = 'every test passed'
	if (next.phase !== 'refactor') {
		const run = runNamed(root, next.files, next.name as string)
		const want = next.phase === 'red' ? 'fail' : 'pass'
		if (run.result !== want) throw new TddError(`not ${next.phase}: ${run.why}`)
		// A test whose behavior already holds cannot go red, so the step lists it.
		if (next.phase === 'red') next.held = run.tests.filter((t) => t.result === 'pass').map((t) => t.title)
		if (next.phase === 'kept') next.held = run.tests.map((t) => t.title)
		why = run.why
	}
	if (next.phase !== 'red' && !runSuite(root)) throw new TddError(`not ${next.phase}: the test script does not pass`)
	const trailers = [
		`Sdd-Tdd: ${next.phase} ${feature}`,
		...(next.name ? [`Sdd-Tdd-Name: ${next.name}`] : []),
		...next.files.map((f) => `Sdd-Tdd-File: ${f}`),
		...next.stubs.map((s) => `Sdd-Tdd-Stub: ${s}`),
		...next.held.map((t) => `Sdd-Tdd-Held: ${t}`),
		...(next.reason ? [`Sdd-Tdd-Reason: ${next.reason}`] : []),
	]
	const commit = commitStep(root, `test(${feature}): ${next.phase}${next.name ? ` ${next.name}` : ''}`, trailers)
	return { commit, ...next, why }
}

/** A worktree of one commit outside the project, with each installed `node_modules` linked in. */
function atCommit<T>(root: string, commit: string, run: (project: string) => T): T {
	const top = realpathSync(git(root, 'rev-parse', '--show-toplevel').trim())
	const dir = mkdtempSync(join(tmpdir(), 'sdd-tdd-replay-'))
	try {
		git(top, 'worktree', 'add', '-q', '--detach', '--force', dir, commit)
		const link = (from: string, depth: number) => {
			for (const e of readdirSync(join(top, from), { withFileTypes: true })) {
				const path = posix.join(from, e.name)
				if (e.name === 'node_modules') {
					if (existsSync(join(dir, from))) symlinkSync(join(top, path), join(dir, path), 'junction')
				} else if (e.isDirectory() && depth < 3 && !e.name.startsWith('.')) link(path, depth + 1)
			}
		}
		link('', 0)
		return run(join(dir, relative(top, realpathSync(root))))
	} finally {
		// Its own worktree only: a prune would drop other stale entries too.
		try {
			git(top, 'worktree', 'remove', '--force', dir)
		} catch {}
		rmSync(dir, { recursive: true, force: true })
	}
}

/** E11 to E13: the steps are in order, nothing changed after the last, and every step replays. */
export function check(root: string, feature: string): CycleCheck {
	const { start: first, steps } = history(root, feature)
	const problems: string[] = []
	let previous: Step | undefined
	for (const s of steps) {
		const short = s.commit.slice(0, 8)
		const wrong = misplaced(previous, s, changedFiles(root, previous?.commit ?? first, s.commit))
		if (wrong) problems.push(`${short}: ${wrong}`)
		previous = s
		atCommit(root, s.commit, (project) => {
			if (s.phase !== 'refactor') {
				const want = s.phase === 'red' ? 'fail' : 'pass'
				const run = runNamed(project, s.files, s.name as string)
				if (run.result !== want) problems.push(`${short}: ${s.phase} does not replay: ${run.why}`)
			}
			if (s.phase !== 'red' && !runSuite(project))
				problems.push(`${short}: the tests do not pass at this ${s.phase} step`)
		})
	}
	const loose = changedFiles(root, previous?.commit ?? first)
	if (loose.length > 0) problems.push(`changed outside a step: ${loose.join(', ')}`)
	if (previous?.phase === 'red') problems.push(`"${previous.name}" is still red`)
	if (previous?.phase === 'green') problems.push(`"${previous.name}" has no refactor step`)
	const held = steps.flatMap((s) => s.held)
	const last = previous && `${previous.phase} ${previous.name}`
	return { passes: problems.length === 0, problems, steps: steps.length, held, last }
}

/** E13: close the cycle once it checks, so that a later squash of its commits is not replayed. */
export function end(root: string, feature: string): CycleCheck {
	const result = check(root, feature)
	if (!result.passes) return result
	const marker = markerOf(feature)
	git(root, 'rm', '-q', '--', marker)
	git(root, 'commit', '-qm', `chore(${feature}): end TDD`, '-m', `Sdd-Tdd: end ${feature}`, '--', marker)
	return result
}

/** E16: with TDD the project's default, code changed with no cycle open, since the last one ended or the base. */
function uncycled(from: string, base: string | undefined): OpenCycle[] {
	let since = base && base !== 'none' ? base : 'HEAD'
	const ended = lines(git(from, 'log', '--format=%H', '--grep=^Sdd-Tdd: end ', `${since}..HEAD`))[0]
	if (ended) since = ended
	const code = changedFiles(from, since).filter((f) => !isTestFile(f))
	if (code.length === 0) return []
	return [
		{ marker: '', problems: [`TDD is this project's default, and these changed outside a cycle: ${code.join(', ')}`] },
	]
}

/** E15: each open cycle under the folder that does not check, for the gate. Outside a git repository there is none. */
export function brokenCycles(from: string, options: { required?: boolean; base?: string } = {}): OpenCycle[] {
	let markers: string[]
	try {
		markers = lines(
			git(from, 'ls-files', '--cached', '--others', '--exclude-standard', '--', `:(glob)**/.agents/spec/**/${MARKER}`),
		)
	} catch {
		return []
	}
	const open = markers.filter((m) => existsSync(join(from, m)))
	if (open.length === 0) return options.required ? uncycled(from, options.base) : []
	return open.flatMap((marker): OpenCycle[] => {
		const full = toPosix(resolve(from, marker))
		const at = full.lastIndexOf('/.agents/spec/')
		const feature = dirname(full.slice(at + '/.agents/spec/'.length))
		try {
			const result = check(full.slice(0, at), feature)
			return result.passes ? [] : [{ marker, problems: result.problems }]
		} catch (e) {
			return [{ marker, problems: [e instanceof Error ? e.message : String(e)] }]
		}
	})
}
