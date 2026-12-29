// How a command rewrites the items of one citing statement's reference lists (spec-integrity R282, R436, R465, R472): the
// statement's lists read as atoms, each changed by the command's own rule, the annotation written back under the
// statement, and the result checked to read as the same statement. `spec-entry.ts` (a re-keyed entry) and `spec-move.ts`
// (a moved file) share it, so a list is rewritten the one way.

import { annotationOf } from './citers.js'
import { readEntries } from './entries.js'
import { type Atom, atomOf, declaredOf, render } from './list-items.js'
import { read } from './markdown.js'
import type { Reading } from './reading.js'
import type { Ctx } from './reference.js'
import { parseStatement, statementSpan, writeAnnotation } from './statement.js'

/** One item a command rewrote, with the list it sits in, as written before and after. */
export interface CiteChange {
	list: `sdd.${Ctx}`
	from: string
	to: string
}

/**
 * Rewrites the lists of the statement or line at `index` of `abs`, in `lines` (the file's lines, which may have moved by
 * `delta` since `reading` read them): `edit` is given the atoms of each list and returns the atoms to write back with
 * what it changed, or nothing when it changed none. Nothing is written when no list changes. `where` opens a refusal's
 * message.
 */
export function rewriteLists<C extends CiteChange>(
	reading: Reading,
	abs: string,
	index: number,
	lines: string[],
	delta: number,
	where: string,
	edit: (list: Ctx, atoms: Atom[]) => { atoms: Atom[]; changes: C[] } | undefined,
): { ok: true; changes: C[] } | { ok: false; message: string } {
	const at = annotationOf(reading, abs, index)
	if (!at.ok) return { ok: false, message: `${where} ${at.message}` }
	const p = at.parsed
	const declared = declaredOf(readEntries(reading.doc(abs).front))
	const out = { from: p.from, serves: p.serves, 'decided-by': p.decidedBy }
	const changes: C[] = []
	for (const list of ['from', 'serves', 'decided-by'] as const) {
		const done = edit(
			list,
			out[list].map((raw) => atomOf(list, raw, declared)),
		)
		if (!done || done.changes.length === 0) continue
		out[list] = done.atoms.map(render)
		changes.push(...done.changes)
	}
	if (changes.length === 0) return { ok: true, changes }
	let annotation: string
	try {
		annotation = writeAnnotation({
			from: out.from,
			decidedBy: out['decided-by'],
			serves: out.serves,
			...(p.why !== undefined ? { why: p.why } : {}),
			...(p.removing !== undefined ? { removing: p.removing } : {}),
			...(p.language !== undefined ? { language: p.language } : {}),
		})
	} catch (e) {
		return { ok: false, message: `${where}: ${e instanceof Error ? e.message : String(e)}` }
	}
	// The statement is read whole, with the lines its text wraps onto (statement.spec.md E12), so one whose words open on the next line is no refusal.
	const span = statementSpan(read(lines.join('\n')), index + delta)
	const check = parseStatement(span.text, annotation, span.state?.line)
	if (!check.ok) return { ok: false, message: `${where}: ${check.message}` }
	const own = reading.doc(abs).lines[at.annotation] as string
	lines[at.annotation + delta] = `${own.match(/^\s*/)?.[0] ?? ''}${annotation}`
	return { ok: true, changes }
}

/**
 * Rewrites the items of the statement or line at `index` of `abs`, in `lines`: `edit` is given each atom and changes it,
 * returning whether it did. Nothing is written when no item changes. `where` opens a refusal's message.
 */
export function rewriteCite(
	reading: Reading,
	abs: string,
	index: number,
	lines: string[],
	delta: number,
	where: string,
	edit: (list: Ctx, atom: Atom) => boolean,
): { ok: true; changes: CiteChange[] } | { ok: false; message: string } {
	return rewriteLists<CiteChange>(reading, abs, index, lines, delta, where, (list, atoms) => {
		const changes: CiteChange[] = []
		for (const a of atoms) {
			const was = a.raw.trim()
			if (!edit(list, a)) continue
			if (a.kind !== 'opaque') a.touched = true
			changes.push({ list: `sdd.${list}`, from: was, to: render(a) })
		}
		return { atoms, changes }
	})
}
