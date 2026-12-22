// The reverse of select (serves.spec.md): given a piece or a test, the project criteria whose edges it stands on. Pure
// over parsed realizations.
import { posix } from 'node:path'
import type { Edge } from './parse.js'
import { specDir } from './read.js'
import type { Realizations } from './select.js'

const normalize = (p: string): string => posix.normalize(p.replace(/\\/g, '/')).replace(/^\.\//, '').replace(/\/+$/, '')

type Via = 'callee' | 'cite' | 'test' | 'test file'

export type Served = {
	query: string
	/** The project criteria the query serves, with the edges and how each matched; empty when it serves none. */
	serves: { ref: string; edges: { id: string; via: Via }[] }[]
}

/** The repository-relative file an edge's cite links to, or undefined for an integration edge or an outside link. */
function citedFile(feature: string, edge: Edge): string | undefined {
	if (!edge.cite || /^[a-z][a-z0-9+.-]*:/i.test(edge.cite.target)) return undefined
	const file = posix.join(specDir(feature), edge.cite.target.split('#')[0] as string)
	return file.startsWith('..') ? undefined : file
}

function viaOf(feature: string, edge: Edge, query: string): Via | undefined {
	if (normalize(edge.callee.name) === query) return 'callee'
	if (citedFile(feature, edge) === query) return 'cite'
	for (const id of edge.tests?.ids ?? []) {
		if (edge.tests?.kind === 'tests' && id === query) return 'test'
		if (edge.tests?.kind === 'tests' && id.includes('#') && id.split('#')[0] === query) return 'test file'
		if (edge.tests?.kind === 'cases' && `${edge.tests.owner}:${id}` === query) return 'test'
	}
	return undefined
}

/**
 * E1 to E4: for each piece or test named, the project criteria it serves. A piece is named as an edge's callee, or by the
 * spec file the edge cites; a test by its ID as the realization writes it, by its file for a vitest or integration
 * test, or as `<skill>:<case>` for an eval case.
 */
export function serves(realizations: Realizations, queries: readonly string[]): Served[] {
	return queries.map((raw) => {
		const query = normalize(raw)
		const found: Served['serves'] = []
		for (const [feature, sections] of realizations) {
			for (const section of sections) {
				const edges: { id: string; via: Via }[] = []
				for (const edge of section.edges) {
					const via = viaOf(feature, edge, query)
					if (via) edges.push({ id: edge.id, via })
				}
				if (edges.length > 0) found.push({ ref: section.key, edges })
			}
		}
		return { query: raw, serves: found }
	})
}

/** The readable form, for `--verbose`. */
export function describeServes(result: readonly Served[]): string {
	return result
		.map(
			(r) =>
				`${r.query}: ${r.serves.length === 0 ? 'serves no project criterion' : r.serves.map((s) => `${s.ref} (${s.edges.map((e) => `${e.id} by ${e.via}`).join(', ')})`).join('; ')}`,
		)
		.join('\n')
}
