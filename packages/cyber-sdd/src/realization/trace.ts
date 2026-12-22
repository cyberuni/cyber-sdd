// Checks that each criterion in force of a project spec has a collaboration graph in its realization or is named in the
// realization's list of untraced criteria, that no graph or entry names a criterion not in force, and that no section
// holds no edge, over one project spec or every one (trace.spec.md, parent R254). It reads the files and edits nothing;
// whether a graph is the right one stays with the Architect.
import { existsSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { read, section } from '../spec/markdown.js'
import { isStatementLine, parseAt } from '../spec/statement.js'
import { declaredSpec, parseRealization, RealizationError } from './parse.js'
import { featureKeys, specDir } from './read.js'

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
 * E1: the `R<n>` statements under the spec's `## Criteria`, at any depth of its subsections: each is in force, since no
 * statement is kept as retired (cyber-sdd#289 Q125 O315). A statement whose state cannot be read is in force.
 */
function criteria(text: string): Map<string, number> {
	const inForce = new Map<string, number>()
	const doc = read(text)
	const range = section(doc, 'Criteria', 2)
	if (!range) return inForce
	for (let i = range.from; i < range.to; i++) {
		if (doc.skip[i] || !isStatementLine(doc.lines[i] as string)) continue
		const parsed = parseAt(doc, i)
		const id = parsed.id
		if (id === undefined || !/^R\d+$/.test(id)) continue
		inForce.set(id, i + 1)
	}
	return inForce
}

const ENTRY = /^- (R\d+)$/

/**
 * E3: the entries of `## Untraced`, each `- R<n>` on its own line, naming a criterion of the project spec the
 * realization's `implements:` declares, down to the next level-2 heading. Any other line, or an entry twice, throws a
 * RealizationError.
 */
function parseUntraced(text: string, file = 'realization.md'): Entry[] {
	const entries: Entry[] = []
	let inside = false
	for (const [i, line] of text.split(/\r?\n/).entries()) {
		const n = i + 1
		if (line.startsWith('## ')) {
			inside = line === '## Untraced'
			continue
		}
		if (!inside || line.trim() === '') continue
		const m = ENTRY.exec(line)
		if (!m) throw new RealizationError(file, n, `a line under ## Untraced is an entry "- R<n>", got: ${line}`)
		const criterion = m[1] as string
		if (entries.some((e) => e.criterion === criterion))
			throw new RealizationError(file, n, `${criterion} is listed twice`)
		entries.push({ criterion, line: n })
	}
	return entries
}

/** Checks that each criterion in force of a feature's project spec under `root` is graphed or listed untraced. */
export function checkTrace(root: string, feature: string): TraceResult {
	const problems: Problem[] = []
	let inForce: string[] = []
	let graphed: string[] = []
	let untraced: string[] = []
	const done = (): TraceResult => ({ feature, ok: problems.length === 0, inForce, graphed, untraced, problems })
	const rel = posix.join(specDir(feature), 'realization.md')
	// E5: a spec with no realization graphs and lists nothing, so each criterion in force is unlisted (E4).
	const text = existsSync(join(root, rel)) ? readFileSync(join(root, rel), 'utf8') : undefined
	// E2: the project spec is the one the realization's `implements:` declares, beside it; with no realization, `spec.md` or `README.md`.
	let specRel = posix.join(
		specDir(feature),
		existsSync(join(root, specDir(feature), 'spec.md')) ? 'spec.md' : 'README.md',
	)
	let sections: ReturnType<typeof parseRealization> = []
	let entries: Entry[] = []
	if (text !== undefined) {
		try {
			specRel = posix.join(specDir(feature), declaredSpec(text, rel))
			sections = parseRealization(text, feature, rel)
			entries = parseUntraced(text, rel)
		} catch (e) {
			if (!(e instanceof RealizationError)) throw e
			problems.push({ kind: 'malformed', message: e.message })
			return done()
		}
	}
	if (!existsSync(join(root, specRel))) {
		problems.push({ kind: 'no-spec', message: `${specRel} does not exist` })
		return done()
	}
	const held = criteria(readFileSync(join(root, specRel), 'utf8'))
	const notHeld = `which ${specRel} does not hold under Criteria`
	const isGraphed = new Set(sections.filter((s) => s.edges.length > 0).map((s) => s.criterion))
	const isListed = new Set(entries.map((e) => e.criterion))
	for (const s of sections) {
		if (s.edges.length === 0)
			problems.push({
				kind: 'no-edge',
				criterion: s.criterion,
				message: `${rel}:${s.line}: the section ${s.criterion} holds no edge: a collaboration graph has at least one`,
			})
		if (held.has(s.criterion)) continue
		problems.push({
			kind: 'not-in-force',
			criterion: s.criterion,
			message: `${rel}:${s.line}: the section ${s.criterion}, ${notHeld}`,
		})
	}
	for (const e of entries) {
		if (!held.has(e.criterion)) {
			problems.push({
				kind: 'not-in-force',
				criterion: e.criterion,
				message: `${rel}:${e.line}: the untraced entry names ${e.criterion}, ${notHeld}`,
			})
		} else if (isGraphed.has(e.criterion)) {
			problems.push({
				kind: 'graphed-and-listed',
				criterion: e.criterion,
				message: `${rel}:${e.line}: ${e.criterion} has a collaboration graph and is listed untraced: remove the entry`,
			})
		}
	}
	for (const [criterion, line] of held) {
		if (isGraphed.has(criterion) || isListed.has(criterion)) continue
		problems.push({
			kind: 'unlisted',
			criterion,
			message: `${specRel}:${line}: ${criterion} is in force, and ${rel} has no collaboration graph for it and does not list it under ## Untraced`,
		})
	}
	inForce = [...held.keys()].sort(byNumber)
	graphed = [...isGraphed].filter((c) => held.has(c)).sort(byNumber)
	untraced = [...isListed].filter((c) => held.has(c) && !isGraphed.has(c)).sort(byNumber)
	return done()
}

export type TraceAllResult = { ok: boolean; traces: TraceResult[] }

/**
 * E11: the keys of every project spec under `root`: `project-spec` when `.agents/spec/` holds a spec.md, README.md, or realization.md,
 * then each folder under it that holds either, by name.
 */
export function projectSpecs(root: string): string[] {
	return featureKeys(
		root,
		(dir) =>
			existsSync(join(dir, 'spec.md')) || existsSync(join(dir, 'README.md')) || existsSync(join(dir, 'realization.md')),
	)
}

/** Checks every project spec under `root`, each against its own realization; any problem in any of them fails all. */
export function checkTraces(root: string): TraceAllResult {
	const traces = projectSpecs(root).map((feature) => checkTrace(root, feature))
	return { ok: traces.every((t) => t.ok), traces }
}

/** The readable form of a result, or of every spec's: per spec, one line of counts, then each problem. */
export function describeTrace(result: TraceResult | TraceAllResult): string {
	if ('traces' in result) return result.traces.map(describeTrace).join('\n')
	const head = `trace ${result.feature}: ${result.inForce.length} criteria in force, ${result.graphed.length} graphed, ${result.untraced.length} untraced`
	return [head, ...result.problems.map((p) => p.message)].join('\n')
}
