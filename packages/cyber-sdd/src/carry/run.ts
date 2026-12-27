// The state of an open run (carry.spec.md): one file under the git folder of the worktree, never committed.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { kindOf } from '../delete/leftovers.js'
import { changes } from '../sdd/changes.js'
import { git } from '../spec/markdown.js'
import type { Step } from './machine.js'

export interface Derived {
	text: string
	source: string
	/** The spec statement it matches, as `<feature>#<ID>`. */
	matches?: string
	relation: 'same' | 'contradicts' | 'new'
}

export interface Planned extends Derived {
	action: 'same' | 'new' | 'replace' | 'compare' | 'ask-settled' | 'ask-tentative'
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
	/** The script failures the agent marked old spec. */
	old: string[]
	questions: string[]
	/** The IDs of the statements the run added or reworded, as `<feature>#<ID>`. */
	placed: string[]
	held?: string
	findings: Finding[]
	/** The verdict records of the changed code as they read at the start. */
	records: Record<string, string>
	commit?: string
	fixed?: string
	restored?: string
	/** What the report gives as resting on the agent's word. */
	word: string[]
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
