// Selects, from the realizations, the tests a project criterion involves (parent spec R192), and answers the reverse:
// which project criteria a change touches (code-controller.spec.md E66, E77). Pure over parsed realizations; the CLI reads
// the files.
import { posix } from 'node:path'
import type { Collaboration, Edge, EdgeTests } from './parse.js'
import { specDir } from './read.js'

export class SelectError extends Error {}

export type Ref = { feature: string; criterion: string; key: string }

const FULL = /^([a-z][a-z0-9-]*)#(R\d+(?:,R\d+)*)$/
const BARE = /^R\d+(?:,R\d+)*$/

/**
 * Reads project-criterion references: `implement#R1,R2` (R195). A token written as the Ask is, `implement#R1, R2?`, reaches
 * the CLI as `implement#R1,` and `R2?`: a trailing `,` or `?` is dropped, and a bare `R2` belongs to the feature before it.
 */
export function parseRefs(tokens: readonly string[]): Ref[] {
	const refs: Ref[] = []
	let feature: string | undefined
	for (const raw of tokens) {
		const token = raw.replace(/[,?]+$/, '')
		const full = FULL.exec(token)
		let ids: string[]
		if (full) {
			feature = full[1]
			ids = (full[2] as string).split(',')
		} else if (BARE.test(token) && feature !== undefined) {
			ids = token.split(',')
		} else {
			throw new SelectError(`not a project-criterion reference (implement#R1,R2): ${raw}`)
		}
		for (const criterion of ids) {
			const key = `${feature}#${criterion}`
			if (!refs.some((r) => r.key === key)) refs.push({ feature: feature as string, criterion, key })
		}
	}
	if (refs.length === 0) throw new SelectError('no project-criterion reference given')
	return refs
}

export type TestRef = { owner: string; kind: EdgeTests['kind']; id: string; edges: string[] }

export type Selection = {
	ref: string
	/** False when the feature has no realization, or the realization has no section for the criterion (E68). */
	traced: boolean
	edges: Edge[]
	tests: TestRef[]
}

/** `realizations` holds a feature's parsed collaborations, or no entry when the feature has no realization.md. */
export type Realizations = ReadonlyMap<string, readonly Collaboration[]>

function collectTests(edges: readonly Edge[]): TestRef[] {
	const tests: TestRef[] = []
	for (const edge of edges) {
		if (!edge.tests) continue
		for (const id of edge.tests.ids) {
			const found = tests.find((t) => t.owner === edge.tests?.owner && t.kind === edge.tests.kind && t.id === id)
			if (found) found.edges.push(edge.id)
			else tests.push({ owner: edge.tests.owner, kind: edge.tests.kind, id, edges: [edge.id] })
		}
	}
	return tests
}

/** E66: for each reference, its edges and the tests those edges carry, in the order the realization lists them. */
export function selectCriteria(realizations: Realizations, refs: readonly Ref[]): Selection[] {
	return refs.map((ref) => {
		const section = realizations.get(ref.feature)?.find((c) => c.key === ref.key)
		const edges = section ? [...section.edges] : []
		return { ref: ref.key, traced: section !== undefined, edges, tests: collectTests(edges) }
	})
}

/** The tests of all selections without repeats, for the run that decides them. */
export function involvedTests(selections: readonly Selection[]): Omit<TestRef, 'edges'>[] {
	const seen = new Set<string>()
	const out: Omit<TestRef, 'edges'>[] = []
	for (const t of selections.flatMap((s) => s.tests)) {
		const k = `${t.owner}/${t.kind}/${t.id}`
		if (seen.has(k)) continue
		seen.add(k)
		out.push({ owner: t.owner, kind: t.kind, id: t.id })
	}
	return out
}

const inside = (file: string, root: string): boolean => file === root || file.startsWith(`${root}/`)

const normalize = (p: string): string => posix.normalize(p.replace(/\\/g, '/')).replace(/^\.\//, '').replace(/\/+$/, '')

/**
 * The paths an edge stands on, relative to the root (E77): for a called script, the script's path; for a called
 * piece, the folder of the file its cite links to. The file of an integration test and each file a source names
 * (an item of `sdd.from` that opens with a path, as `src/verdicts/verdicts.ts`, or is a key of the realization's `implements:`
 * or `imports:`, as `legacy` or `legacy#R5`) are added.
 */
export function footprint(feature: string, edge: Edge, keys: ReadonlyMap<string, string> = new Map()): string[] {
	const paths: string[] = []
	if (edge.callee.kind === 'script') paths.push(normalize(edge.callee.name))
	else if (edge.cite && !/^[a-z]+:/.test(edge.cite.target)) {
		const file = edge.cite.target.split('#')[0] as string
		const dir = posix.dirname(posix.join(specDir(feature), file))
		if (!dir.startsWith('..') && dir !== '.') paths.push(dir)
	}
	if (edge.tests?.owner === 'integration') paths.push(normalize((edge.tests.ids[0] as string).split('#')[0] as string))
	for (const source of edge.sources) {
		const m = /^`?([^\s`]+\/[^\s`]+\.\w+)`?(?:\s|$)/.exec(source) // a path of sdd.from, parent R287
		if (m) {
			paths.push(normalize(m[1] as string))
			continue
		}
		// a keyed source, `<key>` or `<key>#<ID>`, stands on the file the realization's `implements:` or `imports:` gives the key
		const ref = keys.get(/^([a-z0-9][a-z0-9-]*)(?:#.*)?$/.exec(source)?.[1] ?? '')
		if (ref === undefined || /^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(ref)) continue
		const file = posix.join(specDir(feature), ref.replace(/\\/g, '/'))
		if (!file.startsWith('..')) paths.push(normalize(file))
	}
	return paths
}

type Touch = {
	ref: string
	edges: { id: string; via: string[] }[]
}

export type Reverse = { touches: Touch[]; unmatched: string[] }

/**
 * E77: the project criteria the changed files, or the named pieces, touch. A file touches an edge when it is, or sits
 * under, one of the edge's footprint paths; a piece touches the edges that call it. `unmatched` lists the changed
 * files no edge stands on.
 */
export function reverseIndex(
	realizations: Realizations,
	changed: readonly string[],
	pieces: readonly string[],
): Reverse {
	const files = changed.map(normalize)
	const wanted = pieces.map(normalize)
	const matchedFiles = new Set<string>()
	const touches: Touch[] = []
	for (const [feature, sections] of realizations) {
		for (const section of sections) {
			const edges: Touch['edges'] = []
			for (const edge of section.edges) {
				const via: string[] = []
				for (const root of footprint(feature, edge, section.keys)) {
					for (const f of files) {
						if (inside(f, root)) {
							matchedFiles.add(f)
							via.push(f)
						}
					}
				}
				if (wanted.includes(normalize(edge.callee.name))) via.push(`piece ${edge.callee.name}`)
				if (via.length > 0) edges.push({ id: edge.id, via: [...new Set(via)] })
			}
			if (edges.length > 0) touches.push({ ref: section.key, edges })
		}
	}
	return { touches, unmatched: files.filter((f) => !matchedFiles.has(f)) }
}

/** The readable form of a selection, for `--verbose`. */
export function describeSelection(selections: readonly Selection[]): string {
	const lines: string[] = []
	for (const s of selections) {
		lines.push(
			`${s.ref}: ${s.traced ? `${s.edges.length} edge(s), ${s.tests.length} test(s)` : 'untraced (no collaboration graph)'}`,
		)
		for (const e of s.edges) {
			const t = e.tests
				? `${e.tests.owner} ${e.tests.kind}: ${e.tests.ids.join(', ')}`
				: e.noPieceSpec
					? 'no piece spec yet'
					: 'no tests'
			lines.push(`  ${e.id} ${e.caller.name} -> ${e.callee.name} (${e.cite?.label ?? 'integration test'}): ${t}`)
		}
	}
	return lines.join('\n')
}

/** The readable form of a reverse index, for `--verbose`. */
export function describeReverse(r: Reverse): string {
	const lines = r.touches.map((t) => `${t.ref}: ${t.edges.map((e) => `${e.id} via ${e.via.join(', ')}`).join('; ')}`)
	if (r.touches.length === 0) lines.push('no project criterion is touched')
	for (const f of r.unmatched) lines.push(`unmatched: ${f}`)
	return lines.join('\n')
}
