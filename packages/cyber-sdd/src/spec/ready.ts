// Spec readiness (ready.spec.md, parent K14, R238): the deterministic check a spec passes before any code is
// built from it. It runs the folder check with --ready and keeps the findings in the sections the change touched, and every open
// question, a pending conflict with a settled statement among them, whatever the sections. It judges nothing: the checks
// that take judgment (V7, V8, V12) are graded by the spec judge (parent R247), and readiness reads that judge's recorded
// pass in the readiness row (src/verdicts/read.ts), not here.
import { readFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import { removalMark } from './entries.js'
import { ASSUMED, checkFolder, KEPT_OPEN, type Options } from './folder-check.js'
import { type Doc, read, section, specFile } from './markdown.js'
import { loadRegistry } from './registry.js'
import { packageRootOf } from './resolve.js'
import { FIELDS, isSettled, isStatementStart, parseAt, statementSpan } from './statement.js'

interface Reason {
	check: string
	line?: number
	message: string
}

export interface Readiness {
	file: string
	/** The sections the check was scoped to, or `all`. */
	sections: string[] | 'all'
	ready: boolean
	/** The statements graded: the ones the change added or reworded, or `all`. */
	statements: string[] | 'all'
	/** Each failing finding that counts, by its check (E1 to E4, E13, E14). */
	reasons: Reason[]
	/** The findings on other text than the statements graded, which are reported and do not hold the change (E13, E14). */
	older: Reason[]
	/** The open questions the Council keeps open, which do not count (E5). */
	keptOpen: string[]
	/** The open questions that only ask to confirm an assumed statement, which do not count (E8). */
	assumed: string[]
}

/** The checks that need judgment or a condition readiness does not give: this script never runs them (E6); the spec judge's recorded pass stands for V7, V8, and V12 (E9). */
const NOT_READ = new Set(['V7', 'V8', 'V10', 'V11', 'V12'])

/** The check name of a reason that a statement is marked to be removed (E10). */
const REMOVING = 'removing'

/** The lines of each statement named, a use case's ID standing for its whole section (E13). */
function spansOf(doc: Doc, names: string[]) {
	return names.map((given) => {
		// `UC1 Success` is that field's lines in UC1, the lines nested under it included.
		const [, useCase, field] = new RegExp(`^(UC\\d+) (${FIELDS.join('|')})$`).exec(given) ?? []
		const name = useCase ?? given
		for (let i = 0; i < doc.lines.length; i++) {
			if (doc.skip[i]) continue
			const line = doc.lines[i] as string
			const heading = /^(#+)\s+\**(UC\d+)\b/.exec(line)
			if (heading?.[2] === name) {
				let to = i + 1
				const next = new RegExp(`^#{1,${(heading[1] as string).length}}\\s`)
				while (to < doc.lines.length && (doc.skip[to] || !next.test(doc.lines[to] as string))) to++
				if (field === undefined) return { from: i + 1, to }
				const at = doc.lines.findIndex(
					(l, k) => k > i && k < to && !doc.skip[k] && new RegExp(`^[-*+] \\**${field}\\b`).test(l),
				)
				if (at < 0) break
				let end = at + 1
				while (end < to && !/^(?:[-*+] |#)/.test(doc.lines[end] as string)) end++
				return { from: at + 1, to: end }
			}
			// By its line's ID, so a statement whose form is broken is still the one named.
			const item = /^\s*-\s+(?:\*\*)?([A-Z]+\d+(?:\.\d+)?)(?:\*\*)?(?=[\s(:]|$)/.exec(line)
			if (item?.[1] === name) return { from: i + 1, to: statementSpan(doc, i).end }
		}
		throw new Error(`the spec has no statement ${given}`)
	})
}

/** E14: an open question holds the change when it names a statement graded or none at all, or says it is a conflict
    and names a settled one (parent K14). A question that only mentions settled text is reported. */
function questionCounts(doc: Doc, line: number, graded: string[]): boolean {
	let text = doc.lines[line - 1] ?? ''
	for (let k = line; k < doc.lines.length && /^\s+\S/.test(doc.lines[k] as string); k++) text += ` ${doc.lines[k]}`
	const named = [...text.replace(/^\s*-\s+\**Q\d+\**/, '').matchAll(/\b(?:UC|[A-PR-Z])\d+(?:\.\d+)?\b/g)].map(
		(m) => m[0],
	)
	if (named.length === 0 || named.some((id) => graded.includes(id))) return true
	if (!/\bconflict/i.test(text)) return false
	return doc.lines.some((_l, i) => {
		if (doc.skip[i] || !isStatementStart(doc, i)) return false
		const p = parseAt(doc, i)
		return p.ok && p.id !== undefined && named.includes(p.id) && isSettled(p.state)
	})
}

/** UC1: whether the spec is ready, for the statements the change added or reworded, the sections it touched, or the whole spec. */
export function readiness(
	path: string,
	opts: { sections?: string[]; statements?: string[]; kind?: Options['kind'] } = {},
): Readiness {
	const file = specFile(path)
	if (!file) throw new Error(`no spec at ${path}`)
	const doc = read(readFileSync(file, 'utf8'))
	const scoped = opts.sections !== undefined && opts.sections.length > 0
	const ranges = (opts.sections ?? []).map((title) => {
		const r = section(doc, title)
		if (!r) throw new Error(`the spec has no section ${title}`)
		return r
	})
	// E3: a finding counts when the whole spec is read, when it names no line, or when its line is in a touched section.
	const graded = opts.statements !== undefined && opts.statements.length > 0 ? opts.statements : undefined
	// E13: with the statements named, a finding counts only on their lines, or when it names no line.
	const spans = graded ? spansOf(doc, graded) : ranges
	const narrowed = graded !== undefined || scoped
	const inScope = (line: number | undefined) =>
		!narrowed || line === undefined || spans.some((r) => line >= r.from && line <= r.to)
	const older: Reason[] = []
	const result = checkFolder(file, { kind: opts.kind, ready: true })
	const reasons: Reason[] = []
	let keptOpen: string[] = []
	let assumed: string[] = []
	for (const c of result.checks) {
		if (c.id === 'V9' && c.note)
			for (const part of c.note.split('; ')) {
				if (part.startsWith(KEPT_OPEN)) keptOpen = part.slice(KEPT_OPEN.length).split(', ')
				if (part.startsWith(ASSUMED)) assumed = part.slice(ASSUMED.length).split(', ')
			}
		if (NOT_READ.has(c.id) || c.status !== 'fail') continue
		// E4: an open question counts whatever sections the change touched.
		for (const f of c.findings) {
			const reason = { check: c.id, ...(f.line === undefined ? {} : { line: f.line }), message: f.message }
			const counts =
				c.id === 'V9'
					? graded === undefined || f.line === undefined || questionCounts(doc, f.line, graded)
					: inScope(f.line)
			if (counts) reasons.push(reason)
			else if (graded) older.push(reason)
		}
	}
	// E10 (spec-integrity R411): a statement marked to be removed (`sdd.removing`) holds the spec not ready, wherever it is.
	const marked = new Set<string>()
	doc.lines.forEach((_line, i) => {
		if (doc.skip[i] || !isStatementStart(doc, i)) return
		const p = parseAt(doc, i)
		if (p.ok && p.removing !== undefined && p.id !== undefined) marked.add(p.id)
		if (p.ok && p.removing !== undefined)
			reasons.push({
				check: REMOVING,
				line: i + 1,
				message: `${p.id ?? p.field ?? 'the line'} is marked to be removed (sdd.removing: ${p.removing})`,
			})
	})
	// E12 (spec-integrity R411): a mark the registry alone holds, as for a statement a hand edit removed while cited (R405).
	const root = packageRootOf(resolve(file))
	const loaded = loadRegistry(root)
	const held =
		loaded.state === 'ok' ? loaded.registry.files[relative(root, resolve(file)).split(sep).join('/')] : undefined
	for (const [id, s] of Object.entries(held?.statements ?? {}))
		if (s.removing !== undefined && !marked.has(id))
			reasons.push({ check: REMOVING, message: `${id} is marked to be removed in the registry` })
	// E11 (spec-integrity R496): a spec file marked to be removed (`metadata.sdd.removing`) is not ready, and the reason names its mark.
	const fileMark = removalMark(doc.front)
	if (fileMark !== undefined)
		reasons.push({
			check: REMOVING,
			line: doc.lines.findIndex((l) => /^\s+removing\s*:/.test(l)) + 1 || undefined,
			message: `the spec file is marked to be removed (metadata.sdd.removing: ${fileMark})`,
		})
	return {
		file,
		sections: scoped ? (opts.sections as string[]) : 'all',
		statements: graded ?? 'all',
		ready: reasons.length === 0,
		reasons,
		older,
		keptOpen,
		assumed,
	}
}
