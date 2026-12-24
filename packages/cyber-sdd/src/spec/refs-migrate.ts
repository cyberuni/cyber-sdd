// The dry-run plan of the migration of the spec files from the forms before the keyed ones to the keyed ones (spec-integrity
// unit 8). It reads the project twice, with the legacy read on and off, and for each item that fails with it off it plans
// the keyed item or items the legacy read of it names. It is one-shot: spec-integrity unit 8f deletes it with `legacy.ts`.
// The plan writes nothing. The apply (`applyRefsMigration`) writes only through the command libraries, `changeEntry` for
// an `imports:` entry and `updateStatement` for a statement, so the write step checks each change and no file is written here.
import { execFileSync } from 'node:child_process'
import { dirname, relative, resolve, sep } from 'node:path'
import { readEntries } from './entries.js'
import { disk, type Files } from './files.js'
import type { List } from './integrity.js'
import { declaredOf } from './list-items.js'
import { read } from './markdown.js'
import { readProject } from './reading.js'
import { DECISION, declares, issueSource, STATEMENT_ID } from './reference.js'
import { pathFrom } from './refwrite.js'
import { changeEntry } from './spec-entry.js'
import { isFieldLine, isHeadingStatement, isStatementLine, parseAt } from './statement.js'
import { updateStatement } from './statement-update.js'

/** The forms the plan tells apart, as the unit 8 plan names them. */
type RefKind = 'decision' | 'path' | 'parent' | 'path-id' | 'wildcard' | 'bare-id' | 'removed' | 'range' | 'other'

/** What the plan does with an item: rewrite it, list it for the Council, list it for a source to be named, or leave it to the removed-ID step. */
type Action = 'rewrite' | 'council' | 'attribute' | 'removed'

export interface PlannedItem {
	/** The spec file, relative to the project. */
	file: string
	line: number
	/** The statement's ID, or its field, or `the line`. */
	statement: string
	list: List
	/** The item as written. */
	item: string
	kind: RefKind
	action: Action
	/** The statements the legacy read names, as `<file>#<ID>`, a file outside the project by its path. */
	names: string[]
	/** The item to remove from its list, and the items to add, each to a list, given as an `update` command takes them. */
	remove?: { list: List; item: string }
	add?: { list: List; item: string }[]
	/** The `imports:` entries the added decisions need. */
	entries?: { key: string; url: string }[]
	/** Why the item is for the Council, or for a source to be named. */
	reason?: string
}

export interface Plan {
	dryRun: true
	/** The failures the check reports with the legacy read off, and how many of them are items the plan covers. */
	failures: number
	items: number
	counts: Record<RefKind, number>
	actions: Record<Action, number>
	/** The items it cannot map: they name nothing, or several files, or leave the package with no repository to name. */
	council: PlannedItem[]
	/** The decisions written with no source, which no form maps without the evidence of the dated record (cyber-sdd#289 Q-U8-1). */
	attribution: PlannedItem[]
	files: { file: string; items: PlannedItem[] }[]
}

export interface PlanOptions {
	/** Spec files or folders to plan for, relative to the project; the whole project when none. */
	parts?: string[]
	/** Where the files outside the package are, as the URL of the top folder of a branch; read from git when not given (E3). */
	filesUrl?: string
	fs?: Files
}

/** The repositories a decision source names, by the first part of `<repo>#<number>` or `<repo>!<number>`. */
const SOURCE_REPOS: Readonly<Record<string, string>> = {
	'cyber-sdd': 'https://github.com/cyberuni/cyber-sdd',
	'cyber-agentkit': 'https://github.com/cyber-uni/cyber-agentkit',
}

const CTX = { 'sdd.from': 'from', 'sdd.serves': 'serves', 'sdd.decided-by': 'decided-by' } as const
const KINDS: RefKind[] = ['decision', 'path', 'parent', 'path-id', 'wildcard', 'bare-id', 'removed', 'range', 'other']
const BARE_DECISIONS = new RegExp(`^${DECISION}(?: ${DECISION})*$`)
const SOURCED_DECISION = /^(Council \d{4}-\d{2}-\d{2}|[\w.-]+[#!]\d+)(?: (.+))?$/
const FILE_NAME = /\.(?:md|ts|mts|mjs|js|json|ya?ml|feature|diff|sh|txt)$/

function kindOf(item: string): RefKind {
	if (BARE_DECISIONS.test(item) || SOURCED_DECISION.test(item)) return 'decision'
	if (/^parent /.test(item)) return 'parent'
	if (/\*$/.test(item)) return 'wildcard'
	if (/^\S+ to \S+$/.test(item)) return 'range'
	if (/^(`[^`]+`|\S+) \S+(?: to \S+)?$/.test(item)) return 'path-id'
	if (STATEMENT_ID.test(item)) return 'bare-id'
	if (!/\s/.test(item) && (item.includes('/') || FILE_NAME.test(item))) return 'path'
	return 'other'
}

/**
 * Of the files that declare an ID, drops a realization whose project spec sits beside it and declares it too: a realization's
 * IDs name the project spec beside it (R484), so its own `## R<n>` graph heading never competes with the project spec.
 */
export function designFirst(files: string[]): string[] {
	const beside = (f: string, name: string): string => resolve(dirname(f), name)
	return files.filter(
		(f) =>
			!/(^|[\\/])realization\.md$/.test(f) ||
			!files.some((g) => g === beside(f, 'README.md') || g === beside(f, 'spec.md')),
	)
}

/** The URL of the top folder of the default branch of the repository a folder is checked out from, by its `origin` (E3). */
function filesUrlOf(dir: string): string | undefined {
	const git = (...args: string[]): string | undefined => {
		try {
			return execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
		} catch {
			return undefined
		}
	}
	const origin = git('remote', 'get-url', 'origin')
	// `https://host/a/b.git`, `ssh://git@host/a/b.git`, or `git@host:a/b.git`; credentials in the address are left out.
	const m =
		origin &&
		/^(?:(?:https?|ssh):\/\/(?:[^@/]*@)?([\w.-]+)(?::\d+)?\/|[\w.-]+@([\w.-]+):)(.+?)(?:\.git)?\/?$/.exec(origin)
	if (!m) return undefined
	const host = (m[1] ?? m[2]) as string
	const branch = git('symbolic-ref', '--short', 'refs/remotes/origin/HEAD')?.replace(/^origin\//, '') || 'main'
	if (host === 'github.com') return `https://${host}/${m[3]}/blob/${branch}`
	if (/(^|\.)gitlab\./.test(host)) return `https://${host}/${m[3]}/-/blob/${branch}`
	return undefined
}

const PROJECT_SPEC = /^(.*?(?:^|\/)\.agents\/spec)(?:\/|$)/
/** The `.agents/spec` folder a project spec stands under, or undefined for any other file. */
const specRoot = (file: string): string | undefined => PROJECT_SPEC.exec(file.split(sep).join('/'))?.[1]

/** The project specs above a project spec, nearest first, then the ones under it: its family (E13). */
function kinOf(file: string, files: readonly string[]): { above: string[]; under: string[] } {
	const root = specRoot(file)
	const dir = dirname(file)
	const same = files.filter((f) => f !== file && root !== undefined && specRoot(f) === root)
	return {
		above: same
			.filter((f) => dir === dirname(f) || dir.startsWith(dirname(f) + sep))
			.sort((a, b) => dirname(b).length - dirname(a).length || a.localeCompare(b)),
		under: same.filter((f) => dirname(f).startsWith(dir + sep)),
	}
}

/** Plans the rewrite of every item that fails with the legacy read off, and writes nothing. */
export function planRefsMigration(root: string, options: PlanOptions = {}): Plan {
	const base = resolve(root)
	const fs = options.fs ?? disk
	const off = readProject(base, { legacy: false, fs })
	const on = readProject(base, { legacy: true, fs })
	const resolver = on.ctx.resolver
	let scope: ReadonlySet<string> | undefined
	if (options.parts !== undefined && options.parts.length > 0) {
		const set = new Set<string>()
		for (const part of options.parts) {
			const abs = resolve(base, part)
			const hit = off.files.filter((f) => f === abs || f.startsWith(abs + sep))
			if (hit.length === 0) throw new Error(`${part} names no spec file or folder of the project`)
			for (const f of hit) set.add(f)
		}
		scope = set
	}
	/** The directory above the project that holds `.git`: the files outside the package are named from it. */
	const repoRoot = ((): string | undefined => {
		for (let d = base; ; d = dirname(d)) {
			if (fs.exists(resolve(d, '.git'))) return d
			if (dirname(d) === d) return undefined
		}
	})()
	const outside = (file: string): boolean => relative(base, file).startsWith('..')
	let filesUrl: string | undefined | null = options.filesUrl ?? null
	const urlOf = (file: string): string | undefined => {
		if (repoRoot === undefined || relative(repoRoot, file).startsWith('..')) return undefined
		if (filesUrl === null) filesUrl = filesUrlOf(repoRoot)
		return filesUrl === undefined ? undefined : `${filesUrl}/${relative(repoRoot, file).split(sep).join('/')}`
	}
	const shown = (file: string): string => (outside(file) ? file : off.shown(file))

	const plan: Plan = {
		dryRun: true,
		failures: 0,
		items: 0,
		counts: Object.fromEntries(KINDS.map((k) => [k, 0])) as Record<RefKind, number>,
		actions: { rewrite: 0, council: 0, attribute: 0, removed: 0 },
		council: [],
		attribution: [],
		files: [],
	}

	const planItem = (
		file: string,
		cite: { statement: string; line: number; list: List; item: string },
	): Omit<PlannedItem, 'file' | 'line' | 'statement' | 'list' | 'item' | 'kind'> & { kind?: RefKind } => {
		const { item, list } = cite
		const ctx = CTX[list]
		const kin = throughKin(file, list, item)
		if (kin !== undefined) return kin
		// What fails with the legacy read on as well is no form of the migration's: the citation of a removed ID (unit 8b).
		if (!resolver.resolveItem(item, file, ctx).ok)
			return {
				kind: 'removed',
				action: 'removed',
				names: names(item, file, ctx),
				reason: 'fails with the legacy read on as well',
			}
		const kind = kindOf(item)
		const council = (reason: string, found: string[] = []) => ({ action: 'council', names: found, reason }) as const
		if (kind === 'decision') {
			const given = SOURCED_DECISION.exec(item)
			if (given === null)
				return {
					action: 'attribute',
					names: [],
					reason: 'a decision with no source; its issue is named from the dated record',
				}
			const source = given[1] as string
			const labels =
				given[2] === undefined
					? []
					: given[2]
							.replace(/^\{|\}$/g, '')
							.split(/[\s,]+/)
							.filter((l) => l !== '')
			const repo = issueSource(source)?.key
			const url = repo === undefined ? undefined : SOURCE_REPOS[repo]
			if (repo !== undefined && url === undefined)
				return council(`the source repository ${repo} has no URL the plan knows`)
			const declared = declares(declaredOf(readEntries(on.doc(file).front)), repo ?? '')
			const add = (labels.length === 0 ? [source] : labels.map((l) => `${source} ${l}`)).map((i) => ({
				list: 'sdd.decided-by' as const,
				item: i,
			}))
			return {
				action: 'rewrite',
				names: [],
				...(list === 'sdd.decided-by' ? {} : { remove: { list, item } }),
				add,
				...(repo === undefined || url === undefined || declared ? {} : { entries: [{ key: repo, url }] }),
			}
		}
		if (kind === 'path') {
			const target = [resolve(base, item), resolve(dirname(file), item)].find((p) => fs.isFile(p))
			if (target === undefined) return council(`${item} names no file`)
			// A `./` or `../` item the legacy read takes from the package root is removed as written: the command compares an item as written when the given text equals it (UC20.2).
			return through(file, list, item, target, undefined)
		}
		if (kind === 'wildcard')
			return council('a wildcard names no keyed item the plan knows (Q-U8-4)', names(item, file, ctx))
		// The statements the legacy read names, held to the files that declare them: a spec file by what it defines, any other file that exists.
		const range = /(\S+) to (\S+)$/.exec(item)
		const named = resolver.names(item, file, ctx)
		const ids = [...new Set(named.map((n) => n.id))]
		if (ids.length === 0) return council('the legacy read names no statement')
		const holders = (id: string): string[] =>
			designFirst([
				...new Set(
					named
						.filter((n) => n.id === id)
						.map((n) => resolve(n.file))
						.filter((f) => on.defined.get(on.shown(f))?.has(id) ?? fs.isFile(f)),
				),
			])
		const own = on.defined.get(on.shown(file))
		const where = ids.map((id) => ({ id, files: holders(id) }))
		const found = where.flatMap((w) => w.files.map((f) => `${shown(f)}#${w.id}`))
		// A range or bare ID the citing file declares itself is read in the file, as a bare one (R437, R490).
		if ((kind === 'range' || kind === 'bare-id') && ids.every((id) => own?.has(id))) {
			const bare = range ? `${range[1]}..${range[2]}` : ids.join(', ')
			return { action: 'rewrite', names: found, remove: { list, item }, add: [{ list, item: bare }] }
		}
		const files = [...new Set(where.flatMap((w) => w.files))]
		if (where.some((w) => w.files.length === 0)) return council('an item it names is declared in no file', found)
		if (files.length > 1) return council('it names items of several files', found)
		const target = files[0] as string
		const member = range ? `${range[1]}..${range[2]}` : undefined
		return through(file, list, item, target, member === undefined ? ids : [member], found)
	}

	/**
	 * A bare ID or range of a project spec read through the specs above and under it (E13), and `parent R1` through the
	 * nearest spec above; undefined when the item is neither, or when the spec declares it itself or no spec does.
	 */
	const throughKin = (file: string, list: List, item: string): ReturnType<typeof planItem> | undefined => {
		if (specRoot(file) === undefined) return undefined
		const kind = kindOf(item)
		const m = /^(?:(parent) )?(\S+?)(?: to (\S+))?$/.exec(item)
		if (m === null || !(kind === 'bare-id' || kind === 'range' || kind === 'parent')) return undefined
		const ids = [m[2] as string, ...(m[3] === undefined ? [] : [m[3]])]
		if (!ids.every((id) => STATEMENT_ID.test(id))) return undefined
		const has = (f: string, id: string): boolean => on.defined.get(on.shown(f))?.has(id) ?? false
		const all = (f: string): boolean => ids.every((id) => has(f, id))
		const member = m[3] === undefined ? ids : [`${m[2]}..${m[3]}`]
		const to = (target: string) =>
			through(
				file,
				list,
				item,
				target,
				member,
				ids.map((id) => `${shown(target)}#${id}`),
			)
		const { above, under } = kinOf(file, on.files)
		if (m[1] === 'parent') {
			const strictly = above.filter((f) => dirname(f) !== dirname(file))
			const nearest = strictly.filter((f) => dirname(f) === dirname(strictly[0] as string))
			const holder = designFirst(nearest.filter(all))
			return holder.length === 1 ? to(holder[0] as string) : undefined
		}
		if (ids.some((id) => has(file, id))) return undefined
		const named = (files: string[]): string[] =>
			files.flatMap((f) => ids.filter((id) => has(f, id)).map((id) => `${shown(f)}#${id}`))
		const holders = designFirst([...above, ...under].filter((f) => ids.some((id) => has(f, id))))
		if (holders.length > 1)
			return { action: 'council', names: named(holders), reason: 'it names items of several files' }
		if (holders.length === 1 && all(holders[0] as string)) return to(holders[0] as string)
		const others = on.files.filter(
			(f) => f !== file && specRoot(f) !== undefined && !holders.includes(f) && ids.some((id) => has(f, id)),
		)
		if (holders.length === 0 && others.length === 0) return undefined
		return {
			action: 'council',
			names: named([...holders, ...others]),
			reason: 'no spec above or under this one declares it, and a spec outside its family does',
		}
	}

	/** The rewrite of an item to the keyed item through the file it names, which the command writes the key of (R472, R473). */
	const through = (
		file: string,
		list: List,
		item: string,
		target: string,
		members: string[] | undefined,
		found: string[] = [],
	): Omit<PlannedItem, 'file' | 'line' | 'statement' | 'list' | 'item' | 'kind'> => {
		// One ID is written alone, and a range or several items in braces (R481, R490).
		const fragment =
			members === undefined
				? ''
				: members.length === 1 && !(members[0] as string).includes('..')
					? `#${members[0]}`
					: `#{${members.join(', ')}}`
		const ref = outside(target) ? urlOf(target) : pathFrom(dirname(file), target)
		if (ref === undefined)
			return {
				action: 'council',
				names: found,
				reason: `${shown(target)} leaves the package, and no known repository address names it`,
			}
		return { action: 'rewrite', names: found, remove: { list, item }, add: [{ list, item: `${ref}${fragment}` }] }
	}

	function names(item: string, file: string, ctx: (typeof CTX)[List]): string[] {
		return resolver.names(item, file, ctx).map((n) => `${shown(resolve(n.file))}#${n.id}`)
	}

	/** A planned item read back through the keyed read: an added item that does not resolve is for the Council, with why. */
	function verified<T extends Pick<PlannedItem, 'action' | 'add' | 'remove' | 'entries' | 'names' | 'reason'>>(
		file: string,
		planned: T,
	): T {
		if (planned.action !== 'rewrite') return planned
		for (const a of planned.add ?? []) {
			if (a.list === 'sdd.decided-by' || /^[A-Za-z][A-Za-z0-9+.-]*:\/\//.test(a.item)) continue
			const r = off.ctx.resolver.resolveItem(a.item, file, CTX[a.list])
			if (!r.ok) {
				const { add: _add, remove: _remove, entries: _entries, ...kept } = planned
				return { ...kept, action: 'council', reason: `${a.item} does not resolve: ${r.why}` } as T
			}
		}
		return planned
	}

	let failures = 0
	for (const file of [...off.files].sort()) {
		if (scope !== undefined && !scope.has(file)) continue
		const found = off.findings(file)
		failures += found.failures.length
		const items: PlannedItem[] = []
		for (const cite of found.cites) {
			if (cite.resolution.ok) continue
			const { kind: given, ...rest } = verified(file, planItem(file, cite))
			const kind = given ?? kindOf(cite.item)
			const planned: PlannedItem = {
				file: off.shown(file),
				line: cite.line,
				statement: cite.statement,
				list: cite.list,
				item: cite.item,
				kind,
				...rest,
			}
			items.push(planned)
			plan.items++
			plan.counts[kind]++
			plan.actions[planned.action]++
			if (planned.action === 'council') plan.council.push(planned)
			if (planned.action === 'attribute') plan.attribution.push(planned)
		}
		if (items.length > 0) plan.files.push({ file: off.shown(file), items })
	}
	plan.failures = failures
	return plan
}

/** A source named for a decision written with no source, from the evidence of the dated record (cyber-sdd#289 Q-U8-1). */
export interface Attribution {
	/** The spec file, relative to the project. */
	file: string
	/** The statement's ID or field as the plan names it, `the line` for a statement with no ID. */
	statement: string
	/** The decision as written, as `Q226 O346`. */
	item: string
	/** `cyber-sdd#289`, or `Council <date>`. */
	source: string
	/** What settles it, for the record paragraph of the statement. */
	evidence?: string
}

export interface ApplyOptions {
	/** What to apply: the decisions of `sdd.from` to `sdd.decided-by` (unit 8c), or every other item the plan rewrites (unit 8d). */
	kind: 'decision' | 'reference'
	/** Spec files or folders to apply to, relative to the project; the whole project when none. */
	parts?: string[]
	/** The sources named for the decisions written with none; a decision with no entry here is left as it is. */
	attribution?: readonly Attribution[]
}

interface AppliedFile {
	file: string
	/** The statements changed, and the items moved or rewritten. */
	statements: number
	items: number
	/** The `imports:` keys added. */
	entries: string[]
	/** The statements the command refused, with why; nothing of them was written. */
	refused: { statement: string; message: string }[]
	/** The rewritten items that do not resolve to the same statements with the legacy read off. */
	unverified: string[]
}

export interface Applied {
	dryRun: false
	kind: 'decision' | 'reference'
	files: AppliedFile[]
	statements: number
	items: number
	/** The decisions with no source that no attribution names: left as written. */
	left: PlannedItem[]
	/** Whether every statement was written and every rewritten item reads back to what it named. */
	ok: boolean
}

const FIELD = /^(Trigger|Entry node|Entry points|Inputs|Success|Extensions)$/
const ID_NAME = /^[A-Z]+\d+(?:\.\d+)*[a-z]?$/

/** The pairs of a source and a label a list of decision items names: `cyber-sdd#289 {Q1, O2}` is two. */
function pairsOf(items: readonly string[]): Set<string> {
	const out = new Set<string>()
	for (const item of items) {
		const m = SOURCED_DECISION.exec(item)
		if (m === null) continue
		const labels = (m[2] ?? '')
			.replace(/^\{|\}$/g, '')
			.split(/[\s,]+/)
			.filter((l) => l !== '')
		for (const l of labels.length === 0 ? [''] : labels) out.add(`${m[1]} ${l}`.trim())
	}
	return out
}

/** What one planned item moves: the list it leaves and the items it adds, each to its list. */
interface Wanted {
	i: PlannedItem
	remove: { list: List; item: string } | undefined
	add: { list: List; item: string }[]
	evidence: string | undefined
}

/**
 * Moves the decisions of `sdd.from` to `sdd.decided-by` (kind `decision`), or rewrites every other item the plan rewrites
 * to its keyed form (kind `reference`), for the spec files of a project, through the commands: an `imports:` entry through
 * `changeEntry`, and each statement through `updateStatement`, which the write step checks and writes with the registry
 * and the record, and which adds the `imports:` entry an item needs (R473). Files run in sorted order and statements in
 * file order, so a rerun matches (R472). A file is checked afterwards: every item it rewrote reads back with the legacy
 * read off to the statements the legacy read named.
 */
export function applyRefsMigration(root: string, options: ApplyOptions): Applied {
	const base = resolve(root)
	const reference = options.kind === 'reference'
	const named = new Map((options.attribution ?? []).map((a) => [`${a.file}\0${a.statement}\0${a.item}`, a]))
	const keyOf = (file: string, i: PlannedItem): string => `${file}\0${i.statement}\0${i.item}`
	const plan = planRefsMigration(base, { ...(options.parts ? { parts: options.parts } : {}) })
	const result: Applied = { dryRun: false, kind: options.kind, files: [], statements: 0, items: 0, left: [], ok: true }
	const wanted = (file: string, items: PlannedItem[]): Wanted[] =>
		items.flatMap((i): Wanted[] => {
			if (reference) {
				if (i.kind === 'decision' || i.action !== 'rewrite') return []
				return [{ i, remove: i.remove, add: i.add ?? [], evidence: undefined }]
			}
			if (i.kind !== 'decision') return []
			if (i.action === 'rewrite') return [{ i, remove: i.remove, add: i.add ?? [], evidence: undefined }]
			if (i.action !== 'attribute') return []
			const a = named.get(keyOf(file, i))
			if (a === undefined) return []
			const labels = i.item.split(/\s+/)
			return [
				{
					i,
					remove: { list: i.list, item: i.item },
					add: labels.map((l) => ({ list: 'sdd.decided-by' as const, item: `${a.source} ${l}` })),
					evidence: a.evidence ?? a.source,
				},
			]
		})
	const unit = reference
		? '8d, the references are written as keyed items'
		: '8c, the decisions of sdd.from move to sdd.decided-by'
	for (const planned of plan.files) {
		const file = planned.file
		const done: AppliedFile = { file, statements: 0, items: 0, entries: [], refused: [], unverified: [] }
		let items = planned.items
		if (wanted(file, items).length === 0) continue
		// The `imports:` entries the decisions of this file name, once each (R473, R514).
		const needs = new Map<string, string>()
		if (!reference)
			for (const w of wanted(file, items)) {
				for (const e of w.i.entries ?? []) needs.set(e.key, e.url)
				const source = w.add[0]?.item.split(' ')[0] ?? ''
				const repo = issueSource(source)?.key
				if (repo !== undefined && SOURCE_REPOS[repo] !== undefined) needs.set(repo, SOURCE_REPOS[repo] as string)
			}
		for (const [key, url] of needs) {
			const r = changeEntry(
				base,
				{ action: 'add', into: 'imports', reference: url, key, file, cwd: base },
				{ legacy: true },
			)
			if (r.done) done.entries.push(key)
			else if (r.reason !== 'key-in-use') done.refused.push({ statement: `imports: ${key}`, message: r.message })
		}
		// The lines moved by the entries: read the file's items again.
		if (done.entries.length > 0) items = planRefsMigration(base, { parts: [file] }).files[0]?.items ?? []
		const expected: { statement: string; names: string[]; line: number; pairs: Set<string>; items: string[] }[] = []
		/** Applies one group of the items of a statement; false when the command refused it. */
		const applyGroup = (line: number, group: Wanted[]): boolean => {
			const name = (group[0] as Wanted).i.statement
			const address = addressOf(base, file, line, name)
			if (address === undefined) {
				done.refused.push({
					statement: `${file}:${line} ${name}`,
					message: 'no use case above the field line names its statement',
				})
				return false
			}
			const removes = {
				'sdd.from': new Set<string>(),
				'sdd.serves': new Set<string>(),
				'sdd.decided-by': new Set<string>(),
			}
			const adds = {
				'sdd.from': new Set<string>(),
				'sdd.serves': new Set<string>(),
				'sdd.decided-by': new Set<string>(),
			}
			for (const w of group) {
				if (w.remove !== undefined) removes[w.remove.list].add(w.remove.item)
				for (const a of w.add) adds[a.list].add(a.item)
			}
			for (const list of ['sdd.from', 'sdd.serves'] as const) adds[list] = withoutCovered(adds[list])
			const evidence = group.filter((w) => w.evidence !== undefined)
			const record = `Spec-integrity unit ${unit}.${
				evidence.length === 0
					? ''
					: ` The source of ${evidence.map((w) => `\`${w.i.item}\``).join(', ')} is named from the dated record: ${[...new Set(evidence.map((w) => w.evidence))].join(', ')}.`
			}`
			let tries = 0
			for (;;) {
				const r = updateStatement(
					base,
					{
						statement: address,
						cwd: base,
						removeFrom: [...removes['sdd.from']],
						removeServes: [...removes['sdd.serves']],
						addFrom: [...adds['sdd.from']],
						addServes: [...adds['sdd.serves']],
						addDecidedBy: [...adds['sdd.decided-by']],
						record,
					},
					{ legacy: true },
				)
				if (r.updated) {
					done.statements++
					done.items += group.length
					expected.push({
						statement: name,
						names: group.flatMap((w) => w.i.names),
						line,
						pairs: pairsOf([...adds['sdd.decided-by']]),
						items: group.map((w) => w.i.item),
					})
					return true
				}
				// An item the statement carries already, or a removal listed twice: the move goes on without it.
				if (++tries < 12 && r.item !== undefined && r.reason === 'already-carried') {
					const gone = (['sdd.from', 'sdd.serves', 'sdd.decided-by'] as const).some((l) =>
						adds[l].delete(r.item as string),
					)
					if (gone) continue
				}
				done.refused.push({ statement: address, message: r.message })
				return false
			}
		}
		const groups = new Map<number, Wanted[]>()
		for (const w of wanted(file, items)) groups.set(w.i.line, [...(groups.get(w.i.line) ?? []), w])
		// A statement with no ID is addressed by its line, which the entries a write adds above it move: it is found again after each write.
		const byLine: Wanted[][] = []
		for (const [line, group] of [...groups].sort((a, b) => a[0] - b[0])) {
			const name = (group[0] as Wanted).i.statement
			if (reference && !ID_NAME.test(name) && !FIELD.test(name)) byLine.push(group)
			else applyGroup(line, group)
		}
		const skipped = new Set<string>()
		const signature = (g: Wanted[]): string => g.map((w) => `${w.i.list}:${w.i.item}`).join('\0')
		for (let n = byLine.length; n > 0; n--) {
			const again = planRefsMigration(base, { parts: [file] }).files[0]?.items ?? []
			const left = new Map<number, Wanted[]>()
			for (const w of wanted(file, again)) {
				if (ID_NAME.test(w.i.statement) || FIELD.test(w.i.statement)) continue
				left.set(w.i.line, [...(left.get(w.i.line) ?? []), w])
			}
			const next = [...left].sort((a, b) => a[0] - b[0]).find(([, g]) => !skipped.has(signature(g)))
			if (next === undefined) break
			if (!applyGroup(next[0], next[1])) skipped.add(signature(next[1]))
		}
		// The check of the file: each rewritten item resolves with the legacy read off, and names what it named.
		if (expected.length > 0) {
			const off = readProject(base, { legacy: false })
			const abs = resolve(base, file)
			const found = off.findings(abs).cites
			const ctx = { 'sdd.from': 'from', 'sdd.serves': 'serves', 'sdd.decided-by': 'decided-by' } as const
			for (const e of expected) {
				if (!reference) {
					const at = found.filter((c) => c.list === 'sdd.decided-by' && c.line === e.line)
					const got = pairsOf(at.map((c) => c.item))
					const missing = [...e.pairs].filter((p) => !got.has(p))
					if (missing.length > 0 || at.some((c) => !c.resolution.ok))
						done.unverified.push(
							`${file}:${e.line} ${e.items.join(', ')}${missing.length > 0 ? ` (missing ${missing.join(', ')})` : ''}`,
						)
					continue
				}
				if (!ID_NAME.test(e.statement) || e.names.length === 0) continue
				const got = new Set(
					found
						.filter((c) => c.statement === e.statement)
						.flatMap((c) =>
							off.ctx.resolver.names(c.item, abs, ctx[c.list]).map((n) => `${off.shown(resolve(n.file))}#${n.id}`),
						),
				)
				const missing = e.names.filter((n) => !got.has(n))
				if (missing.length > 0)
					done.unverified.push(`${file} ${e.statement} ${e.items.join(', ')} (missing ${missing.join(', ')})`)
			}
			// What still fails is what the plan left for the Council, and nothing else.
			if (reference) {
				const stays = new Set(
					planned.items
						.filter((i) => i.kind === 'decision' || i.action !== 'rewrite')
						.map((i) => `${i.statement}\0${i.item}`),
				)
				for (const c of found)
					if (!c.resolution.ok && c.list !== 'sdd.decided-by' && !stays.has(`${c.statement}\0${c.item}`))
						done.unverified.push(`${file}:${c.line} ${c.statement} ${c.item}: ${c.resolution.why}`)
			}
		}
		result.files.push(done)
		result.statements += done.statements
		result.items += done.items
		if (done.refused.length > 0 || done.unverified.length > 0) result.ok = false
	}
	result.left = reference ? [] : plan.attribution.filter((i) => !named.has(keyOf(i.file, i)))
	return result
}

/** The items of one list without a member another item of the same file covers with a range: `R222` beside `R221..R223` (R491). */
function withoutCovered(items: ReadonlySet<string>): Set<string> {
	const parsed = [...items].map((item) => {
		const at = item.indexOf('#')
		const members =
			at < 0
				? []
				: item
						.slice(at + 1)
						.replace(/^\{|\}$/g, '')
						.split(/,\s*/)
		return { item, ref: at < 0 ? item : item.slice(0, at), members }
	})
	const covers = (range: string, id: string): boolean => {
		const r = /^([A-Z]+)(\d+)\.\.\1(\d+)$/.exec(range)
		const m = /^([A-Z]+)(\d+)$/.exec(id)
		return r !== null && m !== null && r[1] === m[1] && Number(r[2]) <= Number(m[2]) && Number(m[2]) <= Number(r[3])
	}
	const out = new Set<string>()
	for (const p of parsed) {
		if (p.members.length === 0) {
			out.add(p.item)
			continue
		}
		const others = parsed.filter((o) => o !== p && o.ref === p.ref).flatMap((o) => o.members)
		const kept = p.members.filter((m) => !others.some((o) => o !== m && o.includes('..') && covers(o, m)))
		if (kept.length === 0) continue
		out.add(
			kept.length === p.members.length
				? p.item
				: `${p.ref}#${kept.length === 1 && !(kept[0] as string).includes('..') ? kept[0] : `{${kept.join(', ')}}`}`,
		)
	}
	return out
}

/** How the commands name the statement at a line: its ID, a field bullet by its use case, a line with no ID by its line (R402, R493). */
function addressOf(base: string, file: string, line: number, name: string): string | undefined {
	if (ID_NAME.test(name)) return `${file}#${name}`
	if (!FIELD.test(name)) return `${file}:${line}`
	const doc = read(disk.read(resolve(base, file)))
	for (let k = line - 2; k >= 0; k--) {
		const l = doc.lines[k] as string
		if (doc.skip[k] || !(isStatementLine(l) || isHeadingStatement(l)) || isFieldLine(l)) continue
		const p = parseAt(doc, k)
		if (p.ok && p.id !== undefined && /^UC\d+$/.test(p.id)) return `${file}#${p.id} ${name}`
	}
	return undefined
}
