// What still refers to a deleted feature (leftovers.spec.md): the feature's name and its removed files, found in the
// project's specs, code, tests, documents, realizations, and verdict records. It reads files and edits nothing; what
// to do with a reference stays with the controller that holds it.

import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { join, posix } from 'node:path'
import { canRead } from '../spec/readable.js'
import { isRecordPath } from '../spec/record.js'
import { REGISTRY_FILE } from '../spec/registry.js'

export const KINDS = ['spec', 'code', 'test', 'document', 'realization', 'verdict'] as const
export type Kind = (typeof KINDS)[number]
type Match = 'citation' | 'folder' | 'file' | 'name'

type Leftover = { kind: Kind; match: Match; file: string; line: number; text: string }

export type Leftovers = {
	feature: string
	/** Paths that should be gone and are not: the feature's spec folder files and the removed files named. */
	stillExists: { kind: Kind; file: string }[]
	leftovers: Leftover[]
	count: number
	/** True when nothing remains. */
	clean: boolean
}

const MAX_BYTES = 1_000_000

/** E2: the kind of a file, by its name and place. */
export function kindOf(file: string): Kind {
	const base = posix.basename(file)
	if (base === 'realization.md') return 'realization'
	if (base === 'verdicts.md' || base.endsWith('.verdicts.md')) return 'verdict'
	if (
		/(^|\/)(evals|tests?|__tests__)\//.test(file) ||
		/\.(test|spec)\.[cm]?[jt]sx?$/.test(base) ||
		base.endsWith('.feature')
	)
		return 'test'
	if (base.endsWith('.spec.md') || /^\.agents\/specs?\//.test(file)) {
		return base.endsWith('.md') ? 'spec' : 'code'
	}
	return base.endsWith('.md') || base.endsWith('.mdx') ? 'document' : 'code'
}

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The files of a project git tracks or would track, relative to `root`. */
export function projectFiles(root: string): string[] {
	const out = execFileSync('git', ['-C', root, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
		encoding: 'utf8',
		maxBuffer: 64 * 1024 * 1024,
	})
	return [...new Set(out.split('\0').filter(Boolean))].filter((f) => canRead(join(root, f)))
}

/** E7, E9: what is not read. The registry keeps the retired IDs of a removed spec under its path, and only a command writes it. */
const skipped = (root: string, file: string): boolean =>
	file === REGISTRY_FILE ||
	file.endsWith(`/${REGISTRY_FILE}`) ||
	file.startsWith('.changeset/') ||
	/(^|\/)CHANGELOG\.md$/.test(file) ||
	/(^|\/)node_modules\//.test(file) ||
	isRecordPath(root, file)

const stem = (p: string): string => p.replace(/\.(?:[cm]?[jt]sx?|md|json|ya?ml)$/, '')

/** E4: whether a line holds the path of a removed file, written whole or as a relative link or import from `file`. */
function namesRemoved(line: string, file: string, gone: readonly string[]): boolean {
	if (gone.some((p) => line.includes(p))) return true
	const wanted = new Set(gone.map(stem))
	for (const m of line.matchAll(/\.{1,2}\/[\w./@-]+/g)) {
		const target = posix.join(posix.dirname(file), (m[0] as string).replace(/[.,;:]+$/, ''))
		if (wanted.has(stem(target))) return true
	}
	return false
}

/**
 * E1 to E8: the references left to the feature after its removal. A reference is a citation of the feature
 * (`name#R1`), the feature's spec folder, a removed file's path, or the bare name, the most specific one named for a
 * line. `removed` are the repository-relative paths the deletion removed.
 */
export function findLeftovers(
	root: string,
	feature: string,
	removed: readonly string[] = [],
	kinds: readonly Kind[] = KINDS,
): Leftovers {
	const folder = `.agents/spec/${feature}/`
	const gone = removed.map((p) => posix.normalize(p.replace(/\\/g, '/')).replace(/^\.\//, ''))
	const citation = new RegExp(`(?<![\\w-])${escapeRe(feature)}#R\\d+`)
	const name = new RegExp(`(?<![\\w-])${escapeRe(feature)}(?![\\w-])`)
	const stillExists: Leftovers['stillExists'] = []
	const leftovers: Leftover[] = []
	for (const file of projectFiles(root)) {
		const kind = kindOf(file)
		if (!kinds.includes(kind)) continue
		if (!existsSync(`${root}/${file}`)) continue // removed from the working tree, still listed by the index
		if (file.startsWith(folder) || gone.includes(file)) {
			stillExists.push({ kind, file })
			continue
		}
		if (skipped(root, file)) continue
		let text: string
		try {
			if (statSync(`${root}/${file}`).size > MAX_BYTES) continue
			text = readFileSync(`${root}/${file}`, 'utf8')
		} catch {
			continue
		}
		if (text.includes('\0')) continue
		for (const [i, line] of text.split(/\r?\n/).entries()) {
			const match: Match | undefined = citation.test(line)
				? 'citation'
				: line.includes(folder)
					? 'folder'
					: namesRemoved(line, file, gone)
						? 'file'
						: name.test(line)
							? 'name'
							: undefined
			if (match) leftovers.push({ kind, match, file, line: i + 1, text: line.trim().slice(0, 160) })
		}
	}
	return {
		feature,
		stillExists,
		leftovers,
		count: leftovers.length + stillExists.length,
		clean: leftovers.length + stillExists.length === 0,
	}
}
