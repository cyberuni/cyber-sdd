// The items of a statement's reference lists as the commands that rewrite them read them (spec-integrity R481, R482,
// R491, R518): an item of one qualifier as its members, a decision source with its labels, any other item as it is written.
// `statement-update.ts` and `statement-remove.ts` share it, so a list is read and written back one way.
import type { Entries } from './entries.js'
import { type Ctx, classify, type DeclaredKeys, type Member, member } from './reference.js'
import { labelsOf, SOURCE } from './refwrite.js'

export type Atom =
	/** An item of a list that names IDs: bare, or through a qualifier, as `ctl#{E60, E61}`. */
	| { kind: 'ids'; raw: string; q: string; members: string[]; touched: boolean }
	/** A `sdd.decided-by` source with its labels. */
	| { kind: 'source'; raw: string; source: string; labels: string[]; touched: boolean }
	/** Any other item: a key alone, a URL, a commit, a wildcard, an item that names no statement. */
	| { kind: 'opaque'; raw: string }

const written = (m: Member): string => ('id' in m ? m.id : 'first' in m ? `${m.first}..${m.last}` : m.bad)
export const isRange = (m: string): boolean => m.includes('..')
export const itemOf = (q: string, m: string): string => (q === '' ? m : isRange(m) ? `${q}#{${m}}` : `${q}#${m}`)

/** The item as it is written back: the members of a qualifier as one braced group, one alone without braces unless it is a range (R481, R482). */
export const render = (a: Atom): string => {
	if (a.kind === 'opaque') return a.raw
	if (!a.touched) return a.raw
	if (a.kind === 'source')
		return a.labels.length === 0
			? a.source
			: `${a.source} ${a.labels.length === 1 ? a.labels[0] : `{${a.labels.join(', ')}}`}`
	return a.members.length === 1 && !isRange(a.members[0] as string)
		? itemOf(a.q, a.members[0] as string)
		: a.q === ''
			? (a.members[0] as string)
			: `${a.q}#{${a.members.join(', ')}}`
}

/** An item written as `q`'s: into the first braced group in the list that names `q`, at its end, else as an item of its own at the list's end (R482); a bare item is always its own. */
export function placeInGroup(atoms: Atom[], q: string, member: string): void {
	const group = q === '' ? undefined : atoms.find((b) => b.kind === 'ids' && b.q === q)
	if (group?.kind === 'ids') {
		group.members.push(member)
		group.touched = true
	} else atoms.push({ kind: 'ids', raw: '', q, members: [member], touched: true })
}

/** The members of an item that names IDs as they are written: a hyphen range as `R1-R5`, which the atom reads as its `..` form. */
export function writtenMembers(a: Extract<Atom, { kind: 'ids' }>): string[] {
	const raw = a.raw.trim()
	const frag = a.q === '' ? raw : raw.slice(raw.indexOf('#') + 1).trim()
	const inner = frag.startsWith('{') && frag.endsWith('}') ? frag.slice(1, -1) : frag
	const out = inner
		.split(',')
		.map((m) => m.trim())
		.filter((m) => m !== '')
	return out.length === a.members.length ? out : a.members
}

/** The keys a file declares, by record. */
export const declaredOf = (e: Entries): DeclaredKeys => ({
	implements: new Set(e.implements.keys()),
	imports: new Set(e.imports.keys()),
	sources: new Set(e.sources.keys()),
})

/** An item of a list read as an atom, against the keys of the file that carries it. */
export function atomOf(list: Ctx, raw: string, declared: DeclaredKeys): Atom {
	if (list === 'decided-by') {
		const s = SOURCE.exec(raw.trim())
		if (
			s &&
			((s[1] as string).startsWith('Council ') || declared.sources.has((s[1] as string).split('#')[0] as string))
		)
			return { kind: 'source', raw, source: s[1] as string, labels: s[2] ? labelsOf(s[2]) : [], touched: false }
	}
	const c = classify(raw, list, declared)
	if (c.kind === 'id' && !/\*$/.test(raw.trim())) {
		const m = member(raw)
		if (!('bad' in m)) return { kind: 'ids', raw, q: '', members: [written(m)], touched: false }
	}
	if ((c.kind === 'keyed' || (c.kind === 'path' && c.fragment !== undefined)) && !('bad' in (c.fragment as object))) {
		const f = c.fragment as { members: Member[] }
		const members = f.members.map(written)
		if (f.members.every((m) => !('bad' in m)))
			return { kind: 'ids', raw, q: c.kind === 'keyed' ? c.key : c.path, members, touched: false }
	}
	return { kind: 'opaque', raw }
}
