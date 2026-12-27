// TDD mode's cycle (cycle.spec.md): the script runs the tests itself, commits each step with what it saw, and replays
// the red and green steps, so a step counts by what the tests did and not by what the builder says.

import { execFileSync } from 'node:child_process'
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { testPattern } from '../realization/test-titles.js'
import { canRead } from '../spec/readable.js'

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
export type StepInput = {
	phase: Phase
	name?: string
	files?: string[]
	stubs?: string[]
	add?: string[]
	leave?: string[]
	reason?: string
}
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

/** The tracked files of the project that differ between a commit and another, or the working tree. */
function changedFiles(root: string, from: string, to?: string): string[] {
	const diff = git(root, 'diff', '--name-only', '--relative', '--no-renames', from, ...(to ? [to] : []), '--', '.')
	return lines(diff).filter(isStepFile)
}

const untracked = (root: string): string[] =>
	lines(git(root, 'ls-files', '--others', '--exclude-standard', '--', '.')).filter(
		(f) => isStepFile(f) && canRead(join(root, f)),
	)

/** Changed since a commit, new source files not yet committed included; another stray file is not a change. */
const looseFiles = (root: string, from: string): string[] => [
	...new Set([...changedFiles(root, from), ...untracked(root).filter((f) => /\.[cm]?[jt]sx?$/.test(f))]),
]

const named = (file: string, names: readonly string[]) =>
	names.some((n) => file === n || file.startsWith(`${n.replace(/\/$/, '')}/`))

type Runner = { kind: 'vitest' } | { kind: 'node'; flags: string[] }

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
	const refused = new TddError(
		`TDD mode reads vitest and node:test, whose reports are known to tell an assertion failure from a load error; the test script is "${script}"`,
	)
	if (/\bvitest\b/.test(script)) return { kind: 'vitest' }
	if (/\bjest\b/.test(script)) throw refused
	if (/\bnode\b.*\s--test\b/.test(script)) {
		// The loaders the test script gives node, so a TypeScript project loads its tests the same way.
		const flags = script.match(/--(?:import|loader|require|experimental-[\w-]+)(?:[= ](?!-)[^\s*]+)?/g) ?? []
		return { kind: 'node', flags: flags.flatMap((f) => f.split(' ')) }
	}
	if (uses('vitest')) return { kind: 'vitest' }
	throw refused
}

/** vitest's report, written to a file outside the project, so no run leaves a file in it. */
function vitestReport(root: string, env: NodeJS.ProcessEnv, file: string, pattern: string): string | undefined {
	const dir = mkdtempSync(join(tmpdir(), 'sdd-tdd-report-'))
	const out = join(dir, 'report.json')
	try {
		const args = ['--no-install', 'vitest', 'run', file, '-t', pattern, '--reporter=json', `--outputFile=${out}`]
		try {
			execFileSync('npx', args, { cwd: root, env, stdio: 'ignore' })
		} catch {
			// A failing run exits nonzero, and has written its report.
		}
		return existsSync(out) ? readFileSync(out, 'utf8') : undefined
	} finally {
		rmSync(dir, { recursive: true, force: true })
	}
}

/** The environment a test run gets: none of what a runner sets for its own workers, so one run inside another works. */
const testEnv = (): NodeJS.ProcessEnv =>
	Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|NODE_TEST_CONTEXT)/.test(k)))

const ASSERTION = /AssertionError|ERR_ASSERTION|not implemented/

/** E3: run the named tests of the files. A load error, or no test collected, is `error` and never a red. */
export function runNamed(root: string, files: readonly string[], name: string): Run {
	const runner = runnerOf(root)
	const env = testEnv()
	const pattern = testPattern(name)
	const titled = new RegExp(pattern)
	const tests: Named[] = []
	const read = (title: string, ok: boolean, detail: string) =>
		tests.push({ title, result: ok ? 'pass' : ASSERTION.test(detail) ? 'fail' : 'error' })
	const none = (why: string): Run => ({ result: 'error', why, tests })
	for (const file of files) {
		const before = tests.length
		if (runner.kind === 'node') {
			const args = [...runner.flags, '--test', '--test-reporter=tap', `--test-name-pattern=${pattern}`, file]
			let tap: string
			try {
				tap = execFileSync(process.execPath, args, {
					cwd: root,
					env,
					stdio: 'pipe',
					maxBuffer: 64 * 1024 * 1024,
				}).toString()
			} catch (e) {
				// A failing run exits nonzero, and its report is still on stdout.
				tap = String((e as { stdout?: Buffer }).stdout ?? '')
			}
			const out = lines(tap)
			for (const [i, line] of out.entries()) {
				const m = /^\s*(not )?ok \d+ - (.*?)(\s+# (SKIP|TODO).*)?$/.exec(line)
				if (!m || m[3]) continue
				const title = (m[2] as string).replace(/\\([#\\])/g, '$1')
				if (!titled.test(title)) continue
				const end = out.findIndex((l, j) => j > i && l.trim() === '...')
				read(title, !m[1], out.slice(i + 1, end).join('\n'))
			}
		} else {
			const out = vitestReport(root, env, file, pattern)
			let report: {
				testResults?: Array<{ assertionResults?: Array<{ title: string; status: string; failureMessages?: string[] }> }>
			}
			try {
				report = JSON.parse(out ?? '')
			} catch {
				return none('vitest wrote no report')
			}
			for (const t of (report.testResults ?? []).flatMap((r) => r.assertionResults ?? [])) {
				if ((t.status === 'passed' || t.status === 'failed') && titled.test(t.title)) {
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
	try {
		execFileSync('npm', ['test', '--silent'], { cwd: root, env: testEnv(), stdio: 'ignore' })
		return true
	} catch {
		return false
	}
}

/** Why each step is committed, so that a later run of the code can quote it. */
const WHY = {
	red: (name: string) => `Adds the test of “${name}” before the code that passes it, so it is seen to fail first.`,
	green: (name: string) => `Changes the code so that “${name}” passes.`,
	kept: (name: string) => `“${name}” holds already, so its test is added with no change of the code.`,
	refactor: (name: string) => `Tidies the code after “${name}” passed, with its behavior kept.`,
}

/** Commits these paths and nothing else, whatever is staged. */
function commitStep(root: string, paths: string[], subject: string, why: string, trailers: string[]): string {
	if (paths.length > 0) git(root, '--literal-pathspecs', 'add', '-A', '--', ...paths)
	const only = paths.length > 0 ? ['--', ...paths] : []
	git(
		root,
		'--literal-pathspecs',
		'commit',
		'--allow-empty',
		'--only',
		'-qm',
		subject,
		'-m',
		why,
		'-m',
		trailers.join('\n'),
		...only,
	)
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
	const why = 'Opens a cycle, so that the gate replays each step committed after it.'
	git(root, 'commit', '-qm', `chore(${feature}): start TDD`, '-m', why, '-m', `Sdd-Tdd: start ${feature}`, '--', marker)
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
export function step(root: string, feature: string, input: StepInput): Step & { why: string; uncommitted: string[] } {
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
	// A new file is committed only when the call names it, and another is left out only when the call says so.
	const fresh = untracked(root)
	const told = [...next.files, ...next.stubs, ...(input.add ?? [])]
	const added = fresh.filter((f) => named(f, told))
	const unknown = fresh.filter((f) => !named(f, told) && !named(f, input.leave ?? []))
	if (unknown.length > 0) {
		throw new TddError(`name each new file with --add to commit it, or --leave to leave it out: ${unknown.join(', ')}`)
	}
	const since = previous?.commit ?? first
	const wrong = misplaced(previous, next, [...changedFiles(root, since), ...added])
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
	const paths = [...new Set([...changedFiles(root, 'HEAD'), ...added])]
	// A refactor that changes nothing leaves the tree its green step passed the test script on.
	const same = next.phase === 'refactor' && paths.length === 0 && changedFiles(root, since).length === 0
	if (next.phase !== 'red' && !same && !runSuite(root)) {
		throw new TddError(`not ${next.phase}: the test script does not pass`)
	}
	const trailers = [
		`Sdd-Tdd: ${next.phase} ${feature}`,
		...(next.name ? [`Sdd-Tdd-Name: ${next.name}`] : []),
		...next.files.map((f) => `Sdd-Tdd-File: ${f}`),
		...next.stubs.map((s) => `Sdd-Tdd-Stub: ${s}`),
		...next.held.map((t) => `Sdd-Tdd-Held: ${t}`),
		...(next.reason ? [`Sdd-Tdd-Reason: ${next.reason}`] : []),
	]
	const said = next.reason ?? WHY[next.phase](next.name ?? feature)
	const commit = commitStep(
		root,
		paths,
		`test(${feature}): ${next.phase}${next.name ? ` ${next.name}` : ''}`,
		said,
		trailers,
	)
	const uncommitted = lines(git(root, 'status', '--porcelain', '--untracked-files=all', '--', '.')).map((l) =>
		l.slice(3),
	)
	return { commit, ...next, why, uncommitted }
}

/** What git ignores, such as installed packages and build output, which a checkout lacks and the tests may need. */
function ignored(top: string): string[] {
	const list = (...args: string[]) =>
		lines(git(top, 'ls-files', '--others', '--directory', '--exclude-standard', ...args))
	const installed = list().filter((e) => /(^|\/)node_modules\/?$/.test(e))
	return [...new Set([...list('--ignored'), ...installed])].map((e) => e.replace(/\/$/, ''))
}

/** A worktree of one commit outside the project, with what git ignores linked in. */
function atCommit<T>(root: string, commit: string, run: (project: string) => T): T {
	const top = realpathSync(git(root, 'rev-parse', '--show-toplevel').trim())
	const dir = mkdtempSync(join(tmpdir(), 'sdd-tdd-replay-'))
	try {
		git(top, 'worktree', 'add', '-q', '--detach', '--force', dir, commit)
		for (const entry of ignored(top)) {
			const to = join(dir, entry)
			if (existsSync(dirname(to)) && !existsSync(to)) symlinkSync(join(top, entry), to)
		}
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
	// The test script's result by the commit's tree: a step that changed nothing is not run again, within one check.
	const suites = new Map<string, boolean>()
	for (const s of steps) {
		const short = s.commit.slice(0, 8)
		const wrong = misplaced(previous, s, changedFiles(root, previous?.commit ?? first, s.commit))
		if (wrong) problems.push(`${short}: ${wrong}`)
		previous = s
		const tree = git(root, 'rev-parse', `${s.commit}^{tree}`).trim()
		if (s.phase === 'refactor' && suites.get(tree) === true) continue
		atCommit(root, s.commit, (project) => {
			if (s.phase !== 'refactor') {
				const want = s.phase === 'red' ? 'fail' : 'pass'
				const run = runNamed(project, s.files, s.name as string)
				if (run.result !== want) problems.push(`${short}: ${s.phase} does not replay: ${run.why}`)
			}
			if (s.phase === 'red') return
			const passed = suites.get(tree) ?? runSuite(project)
			suites.set(tree, passed)
			if (!passed) problems.push(`${short}: the tests do not pass at this ${s.phase} step`)
		})
	}
	const loose = looseFiles(root, previous?.commit ?? first)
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
	remove(root, feature)
	return result
}

function remove(root: string, feature: string): void {
	const marker = markerOf(feature)
	git(root, 'rm', '-q', '--', marker)
	const why = 'Closes the cycle, which checked from its first step to its last.'
	git(root, 'commit', '-qm', `chore(${feature}): end TDD`, '-m', why, '-m', `Sdd-Tdd: end ${feature}`, '--', marker)
}

/** E19: remove the marks below the folder, for a gate that has just passed them and so need not replay them again. */
export function closeCycles(from: string): string[] {
	let markers: string[]
	try {
		markers = lines(git(from, 'ls-files', '--', `:(glob)**/.agents/spec/**/${MARKER}`))
	} catch {
		return []
	}
	for (const marker of markers) {
		const full = toPosix(resolve(from, marker))
		const at = full.lastIndexOf('/.agents/spec/')
		remove(full.slice(0, at), dirname(full.slice(at + '/.agents/spec/'.length)))
	}
	return markers
}

/** E16: with TDD the project's default, code changed with no cycle open, since the last one ended or the base. */
function uncycled(from: string, base: string | undefined): OpenCycle[] {
	let since = base && base !== 'none' ? base : 'HEAD'
	const ended = lines(git(from, 'log', '--format=%H', '--grep=^Sdd-Tdd: end ', `${since}..HEAD`))[0]
	if (ended) since = ended
	const code = looseFiles(from, since).filter((f) => !isTestFile(f))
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
