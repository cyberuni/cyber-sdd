// What `/sdd:sdd check` and `/sdd:sdd status` print (report.spec.md): every fact a script gives about each feature's
// project spec, read from the other pieces and put together. `check` gives pass or fail, never a judgment, and never says
// a spec is ready; `status` says what is recorded. Both read files and git and write nothing.
import { existsSync, readFileSync } from 'node:fs'
import { join, posix, relative, sep } from 'node:path'
import { projectFiles } from '../delete/leftovers.js'
import { specDir } from '../realization/read.js'
import { checkTrace, projectSpecs } from '../realization/trace.js'
import { checkFolder, openQuestions } from '../spec/folder-check.js'
import { projectSpecFileIn, read } from '../spec/markdown.js'
import { checkProject } from '../spec/project.js'
import { heldIn } from '../verdicts/held.js'
import { isRecord, readinessStaleness, recordAt, verdictRowStaleness } from '../verdicts/read.js'
import { citedSpecs, statementStates } from './save-facts.js'

type Result = 'pass' | 'fail'
const result = (ok: boolean): Result => (ok ? 'pass' : 'fail')
const message = (e: unknown): string => (e instanceof Error ? e.message : String(e))
const rel = (root: string, path: string): string => relative(root, path).split(sep).join('/')

type Failure = { check: string; file?: string; line?: number; message: string }

export type CheckReport = {
	result: Result
	features: {
		feature: string
		spec: string
		result: Result
		folder: { result: Result; failures: Failure[] }
		trace: { result: Result; failures: Failure[] }
	}[]
	graph: { result: Result; failures: Failure[] }
}

export type StatusReport = {
	features: {
		feature: string
		spec: string
		/** What the recorded readiness says, never a fresh judgment. */
		readiness: { ready: boolean; recorded: boolean; changed: string[]; next: string }
		verdicts: {
			recorded: number
			outOfDate: { file: string; criterion: string; verdict: string }[]
			unreadable: Failure[]
		}
		openQuestions: Question[]
		/** The questions that only ask to confirm an assumed statement; none of them blocks readiness. */
		assumedQuestions: Question[]
		keptOpen: Question[]
		assumedStatements: string[]
		/** The statements a review moved out of the spec that no code spec holds yet. */
		held: string[]
	}[]
}

type Question = { id: string; text: string }

/** The features to report on: the one named, or every folder that holds a project spec. */
function chosen(root: string, feature?: string): { feature: string; folder: string; spec: string }[] {
	const all = projectSpecs(root).flatMap((key) => {
		const file = projectSpecFileIn(join(root, specDir(key)))
		return file ? [{ feature: key, folder: specDir(key), spec: rel(root, file) }] : []
	})
	if (all.length === 0) throw new Error('no project spec under .agents/spec')
	if (feature === undefined) return all
	const found = all.filter((f) => f.feature === feature)
	if (found.length === 0)
		throw new Error(`no feature ${feature}: the features are ${all.map((f) => f.feature).join(', ')}`)
	return found
}

function folderFailures(root: string, folder: string): Failure[] {
	try {
		return checkFolder(join(root, folder), { ready: true })
			.checks.filter((c) => c.status === 'fail')
			.flatMap((c) =>
				c.findings.map((f) => ({
					check: c.id,
					...(f.line === undefined ? {} : { line: f.line }),
					message: f.message,
				})),
			)
	} catch (e) {
		return [{ check: 'folder', message: message(e) }]
	}
}

function traceFailures(root: string, feature: string): Failure[] {
	try {
		return checkTrace(root, feature).problems.map((p) => ({ check: p.kind, message: p.message }))
	} catch (e) {
		return [{ check: 'trace', message: message(e) }]
	}
}

/** The reference graph of the whole project, or of one feature's spec: the root feature's spec shares its folder with every other, so it is its own files. */
function graphFailures(root: string, one?: { folder: string; spec: string }): Failure[] {
	const parts =
		one === undefined
			? undefined
			: one.folder === specDir('project-spec')
				? [one.spec, posix.join(one.folder, 'realization.md')].filter((p) => existsSync(join(root, p)))
				: [one.folder]
	try {
		return checkProject(root, { parts }).failures.map((f) => ({
			check: f.kind,
			file: f.file,
			...('line' in f && f.line !== undefined ? { line: f.line } : {}),
			message: f.message,
		}))
	} catch (e) {
		return [{ check: 'check-spec', message: message(e) }]
	}
}

/** The folder check with `--ready`, the reference graph, and the trace of criteria to realization, pass or fail. */
export function checkReport(root: string, feature?: string): CheckReport {
	const features = chosen(root, feature)
	const rows = features.map((f) => {
		const folder = folderFailures(root, f.folder)
		const trace = traceFailures(root, f.feature)
		return {
			feature: f.feature,
			spec: f.spec,
			result: result(folder.length + trace.length === 0),
			folder: { result: result(folder.length === 0), failures: folder },
			trace: { result: result(trace.length === 0), failures: trace },
		}
	})
	const graph = graphFailures(root, feature === undefined ? undefined : features[0])
	return {
		result: result(graph.length === 0 && rows.every((r) => r.result === 'pass')),
		features: rows,
		graph: { result: result(graph.length === 0), failures: graph },
	}
}

const FIXTURE = /(^|\/)evals\/(?:[^/]+\/)*files\//

/** The project's verdict records: not a fixture's, and not a nested project's, which has its own `.agents/spec/`. */
function records(root: string): string[] {
	const files = projectFiles(root)
	const nested = files.flatMap((f) => {
		const at = f.indexOf('/.agents/spec/')
		return at < 0 ? [] : [f.slice(0, at + 1)]
	})
	return files
		.filter((f) => isRecord(posix.basename(f)) && !FIXTURE.test(f) && !nested.some((n) => f.startsWith(n)))
		.filter((f) => existsSync(join(root, f)))
		.sort()
}

/**
 * The one feature a record counts under (report.spec.md E6): the feature whose spec folder holds it; else the one
 * feature besides the root whose realization cites its code spec; else the first, which is the root where there is one.
 */
function ownerOf(record: string, features: string[], cited: Map<string, Set<string>>): string {
	const others = features.filter((f) => f !== 'project-spec')
	const holder = others.find((f) => record.startsWith(`${specDir(f)}/`))
	if (holder !== undefined) return holder
	const spec = record.replace(/\.verdicts\.md$/, '.spec.md')
	const citing = others.filter((f) => cited.get(f)?.has(spec))
	return (citing.length === 1 ? citing[0] : features[0]) as string
}

type Verdicts = StatusReport['features'][number]['verdicts']

/** Each verdict row of the project, under the one feature its record counts under, and which of them are out of date. */
function verdictsByFeature(root: string): Map<string, Verdicts> {
	const features = chosen(root).map((f) => f.feature)
	const out = new Map<string, Verdicts>(features.map((f) => [f, { recorded: 0, outOfDate: [], unreadable: [] }]))
	const of = (feature: string) => out.get(feature) as Verdicts
	const cited = new Map<string, Set<string>>()
	for (const feature of features) {
		try {
			cited.set(feature, new Set(citedSpecs(root, feature)))
		} catch (e) {
			// Every feature lists it: what it cites decides where a shared record counts.
			for (const each of features) of(each).unreadable.push({ check: 'realization', message: message(e) })
		}
	}
	let files: string[] = []
	try {
		files = records(root)
	} catch (e) {
		for (const feature of features) of(feature).unreadable.push({ check: 'record', message: message(e) })
	}
	for (const file of files) {
		const verdicts = of(ownerOf(file, features, cited))
		try {
			for (const row of recordAt(root, file).verdicts) {
				verdicts.recorded++
				const s = verdictRowStaleness(root, file, row.Criterion ?? '')
				if (s.stale) verdicts.outOfDate.push({ file, criterion: row.Criterion ?? '', verdict: row.Verdict ?? '' })
			}
		} catch (e) {
			verdicts.unreadable.push({ check: 'record', file, message: message(e) })
		}
	}
	return out
}

function readinessOf(root: string, folder: string, spec: string): StatusReport['features'][number]['readiness'] {
	try {
		const s = readinessStaleness(root, posix.join(folder, 'verdicts.md'), join(root, spec))
		// With no record, `next` of the reading says what a run that needs readiness does, which is no fact about the feature.
		const next = s.recorded ? s.next : 'no readiness record'
		return { ready: s.recorded && !s.stale, recorded: s.recorded, changed: s.changed, next }
	} catch (e) {
		return { ready: false, recorded: false, changed: [], next: message(e) }
	}
}

/** What is recorded about each feature: its readiness, its verdicts out of date, its questions, and what is assumed. */
export function statusReport(root: string, feature?: string): StatusReport {
	const features = chosen(root, feature)
	const verdicts = verdictsByFeature(root)
	return {
		features: features.map((f) => {
			const questions = openQuestions(read(readFileSync(join(root, f.spec), 'utf8')))
			const of = (kind: 'open' | 'assumed' | 'kept') =>
				questions.filter((q) => q.kind === kind).map((q) => ({ id: q.id ?? `line ${q.line}`, text: q.text }))
			return {
				feature: f.feature,
				spec: f.spec,
				readiness: readinessOf(root, f.folder, f.spec),
				verdicts: verdicts.get(f.feature) as Verdicts,
				openQuestions: of('open'),
				assumedQuestions: of('assumed'),
				keptOpen: of('kept'),
				held: heldIn(join(root, f.folder)).map((entry) => entry.split('\n')[0] as string),
				assumedStatements: statementStates(join(root, f.folder), join(root, f.spec))
					.filter((s) => s.state === 'assumed')
					.map((s) => s.id),
			}
		}),
	}
}
