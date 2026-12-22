// The record of a spec (record.spec.md, parent R292): where its record file is, how its entries are headed, and which
// commit is the migration commit. The validation, the changes classifier, the leftovers sweep, the call-shape check,
// the conservative check, and the migration use it, so none of them spells these out again.
import { existsSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { git, isProjectSpecName, read } from './markdown.js'
import { OPT_IN, OPT_IN_VALUE, optedIn } from './statement.js'

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** A record file by its name (E1): `changes.md`, or `<name>.changes.md`. */
export const isRecordFile = (name: string): boolean => name === 'changes.md' || name.endsWith('.changes.md')

/**
 * Whether a file is a record file by where it sits (E4, cyber-sdd#289 F87), not by its name alone: `changes.md` in a
 * folder under `.agents/spec/` (or `.agents/specs/`) that holds a `spec.md`, `README.md`, or `realization.md` of a project spec, and
 * `<name>.changes.md` beside a `<name>.spec.md`. A project document named `changes.md`, with no spec beside it, is not
 * one. `path` is relative to `root`; `has` says whether a root-relative path exists, the working tree by default, so a
 * path from history is judged against the files of its own revision.
 */
export function isRecordPath(
	root: string,
	path: string,
	has: (path: string) => boolean = (p) => existsSync(join(root, p)),
): boolean {
	const name = basename(path)
	if (!isRecordFile(name)) return false
	const dir = dirname(path)
	const at = (file: string): string => (dir === '.' ? file : `${dir.split('\\').join('/')}/${file}`)
	if (name === 'changes.md')
		return (
			/(^|\/)\.agents\/specs?(\/|$)/.test(dir.split('\\').join('/')) &&
			(has(at('spec.md')) || has(at('README.md')) || has(at('realization.md')))
		)
	return has(at(`${name.slice(0, -'.changes.md'.length)}.spec.md`))
}

/** Whether a path, relative to `cwd`, exists in the files of a revision, as `git cat-file -e` says. */
export const existsAtRevision =
	(cwd: string, rev: string) =>
	(path: string): boolean =>
		git(cwd, 'cat-file', '-e', `${rev}:./${path}`) !== undefined

/** The record file of a spec file (E1): `changes.md` beside a spec.md, README.md, or realization.md, `<name>.changes.md` beside `<name>.spec.md`. */
export function recordFileOf(file: string): string | undefined {
	const name = basename(file)
	if (isProjectSpecName(name) || name === 'realization.md') return join(dirname(file), 'changes.md')
	if (name.endsWith('.spec.md')) return join(dirname(file), `${name.slice(0, -'.spec.md'.length)}.changes.md`)
	return undefined
}

/** The spec file(s) a record file holds the entries of, for its opening line (E1). */
export function recordSource(rf: string): string {
	const name = basename(rf)
	return name === 'changes.md' ? 'README.md` and `realization.md' : `${name.slice(0, -'.changes.md'.length)}.spec.md`
}

/** The heading of the entry of a line with a state and no ID (E2): `## Section: <title of the nearest heading above it>`. */
export const sectionHeading = (title: string): string => `Section: ${title.trim()}`

export type EntryKind =
	| { kind: 'statement'; id: string }
	| { kind: 'use-case'; id: string }
	| { kind: 'section'; title: string }

/** What a `##` heading of a record file names (E2): a statement ID, a use case `UC<n>`, or `Section: <title>`. */
export function entryKind(heading: string): EntryKind {
	const key = heading.trim()
	const sec = /^Section:\s+(.+)$/.exec(key)
	if (sec) return { kind: 'section', title: sec[1] as string }
	if (/^UC\d+$/.test(key)) return { kind: 'use-case', id: key }
	return { kind: 'statement', id: key }
}

/** The `##` headings of a record file's text, in order (E2). */
export function entryHeadings(text: string): string[] {
	return read(text)
		.headings.filter((h) => h.level === 2)
		.map((h) => h.text.trim())
}

/** A path under an eval or a fixture folder, at any depth, as the pathspec of `migrationCommit` leaves them out (E3). */
const FIXTURE = /(^|\/)(evals|__fixtures__)\//

/**
 * The migration commit (E3): the first commit that holds the opt-in (parent R284), `<!-- ail 1.0 -->` before the first
 * heading or `metadata.ail: "1.0"` in the front matter, of a spec file the migration rewrites (`*.spec.md`, and the
 * Markdown files of `.agents/spec/`) in the spec set under `cwd`, eval and test fixtures excluded; undefined when the
 * spec set has none.
 */
export function migrationCommit(cwd: string): string | undefined {
	if (!git(cwd, 'rev-parse', '--show-toplevel')?.trim()) return undefined
	// The pathspecs and the paths below are relative to `cwd`, so only the spec set under it is read.
	const log = git(
		cwd,
		'log',
		'--reverse',
		'--format=%H',
		// a candidate filter: the comment line, or any `ail:` set to 1.0 in a front matter form; `optedIn` decides below
		`-G^(${escapeRe(OPT_IN)}|.*ail["']?:[ \t]*["']?${escapeRe(OPT_IN_VALUE)}.*)$`,
		'--',
		':(glob)**/*.spec.md',
		':(glob)**/.agents/spec/**/*.md',
		':(exclude,glob)**/evals/**',
		':(exclude,glob)**/__fixtures__/**',
	)
	for (const commit of (log ?? '').split('\n').filter(Boolean)) {
		const files = git(cwd, 'show', '--format=', '--name-only', '--relative', commit) ?? ''
		for (const f of files.split('\n').filter(Boolean)) {
			if (FIXTURE.test(f) || isRecordPath(cwd, f, existsAtRevision(cwd, commit))) continue
			if (!(f.endsWith('.spec.md') || /(^|\/)\.agents\/spec\//.test(f))) continue
			const text = git(cwd, 'show', `${commit}:./${f}`)
			if (text !== undefined && optedIn(read(text))) return commit
		}
	}
	return undefined
}

/** Whether a revision predates the migration commit (E3): the commit is not its ancestor or itself. */
export function predatesMigration(cwd: string, rev: string): { commit: string; predates: boolean } | undefined {
	const commit = migrationCommit(cwd)
	if (!commit) return undefined
	const top = git(cwd, 'rev-parse', '--show-toplevel')?.trim() as string
	const ancestor = git(top, 'merge-base', '--is-ancestor', commit, rev) !== undefined
	return { commit, predates: !ancestor }
}
