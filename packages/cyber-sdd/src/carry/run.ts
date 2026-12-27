// The state of an open run (carry.spec.md): one file under the git folder of the worktree, never committed.
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { kindOf } from '../delete/leftovers.js'
import { changes } from '../sdd/changes.js'
import { git } from '../spec/markdown.js'
import type { Step } from './machine.js'

export interface Derived {
	text: string
	source: string
	/**
	 * The statements it matches, each as `<feature>#<ID>`, `project-spec#<ID>`, `architecture#<ID>`, or
	 * `<code spec path>#<ID>`; several when one change contradicts them all.
	 */
	matches?: string | string[]
	relation: 'same' | 'contradicts' | 'new'
}

export interface Planned extends Derived {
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

interface Finding {
	kind: 'quality' | 'architecture' | 'other'
	finding: string
}

export interface Run {
	features: string[]
	step: Step
	/** Each spec file of the features as it read at the start. */
	before: Record<string, string>
	/** The changed code and test files, each with the hash of its content, or `gone`. */
	files: Record<string, string>
	planned: Planned[]
	/** The script failures the agent marked old spec, each with the statement it waits on. */
	old: { statement: string; failure: string }[]
	questions: string[]
	/** The IDs of the statements the run added or reworded, as `<feature>#<ID>`. */
	placed: string[]
	held?: string
	findings: Finding[]
	/** The verdict records of the changed code as they read at the start. */
	records: Record<string, string>
	commit?: string
	/** The worktree as it was before the first fix, a git tree. */
	snapshot?: string
	/** The fix rounds taken. */
	rounds: number
	/** The last run of the project's script, with the worktree it ran on. */
	ran?: { tree: string; passed: boolean; output: string }
	fixed?: string
	restored?: string
	/** The findings no fix was tried for, and why. */
	unfixed?: string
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

/** The worktree as a git tree, its untracked files among them, leaving the index as it is. */
export function worktree(root: string): string {
	const dir = dirname(runFile(root))
	const index = resolve(dir, 'sdd-carry.index')
	// Started from the real index, git rereads only the files that changed.
	if (existsSync(resolve(dir, 'index'))) copyFileSync(resolve(dir, 'index'), index)
	const run = (...args: string[]) =>
		execFileSync('git', args, { cwd: root, encoding: 'utf8', env: { ...process.env, GIT_INDEX_FILE: index } }).trim()
	try {
		run('add', '-A')
		return run('write-tree')
	} finally {
		rmSync(index, { force: true })
	}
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
	return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Run) : undefined
}

export function saveRun(root: string, run: Run): void {
	const file = runFile(root)
	mkdirSync(dirname(file), { recursive: true })
	writeFileSync(file, `${JSON.stringify(run, null, '\t')}\n`)
}

export const dropRun = (root: string): void => rmSync(runFile(root), { force: true })

/** The code and test files changed since each feature's spec last changed, the ones no realization lists among them. */
export function changedCode(root: string, features: string[]): string[] {
	const out = new Set<string>()
	for (const feature of features) {
		const { files, unmatched } = changes(root, feature)
		for (const path of [...files.map((f) => f.path), ...unmatched]) {
			const kind = kindOf(path)
			if ((kind === 'code' || kind === 'test') && !path.startsWith('.agents/')) out.add(path)
		}
	}
	return [...out]
}
