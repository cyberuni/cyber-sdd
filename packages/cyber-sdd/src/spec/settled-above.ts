// The settled statements that an unsettled one rests on: what it is taken from, and what that is taken from, up to the first
// settled one on each path. What lies above a settled statement is the Council's to keep in step with it.
import { resolve } from 'node:path'
import { readEntries } from './entries.js'
import { atomOf, declaredOf, itemOf } from './list-items.js'
import type { Reading } from './reading.js'
import { expandRange, member } from './reference.js'
import { isSettled, type Parsed, parseAt } from './statement.js'

export interface Above {
	/** `<file>#<ID>`, the file relative to the project. */
	address: string
	state: string
	text: string
	/** The unsettled statements between the two, the nearest first. */
	through: string[]
}

const ID = String.raw`(?:UC\d+(?:\.\d+)*|[A-Z]{1,3}\d+)`
const NAMED = new RegExp(String.raw`(?<![\w#./-])(${ID})(?:\.\.(${ID}))?(?![\w.]*\w)`, 'g')
/** How many are shown at a time: more would be skipped, not read. */
const AT_ONCE = 3

type Held = Extract<Parsed, { ok: true }>

function parsedAt(reading: Reading, address: string): { file: string; held: Held } | undefined {
	const cut = address.lastIndexOf('#')
	const file = resolve(address.slice(0, cut))
	if (!reading.defined.has(reading.shown(file))) return undefined
	const line = reading.statements(file).find((s) => s.id === address.slice(cut + 1))?.line
	const held = line === undefined ? undefined : parseAt(reading.doc(file), line - 1)
	return held?.ok ? { file, held } : undefined
}

function sourcesOf(reading: Reading, file: string, items: readonly string[]): string[] {
	const declared = declaredOf(readEntries(reading.doc(file).front))
	return items.flatMap((raw) => {
		const atom = atomOf('from', raw, declared)
		if (atom.kind !== 'ids') return []
		return atom.members.flatMap((m) => {
			const [name] = reading.ctx.resolver.names(itemOf(atom.q, m), file, 'from')
			if (!name) return []
			const at = member(m)
			const ids = 'first' in at ? expandRange(at.first, at.last) : 'id' in at ? [at.id] : []
			return Array.isArray(ids) ? ids.map((id) => `${resolve(name.file)}#${id}`) : []
		})
	})
}

/**
 * What a statement rests on: its sources, or, with none, what its text names, as a use case's variant that only names its
 * criterion.
 */
function restsOn(reading: Reading, file: string, from: readonly string[], text: string): string[] {
	const sources = sourcesOf(reading, file, from)
	if (sources.length > 0) return sources
	return [...text.matchAll(NAMED)].flatMap(([, first = '', last]) => {
		const ids = last === undefined ? [first] : expandRange(first, last)
		return Array.isArray(ids) ? ids.map((id) => `${file}#${id}`) : []
	})
}

/** Every settled statement reached, each once, the nearest first. `from` holds the sources the same change adds too. */
export function settledAbove(
	reading: Reading,
	file: string,
	own: { from: readonly string[]; text: string },
	id?: string,
): Above[] {
	const shown = (address: string) => {
		const cut = address.lastIndexOf('#')
		return `${reading.shown(address.slice(0, cut))}${address.slice(cut)}`
	}
	const seen = new Set([`${file}#${id}`])
	const found: Above[] = []
	let level = restsOn(reading, file, own.from, own.text).map((address) => ({ address, through: [] as string[] }))
	while (level.length > 0) {
		const next: typeof level = []
		for (const { address, through } of level) {
			if (seen.has(address)) continue
			seen.add(address)
			const at = parsedAt(reading, address)
			if (!at) continue
			if (isSettled(at.held.state)) {
				found.push({ address: shown(address), state: at.held.state, text: at.held.text.replace(/\s+/g, ' '), through })
				continue
			}
			for (const up of restsOn(reading, at.file, at.held.from, at.held.text))
				next.push({ address: up, through: [...through, shown(address)] })
		}
		level = next
	}
	return found
}

/** What to read before the words of `address` change, a few at a time, or undefined when the caller has answered for all. */
export function unread(address: string, above: readonly Above[], stillTrue: readonly string[]): string | undefined {
	const left = above.filter((a) => !stillTrue.includes(a.address))
	if (left.length === 0) return undefined
	const now = left.slice(0, AT_ONCE)
	const lines = now.map(
		({ address: at, state, text, through }) =>
			`${at} (${state}${through.length > 0 ? `, through ${through.join(' and ')}` : ''}): ${text}`,
	)
	const flags = [...above.filter((a) => stillTrue.includes(a.address)), ...now].map(
		(a) => `--still-true '${a.address}'`,
	)
	const more = left.length - now.length
	return `${address} rests on what the Council decided, so nothing was written. Read each in full: ${lines.join(' | ')} || When the new words say what the code now does: does the code still do all that each one says? When they do not: do they agree with each one? If yes, give the change again with ${flags.join(' ')}, or in a --batch file with these addresses in its stillTrue${more > 0 ? `; it then shows the next of ${more} more` : ''}. If no, and only the new words are at fault, choose others. Else that settled statement is contradicted: leave it, this one, and those between them as they are, and ask the Council about the settled one`
}
