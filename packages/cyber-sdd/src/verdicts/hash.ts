// R196: each verdict row records the hashes of its inputs, and a row is stale when a recorded hash no longer matches.
// An input is a file, a folder, or one part of a Markdown file, named relative to the root. A file hashes by its bytes;
// a folder by the sorted `<relative path>:<file hash>` lines of every file under it (`.git` and `node_modules` left
// out); a part, `<file>.md#R7`, by the text of the statement `- **R7** ...` (or, until the specs are narrowed, the bare `- R7 ...`) with its indented lines but not its `ail`
// annotation, or of the section whose heading is, or ends in, `R7` (as `## R7` in a realization), so a row rests on its own
// criterion and its own collaboration, not on the whole spec. A path or part that does not exist hashes as `missing`, so a deleted input makes the row
// stale, and a created one does too.
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { isAnnotationLine } from '../spec/markdown.js'

const sha = (data: string | Buffer): string => createHash('sha256').update(data).digest('hex').slice(0, 12)

const SKIPPED = new Set(['.git', 'node_modules'])

function filesUnder(dir: string, prefix = ''): string[] {
	return readdirSync(dir, { withFileTypes: true })
		.filter((e) => !SKIPPED.has(e.name))
		.flatMap((e) => {
			const rel = prefix === '' ? e.name : `${prefix}/${e.name}`
			return e.isDirectory() ? filesUnder(join(dir, e.name), rel) : [rel]
		})
}

const normalize = (p: string): string => p.replace(/^\.\//, '').replace(/\/+$/, '')

const escapeRegExp = (id: string): string => id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * The lines of a statement (`- **R7** ...`, or the bare `- R7 ...`, and the lines indented under it, its `ail` annotation left out, E8) or of a
 * section (its heading to the next of its level).
 */
function part(text: string, id: string): string | undefined {
	const lines = text.split(/\r?\n/)
	const statement = new RegExp(`^- (?:\\*\\*${escapeRegExp(id)}\\*\\*|${escapeRegExp(id)})(?=[ (:])`)
	const at = lines.findIndex((l) => statement.test(l))
	if (at >= 0) {
		let end = at + 1
		while (end < lines.length && (lines[end] === '' || /^\s/.test(lines[end] as string))) end++
		while (end > at + 1 && lines[end - 1] === '') end--
		return lines
			.slice(at, end)
			.filter((l) => !isAnnotationLine(l))
			.join('\n')
	}
	const heading = new RegExp(`^(#{1,6}) (?:.*#)?${escapeRegExp(id)}\\s*$`)
	const h = lines.findIndex((l) => heading.test(l))
	if (h < 0) return undefined
	const level = (/^#+/.exec(lines[h] as string) as RegExpExecArray)[0].length
	let end = h + 1
	while (end < lines.length && !new RegExp(`^#{1,${level}} `).test(lines[end] as string)) end++
	return lines.slice(h, end).join('\n').trimEnd()
}

/** The hash of one input, or `missing`. */
export function hashInput(root: string, input: string): string {
	const hash = input.lastIndexOf('#')
	if (hash > 0 && /^[A-Za-z][\w-]*$/.test(input.slice(hash + 1))) {
		const file = join(root, normalize(input.slice(0, hash)))
		if (!existsSync(file) || statSync(file).isDirectory()) return 'missing'
		const found = part(readFileSync(file, 'utf8'), input.slice(hash + 1))
		return found === undefined ? 'missing' : sha(found)
	}
	const path = join(root, normalize(input))
	if (!existsSync(path)) return 'missing'
	if (!statSync(path).isDirectory()) return sha(readFileSync(path))
	const lines = filesUnder(path)
		.sort()
		.map((f) => `${f}:${sha(readFileSync(join(path, f)))}`)
	return sha(lines.join('\n'))
}

export type InputHash = { path: string; hash: string }

/** The hashes of the inputs now. A part keeps its `#<ID>` after the normalized path. */
export function hashInputs(root: string, inputs: readonly string[]): InputHash[] {
	return inputs.map((i) => {
		const at = i.lastIndexOf('#')
		const named =
			at > 0 && /^[A-Za-z][\w-]*$/.test(i.slice(at + 1)) ? `${normalize(i.slice(0, at))}${i.slice(at)}` : normalize(i)
		return { path: named, hash: hashInput(root, i) }
	})
}

/** The text a row records in its `Inputs` cell: `<path>@<hash>` entries separated by `; `. */
export function formatInputs(hashes: readonly InputHash[]): string {
	return hashes.map((h) => `${h.path}@${h.hash}`).join('; ')
}

/** Reads an `Inputs` cell back. An empty cell, `none`, or `-` reads as no hashes. Throws on a malformed entry. */
export function parseInputs(cell: string): InputHash[] {
	const text = cell.trim()
	if (text === '' || text === 'none' || text === '-') return []
	return text.split(';').map((entry) => {
		const e = entry.trim()
		const at = e.lastIndexOf('@')
		const hash = e.slice(at + 1)
		if (at <= 0 || !/^([0-9a-f]{12}|missing)$/.test(hash)) throw new Error(`malformed input hash: ${e}`)
		return { path: e.slice(0, at), hash }
	})
}

export type Staleness = { stale: boolean; unknown: boolean; changed: string[] }

// R176, R196: a row stands only while every recorded input still hashes as recorded. A row with no hashes, such
// as a commit-only row written before R196, cannot be checked: it is stale and unknown, so it reads `unevaluated`.
export function staleness(root: string, recorded: readonly InputHash[]): Staleness {
	if (recorded.length === 0) return { stale: true, unknown: true, changed: [] }
	const changed = recorded.filter((r) => hashInput(root, r.path) !== r.hash).map((r) => r.path)
	return { stale: changed.length > 0, unknown: false, changed }
}

/** The entries of a row that hold its criterion's own statement, `<spec file>#<ID>`. */
export const statementInputs = (recorded: readonly InputHash[], criterion: string): InputHash[] =>
	recorded.filter((r) => r.path.endsWith(`#${criterion}`))

/**
 * E11, E12: whether the criterion's own statement still reads as a row recorded it, whatever its other inputs did. An
 * older row that hashed its whole code spec shows only that nothing in it changed. `unknown` when the row cannot tell.
 */
export function statementChange(
	root: string,
	recorded: readonly InputHash[],
	criterion: string,
): 'same' | 'changed' | 'unknown' {
	const own = statementInputs(recorded, criterion)
	if (own.length > 0) {
		if (own.some((r) => r.hash === 'missing')) return 'unknown'
		return staleness(root, own).stale ? 'changed' : 'same'
	}
	const whole = recorded.filter((r) => r.path.endsWith('.spec.md'))
	return whole.length > 0 && !staleness(root, whole).stale ? 'same' : 'unknown'
}
