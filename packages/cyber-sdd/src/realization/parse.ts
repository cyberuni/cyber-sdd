// The strict grammar of `.agents/spec/<feature>/realization.md` (parent spec R190, R195, R199). The file opens with
// free prose; after it, each `## <feature>#R<n>` section is one design criterion, holding blank lines and edge lines
// only, and `## Untraced` closes it with free prose. Any other line is an error, so a malformed edge fails loudly
// instead of dropping out of a selection.

/**
 * One owner's tests an edge carries: eval cases of a skill (`implement cases`), vitest tests (`vitest tests`), or an
 * integration test written on the edge (owner `integration`, the ID `<file>#<title>`).
 */
export type EdgeTests = { owner: string; kind: 'cases' | 'tests'; ids: string[] }

/** A piece of this repository, a script (`script \`src/x\``), or a piece outside it (`\`repobuddy:checkpoint\``). */
type Party = { kind: 'piece' | 'script' | 'external'; name: string }

export type Edge = {
	id: string
	state: string
	sources: string[]
	caller: Party
	callee: Party
	/** The link that cites the called piece's intent part: its text and its target, as written. Null on an integration-test edge. */
	cite: { label: string; target: string } | null
	tests: EdgeTests | null
	/** True for an edge that ends "The script has no piece spec yet." */
	noPieceSpec: boolean
	/** The text after `: ` on an edge that carries a note instead of tests, such as why a dependency has no spec. */
	note: string | null
	line: number
}

export type Collaboration = { key: string; feature: string; criterion: string; edges: Edge[]; line: number }

export class RealizationError extends Error {
	constructor(
		readonly file: string,
		readonly line: number,
		message: string,
	) {
		super(`${file}:${line}: ${message}`)
	}
}

const PARTY = String.raw`(?:[A-Za-z][A-Za-z0-9-]*|script \x60[^\x60]+\x60|\x60[^\x60]+\x60)`
// The part of an edge line up to the colon after the callee, then what follows it: a cite, or an integration test.
const HEAD = new RegExp(String.raw`^- (R(\d+)-E\d+) \(([a-z-]+)((?:, [^()]+)*)\) (${PARTY}) -> (${PARTY}): (.+)$`)
const CITE =
	/^\[([^\]]+)\]\(([^)\s]+)\)(?:: (.+)|\.(?: (Tests: ([a-z][a-z0-9-]*) (cases|tests) (\x60[^\x60]+\x60(?:, \x60[^\x60]+\x60)*)\.|The script has no piece spec yet\.))?)$/
const INTEGRATION = /^integration test `([^`]+)` `([^`]+)`\.$/
const HEADING = /^## ([a-z][a-z0-9-]*)#(R\d+)$/

function party(text: string): Party {
	const script = /^script `([^`]+)`$/.exec(text)
	if (script) return { kind: 'script', name: script[1] as string }
	const external = /^`([^`]+)`$/.exec(text)
	return external ? { kind: 'external', name: external[1] as string } : { kind: 'piece', name: text }
}

/**
 * Parses a realization. `feature` is the folder the file sits in; a section for any other feature is an error.
 * Throws a RealizationError naming the file and line of the first malformed one.
 */
export function parseRealization(text: string, feature: string, file = 'realization.md'): Collaboration[] {
	const sections: Collaboration[] = []
	let current: Collaboration | undefined
	let free = true // before the first `##`, and inside `## Untraced`
	const lines = text.split(/\r?\n/)
	for (const [i, line] of lines.entries()) {
		const n = i + 1
		if (line.startsWith('## ')) {
			if (line === '## Untraced') {
				current = undefined
				free = true
				continue
			}
			const h = HEADING.exec(line)
			if (!h)
				throw new RealizationError(file, n, `a section heading is "## <feature>#R<n>" or "## Untraced", got: ${line}`)
			if (h[1] !== feature) throw new RealizationError(file, n, `the section is for ${h[1]}, not ${feature}`)
			if (sections.some((s) => s.key === `${h[1]}#${h[2]}`))
				throw new RealizationError(file, n, `${h[1]}#${h[2]} appears twice`)
			current = { key: `${h[1]}#${h[2]}`, feature, criterion: h[2] as string, edges: [], line: n }
			sections.push(current)
			free = false
			continue
		}
		if (free || line.trim() === '') continue
		if (!current) throw new RealizationError(file, n, 'a line outside any section')
		const h = HEAD.exec(line)
		const rest = h?.[7] ?? ''
		const cite = CITE.exec(rest)
		const integration = INTEGRATION.exec(rest)
		if (!h || (!cite && !integration)) {
			throw new RealizationError(
				file,
				n,
				`not an edge line "- R<n>-E<m> (<state>[, <source>]...) <caller> -> <callee>: [<cite>](<link>). [Tests: <owner> cases|tests \`id\`, ...]" or "... <callee>: integration test \`<file>\` \`<title>\`.": ${line}`,
			)
		}
		if (`R${h[2]}` !== current.criterion)
			throw new RealizationError(file, n, `edge ${h[1]} sits in the section of ${current.criterion}`)
		if (current.edges.some((e) => e.id === h[1])) throw new RealizationError(file, n, `edge ${h[1]} appears twice`)
		current.edges.push({
			id: h[1] as string,
			state: h[3] as string,
			sources: (h[4] ?? '').split(', ').filter(Boolean),
			caller: party(h[5] as string),
			callee: party(h[6] as string),
			cite: cite ? { label: cite[1] as string, target: cite[2] as string } : null,
			tests: cite?.[5]
				? {
						owner: cite[5],
						kind: cite[6] as 'cases' | 'tests',
						ids: [...(cite[7] as string).matchAll(/`([^`]+)`/g)].map((x) => x[1] as string),
					}
				: integration
					? { owner: 'integration', kind: 'tests', ids: [`${integration[1]}#${integration[2]}`] }
					: null,
			noPieceSpec: cite?.[4] === 'The script has no piece spec yet.',
			note: cite?.[3] ?? null,
			line: n,
		})
	}
	return sections
}
