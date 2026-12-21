#!/usr/bin/env node
// find-patch-hotspots — architect-lookback's measurement engine. From a project's git history over
// a configurable window, finds areas that repeatedly received patches. Read-only: it runs `git log`,
// writes nothing, and renders no architectural verdict — the Architect look-back skill judges cause
// and proposes structure; this engine only surfaces the hotspot evidence.
//
// A "repeated patch" is an area touched by at least `--min-commits` distinct commits in the window.
// One large commit touching many files is not a hotspot; many separate commits landing in the same
// area is. Granularity chooses the area cut (top-folder / second-folder / file).
//
// No dependencies (the repo's node-≥22.11 / no-deps convention). Pure functions are exported for
// node:test; running the file directly drives the CLI.

import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

/** Default look-back window — one week. */
export const DEFAULT_WINDOW = '7 days'

/** Below this many commits into one area, the area is not a hotspot. */
export const DEFAULT_MIN_COMMITS = 3

export interface CommitTouch {
	hash: string
	subject: string
	files: string[]
}

/** A partition names the area each file belongs to; `undefined` drops the file. */
export type Partition = (file: string) => string | undefined

export interface Hotspot {
	area: string
	commitCount: number
	fileCount: number
	/** Distinct commit hashes that touched the area, newest first. */
	commits: { hash: string; subject: string }[]
	/** Distinct files under the area that were touched in the window. */
	files: string[]
}

export interface HotspotReport {
	window: string
	granularity: string
	minCommits: number
	commitsScanned: number
	hotspots: Hotspot[]
}

export interface EmptyWindow {
	empty: true
	window: string
	commitsScanned: number
}

// ── Reading history ──────────────────────────────────────────────────────────

/**
 * Parse `git log --name-only --pretty=format:%H%x09%s` output into commits with in-scope files.
 * Blank lines separate commits. A commit with no in-scope files is dropped.
 */
export function parseGitLog(stdout: string, inScope: (f: string) => boolean): CommitTouch[] {
	const out: CommitTouch[] = []
	let cur: CommitTouch | null = null
	for (const line of stdout.split('\n')) {
		const t = line.trimEnd()
		if (t === '') {
			if (cur && cur.files.length > 0) out.push(cur)
			cur = null
			continue
		}
		if (/^[0-9a-f]{7,40}\t/.test(t)) {
			if (cur && cur.files.length > 0) out.push(cur)
			const tab = t.indexOf('\t')
			cur = { hash: t.slice(0, tab), subject: t.slice(tab + 1), files: [] }
			continue
		}
		if (cur !== null && inScope(t)) cur.files.push(t)
	}
	if (cur && cur.files.length > 0) out.push(cur)
	return out
}

export function readHistory(repo: string, since: string, inScope: (f: string) => boolean, limit = 4000): CommitTouch[] {
	const stdout = execFileSync(
		'git',
		['-C', repo, 'log', `--since=${since}`, `-${limit}`, '--name-only', '--pretty=format:%H%x09%s'],
		{ encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 },
	)
	return parseGitLog(stdout, inScope)
}

// ── Built-in area cuts ───────────────────────────────────────────────────────

export const PARTITIONS: Record<string, (scope: string) => Partition> = {
	/** Top-level folder under the scope — the capability cut for a screaming layout. */
	'top-folder': (scope) => (f) => {
		const rel = scope ? (f.startsWith(scope) ? f.slice(scope.length).replace(/^\//, '') : undefined) : f
		if (rel === undefined) return undefined
		const seg = rel.split('/')[0]
		return seg === undefined || seg === '' ? undefined : seg
	},
	/** Second-level folder — a finer cut, for a capability/unit tree. */
	'second-folder': (scope) => (f) => {
		const rel = scope ? (f.startsWith(scope) ? f.slice(scope.length).replace(/^\//, '') : undefined) : f
		if (rel === undefined) return undefined
		const p = rel.split('/')
		if (p.length < 2 || p[0] === '' || p[1] === '') return undefined
		return `${p[0]}/${p[1]}`
	},
	/** Per-file — the finest cut; useful when a single file keeps getting patched. */
	file: (scope) => (f) => {
		if (scope && !f.startsWith(scope)) return undefined
		return f
	},
}

// ── Aggregate ────────────────────────────────────────────────────────────────

export function aggregateHotspots(commits: CommitTouch[], partition: Partition, minCommits: number): Hotspot[] {
	const byArea = new Map<string, { commits: Map<string, string>; files: Set<string> }>()
	for (const c of commits) {
		const areas = new Set<string>()
		for (const f of c.files) {
			const area = partition(f)
			if (area === undefined) continue
			areas.add(area)
			let bucket = byArea.get(area)
			if (!bucket) {
				bucket = { commits: new Map(), files: new Set() }
				byArea.set(area, bucket)
			}
			bucket.files.add(f)
		}
		for (const area of areas) {
			const bucket = byArea.get(area)
			if (bucket) bucket.commits.set(c.hash, c.subject)
		}
	}
	const hotspots: Hotspot[] = []
	for (const [area, bucket] of byArea) {
		if (bucket.commits.size < minCommits) continue
		const commitsList = [...bucket.commits.entries()].map(([hash, subject]) => ({ hash, subject }))
		hotspots.push({
			area,
			commitCount: bucket.commits.size,
			fileCount: bucket.files.size,
			commits: commitsList,
			files: [...bucket.files].sort(),
		})
	}
	hotspots.sort((a, b) => b.commitCount - a.commitCount || a.area.localeCompare(b.area))
	return hotspots
}

export function measure(
	commits: CommitTouch[],
	partition: Partition,
	opts: { window: string; granularity: string; minCommits: number },
): HotspotReport | EmptyWindow {
	if (commits.length === 0) {
		return { empty: true, window: opts.window, commitsScanned: 0 }
	}
	const hotspots = aggregateHotspots(commits, partition, opts.minCommits)
	return {
		window: opts.window,
		granularity: opts.granularity,
		minCommits: opts.minCommits,
		commitsScanned: commits.length,
		hotspots,
	}
}

export function isEmpty(r: HotspotReport | EmptyWindow): r is EmptyWindow {
	return (r as EmptyWindow).empty === true
}

// ── Render ───────────────────────────────────────────────────────────────────

export function render(report: HotspotReport | EmptyWindow, repo: string, scope: string): string {
	const scopeLabel = scope || '(whole repo)'
	if (isEmpty(report)) {
		return [
			`find-patch-hotspots: repo=${repo} scope=${scopeLabel} window=${report.window}`,
			'  no commits in window — nothing to score.',
		].join('\n')
	}
	const out = [
		`find-patch-hotspots: repo=${repo} scope=${scopeLabel} window=${report.window} granularity=${report.granularity} min-commits=${report.minCommits}`,
		`  scanned ${report.commitsScanned} commit(s) with in-scope files; ${report.hotspots.length} hotspot(s)`,
	]
	if (report.hotspots.length === 0) {
		out.push(`  no area reached ${report.minCommits} distinct commits in the window.`)
	}
	for (const h of report.hotspots) {
		out.push(`  ${h.area}`)
		out.push(`    commits: ${h.commitCount}  files: ${h.fileCount}`)
		const preview = h.commits.slice(0, 5).map((c) => `${c.hash.slice(0, 7)} ${c.subject}`)
		for (const line of preview) out.push(`    · ${line}`)
		if (h.commits.length > 5) out.push(`    · … ${h.commits.length - 5} more`)
	}
	out.push('note: a measurement, not a verdict — it writes nothing; the Architect look-back judges cause')
	return out.join('\n')
}

export function toJson(report: HotspotReport | EmptyWindow): unknown {
	return report
}

// ── CLI ──────────────────────────────────────────────────────────────────────

export type Context = { readHistory: typeof readHistory }

export function main(argv: string[], context: Context = { readHistory }): number {
	let repo = '.'
	let scope = ''
	let window = DEFAULT_WINDOW
	let minCommits = DEFAULT_MIN_COMMITS
	let granularity = 'top-folder'
	let limit = 4000
	let format: 'text' | 'json' = 'text'
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i]
		if (a === '--repo') repo = argv[++i] ?? '.'
		else if (a === '--scope') scope = argv[++i] ?? ''
		else if (a === '--window') window = argv[++i] ?? DEFAULT_WINDOW
		else if (a === '--since') window = argv[++i] ?? DEFAULT_WINDOW
		else if (a === '--min-commits') minCommits = Number(argv[++i] ?? DEFAULT_MIN_COMMITS)
		else if (a === '--granularity') granularity = argv[++i] ?? 'top-folder'
		else if (a === '--limit') limit = Number(argv[++i] ?? 4000)
		else if (a === '--format') format = (argv[++i] as 'text' | 'json') ?? 'text'
		else if (a === '--help' || a === '-h') {
			process.stdout.write(
				[
					'usage: find-patch-hotspots [--repo <path>] [--scope <dir>] [--window <git-since>]',
					'                          [--min-commits N] [--granularity top-folder|second-folder|file]',
					'                          [--limit N] [--format text|json]',
					'',
					`defaults: window="${DEFAULT_WINDOW}" min-commits=${DEFAULT_MIN_COMMITS} granularity=top-folder`,
				].join('\n') + '\n',
			)
			return 0
		}
	}
	if (!(granularity in PARTITIONS)) {
		process.stderr.write(`unknown --granularity "${granularity}" — known: ${Object.keys(PARTITIONS).join(', ')}\n`)
		return 1
	}
	if (!Number.isFinite(minCommits) || minCommits < 1) {
		process.stderr.write('--min-commits must be a positive number\n')
		return 1
	}
	const commits = context.readHistory(repo, window, (f) => (scope ? f.startsWith(scope) : true), limit)
	const partition = (PARTITIONS[granularity] as (s: string) => Partition)(scope)
	const report = measure(commits, partition, { window, granularity, minCommits })
	if (format === 'json') process.stdout.write(`${JSON.stringify(toJson(report), null, 2)}\n`)
	else process.stdout.write(`${render(report, repo, scope)}\n`)
	return 0
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
	process.exit(main(process.argv.slice(2)))
}
