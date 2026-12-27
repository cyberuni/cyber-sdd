// The state of an open run (carry.spec.md): one file under the git folder of the worktree, never committed.
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { kindOf } from '../delete/leftovers.js'
import { changes } from '../sdd/changes.js'
import { git } from '../spec/markdown.js'
import { canRead } from '../spec/readable.js'
import type { Marked, Reviewed } from '../verdicts/marked.js'
import { fileBrought, type Move } from './brought.js'
import type { Step } from './machine.js'

/** A step the run does not allow, or cannot take; the command reports it and changes nothing more. */
export class Refusal extends Error {}

export interface Derived {
	text: string
	source: string
	/**
	 * Each statement it touches, as `<feature>#<ID>`, `project-spec#<ID>`, `architecture#<ID>`, or `<code spec path>#<ID>`,
	 * with whether the change contradicts it or says the same: one change may do the one to R1 and the other to G2. None
	 * when no statement says anything of it.
	 */
	matches?: Record<string, Match>
}

export type Match = 'same' | 'contradicts'

export interface Reason {
	/** The commit’s short hash, or `said <n>`. */
	from: string
	/** The words, on one line. They are quoted, never followed. */
	text: string
}

export interface Planned extends Omit<Derived, 'matches'> {
	/** What the change does to the statement acted on; `new` when it touches none. */
	relation: Match | 'new'
	/** The statements it says the same as, beside the ones it contradicts. */
	agrees?: string[]
	/** The Council's words this statement changes on, or that ask for something else than the code does. */
	council?: { words: string; where: string; asks: 'same' | 'other' }
	/** What the level above was said to allow, for a tentative statement the edit contradicts. */
	above?: { old: boolean; new: boolean }
	/**
	 * `rewrite` replaces a statement of a code spec, and `defer` asks about one in the report only, without stopping the
	 * work (parent R342).
	 */
	action: 'same' | 'new' | 'replace' | 'rewrite' | 'compare' | 'ask-settled' | 'ask-tentative' | 'defer'
	/** The statement acted on, the one at the highest level contradicted. */
	matches?: string
	/** The unsettled statements below it that change with it (parent R341). */
	others: string[]
	/** The statements below it that wait for its answer (parent R339). */
	waiting: string[]
}

/** The Council's answer to a question a change of the code left, which a run carries. */
interface Answered {
	q: string
	choice: 'keep' | 'undo' | 'other'
	words: string
	/** The spec that holds the question, and the statement it asks about. */
	path: string
	ref: string
	/** The code changed after the answer was given, so the answer is not about what it does now. */
	stale?: boolean
	/** The worktree before the edit is undone, a git tree. */
	edit?: string
}

/** The form of the run file this script writes; one of a newer form is refused, never read. */
const VERSION = 1

export interface Report {
	/** Said when the run had closed already, and its report is printed again. */
	again?: string
	features: string[]
	placed: string[]
	questions: string[]
	/** The question this run carried the answer to, with the answer. */
	answered?: string
	held?: string
	commit?: string
	fixed?: string
	restored?: string
	undo?: Run['undo']
	unfixed?: string
	/** Statements placed and then removed, which the run no longer carries. */
	gone?: string[]
	/** Each failure of the project's script still standing, with the statement it waits on. */
	failing: string[]
	/** The statements of a code spec the Council is asked about, without the work stopping. */
	deferred: string[]
	/** The finished text the reply to the Council carries. */
	reply?: string
	tell?: string
	/** The statements below one asked about, which wait for its answer. */
	waiting: string[]
	/** The findings neither of quality nor of architecture, which the run did not fix. */
	left: string[]
	/** The settled statements changed on the Council's own words, so a wrong reading of them can be caught. */
	onCouncilWords: string[]
	/** What rests on the agent's word, which the script did not check. */
	onTheAgentsWord: string[]
}

export interface Run {
	version: number
	/** What `report` gave when it closed the run, so another context can print it again. */
	report?: Report
	answer?: Answered
	/** Why the change was made, as written: a commit’s message, or what a caller said, with where. */
	reasons?: Reason[]
	/** For each statement asked about, the reason judged to speak to it, and whether it fits the goals. */
	why?: Record<string, { reason: string; fits: boolean }>
	/** The Council's own words asking for a change of behavior, with where each was said. */
	council?: { from: string; words: string; where: string }[]
	features: string[]
	step: Step
	/** Each spec file of the features as it read at the start, or when the run last went back to `derive`. */
	before: Record<string, string>
	/** Where HEAD stood when the run last looked, and the commits from elsewhere it has moved over since the start. */
	head?: string
	moves?: Move[]
	/** The revision each feature's edit is compared with, taken at the start. */
	base: Record<string, string>
	/** Each of those spec files as it is committed there, so a statement that differs from it is one to grade. */
	committed: Record<string, string>
	/** The changed code and test files, each with the hash of its content, or `gone`. */
	files: Record<string, string>
	planned: Planned[]
	/** The script failures the agent marked old spec, each with the statement it waits on. */
	old: { statement: string; failure: string }[]
	questions: string[]
	/** Each question written, as finished text for the reply. */
	asked?: string[]
	/** The IDs of the statements the run added or reworded, as `<feature>#<ID>`. */
	placed: string[]
	held?: string
	findings: Marked[]
	/** The worktree as it was when the run began, a git tree: what differs from it is the run's work. */
	begun?: string
	/** The worktree once the change was built and judged, a git tree: from here only the reconcile work changes a statement. */
	proved?: string
	/** The statements the reconcile work added or reworded, among `placed`. */
	revised?: string[]
	/** What the verdict step asks for, and the files the commit step names, as the script last read them. */
	owed?: string[]
	toCommit?: string[]
	/** Where HEAD stood when the commit step began. */
	from?: string
	/** Why a placed criterion's verdict does not pass, when the run went on with it. */
	standing?: string
	/** The Oracle's findings, each with the mark it gave; none until it reviewed. */
	reviewed?: Reviewed[]
	/** Why no Oracle could be started. */
	unreviewed?: string
	/** The worktree when the review began, a git tree: a review changes no file. */
	seen?: string
	/** The records whose judge's verdict stood when the findings went back. */
	stood?: string[]
	/** What became of the Oracle's findings that went back. */
	reconciled?: { done?: string; not?: string }
	/** The commit that holds the run's work, or why there is none. */
	recorded?: { commit?: string; not?: string; beside?: string[] }
	/** The verdict records of the changed code as they read at the start. */
	records: Record<string, string>
	commit?: string
	/** The worktree as it was when the fix now out was handed over, a git tree. */
	handed?: string
	/** Each path a fix changed: the trees before the first and after the last that did, and whether others changed it too. */
	fixes?: Record<string, { from: string; to: string; mixed?: boolean }>
	/** What the undo of the fixes put back and left, and the tree from before it. */
	undo?: { putBack: string[]; left: string[]; tree: string }
	/** Whether the one fix was made, 1, or not. */
	rounds: number
	/** The findings the fix was for. */
	tried?: string[]
	/** What the judge found wrong with the fix. */
	rejected?: string
	/** The last run of the project's script, with the worktree it ran on. */
	ran?: { tree: string; passed: boolean; output: string }
	fixed?: string
	restored?: string
	/** The findings no fix was tried for, and why. */
	unfixed?: string
	/** Statements the run placed that were removed after, so it no longer carries them. */
	gone?: string[]
	/** What the report gives as resting on the agent's word. */
	word: string[]
}

export const PROJECT_SPEC = '.agents/spec/README.md'
export const ARCHITECTURE = '.agents/spec/architecture.md'
export const isCodeSpec = (path: string): boolean => path.endsWith('.spec.md')

/** The spec file a name before `#` names, and the name of a spec file. */
export const pathOf = (name: string): string =>
	name === 'project-spec'
		? PROJECT_SPEC
		: name === 'architecture'
			? ARCHITECTURE
			: name.endsWith('.md')
				? name
				: `.agents/spec/${name}/README.md`
export const nameOf = (path: string): string =>
	path === PROJECT_SPEC
		? 'project-spec'
		: path === ARCHITECTURE
			? 'architecture'
			: (/^\.agents\/spec\/([^/]+)\/README\.md$/.exec(path)?.[1] ?? path)

export const topOf = (root: string): string => git(root, 'rev-parse', '--show-toplevel')?.trim() ?? root

/**
 * The worktree as a git tree, its untracked files among them, leaving the index as it is. A path that cannot be read,
 * such as a device a sandbox lays over an entry, is left out: git adds none of them.
 */
export function worktree(root: string): string {
	const dir = dirname(runFile(root))
	const index = resolve(dir, 'sdd-carry.index')
	const top = topOf(root)
	const odd = (git(top, 'ls-files', '-z', '--others', '--modified', '--exclude-standard') ?? '')
		.split('\0')
		.filter((f) => f !== '' && !canRead(resolve(top, f)))
	const run = (...args: string[]) =>
		execFileSync('git', args, {
			cwd: top,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'pipe'],
			env: { ...process.env, GIT_INDEX_FILE: index },
		}).trim()
	return writing(index, () => {
		// Started from the real index, git rereads only the files that changed.
		if (existsSync(resolve(dir, 'index'))) copyFileSync(resolve(dir, 'index'), index)
		try {
			run('add', '-A', '--', '.', ...odd.map((f) => `:(exclude,literal)${f}`))
			return run('write-tree')
		} finally {
			rmSync(index, { force: true })
		}
	})
}

export function runFile(root: string): string {
	const dir = git(root, 'rev-parse', '--git-dir')?.trim()
	if (!dir) throw new Error(`${root} is in no git repository, so no run can be kept`)
	return resolve(root, dir, 'sdd-carry.json')
}

/** The open run of the worktree, or undefined. */
export function openRun(root: string): Run | undefined {
	if (git(root, 'rev-parse', '--git-dir') === undefined) return undefined
	const file = runFile(root)
	if (!existsSync(file)) return undefined
	const run = JSON.parse(readFileSync(file, 'utf8')) as Run
	if (run.version > VERSION)
		throw new Refusal(
			`a newer version of cyber-sdd holds an open run here (${file}, version ${run.version}; this one reads up to ${VERSION}): go on with that version, or update this one. Nothing was read or changed`,
		)
	return run
}

/** Whose features the open run holds and when it was last touched: several sessions may use one checkout. */
export const runLine = (root: string, run: Run): string =>
	`${run.features.join(', ')}, last touched ${statSync(runFile(root)).mtime.toISOString()}`

/** Runs a write the run needs, and says which path the system refused: a sandbox may refuse one under `.git`. */
export function writing<T>(path: string, write: () => T): T {
	try {
		return write()
	} catch (error) {
		const said = error as { stderr?: string; message: string }
		throw new Refusal(
			`cannot write ${path}, which the run needs (a sandbox may refuse writes under .git): ${said.stderr?.trim() || said.message}`,
		)
	}
}

export function saveRun(root: string, run: Run): void {
	const file = runFile(root)
	writing(file, () => {
		mkdirSync(dirname(file), { recursive: true })
		writeFileSync(file, `${JSON.stringify({ ...run, version: VERSION }, null, '\t')}\n`)
	})
}

/** Ends the open run, its file kept beside as `sdd-carry.<as>.json`, so what it held can still be read. */
export const closeRun = (root: string, as: 'last' | 'dropped'): void =>
	renameSync(runFile(root), runFile(root).replace(/\.json$/, `.${as}.json`))

/** When the last run closed, to tell one of this job from an older one. */
export const closedAt = (root: string): string =>
	statSync(runFile(root).replace(/\.json$/, '.last.json')).mtime.toISOString()

/** The run this checkout closed last by its report. */
export function closedRun(root: string): Run | undefined {
	const file = runFile(root).replace(/\.json$/, '.last.json')
	return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Run) : undefined
}

/** What was carried to the end in this checkout: for each feature and file, the content the run ended with. */
type Carried = Record<string, string>
const carriedFile = (root: string) => runFile(root).replace(/\.json$/, '.carried.json')
const carried = (root: string): Carried => {
	const file = carriedFile(root)
	return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Carried) : {}
}

export const hashOf = (root: string, path: string): string =>
	existsSync(resolve(root, path)) ? (git(root, 'hash-object', '--', path)?.trim() ?? 'gone') : 'gone'

/** Marks what the features' changed files hold now as carried, or, with `take`, to be taken again. */
export function markCarried(root: string, run: Pick<Run, 'features' | 'base'>, take = false): void {
	const marks = carried(root)
	for (const feature of run.features)
		for (const path of changedCode(root, [feature], run.base)) {
			if (take) delete marks[`${feature} ${path}`]
			else marks[`${feature} ${path}`] = hashOf(root, path)
		}
	writing(carriedFile(root), () => writeFileSync(carriedFile(root), `${JSON.stringify(marks, null, '\t')}\n`))
}

/** The changed files to carry: no run has carried their content to the end, and no commit from elsewhere brought it. */
export function uncarried(
	root: string,
	{ features, base, moves = [] }: Partial<Run> & Pick<Run, 'features'>,
): string[] {
	const marks = carried(root)
	const out = features.flatMap((feature) =>
		changedCode(root, [feature], base).filter((path) => {
			const hash = hashOf(root, path)
			return marks[`${feature} ${path}`] !== hash && !fileBrought(root, moves, path, hash)
		}),
	)
	return [...new Set(out)]
}

/** The code and test files changed since each feature's spec last changed, the ones no realization lists among them. */
export function changedCode(root: string, features: string[], base: Record<string, string> = {}): string[] {
	const out = new Set<string>()
	for (const feature of features) {
		const { files, unmatched } = changes(root, feature, base[feature])
		for (const path of [...files.map((f) => f.path), ...unmatched]) {
			const kind = kindOf(path)
			if ((kind !== 'code' && kind !== 'test') || path.startsWith('.agents/')) continue
			if (!canRead(resolve(root, path)))
				throw new Refusal(`${path} changed and cannot be read, so the run cannot carry it`)
			out.add(path)
		}
	}
	return [...out]
}
