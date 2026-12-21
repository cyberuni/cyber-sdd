// The pass of the migration to the bold form (migrate.spec.md E40 to E43, parent R283, R199): a statement line
// `- <ID> (<state>) <text>` becomes `- **<ID>** (<state>) <text>`, a use case heading and an edge line the same, and an
// annotation loses its `id` key; with `labels`, a bare label that opens a list item or a heading of an opted-in file
// outside the spec set is written bold too (spec-integrity R546). It changes the form and nothing else, so a second run
// changes nothing, and it writes through the write step as the migration does (R320, R345).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join, relative, resolve } from 'node:path'
import { SKIPPED } from './files.js'
import { ID, isAnnotationComment, read } from './markdown.js'
import { isRecordFile } from './record.js'
import { specFiles } from './resolve.js'
import { dropId, isState, optedIn } from './statement.js'
import { type Edit, WriteFailure, writeEdits } from './write.js'

export interface BoldOptions {
	/** Writes nothing, and tells what would be written (E41). */
	dryRun?: boolean
	/** Also writes the bare labels of the opted-in files outside the spec set (E42). */
	labels?: boolean
	/** For a test of a failure partway: write files through this, which may throw. */
	write?: (path: string, text: string) => void
}

export interface BoldMigration {
	root: string
	/** Whether files were written: never on a dry run. */
	written: boolean
	/** The files that were, or on a dry run would be, written, relative to the root. */
	changed: string[]
	files: number
	/** The statement lines whose ID was written in bold. */
	statements: number
	/** The use case headings whose ID was written in bold. */
	headings: number
	/** The annotations that lost their `id` key. */
	annotations: number
	/** The labels of the files outside the spec set that were written in bold. */
	labels: number
	/** What the write step refused, when it did (E43): nothing was written then. */
	refused: { file: string; line?: number; reason: string }[]
}

const STATE = /^\((\w+)\)/
const LIST = new RegExp(`^(\\s*(?:[-*+]|\\d+\\.)\\s+)(${ID})(?= \\()(.*)$`)
const HEADING = /^(#{1,6}\s+)(UC\d+)(?= \()(.*)$/
const LABEL_AT = new RegExp(`^(\\s*(?:[-*+]|\\d+\\.)\\s+|#{1,6}\\s+)(?:\`(${ID})\`|(${ID}))(?=$|[ .:)|—])(.*)$`)

/** The text with its statement lines, headings, and annotations written in the bold form, and what it changed. */
function boldText(text: string): { text: string; statements: number; headings: number; annotations: number } {
	const doc = read(text)
	let statements = 0
	let headings = 0
	let annotations = 0
	const lines = doc.lines.map((line, i) => {
		if (doc.skip[i]) return line
		if (isAnnotationComment(line)) {
			const out = dropId(line.trim())
			if (out === line.trim()) return line
			annotations++
			return `${/^\s*/.exec(line)?.[0] ?? ''}${out}`
		}
		const m = LIST.exec(line) ?? HEADING.exec(line)
		if (m && isState(STATE.exec((m[3] as string).trim())?.[1] ?? '')) {
			if (m[1]?.startsWith('#')) headings++
			else statements++
			return `${m[1]}**${m[2]}**${m[3]}`
		}
		return line
	})
	return { text: lines.join('\n'), statements, headings, annotations }
}

/** The text with the bare and backticked labels that open its list items and headings written bold, and how many. */
function boldLabels(text: string): { text: string; labels: number } {
	const doc = read(text)
	let labels = 0
	// A group heading `### UC18` under `## Criteria` cites the use case and declares nothing (R546).
	let section = ''
	const lines = doc.lines.map((line, i) => {
		if (doc.skip[i]) return line
		const h = /^(#+)\s+(.*)$/.exec(line)
		if (h && (h[1] as string).length === 2) section = (h[2] as string).trim().toLowerCase()
		const m = LABEL_AT.exec(line)
		if (!m) return line
		const label = (m[2] ?? m[3]) as string
		if (
			(m[1] as string).startsWith('#') &&
			section === 'criteria' &&
			(m[4] as string).trim() === '' &&
			m[3] !== undefined
		)
			return line
		labels++
		return `${m[1]}**${label}**${m[4]}`
	})
	return { text: lines.join('\n'), labels }
}

/** The opted-in Markdown files outside the spec set, the evals, the record files, and the agent skills (E42). */
function labelFiles(root: string, inSpecs: Set<string>): string[] {
	const out: string[] = []
	const walk = (dir: string) => {
		for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
			if (SKIPPED.has(e.name) || e.name === 'evals' || e.name === '.claude') continue
			const p = join(dir, e.name)
			if (e.isDirectory()) walk(p)
			else if (
				e.name.endsWith('.md') &&
				e.name !== 'SKILL.md' &&
				!isRecordFile(e.name) &&
				!e.name.endsWith('verdicts.md') &&
				!inSpecs.has(p) &&
				!statSync(p).isSymbolicLink()
			)
				out.push(p)
		}
	}
	walk(root)
	return out.filter((p) => optedIn(read(readFileSync(p, 'utf8'))))
}

export function migrateBold(rootPath: string, opts: BoldOptions = {}): BoldMigration {
	const root = resolve(rootPath)
	const result: BoldMigration = {
		root,
		written: false,
		changed: [],
		files: 0,
		statements: 0,
		headings: 0,
		annotations: 0,
		labels: 0,
		refused: [],
	}
	if (!existsSync(root) || !statSync(root).isDirectory()) return result
	const specs = specFiles(root).filter((f) => !/(^|[\\/])evals([\\/]|$)/.test(relative(root, f)))
	const edits: Edit[] = []
	for (const file of specs) {
		const before = readFileSync(file, 'utf8')
		const done = boldText(before)
		if (done.text === before) continue
		result.statements += done.statements
		result.headings += done.headings
		result.annotations += done.annotations
		edits.push({ path: file, before, after: done.text })
	}
	if (opts.labels) {
		for (const file of labelFiles(root, new Set(specFiles(root)))) {
			const before = readFileSync(file, 'utf8')
			const done = boldLabels(before)
			if (done.text === before) continue
			result.labels += done.labels
			edits.push({ path: file, before, after: done.text })
		}
	}
	result.changed = edits.map((e) => relative(root, e.path))
	result.files = edits.length
	if (opts.dryRun || edits.length === 0) return result
	try {
		const done = writeEdits(root, edits, { ...(opts.write ? { write: opts.write } : {}), restore: true })
		if (!done.written) {
			for (const p of done.problems)
				result.refused.push({ file: p.file, ...(p.line ? { line: p.line } : {}), reason: p.message })
			if (done.problems.length === 0) result.refused.push({ file: basename(root), reason: done.message })
			return result
		}
	} catch (e) {
		if (!(e instanceof WriteFailure)) throw e
		throw new Error(
			e.stuck.length === 0
				? `the pass failed partway, and every file is restored: ${e.failed}`
				: `the pass failed partway (${e.failed}), and these files could not be restored: ${e.stuck.join('; ')}`,
		)
	}
	result.written = true
	return result
}
