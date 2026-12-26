// What `/sdd:sdd check` and `/sdd:sdd status` print (report.spec.md): every fact a script gives about each feature's
// project spec, read from the other pieces and put together. `check` gives pass or fail, never a judgment, and never says
// a spec is ready; `status` says what is recorded. Both read files and git and write nothing.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, posix, relative, sep } from 'node:path'
import { specDir } from '../realization/read.js'
import { checkTrace, projectSpecs } from '../realization/trace.js'
import { checkFolder, openQuestions } from '../spec/folder-check.js'
import { projectSpecFileIn, read } from '../spec/markdown.js'
import { checkProject } from '../spec/project.js'
import { isRecord, readinessStaleness, recordAt, verdictRowStaleness } from '../verdicts/read.js'
import { recordFolders, statementStates } from './save-facts.js'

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

/** Each verdict row of the records in the feature's folders, and which of them are out of date. */
function verdictsOf(root: string, feature: string): StatusReport['features'][number]['verdicts'] {
	const outOfDate: StatusReport['features'][number]['verdicts']['outOfDate'] = []
	const unreadable: Failure[] = []
	let recorded = 0
	let folders: string[] = []
	try {
		folders = recordFolders(root, feature)
	} catch (e) {
		unreadable.push({ check: 'realization', message: message(e) })
	}
	const files = folders.flatMap((folder) =>
		readdirSync(join(root, folder), { withFileTypes: true })
			.filter((e) => e.isFile() && isRecord(e.name))
			.map((e) => posix.join(folder, e.name))
			.sort(),
	)
	for (const file of new Set(files)) {
		try {
			for (const row of recordAt(root, file).verdicts) {
				recorded++
				const s = verdictRowStaleness(root, file, row.Criterion ?? '')
				if (s.stale) outOfDate.push({ file, criterion: row.Criterion ?? '', verdict: row.Verdict ?? '' })
			}
		} catch (e) {
			unreadable.push({ check: 'record', file, message: message(e) })
		}
	}
	return { recorded, outOfDate, unreadable }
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
	return {
		features: chosen(root, feature).map((f) => {
			const questions = openQuestions(read(readFileSync(join(root, f.spec), 'utf8')))
			const of = (kind: 'open' | 'assumed' | 'kept') =>
				questions.filter((q) => q.kind === kind).map((q) => ({ id: q.id ?? `line ${q.line}`, text: q.text }))
			return {
				feature: f.feature,
				spec: f.spec,
				readiness: readinessOf(root, f.folder, f.spec),
				verdicts: verdictsOf(root, f.feature),
				openQuestions: of('open'),
				assumedQuestions: of('assumed'),
				keptOpen: of('kept'),
				assumedStatements: statementStates(join(root, f.folder), join(root, f.spec))
					.filter((s) => s.state === 'assumed')
					.map((s) => s.id),
			}
		}),
	}
}
