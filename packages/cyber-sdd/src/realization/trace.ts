// Checks that each criterion in force of a design spec has a collaboration graph in its realization or is named in the
// realization's list of untraced criteria, that no graph or entry names a criterion not in force, and that no section
// holds no edge, over one design spec or every one (trace.spec.md, parent R254). It reads the files and edits nothing;
// whether a graph is the right one stays with the Architect.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { read, section } from '../spec/markdown.js'
import { isStatementLine, parseStatement, statementAt } from '../spec/statement.js'
import { parseRealization, RealizationError } from './parse.js'
import { specDir } from './read.js'

type ProblemKind = 'no-spec' | 'malformed' | 'unlisted' | 'not-in-force' | 'graphed-and-listed' | 'no-edge'

type Problem = { kind: ProblemKind; criterion?: string; message: string }

export type TraceResult = {
	feature: string
	ok: boolean
	inForce: string[]
	graphed: string[]
	untraced: string[]
	problems: Problem[]
}

type Entry = { criterion: string; line: number }

const byNumber = (a: string, b: string): number => Number(a.slice(1)) - Number(b.slice(1))

/**
 * E1: the `R<n>` statements under the spec's `## Criteria`, at any depth of its subsections, by state: retired, or in
 * force. A statement whose state cannot be read is in force.
 */
function criteria(text: string): { inForce: Map<string, number>; retired: Set<string> } {
	const inForce = new Map<string, number>()
	const retired = new Set<string>()
	const doc = read(text)
	const range = section(doc, 'Criteria', 2)
	if (!range) return { inForce, retired }
	for (let i = range.from; i < range.to; i++) {
		if (doc.skip[i] || !isStatementLine(doc.lines[i] as string)) continue
		const parsed = parseStatement(statementAt(doc, i))
		if (!/^R\d+$/.test(parsed.id)) continue
		if (parsed.ok && parsed.state === 'retired') retired.add(parsed.id)
		else inForce.set(parsed.id, i + 1)
	}
	return { inForce, retired }
}

const ENTRY = /^- ([a-z][a-z0-9-]*)#(R\d+)$/

/**
 * E3: the entries of `## Untraced`, each `- <feature>#R<n>` on its own line, down to the next level-2 heading. Any
 * other line, an entry for another key, an entry twice, or the section twice throws a RealizationError.
 */
function parseUntraced(text: string, feature: string, file = 'realization.md'): Entry[] {
	const entries: Entry[] = []
	let inside = false
	let seen = false
	for (const [i, line] of text.split(/\r?\n/).entries()) {
		const n = i + 1
		if (line.startsWith('## ')) {
			if (line === '## Untraced') {
				if (seen) throw new RealizationError(file, n, '## Untraced appears twice')
				seen = true
				inside = true
			} else inside = false
			continue
		}
		if (!inside || line.trim() === '') continue
		const m = ENTRY.exec(line)
		if (!m)
			throw new RealizationError(file, n, `a line under ## Untraced is an entry "- ${feature}#R<n>", got: ${line}`)
		if (m[1] !== feature) throw new RealizationError(file, n, `the entry is for ${m[1]}, not ${feature}`)
		const criterion = m[2] as string
		if (entries.some((e) => e.criterion === criterion))
			throw new RealizationError(file, n, `${feature}#${criterion} is listed twice`)
		entries.push({ criterion, line: n })
	}
	return entries
}

/** Checks that each criterion in force of a feature's design spec under `root` is graphed or listed untraced. */
export function checkTrace(root: string, feature: string): TraceResult {
	const problems: Problem[] = []
	let inForce: string[] = []
	let graphed: string[] = []
	let untraced: string[] = []
	const done = (): TraceResult => ({ feature, ok: problems.length === 0, inForce, graphed, untraced, problems })
	const specRel = posix.join(specDir(feature), 'README.md')
	const rel = posix.join(specDir(feature), 'realization.md')
	if (!existsSync(join(root, specRel))) {
		problems.push({ kind: 'no-spec', message: `${specRel} does not exist` })
		return done()
	}
	// E5: a spec with no realization graphs and lists nothing, so each criterion in force is unlisted (E4).
	const text = existsSync(join(root, rel)) ? readFileSync(join(root, rel), 'utf8') : ''
	let sections: ReturnType<typeof parseRealization>
	let entries: Entry[]
	try {
		sections = parseRealization(text, feature, rel)
		entries = parseUntraced(text, feature, rel)
	} catch (e) {
		if (!(e instanceof RealizationError)) throw e
		problems.push({ kind: 'malformed', message: e.message })
		return done()
	}
	const spec = criteria(readFileSync(join(root, specRel), 'utf8'))
	const why = (criterion: string): string =>
		spec.retired.has(criterion) ? 'which is retired' : `which ${specRel} does not hold under Criteria`
	const isGraphed = new Set(sections.filter((s) => s.edges.length > 0).map((s) => s.criterion))
	const isListed = new Set(entries.map((e) => e.criterion))
	for (const s of sections) {
		if (s.edges.length === 0)
			problems.push({
				kind: 'no-edge',
				criterion: s.criterion,
				message: `${rel}:${s.line}: the section ${s.key} holds no edge: a collaboration graph has at least one`,
			})
		if (spec.inForce.has(s.criterion)) continue
		problems.push({
			kind: 'not-in-force',
			criterion: s.criterion,
			message: `${rel}:${s.line}: the section ${s.key} names ${s.criterion}, ${why(s.criterion)}`,
		})
	}
	for (const e of entries) {
		if (!spec.inForce.has(e.criterion)) {
			problems.push({
				kind: 'not-in-force',
				criterion: e.criterion,
				message: `${rel}:${e.line}: the untraced entry names ${e.criterion}, ${why(e.criterion)}`,
			})
		} else if (isGraphed.has(e.criterion)) {
			problems.push({
				kind: 'graphed-and-listed',
				criterion: e.criterion,
				message: `${rel}:${e.line}: ${feature}#${e.criterion} has a collaboration graph and is listed untraced: remove the entry`,
			})
		}
	}
	for (const [criterion, line] of spec.inForce) {
		if (isGraphed.has(criterion) || isListed.has(criterion)) continue
		problems.push({
			kind: 'unlisted',
			criterion,
			message: `${specRel}:${line}: ${criterion} is in force, and ${rel} has no collaboration graph for it and does not list it under ## Untraced`,
		})
	}
	inForce = [...spec.inForce.keys()].sort(byNumber)
	graphed = [...isGraphed].filter((c) => spec.inForce.has(c)).sort(byNumber)
	untraced = [...isListed].filter((c) => spec.inForce.has(c) && !isGraphed.has(c)).sort(byNumber)
	return done()
}

export type TraceAllResult = { ok: boolean; traces: TraceResult[] }

/**
 * E11: the keys of every design spec under `root`: `parent` when `.agents/spec/` holds a README.md or a realization.md,
 * then each folder under it that holds either, by name.
 */
export function designSpecs(root: string): string[] {
	const base = join(root, '.agents/spec')
	if (!existsSync(base)) return []
	const holds = (dir: string) => existsSync(join(dir, 'README.md')) || existsSync(join(dir, 'realization.md'))
	const folders = readdirSync(base, { withFileTypes: true })
		.filter((e) => e.isDirectory() && e.name !== 'parent' && holds(join(base, e.name)))
		.map((e) => e.name)
		.sort()
	return [...(holds(base) ? ['parent'] : []), ...folders]
}

/** Checks every design spec under `root`, each against its own realization; any problem in any of them fails all. */
export function checkTraces(root: string): TraceAllResult {
	const traces = designSpecs(root).map((feature) => checkTrace(root, feature))
	return { ok: traces.every((t) => t.ok), traces }
}

/** The readable form of a result, or of every spec's: per spec, one line of counts, then each problem. */
export function describeTrace(result: TraceResult | TraceAllResult): string {
	if ('traces' in result) return result.traces.map(describeTrace).join('\n')
	const head = `trace ${result.feature}: ${result.inForce.length} criteria in force, ${result.graphed.length} graphed, ${result.untraced.length} untraced`
	return [head, ...result.problems.map((p) => p.message)].join('\n')
}
