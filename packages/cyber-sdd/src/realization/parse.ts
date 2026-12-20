// The strict grammar of `.agents/spec/<feature>/realization.md` (parent spec R190, R195, R199, R285). The file opens
// with front matter whose `implements:` declares the design spec beside it, as `spec: ./README.md`, then free prose;
// after it, each `## R<n>` section is one design criterion of that spec, holding blank lines and edge lines, each with
// its `ail` annotation under it, only, and `## Untraced` closes it with free prose (spec-integrity R484, R505). Any
// other line is an error, so a malformed edge fails loudly instead of dropping out of a selection. The statement form
// of a line is read by `src/spec/statement.ts`, the one reader of it.
import { posix } from 'node:path'
import { parse } from 'yaml'
import { read } from '../spec/markdown.js'
import { isAnnotationLine, parseStatement } from '../spec/statement.js'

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
	/** The `sdd.from` of the edge's annotation. */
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
// The line of an edge up to its text, and its text: the caller and callee, then a cite or an integration test.
const HEAD = /^- (R(\d+)-E\d+) \(/
const TEXT = new RegExp(`^(${PARTY}) -> (${PARTY}): (.+)$`)
const CITE =
	/^\[([^\]]+)\]\(([^)\s]+)\)(?:: (.+)|\.(?: (Tests: ([a-z][a-z0-9-]*) (cases|tests) (\x60[^\x60]+\x60(?:, \x60[^\x60]+\x60)*)\.|The script has no piece spec yet\.))?)$/
const INTEGRATION = /^integration test `([^`]+)` `([^`]+)`\.$/
const HEADING = /^## (R\d+)$/

function party(text: string): Party {
	const script = /^script `([^`]+)`$/.exec(text)
	if (script) return { kind: 'script', name: script[1] as string }
	const external = /^`([^`]+)`$/.exec(text)
	return external ? { kind: 'external', name: external[1] as string } : { kind: 'piece', name: text }
}

/**
 * The file name of the design spec a realization's front matter declares in `implements:`, as `spec: ./README.md`
 * (spec-integrity R484). It names a file beside the realization, since a realization covers the design spec beside it.
 * Throws a RealizationError when the front matter is missing, does not read, or declares no such file.
 */
export function declaredSpec(text: string, file = 'realization.md'): string {
	const front = read(text).front
	const want = 'front matter whose implements: declares the design spec beside it, as "spec: ./README.md"'
	if (front === undefined) throw new RealizationError(file, 1, `a realization opens with ${want}`)
	let data: unknown
	try {
		data = parse(front)
	} catch (e) {
		throw new RealizationError(file, 1, `the front matter does not read as YAML: ${(e as Error).message}`)
	}
	const spec = (data as { implements?: { spec?: unknown } } | null)?.implements?.spec
	if (typeof spec !== 'string') throw new RealizationError(file, 1, `a realization opens with ${want}`)
	const name = posix.normalize(spec.replace(/\\/g, '/'))
	if (name.includes('/') || name === '.' || name === '..')
		throw new RealizationError(file, 1, `implements: spec: ${spec} names no file beside the realization`)
	return name
}

/**
 * Parses a realization. `feature` is the key of the folder the file sits in, and each section's key is
 * `<feature>#R<n>`, the citation ID a selection names it by. Throws a RealizationError naming the file and line of
 * the first malformed one.
 */
export function parseRealization(text: string, feature: string, file = 'realization.md'): Collaboration[] {
	declaredSpec(text, file)
	const sections: Collaboration[] = []
	let current: Collaboration | undefined
	let free = true // before the first `##`, and inside `## Untraced`
	const lines = text.split(/\r?\n/)
	/** The lines that are the annotation of the edge above them. */
	const annotated = new Set<number>()
	for (const [i, line] of lines.entries()) {
		const n = i + 1
		if (line.startsWith('## ')) {
			if (line === '## Untraced') {
				current = undefined
				free = true
				continue
			}
			const h = HEADING.exec(line)
			if (!h) throw new RealizationError(file, n, `a section heading is "## R<n>" or "## Untraced", got: ${line}`)
			const criterion = h[1] as string
			if (sections.some((s) => s.criterion === criterion))
				throw new RealizationError(file, n, `${criterion} appears twice`)
			current = { key: `${feature}#${criterion}`, feature, criterion, edges: [], line: n }
			sections.push(current)
			free = false
			continue
		}
		if (free || line.trim() === '') continue
		if (!current) throw new RealizationError(file, n, 'a line outside any section')
		if (isAnnotationLine(line) && annotated.has(i)) continue
		const h = HEAD.exec(line)
		const next = lines[i + 1]
		const annotation = next !== undefined && isAnnotationLine(next) ? next.trim() : undefined
		const parsed = h ? parseStatement(line, annotation) : undefined
		if (parsed && !parsed.ok) throw new RealizationError(file, n, `${parsed.message}: ${line}`)
		const t = parsed?.ok ? TEXT.exec(parsed.text) : null
		const rest = t?.[3] ?? ''
		const cite = CITE.exec(rest)
		const integration = INTEGRATION.exec(rest)
		if (!h || !parsed?.ok || !t || (!cite && !integration)) {
			throw new RealizationError(
				file,
				n,
				`not an edge line "- R<n>-E<m> (<state>) <caller> -> <callee>: [<cite>](<link>). [Tests: <owner> cases|tests \`id\`, ...]" or "... <callee>: integration test \`<file>\` \`<title>\`.", with its annotation under it: ${line}`,
			)
		}
		annotated.add(i + 1)
		if (`R${h[2]}` !== current.criterion)
			throw new RealizationError(file, n, `edge ${h[1]} sits in the section of ${current.criterion}`)
		if (current.edges.some((e) => e.id === h[1])) throw new RealizationError(file, n, `edge ${h[1]} appears twice`)
		current.edges.push({
			id: h[1] as string,
			state: parsed.state,
			sources: parsed.from,
			caller: party(t[1] as string),
			callee: party(t[2] as string),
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
