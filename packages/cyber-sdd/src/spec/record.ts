// The record of a spec (record.spec.md, parent R292): where its record file is and how its entries are headed. The
// validation, the changes classifier, the leftovers sweep, the call-shape check, and the conservative check use it, so none
// of them spells these out again.
import { existsSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { git, isProjectSpecName, read } from './markdown.js'

/** A record file by its name (E1): `changes.md`, or `<name>.changes.md`. */
export const isRecordFile = (name: string): boolean => name === 'changes.md' || name.endsWith('.changes.md')

/**
 * Whether a file is a record file by where it sits (E4, cyber-sdd#289 F87), not by its name alone: `changes.md` in a
 * folder under `.agents/spec/` (or `.agents/specs/`) that holds a `spec.md`, `README.md`, or `realization.md` of a spec, and
 * `<name>.changes.md` beside a `<name>.spec.md`, and in such a folder `architecture.changes.md` beside an `architecture.md`.
 * A project document named `changes.md`, with no spec beside it, is not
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
	const inSpecs = /(^|\/)\.agents\/specs?(\/|$)/.test(dir.split('\\').join('/'))
	if (name === 'changes.md') return inSpecs && (has(at('spec.md')) || has(at('README.md')) || has(at('realization.md')))
	if (inSpecs && name === 'architecture.changes.md' && has(at('architecture.md'))) return true
	return has(at(`${name.slice(0, -'.changes.md'.length)}.spec.md`))
}

/** Whether a path, relative to `cwd`, exists in the files of a revision, as `git cat-file -e` says. */
export const existsAtRevision =
	(cwd: string, rev: string) =>
	(path: string): boolean =>
		git(cwd, 'cat-file', '-e', `${rev}:./${path}`) !== undefined

/**
 * The record file of a spec file (E1): `changes.md` beside a spec.md, README.md, or realization.md, `<name>.changes.md`
 * beside `<name>.spec.md`, and `architecture.changes.md` beside an architecture.md.
 */
export function recordFileOf(file: string): string | undefined {
	const name = basename(file)
	if (isProjectSpecName(name) || name === 'realization.md') return join(dirname(file), 'changes.md')
	if (name.endsWith('.spec.md')) return join(dirname(file), `${name.slice(0, -'.spec.md'.length)}.changes.md`)
	if (name === 'architecture.md') return join(dirname(file), 'architecture.changes.md')
	return undefined
}

/** The spec file(s) a record file holds the entries of, for its opening line (E1). */
export function recordSource(rf: string): string {
	const name = basename(rf)
	if (name === 'architecture.changes.md') return 'architecture.md'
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
