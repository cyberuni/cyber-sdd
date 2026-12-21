// The command that verifies the URLs of the spec set (spec-integrity UC34, R520, R521, R522, R523, R524, R525, R526,
// R527): each URL entry of an `implements:`, `imports:`, or `sources:` record and each URL item written inline in a
// reference list is read from the local checkout when it names a file of the repository the citing file is checked
// out in, and fetched otherwise, and reported as verified, broken, or unverified. The check (`project.ts`) never
// fetches; this is the one command that does, through an injectable `fetch`. It writes no file, the registry among them.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import { readEntries } from './entries.js'
import { declaredItems } from './labels.js'
import { declaredOf } from './list-items.js'
import { definedIds, git, read } from './markdown.js'
import { type Reading, readProject } from './reading.js'
import { type Ctx, classify, expandRange, fragmentOf } from './reference.js'
import { isUrl } from './refwrite.js'

/** What the command needs of a response, so a test's fake and Node's `fetch` both fit. */
interface Response {
	ok: boolean
	status: number
	text(): Promise<string>
}

/** The shape of Node's global `fetch` the command uses. */
export type Fetcher = (url: string, init: { signal: AbortSignal }) => Promise<Response>

/** The repository the citing files are checked out in (UC34.6). */
export interface Repo {
	owner: string
	name: string
	/** The repository's top folder, absolute. */
	root: string
	/** The branch the URL's default branch names, as `main`. */
	defaultBranch: string
}

export interface VerifyInput {
	/** The spec files or folders to verify, each read from `cwd`; the whole spec set when none is named. */
	parts?: string[]
	/** The folder a part is read from; the working directory by default. */
	cwd?: string
}

export interface VerifyOptions {
	/** The fetch; Node's global `fetch` by default. A test gives a fake and never meets the network. */
	fetch?: Fetcher
	/** How long one request may take, in milliseconds. */
	timeoutMs?: number
	/** How many times a request that failed in a way that may pass (a network error, a 429, a 5xx) is tried again. */
	retries?: number
	/** The wait before each new try, in milliseconds. */
	retryDelayMs?: number
	/** How many files are fetched at once. */
	concurrency?: number
	/** The repository the project is checked out in; read from git when none is given, and none when git tells none. */
	repo?: Repo | null
	/** Whether the forms before the keyed ones are read (resolve.ts `legacy`); true by default. */
	legacy?: boolean
}

type Verdict = 'verified' | 'broken' | 'unverified'

/** What the command found for one URL entry or one URL item. */
interface Verified {
	file: string
	line: number
	kind: 'entry' | 'item'
	/** The record of an entry: `implements`, `imports`, or `sources`. */
	record?: string
	/** The key of an entry. */
	key?: string
	/** The list of an item. */
	list?: string
	url: string
	verdict: Verdict
	/** The IDs the entry's key, or the item's fragment, cites and the file was held against. */
	cited: string[]
	/** The cited IDs the file does not hold, for a broken one. */
	missing: string[]
	/** How the file was read, when it was reached. */
	via?: 'fetched' | 'local' | 'git'
	/** Why it is broken or unverified. */
	cause?: string
	/** What the command notes on the side: a file of the project itself, a fragment not checked. */
	notes: string[]
	message: string
}

type Reason = 'missing-part'

export type VerifyResult =
	| {
			done: true
			/** False when any entry or item is broken; an unverified one never makes it false (R520, R521). */
			valid: boolean
			message: string
			verified: number
			broken: number
			unverified: number
			results: Verified[]
	  }
	| { done: false; reason: Reason; message: string; item?: string }

/** What reading one file at a URL gave. */
type Loaded =
	| { state: 'reached'; text: string; via: 'fetched' | 'local' | 'git'; path?: string }
	| { state: 'missing'; cause: string }
	| { state: 'unreached'; cause: string }

interface Target {
	file: string
	line: number
	kind: 'entry' | 'item'
	record?: string
	key?: string
	list?: string
	/** The URL as written. */
	url: string
	/** The IDs to hold the file against; empty when only whether it is reached is checked. */
	ids: string[]
	/** Why the IDs are not checked, a note. */
	notes: string[]
	/** An `implements:` entry, whose file must hold a spec (R527). */
	implementsSpec: boolean
}

const CTX: Record<string, Ctx> = { 'sdd.from': 'from', 'sdd.serves': 'serves', 'sdd.decided-by': 'decided-by' }
const sleep = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms))
const withoutFragment = (url: string): string => {
	const at = url.indexOf('#')
	return at < 0 ? url : url.slice(0, at)
}

/** The repository a folder is checked out in, from git: its top folder, its `origin` on GitHub, and its default branch. */
function repoOf(dir: string): Repo | null {
	const top = git(dir, 'rev-parse', '--show-toplevel')?.trim()
	const remote = git(dir, 'remote', 'get-url', 'origin')?.trim()
	const m = remote ? /github\.com[:/]([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/.exec(remote) : null
	if (!top || !m) return null
	const head = git(dir, 'symbolic-ref', '--short', 'refs/remotes/origin/HEAD')
		?.trim()
		.replace(/^origin\//, '')
	const has = (b: string) => git(dir, 'rev-parse', '--verify', '--quiet', `refs/heads/${b}`) !== undefined
	const defaultBranch = head || (has('main') ? 'main' : has('master') ? 'master' : 'main')
	return { owner: m[1] as string, name: m[2] as string, root: resolve(top), defaultBranch }
}

/** A GitHub file URL as the repository, and what follows it: the ref and the path, not yet told apart. */
function githubFile(url: string): { owner: string; name: string; rest: string } | undefined {
	const bare = withoutFragment(url).replace(/\?.*$/, '')
	const m =
		/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/(?:blob|raw)\/(.+)$/.exec(bare) ??
		/^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/(.+)$/.exec(bare)
	return m ? { owner: m[1] as string, name: m[2] as string, rest: m[3] as string } : undefined
}

/** What is fetched for a URL: a GitHub file URL is a page, so its raw file is read instead. */
function fetchUrl(url: string): string {
	const g = githubFile(url)
	return g ? `https://raw.githubusercontent.com/${g.owner}/${g.name}/${g.rest}` : withoutFragment(url)
}

/** Whether a URL's file is a spec: a `.spec.md` file, or a Markdown file under `.agents/spec/` (resolve.ts `specFiles`). */
function isSpecUrl(url: string): boolean {
	let path = withoutFragment(url)
	try {
		path = new URL(withoutFragment(url)).pathname
	} catch {}
	return path.endsWith('.spec.md') || (/\/\.agents\/spec\//.test(path) && path.endsWith('.md'))
}

/** The IDs a file's text holds as a spec's or an opted-in file's items, or undefined for a file that is no spec and does not opt in (UC24.38, R534). */
function held(text: string, url: string, spec: boolean): Set<string> | undefined {
	const items = declaredItems(text, url)
	const out = new Set<string>(items ? items.keys() : [])
	if (spec) {
		const doc = read(text)
		for (const id of definedIds(doc.lines, doc.skip)) out.add(id)
		return out
	}
	return items ? out : undefined
}

/** The IDs a fragment or a key's fragment names that the file is held against: each ID, and the two ends of a range. */
function idsOf(fragment: ReturnType<typeof fragmentOf>): string[] | undefined {
	if ('bad' in fragment) return undefined
	const out: string[] = []
	for (const m of fragment.members) {
		if ('bad' in m) return undefined
		if ('id' in m) out.push(m.id)
		else if (Array.isArray(expandRange(m.first, m.last))) out.push(m.first, m.last)
		else return undefined
	}
	return out
}

/** The line of a record's entry in a file's front matter, or the line of the record's name when it cannot be found. */
function entryLine(lines: string[], record: string, key: string): number {
	const from = lines.findIndex((l) => new RegExp(`^${record}\\s*:`).test(l))
	if (from < 0) return 1
	for (let i = from + 1; i < lines.length; i++) {
		const l = lines[i] as string
		if (/^\S/.test(l) && !/^\s*#/.test(l)) break
		if (new RegExp(`^\\s+${key}\\s*:`).test(l)) return i + 1
	}
	return from + 1
}

/** The URL entries and URL items of one spec file, with the IDs each is to hold (UC34). */
function targetsOf(reading: Reading, file: string): Target[] {
	const shown = reading.shown(file)
	const doc = reading.doc(file)
	const entries = readEntries(doc.front)
	const keys = declaredOf(entries)
	const front = doc.lines
	const cited = new Map<string, Set<string>>()
	const whole = new Set<string>()
	const items: Target[] = []
	const seen = new Set<string>()
	for (const c of reading.findings(file).cites) {
		const ctx = CTX[c.list] as Ctx
		const text = c.item.trim()
		const k = classify(text, ctx, keys)
		if (k.kind === 'keyed') {
			const ids = idsOf(k.fragment)
			if (ids) cited.set(k.key, new Set([...(cited.get(k.key) ?? []), ...ids]))
			else whole.add(k.key)
		} else if (k.kind === 'key') whole.add(k.key)
		// An item written as a URL inline, a `sdd.decided-by` item with labels after it too (UC34.7, UC34.3).
		const first = ctx === 'decided-by' ? (/^(\S+)(?:\s.*)?$/.exec(text)?.[1] ?? '') : text
		if (!isUrl(first) || (k.kind !== 'url' && ctx !== 'decided-by')) continue
		const once = `${c.line}\0${c.list}\0${first}`
		if (seen.has(once)) continue
		seen.add(once)
		const at = first.indexOf('#')
		const fragment = at < 0 ? undefined : first.slice(at + 1)
		const t: Target = {
			file: shown,
			line: c.line,
			kind: 'item',
			list: c.list,
			url: first,
			ids: [],
			notes: [],
			implementsSpec: false,
		}
		// An issue's or a pull request's URL is reported on whether it is reached, its labels not looked up (UC34.3).
		if (fragment !== undefined && fragment !== '' && !/\/(?:issues|pull)\/\d+/.test(first)) {
			const ids = idsOf(fragmentOf(fragment))
			if (ids) t.ids = ids
			else t.notes.push(`the fragment #${fragment} is no ID, so it was not checked (UC34.8)`)
		}
		items.push(t)
	}
	const targets: Target[] = []
	for (const record of ['implements', 'imports', 'sources'] as const)
		for (const [key, url] of entries[record]) {
			if (!isUrl(url)) continue
			targets.push({
				file: shown,
				line: entryLine(front, record, key),
				kind: 'entry',
				record,
				key,
				url,
				ids: [...(cited.get(key) ?? [])],
				notes: [],
				implementsSpec: record === 'implements',
			})
		}
	return [...targets, ...items]
}

/** Whether a path of a file's repository lies inside a folder. */
const inside = (dir: string, path: string): boolean => path === dir || path.startsWith(dir + sep)

/** Verifies the URLs of a project's spec files as UC34 says. `root` is the project's folder. */
export async function verifyUrls(
	root: string,
	input: VerifyInput = {},
	options: VerifyOptions = {},
): Promise<VerifyResult> {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const reading = readProject(base, { legacy: options.legacy ?? true })
	const doFetch: Fetcher = options.fetch ?? ((u, init) => globalThis.fetch(u, init))
	const timeoutMs = options.timeoutMs ?? 10_000
	const retries = options.retries ?? 1
	const retryDelayMs = options.retryDelayMs ?? 500
	const concurrency = Math.max(1, options.concurrency ?? 4)
	const repo = options.repo === undefined ? repoOf(base) : options.repo

	// UC34.5: a part that names no spec file or folder.
	let scope = reading.files
	if (input.parts !== undefined && input.parts.length > 0) {
		const set = new Set<string>()
		for (const part of input.parts) {
			const abs = resolve(cwd, part)
			const hit = reading.files.filter((f) => f === abs || f.startsWith(abs + sep))
			if (hit.length === 0 || !reading.fs.exists(abs))
				return {
					done: false,
					reason: 'missing-part',
					message: `${part} names no spec file or folder of the project, so nothing was verified`,
					item: part,
				}
			for (const f of hit) set.add(f)
		}
		scope = reading.files.filter((f) => set.has(f))
	}

	const targets = scope.flatMap((f) => targetsOf(reading, f))
	// UC34.4: no entry and no item is a URL.
	if (targets.length === 0)
		return {
			done: true,
			valid: true,
			message: 'no entry and no reference list item of what was named is a URL, so nothing was verified',
			verified: 0,
			broken: 0,
			unverified: 0,
			results: [],
		}

	/** One request, tried again where it may pass (UC34.1). */
	async function request(url: string): Promise<Loaded> {
		let cause = 'unreached'
		for (let attempt = 0; attempt <= retries; attempt++) {
			if (attempt > 0 && retryDelayMs > 0) await sleep(retryDelayMs)
			try {
				const res = await doFetch(fetchUrl(url), { signal: AbortSignal.timeout(timeoutMs) })
				if (res.ok) return { state: 'reached', text: await res.text(), via: 'fetched' }
				if (res.status === 404 || res.status === 410)
					return { state: 'missing', cause: `the file is missing (${res.status})` }
				if (res.status === 401 || res.status === 403)
					return { state: 'unreached', cause: `the host refused the request (${res.status}), as for a private file` }
				cause = res.status === 429 ? 'the host limits its rate (429)' : `the host answered ${res.status}`
				if (res.status !== 429 && res.status < 500) return { state: 'unreached', cause }
			} catch (e) {
				cause = `could not be fetched: ${e instanceof Error ? e.message : String(e)}`
			}
		}
		return { state: 'unreached', cause }
	}

	/** A URL that names a file of the repository the project is checked out in is read there, not fetched (UC34.6). */
	function local(url: string): Loaded | undefined {
		const g = githubFile(url)
		if (
			!g ||
			!repo ||
			g.owner.toLowerCase() !== repo.owner.toLowerCase() ||
			g.name.toLowerCase() !== repo.name.toLowerCase()
		)
			return undefined
		const rest = decodeURI(g.rest)
		if (rest.startsWith(`${repo.defaultBranch}/`)) {
			const path = resolve(repo.root, rest.slice(repo.defaultBranch.length + 1))
			if (!inside(repo.root, path) || !existsSync(path) || !statSync(path).isFile())
				return { state: 'missing', cause: `the file is missing from the working tree (${relative(repo.root, path)})` }
			return { state: 'reached', text: readFileSync(path, 'utf8'), via: 'local', path }
		}
		const segs = rest.split('/')
		let resolved = false
		for (let n = 1; n < segs.length; n++) {
			const ref = segs.slice(0, n).join('/')
			const path = segs.slice(n).join('/')
			if (git(repo.root, 'rev-parse', '--verify', '--quiet', `${ref}^{commit}`) === undefined) continue
			resolved = true
			const text = git(repo.root, 'show', `${ref}:${path}`)
			if (text !== undefined) return { state: 'reached', text, via: 'git', path: resolve(repo.root, path) }
		}
		// A ref the local objects hold, with no such file at it, is a file missing; a ref they do not hold is fetched.
		return resolved
			? { state: 'missing', cause: 'the file is missing at that ref of the local git objects' }
			: undefined
	}

	// Each file is read once, however many entries and items name it; at most `concurrency` are fetched at once.
	const cache = new Map<string, Promise<Loaded>>()
	let active = 0
	const waiting: (() => void)[] = []
	const slot = async <T>(run: () => Promise<T>): Promise<T> => {
		if (active >= concurrency) await new Promise<void>((go) => waiting.push(go))
		active++
		try {
			return await run()
		} finally {
			active--
			waiting.shift()?.()
		}
	}
	const load = (url: string): Promise<Loaded> => {
		const key = withoutFragment(url)
		let p = cache.get(key)
		if (!p) {
			const there = local(url)
			cache.set(key, (p = there ? Promise.resolve(there) : slot(() => request(url))))
		}
		return p
	}

	const results = await Promise.all(
		targets.map(async (t): Promise<Verified> => {
			const loaded = await load(t.url)
			const notes = [...t.notes]
			const out = (
				verdict: Verdict,
				more: { missing?: string[]; cause?: string; via?: Verified['via'] } = {},
			): Verified => {
				const { missing = [], cause, via } = more
				const what = t.kind === 'entry' ? `the ${t.record} entry ${t.key}` : `the ${t.list} item`
				const tail = [cause, ...notes].filter(Boolean).join('; ')
				return {
					file: t.file,
					line: t.line,
					kind: t.kind,
					...(t.record ? { record: t.record } : {}),
					...(t.key ? { key: t.key } : {}),
					...(t.list ? { list: t.list } : {}),
					url: t.url,
					verdict,
					cited: t.ids,
					missing,
					...(via ? { via } : {}),
					...(cause ? { cause } : {}),
					notes,
					message: `${t.file}:${t.line} ${what} ${t.url} is ${verdict}${tail === '' ? '' : `: ${tail}`}`,
				}
			}
			if (loaded.state === 'unreached') return out('unverified', { cause: loaded.cause })
			if (loaded.state === 'missing') return out('broken', { cause: loaded.cause })
			// UC34.2: a URL that names a file of the project itself, which a path in a record entry can name.
			if (loaded.path !== undefined && inside(base, loaded.path))
				notes.push('it names a file of the project itself, which a path in a record entry can name')
			const spec = isSpecUrl(t.url)
			if (t.implementsSpec && !spec)
				return out('broken', {
					cause: 'the file holds no spec, as an `implements:` path to a file that is not a spec is refused (UC32.5)',
					via: loaded.via,
				})
			if (t.ids.length === 0) return out('verified', { via: loaded.via })
			const has = held(loaded.text, t.url, spec)
			if (!has)
				return out('broken', {
					missing: t.ids,
					cause: 'the file is no spec and does not opt in, so it declares no item (UC24.38, R534)',
					via: loaded.via,
				})
			const missing = t.ids.filter((id) => !has.has(id))
			return missing.length > 0
				? out('broken', { missing, cause: `the file does not hold ${missing.join(', ')}`, via: loaded.via })
				: out('verified', { via: loaded.via })
		}),
	)
	results.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line))
	const count = (v: Verdict) => results.filter((r) => r.verdict === v).length
	const [verified, broken, unverified] = [count('verified'), count('broken'), count('unverified')]
	return {
		done: true,
		valid: broken === 0,
		message: `${broken === 0 ? 'valid' : 'not valid'}: ${verified} verified, ${broken} broken, ${unverified} unverified`,
		verified,
		broken,
		unverified,
		results,
	}
}
