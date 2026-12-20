// The dry-run plan of the migration of the spec files from the forms before the keyed ones to the keyed ones (spec-integrity
// unit 8). It reads the project twice, with the legacy read on and off, and for each item that fails with it off it plans
// the keyed item or items the legacy read of it names. It is one-shot: spec-integrity unit 8f deletes it with `legacy.ts`.
// It writes nothing; the apply that follows is built through the command libraries and the write step, never here.
import { dirname, relative, resolve, sep } from 'node:path'
import { readEntries } from './entries.js'
import { disk, type Files } from './files.js'
import type { List } from './integrity.js'
import { readProject } from './reading.js'
import { DECISION, STATEMENT_ID } from './reference.js'
import { pathFrom } from './refwrite.js'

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
	/** The `sources:` entries the added decisions need. */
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
	/** The repository the files outside the package are named through; the files are on its `main` branch. */
	repoUrl?: string
	fs?: Files
}

/** The repositories a decision source names, by the first part of `<repo>#<number>`. */
const SOURCE_REPOS: Readonly<Record<string, string>> = {
	'cyber-sdd': 'https://github.com/cyber-uni/cyber-sdd',
	'cyber-agentkit': 'https://github.com/cyber-uni/cyber-agentkit',
}
const REPO_URL = SOURCE_REPOS['cyber-sdd'] as string

const CTX = { 'sdd.from': 'from', 'sdd.serves': 'serves', 'sdd.decided-by': 'decided-by' } as const
const KINDS: RefKind[] = ['decision', 'path', 'parent', 'path-id', 'wildcard', 'bare-id', 'removed', 'range', 'other']
const BARE_DECISIONS = new RegExp(`^${DECISION}(?: ${DECISION})*$`)
const SOURCED_DECISION = /^(Council \d{4}-\d{2}-\d{2}|[\w.-]+#\d+)(?: (.+))?$/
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

/** Plans the rewrite of every item that fails with the legacy read off, and writes nothing. */
export function planRefsMigration(root: string, options: PlanOptions = {}): Plan {
	const base = resolve(root)
	const fs = options.fs ?? disk
	const repoUrl = options.repoUrl ?? REPO_URL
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
	const urlOf = (file: string): string | undefined =>
		repoRoot === undefined || relative(repoRoot, file).startsWith('..')
			? undefined
			: `${repoUrl}/blob/main/${relative(repoRoot, file).split(sep).join('/')}`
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
			const repo = source.startsWith('Council ') ? undefined : (source.split('#')[0] as string)
			const url = repo === undefined ? undefined : SOURCE_REPOS[repo]
			if (repo !== undefined && url === undefined)
				return council(`the source repository ${repo} has no URL the plan knows`)
			const declared = readEntries(on.doc(file).front).sources.has(repo ?? '')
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
			return through(file, list, item, target, undefined)
		}
		if (kind === 'wildcard')
			return council('a wildcard names no keyed item the plan knows (Q-U8-4)', names(item, file, ctx))
		// The statements the legacy read names, held to the files that declare them: a spec file by what it defines, any other file that exists.
		const range = /(\S+) to (\S+)$/.exec(item)
		const named = resolver.names(item, file, ctx)
		const ids = [...new Set(named.map((n) => n.id))]
		if (ids.length === 0) return council('the legacy read names no statement')
		const holders = (id: string): string[] => [
			...new Set(
				named
					.filter((n) => n.id === id)
					.map((n) => resolve(n.file))
					.filter((f) => on.defined.get(on.shown(f))?.has(id) ?? fs.isFile(f)),
			),
		]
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
				reason: `${shown(target)} leaves the package, and no repository names it`,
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
