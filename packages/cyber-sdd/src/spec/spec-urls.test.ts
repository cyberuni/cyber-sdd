import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkProject } from './project.js'
import { REGISTRY_FILE } from './registry.js'
import {
	type Fetcher,
	type Repo,
	type VerifyInput,
	type VerifyOptions,
	type VerifyResult,
	verifyUrls,
} from './spec-urls.js'

let root: string
const at = (path: string) => join(root, path)
const put = (path: string, text: string) => {
	mkdirSync(dirname(at(path)), { recursive: true })
	writeFileSync(at(path), text)
}
const get = (path: string) => readFileSync(at(path), 'utf8')
const stmt = (id: string, ann = '', state = 'directed') =>
	`- **${id}** (${state}) text of ${id}.\n  <!-- ail${ann === '' ? '' : ` ${ann}`} -->\n`
const spec = (records: string, ...items: string[]) =>
	`---\nmetadata:\n  ail: "1.0"\n${records}---\n\n# T\n\n## Requirements\n\n${items.join('')}\n## Notes\n\nplain.\n`
const DESIGN = '.agents/spec/README.md'
const cite = (id: string, from: string, more = '') =>
	stmt(id, `sdd.from: ${from}${more === '' ? '' : `; ${more}`}`, 'induced')
const NOTHING_HELD = '<!-- ail 1.0 -->\n\n# Nothing\n'
/** A remote spec holding R1 and R2, an evidence file that opts in holding E1, and a file that does not opt in. */
const REMOTE_SPEC =
	'---\nmetadata:\n  ail: "1.0"\n---\n\n# Remote\n\n- **R1** (approved) one.\n- **R2** (approved) two.\n'
const REMOTE_EVIDENCE = '<!-- ail 1.0 -->\n\n# Evidence\n\n- **E1**: finding\n'
const PLAIN = '# Plain\n\n- R1 looks like an item.\n'
const SPEC_URL = 'https://example.com/p/.agents/spec/x/README.md'
const EVIDENCE_URL = 'https://example.com/p/.research/e/evidence.md'
const PLAIN_URL = 'https://example.com/p/notes.md'

interface Web {
	fetch: Fetcher
	/** The URLs asked for, in order. */
	calls: string[]
}
/** A fake `fetch`: a URL to its text, a status, or an error to throw. */
const web = (pages: Record<string, string | number | Error>): Web => {
	const calls: string[] = []
	const fetch: Fetcher = async (url) => {
		calls.push(url)
		const page = pages[url] ?? 404
		if (page instanceof Error) throw page
		if (typeof page === 'number') return { ok: false, status: page, text: async () => '' }
		return { ok: true, status: 200, text: async () => page }
	}
	return { fetch, calls }
}
const PAGES = { [SPEC_URL]: REMOTE_SPEC, [EVIDENCE_URL]: REMOTE_EVIDENCE, [PLAIN_URL]: PLAIN }
const noRepo: VerifyOptions = { repo: null, retryDelayMs: 0, githubToken: null }
const run = (w: Web, input: VerifyInput = {}, options: VerifyOptions = {}) =>
	verifyUrls(root, { cwd: root, ...input }, { ...noRepo, fetch: w.fetch, ...options })
type Done = Extract<VerifyResult, { done: true }>
const done = async (w: Web, input: VerifyInput = {}, options: VerifyOptions = {}): Promise<Done> => {
	const r = await run(w, input, options)
	expect(r.done, JSON.stringify(r)).toBe(true)
	return r as Done
}
const records = (entries: string, record = 'imports') => entries.replace(/^ {2}(?=\S)/gm, `  ail.${record}.`)
const project = (front: string, ...items: string[]) => put(DESIGN, spec(front, stmt('R1'), ...items))

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'spec-urls-'))
	put('package.json', '{}\n')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

/** A git repository at the project's folder, its `origin` on GitHub as `acme/proj`, with the files committed on `main`. */
const repo = (): Repo => {
	const git = (...args: string[]) =>
		spawnSync(
			'git',
			[
				'-c',
				'user.name=t',
				'-c',
				'user.email=t@t',
				'-c',
				'commit.gpgsign=false',
				'-c',
				'tag.gpgSign=false',
				'-c',
				'core.editor=true',
				...args,
			],
			{
				cwd: root,
				encoding: 'utf8',
			},
		)
	git('init', '-q', '-b', 'main')
	git('remote', 'add', 'origin', 'https://github.com/acme/proj.git')
	return { owner: 'acme', name: 'proj', root, defaultBranch: 'main' }
}
const gitIn = (...args: string[]) =>
	spawnSync(
		'git',
		[
			'-c',
			'user.name=t',
			'-c',
			'user.email=t@t',
			'-c',
			'commit.gpgsign=false',
			'-c',
			'tag.gpgSign=false',
			'-c',
			'core.editor=true',
			...args,
		],
		{
			cwd: root,
			encoding: 'utf8',
		},
	)

describe('verify the URLs of the spec set (spec-integrity#UC34)', () => {
	it('E1: each URL entry is reported with its file and line as verified, broken naming each missing ID, or unverified, and no file is written', async () => {
		project(
			records(
				`  good: ${SPEC_URL}\n  lacking: ${SPEC_URL.replace('x/', 'y/')}\n  gone: https://example.com/gone.md\n  away: https://example.com/away.md\n`,
			),
			cite('X1', 'good#R1, good#{R2}, lacking#{R1, R9, R8}, gone#R1, away#R1'),
		)
		const w = web({ ...PAGES, [SPEC_URL.replace('x/', 'y/')]: REMOTE_SPEC, 'https://example.com/away.md': 403 })
		const before = { design: get(DESIGN), registry: existsSync(at(REGISTRY_FILE)) }
		const r = await done(w)
		const by = Object.fromEntries(r.results.map((x) => [x.key, x]))
		expect(by.good).toMatchObject({
			file: DESIGN,
			line: 4,
			kind: 'entry',
			record: 'imports',
			verdict: 'verified',
			cited: ['R1', 'R2'],
		})
		expect(by.lacking).toMatchObject({ line: 5, verdict: 'broken', missing: ['R9', 'R8'] })
		expect(by.gone).toMatchObject({ line: 6, verdict: 'broken' })
		expect(by.away).toMatchObject({ line: 7, verdict: 'unverified' })
		expect(r).toMatchObject({ valid: false, verified: 1, broken: 2, unverified: 1 })
		expect(get(DESIGN)).toBe(before.design)
		expect(existsSync(at(REGISTRY_FILE))).toBe(before.registry)
	})

	it('E2: an entry that cannot be reached is unverified with its cause and leaves the outcome as it would be without it, and the check stays offline', async () => {
		project(
			records(
				'  net: https://example.com/net.md\n  priv: https://example.com/priv.md\n  rate: https://example.com/rate.md\n  down: https://example.com/down.md\n',
			),
			cite('X1', 'net#R1, priv#R1, rate#R1, down#R1'),
		)
		const w = web({
			'https://example.com/net.md': new Error('getaddrinfo ENOTFOUND example.com'),
			'https://example.com/priv.md': 403,
			'https://example.com/rate.md': 429,
			'https://example.com/down.md': 503,
		})
		const r = await done(w)
		expect(r).toMatchObject({ valid: true, verified: 0, broken: 0, unverified: 4 })
		const cause = (key: string) => r.results.find((x) => x.key === key)?.cause
		expect(cause('net')).toContain('ENOTFOUND')
		expect(cause('priv')).toContain('403')
		expect(cause('rate')).toContain('rate')
		expect(cause('down')).toContain('503')
		// The check fetches nothing and gives the same outcome whether or not a URL can be reached.
		const calls = w.calls.length
		expect(checkProject(root, {}).failures).toEqual([])
		expect(w.calls.length).toBe(calls)
	})

	it('E3: a URL that names a file of the project itself is reported with the rest and noted as one a path in a record entry can name', async () => {
		const r0 = repo()
		put('docs/note.md', REMOTE_EVIDENCE)
		project(
			records('  note: https://github.com/acme/proj/blob/main/docs/note.md\n'),
			cite('X1', 'note#E1, https://github.com/acme/proj/blob/main/docs/note.md#E1'),
		)
		const w = web({})
		const r = await done(w, {}, { repo: r0 })
		expect(r.results).toHaveLength(2)
		for (const x of r.results) {
			expect(x.verdict).toBe('verified')
			expect(x.notes.join(' ')).toContain('names a file of the project itself')
		}
		expect(w.calls).toEqual([])
	})

	const API = 'https://api.github.com/repos/acme/repo'
	const page = (n: number) => `?per_page=100&page=${n}`
	const comments = (...bodies: string[]) => JSON.stringify(bodies.map((body) => ({ body })))
	const issue = (body = '', more = {}) => JSON.stringify({ title: 'T', body, ...more })
	const REPO = 'https://github.com/acme/repo'
	const sources = (r: Done) => r.results.filter((x) => x.kind === 'source')

	it('E4: an issue, pull request, or merge request a statement cites is looked up once for a file, by its number or its URL, with every label cited from it', async () => {
		project(
			records(`  cyber-sdd: ${REPO}\n  lab: https://gitlab.com/acme/lab\n`),
			stmt('X1', `sdd.from: R1; sdd.decided-by: cyber-sdd#4 Q1, ${REPO}/issues/4 F9`, 'induced'),
			stmt('X2', 'sdd.decided-by: cyber-sdd#4 {Q2, O3}', 'induced'),
			stmt('X3', 'sdd.from: cyber-sdd#5; sdd.decided-by: lab!7 Q1', 'induced'),
		)
		const w = web({
			[REPO]: 'home',
			'https://gitlab.com/acme/lab': 'home',
			[`${API}/issues/4`]: issue('Q1 and O1–O5'),
			[`${API}/issues/4/comments${page(1)}`]: comments('Q2: yes', '**F9** found'),
			[`${API}/issues/5`]: issue(),
			'https://gitlab.com/api/v4/projects/acme%2Flab/merge_requests/7': JSON.stringify({ description: 'x' }),
			[`https://gitlab.com/api/v4/projects/acme%2Flab/merge_requests/7/notes${page(1)}`]: comments('Q1'),
		})
		const r = await done(w)
		expect(r).toMatchObject({ valid: true, broken: 0, unverified: 0 })
		expect(sources(r).map((x) => [x.list, x.verdict, x.cited])).toEqual([
			['sdd.decided-by', 'verified', ['Q1', 'F9', 'Q2', 'O3']],
			['sdd.from', 'verified', []],
			['sdd.decided-by', 'verified', ['Q1']],
		])
		expect(w.calls.filter((c) => c === `${API}/issues/4`)).toHaveLength(1)
		// a thread cited with no label has no comment read
		expect(w.calls).not.toContain(`${API}/issues/5/comments${page(1)}`)
	})

	it('E15: a number the repository does not hold, or a label its thread does not name, is broken, with the line of each label', async () => {
		project(
			records(`  cyber-sdd: ${REPO}\n`),
			stmt('X1', 'sdd.decided-by: cyber-sdd#4 {Q1, Q9}', 'induced'),
			stmt('X2', 'sdd.decided-by: cyber-sdd#404 Q1', 'induced'),
		)
		const full = comments(...Array.from({ length: 100 }, () => 'nothing'))
		const w = web({
			[REPO]: 'home',
			[API]: '{}',
			[`${API}/issues/4`]: issue(),
			[`${API}/issues/4/comments${page(1)}`]: full,
			[`${API}/issues/4/comments${page(2)}`]: comments('Q1'),
		})
		const r = await done(w)
		expect(r.valid).toBe(false)
		const [labels, number] = sources(r)
		expect(labels).toMatchObject({ verdict: 'broken', cited: ['Q1', 'Q9'], missing: ['Q9'] })
		expect(labels?.message).toContain(`the thread does not name Q9 (line ${labels?.line})`)
		expect(number).toMatchObject({ verdict: 'broken', cause: 'acme/repo holds no issue or pull request 404' })
	})

	it('E15: a pull request is read with its reviews and its review comments', async () => {
		project(records(`  cyber-sdd: ${REPO}\n`), stmt('X1', 'sdd.decided-by: cyber-sdd#6 {Q1, Q2}', 'induced'))
		const w = web({
			[REPO]: 'home',
			[`${API}/issues/6`]: issue('', { pull_request: {} }),
			[`${API}/issues/6/comments${page(1)}`]: comments(),
			[`${API}/pulls/6/reviews${page(1)}`]: comments('Q1'),
			[`${API}/pulls/6/comments${page(1)}`]: comments('Q2'),
		})
		expect(sources(await done(w))[0]).toMatchObject({ verdict: 'verified' })
	})

	it('E16: a thread that cannot be reached is a warning and never a failure: offline, refused, limited, private, or on another host', async () => {
		const entry = records(`  cyber-sdd: ${REPO}\n`)
		project(entry, stmt('X1', 'sdd.decided-by: cyber-sdd#4 Q1', 'induced'))
		const cases: [Record<string, string | number | Error>, string][] = [
			[{ [`${API}/issues/4`]: new Error('offline') }, 'offline'],
			[{ [`${API}/issues/4`]: 403 }, '403'],
			[{ [`${API}/issues/4`]: 429 }, 'limits its rate'],
			[{ [`${API}/issues/4`]: '<html>' }, 'no JSON'],
			// a private repository answers 404 for the thread and for itself
			[{}, 'acme/repo is private or missing'],
			// a label is missing only from a thread read whole
			[{ [`${API}/issues/4`]: issue(), [`${API}/issues/4/comments${page(1)}`]: 500 }, 'Q1 (line'],
		]
		for (const [pages, cause] of cases) {
			const r = await done(web({ [REPO]: 'home', ...pages }))
			expect(r, cause).toMatchObject({ valid: true, broken: 0, unverified: 1 })
			expect(sources(r)[0]?.cause, cause).toContain(cause)
		}
		project(records('  other: https://example.com/a/b\n'), stmt('X1', 'sdd.decided-by: other#4 Q1', 'induced'))
		const w = web({ 'https://example.com/a/b': 'home' })
		expect(await done(w)).toMatchObject({ valid: true, unverified: 1 })
		expect(w.calls).toEqual(['https://example.com/a/b'])
	})

	it('E16: a thread its host may hide, and an answer that is no thread, are warnings too', async () => {
		project(records(`  cyber-sdd: ${REPO}\n`), stmt('X1', 'sdd.decided-by: cyber-sdd#4 Q1', 'induced'))
		const seen = { [REPO]: 'home', [API]: '{}' }
		const cases: [Record<string, string | number>, string][] = [
			// issues turned off
			[{ [`${API}/issues/4`]: 410 }, 'hides issue or pull request 4'],
			[{ [`${API}/issues/4`]: 'null' }, 'gave no issue'],
			[{ [`${API}/issues/4`]: '{"message":"x"}' }, 'gave no issue'],
			[
				{ [`${API}/issues/4`]: issue(), [`${API}/issues/4/comments${page(1)}`]: '{"message":"x"}' },
				'no list of comments',
			],
		]
		for (const [pages, cause] of cases) {
			const r = await done(web({ ...seen, ...pages }))
			expect(r, cause).toMatchObject({ valid: true, broken: 0, unverified: 1 })
			expect(sources(r)[0]?.cause).toContain(cause)
		}
		// GitLab answers a confidential issue as missing, and leaves internal notes out of the list
		const LAB = 'https://gitlab.com/api/v4/projects/acme%2Flab'
		project(records('  lab: https://gitlab.com/acme/lab\n'), stmt('X1', 'sdd.decided-by: lab#7 Q1', 'induced'))
		const lab = { 'https://gitlab.com/acme/lab': 'home', [LAB]: '{}' }
		for (const pages of [
			{} as Record<string, string>,
			{ [`${LAB}/issues/7`]: JSON.stringify({ title: 'x' }), [`${LAB}/issues/7/notes${page(1)}`]: comments() },
		])
			expect(await done(web({ ...lab, ...pages }))).toMatchObject({ valid: true, broken: 0, unverified: 1 })
	})

	it('E16: a spent rate limit of GitHub is named as one', async () => {
		project(records(`  cyber-sdd: ${REPO}\n`), stmt('X1', 'sdd.decided-by: cyber-sdd#4 Q1', 'induced'))
		const fetch: Fetcher = async () => ({
			ok: false,
			status: 403,
			headers: { get: (name) => (name === 'x-ratelimit-remaining' ? '0' : null) },
			text: async () => '',
		})
		const r = await done({ fetch, calls: [] })
		expect(r).toMatchObject({ valid: true, broken: 0 })
		expect(sources(r)[0]?.cause).toContain('limits its rate (403); set GH_TOKEN')
	})

	it('E16: a thread that moved where it is not seen is a warning, and a page with a next one is followed whatever its length', async () => {
		project(records(`  cyber-sdd: ${REPO}\n`), stmt('X1', 'sdd.decided-by: cyber-sdd#4 Q1', 'induced'))
		const answer =
			(moved: boolean): Fetcher =>
			async (url) => {
				if (url === `${API}/issues/4` && moved)
					return { ok: false, status: 404, redirected: true, text: async () => '' }
				const next = url.endsWith('&page=1') ? '<x>; rel="next"' : null
				const text = url.endsWith('&page=2') ? comments('Q1') : url.endsWith('&page=1') ? comments('no') : issue()
				return { ok: true, status: 200, headers: { get: () => next }, text: async () => text }
			}
		expect(await done({ fetch: answer(true), calls: [] })).toMatchObject({ valid: true, unverified: 1 })
		expect(await done({ fetch: answer(false), calls: [] })).toMatchObject({ valid: true, unverified: 0 })
	})

	it('E18: a file GitHub or GitLab answers as missing is broken only when its repository is seen, and a sign-in page is no file', async () => {
		const file = 'https://github.com/acme/other/blob/main/a.spec.md'
		project(records(`  o: https://github.com/acme/other\n  f: ${file}\n`), stmt('X1', 'sdd.from: f#E1', 'induced'))
		expect(await done(web({}))).toMatchObject({ valid: true, broken: 0, unverified: 2 })
		const seen = await done(web({ 'https://github.com/acme/other': 'home' }))
		expect(seen).toMatchObject({ valid: false, broken: 1 })
		expect(seen.results.find((x) => x.verdict === 'broken')?.key).toBe('f')
		project(records('  g: https://gitlab.com/a/b/-/raw/main/a.spec.md\n'), stmt('X1', 'sdd.from: g#E1', 'induced'))
		const signIn: Fetcher = async () => ({
			ok: true,
			status: 200,
			redirected: true,
			url: 'https://gitlab.com/users/sign_in',
			text: async () => '<html>',
		})
		expect(await done({ fetch: signIn, calls: [] })).toMatchObject({ valid: true, broken: 0, unverified: 1 })
	})

	it('E18: a path that is no valid URL path is reported with the rest', async () => {
		const r0 = repo()
		project(records('  z: https://github.com/acme/proj/blob/main/a%zz.md\n'))
		expect(await done(web({}), {}, { repo: r0 })).toMatchObject({ valid: false, broken: 1 })
	})

	it('E17: a token no header can carry is left out, so no message prints it', async () => {
		project(records(`  cyber-sdd: ${REPO}\n`), stmt('X1', 'sdd.decided-by: cyber-sdd#4 Q1', 'induced'))
		const sent: (string | undefined)[] = []
		const fetch: Fetcher = async (_, init) => {
			sent.push(init.headers?.authorization)
			return { ok: false, status: 403, text: async () => '' }
		}
		await done({ fetch, calls: [] }, {}, { githubToken: 'sec\nret' })
		expect(sent.every((t) => t === undefined)).toBe(true)
		await done({ fetch, calls: [] }, {}, { githubToken: 'secret\n' })
		expect(sent).toContain('Bearer secret')
	})

	it('E13: no more than the bound are fetched at once, a waiting one included', async () => {
		project(records(Array.from({ length: 12 }, (_, i) => `  k${i}: https://example.com/${i}.md\n`).join('')))
		let now = 0
		let most = 0
		const fetch: Fetcher = async () => {
			most = Math.max(most, ++now)
			await Promise.resolve()
			now--
			return { ok: true, status: 200, text: async () => 'x' }
		}
		await done({ fetch, calls: [] }, {}, { concurrency: 2 })
		expect(most).toBe(2)
	})

	it("E17: a token goes to GitHub's API and to no other host", async () => {
		project(
			records(`  cyber-sdd: ${REPO}\n  lab: https://gitlab.com/acme/lab\n  e: ${EVIDENCE_URL}\n`),
			stmt('X1', 'sdd.decided-by: cyber-sdd#4 Q1, lab#4 Q1', 'induced'),
		)
		const sent = new Map<string, string | undefined>()
		const fetch: Fetcher = async (url, init) => {
			sent.set(url, init.headers?.authorization)
			return { ok: false, status: 403, text: async () => '' }
		}
		await done({ fetch, calls: [] }, {}, { githubToken: 'secret' })
		expect(sent.get(`${API}/issues/4`)).toBe('Bearer secret')
		expect([...sent].filter(([, t]) => t !== undefined).map(([u]) => u)).toEqual([`${API}/issues/4`])
		expect(sent.size).toBeGreaterThan(3)
	})

	it('E5: a set with no URL entry and no URL item says so, is valid, and fetches nothing', async () => {
		project(records('  other: ./other/README.md\n'), cite('X1', 'R1, other'))
		put('.agents/spec/other/README.md', spec('', stmt('R1')))
		const w = web({})
		const r = await done(w)
		expect(r).toMatchObject({ valid: true, verified: 0, broken: 0, unverified: 0, results: [] })
		expect(r.message).toContain('no entry and no reference list item')
		expect(w.calls).toEqual([])
	})

	it('E6: a part that names no spec file or folder is named and nothing is verified, and the parts named limit what is verified', async () => {
		project(records(`  a: ${SPEC_URL}\n`), cite('X1', 'a#R1'))
		put('.agents/spec/other/README.md', spec(records(`  b: ${PLAIN_URL}\n`), stmt('R1'), cite('X2', 'b')))
		const w = web(PAGES)
		const bad = await run(w, { parts: ['.agents/spec/nope.md'] })
		expect(bad).toMatchObject({ done: false, reason: 'missing-part', item: '.agents/spec/nope.md' })
		expect(w.calls).toEqual([])
		const some = await done(w, { parts: ['.agents/spec/other'] })
		expect(some.results.map((x) => x.key)).toEqual(['b'])
	})

	it('E7: a URL naming the default branch of the repository the project is checked out in is read from the working tree, fetched never, before the change is merged or offline', async () => {
		const r0 = repo()
		put('.research/e/evidence.md', REMOTE_EVIDENCE)
		const ok = 'https://github.com/acme/proj/blob/main/.research/e/evidence.md'
		project(
			records(
				`  e: ${ok}\n  gone: https://github.com/acme/proj/blob/main/.research/e/gone.md\n  other: https://github.com/acme/else/blob/main/x.md\n`,
			),
			cite('X1', 'e#E1, gone#E1, other#R1'),
		)
		const w = web({ 'https://raw.githubusercontent.com/acme/else/main/x.md': new Error('offline') })
		const r = await done(w, {}, { repo: r0, retries: 0 })
		const by = Object.fromEntries(r.results.map((x) => [x.key, x]))
		expect(by.e).toMatchObject({ verdict: 'verified', via: 'local' })
		expect(by.gone).toMatchObject({ verdict: 'broken' })
		// A repository other than the project's is fetched, from its raw file.
		expect(by.other).toMatchObject({ verdict: 'unverified' })
		expect(w.calls).toEqual(['https://raw.githubusercontent.com/acme/else/main/x.md'])
	})

	it('E8: a URL pinned to another branch, a tag, or a commit is read from the local git objects, fetched when they do not hold it, and unverified when neither reaches it', async () => {
		const r0 = repo()
		put('.research/e/evidence.md', REMOTE_EVIDENCE)
		gitIn('add', '-A')
		gitIn('commit', '-q', '-m', 'first')
		gitIn('tag', '-m', 'v1', 'v1')
		const sha = (gitIn('rev-parse', 'HEAD').stdout as string).trim()
		put('.research/e/evidence.md', NOTHING_HELD)
		const url = (ref: string, file = '.research/e/evidence.md') => `https://github.com/acme/proj/blob/${ref}/${file}`
		project(
			records(
				`  tag: ${url('v1')}\n  sha: ${url(sha)}\n  nofile: ${url('v1', 'nope.md')}\n  far: ${url('v9')}\n  dead: ${url('v8')}\n`,
			),
			cite('X1', 'tag#E1, sha#E1, nofile#E1, far#E1, dead#E1'),
		)
		const w = web({
			'https://github.com/acme/proj': 'home',
			'https://raw.githubusercontent.com/acme/proj/v9/.research/e/evidence.md': REMOTE_EVIDENCE,
		})
		const r = await done(w, {}, { repo: r0 })
		const by = Object.fromEntries(r.results.map((x) => [x.key, x]))
		// The working tree no longer holds E1; the tag and the commit do.
		expect(by.tag).toMatchObject({ verdict: 'verified', via: 'git' })
		expect(by.sha).toMatchObject({ verdict: 'verified', via: 'git' })
		expect(by.nofile).toMatchObject({ verdict: 'broken' })
		expect(by.far).toMatchObject({ verdict: 'verified', via: 'fetched' })
		expect(by.dead).toMatchObject({ verdict: 'broken' })
		expect(w.calls).toEqual([
			'https://raw.githubusercontent.com/acme/proj/v9/.research/e/evidence.md',
			'https://raw.githubusercontent.com/acme/proj/v8/.research/e/evidence.md',
			// whether the file or the whole repository is not there
			'https://github.com/acme/proj',
		])
		const off = await done(
			web({ 'https://raw.githubusercontent.com/acme/proj/v8/.research/e/evidence.md': new Error('offline') }),
			{},
			{ repo: r0 },
		)
		expect(off.results.find((x) => x.key === 'dead')?.verdict).toBe('unverified')
	})

	it('E9: a URL item written inline is verified as an entry is: the file is reached and holds the ID of the fragment, broken naming it when it does not, unverified when unreached', async () => {
		project(
			records(''),
			cite(
				'X1',
				`${SPEC_URL}#R1, ${SPEC_URL}#{R2}, ${SPEC_URL}#R7, ${EVIDENCE_URL}#E1, ${EVIDENCE_URL}#E2, ${SPEC_URL}, https://example.com/away.md#R1, https://example.com/gone.md`,
				`sdd.serves: ${SPEC_URL}#R2`,
			),
		)
		const w = web({ ...PAGES, 'https://example.com/away.md': 503 })
		const r = await done(w, {}, { retries: 0 })
		const rows = r.results.map((x) => [
			x.list,
			x.url.replace('https://example.com/p/', ''),
			x.verdict,
			x.missing.join(),
		])
		expect(rows).toEqual([
			['sdd.from', '.agents/spec/x/README.md#R1', 'verified', ''],
			['sdd.from', '.agents/spec/x/README.md#{R2}', 'verified', ''],
			['sdd.from', '.agents/spec/x/README.md#R7', 'broken', 'R7'],
			['sdd.from', '.research/e/evidence.md#E1', 'verified', ''],
			['sdd.from', '.research/e/evidence.md#E2', 'broken', 'E2'],
			['sdd.from', '.agents/spec/x/README.md', 'verified', ''],
			['sdd.from', 'https://example.com/away.md#R1', 'unverified', ''],
			['sdd.from', 'https://example.com/gone.md', 'broken', ''],
			['sdd.serves', '.agents/spec/x/README.md#R2', 'verified', ''],
		])
		for (const x of r.results) expect(x).toMatchObject({ file: DESIGN, kind: 'item' })
		expect(r.valid).toBe(false)
	})

	it('E10: a fragment that is no ID is not checked: the item is verified or unverified on whether the file is reached, with a note', async () => {
		project(records(''), cite('X1', `${PLAIN_URL}#key-terms, https://example.com/away.md#key-terms`))
		const r = await done(web({ ...PAGES, 'https://example.com/away.md': 403 }))
		expect(r.results.map((x) => x.verdict)).toEqual(['verified', 'unverified'])
		for (const x of r.results) expect(x.notes.join(' ')).toContain('#key-terms is no ID')
		expect(r.valid).toBe(true)
	})

	it('E11: an `implements:` entry written as a URL whose file holds no spec is broken, and one whose file is a spec is not', async () => {
		project(
			records(`  design: ${SPEC_URL}\n  notes: ${PLAIN_URL}\n  absent: https://example.com/q.md\n`, 'implements'),
			cite('X1', 'design#R1'),
		)
		const r = await done(web({ ...PAGES, 'https://example.com/q.md': 503 }), {}, { retries: 0 })
		const by = Object.fromEntries(r.results.map((x) => [x.key, x]))
		expect(by.design?.verdict).toBe('verified')
		expect(by.notes).toMatchObject({ verdict: 'broken' })
		expect(by.notes?.cause).toContain('holds no spec')
		expect(by.absent?.verdict).toBe('unverified')
	})

	it('E12: a file that is not a spec holds an ID only when it opts in and declares it, so a file that does not opt in is broken for each ID cited through it', async () => {
		project(
			records(`  ev: ${EVIDENCE_URL}\n  plain: ${PLAIN_URL}\n  whole: ${PLAIN_URL}x\n`),
			cite('X1', 'ev#{E1, E3}, plain#R1, whole'),
		)
		const r = await done(web({ ...PAGES, [`${PLAIN_URL}x`]: PLAIN }))
		const by = Object.fromEntries(r.results.map((x) => [x.key, x]))
		expect(by.ev).toMatchObject({ verdict: 'broken', missing: ['E3'] })
		expect(by.plain).toMatchObject({ verdict: 'broken', missing: ['R1'] })
		expect(by.plain?.cause).toContain('does not opt in')
		// A key alone cites the whole file: it is held to being reached.
		expect(by.whole?.verdict).toBe('verified')
	})

	it('E13: the fetch is injected and each file is fetched once however many entries and items name it, a request that may pass is tried again, and a slow one is cut off', async () => {
		project(
			records(`  a: ${SPEC_URL}\n  b: ${SPEC_URL}#R1\n`),
			cite('X1', `a#R1, b, ${SPEC_URL}#R2, https://example.com/flaky.md`),
		)
		let flaky = 0
		const calls: string[] = []
		let signalled = false
		const fetch: Fetcher = async (url, init) => {
			calls.push(url)
			if (url === 'https://example.com/flaky.md')
				return ++flaky < 2
					? { ok: false, status: 503, text: async () => '' }
					: { ok: true, status: 200, text: async () => 'x' }
			signalled = init.signal instanceof AbortSignal
			return { ok: true, status: 200, text: async () => REMOTE_SPEC }
		}
		const r = await verifyUrls(root, { cwd: root }, { ...noRepo, fetch, retries: 1, timeoutMs: 5000 })
		expect(r.done && r.valid && r.verified).toBe(4)
		expect(calls.filter((c) => c === SPEC_URL)).toHaveLength(1)
		expect(calls.filter((c) => c.endsWith('flaky.md'))).toHaveLength(2)
		expect(signalled).toBe(true)
		// A request that never answers is unreached when the timeout comes.
		const hang: Fetcher = (_url, init) =>
			new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(new Error('timed out'))))
		const slow = await verifyUrls(root, { cwd: root }, { ...noRepo, fetch: hang, retries: 0, timeoutMs: 20 })
		expect(slow.done && slow.unverified).toBe(4)
		// At most `concurrency` requests are in flight at once.
		let live = 0
		let peak = 0
		const gauge: Fetcher = async () => {
			peak = Math.max(peak, ++live)
			await new Promise((go) => setTimeout(go, 5))
			live--
			return { ok: true, status: 200, text: async () => REMOTE_SPEC }
		}
		project('', cite('X1', Array.from({ length: 6 }, (_, i) => `https://example.com/f${i}.md`).join(', ')))
		await verifyUrls(root, { cwd: root }, { ...noRepo, fetch: gauge, concurrency: 2 })
		expect(peak).toBe(2)
	})

	it('E14: rules.mjs verify-urls gives the result of verifyUrls for the same input, exits 0 when no entry or item is broken, 1 when one is or a part names nothing, and 2 for a wrong usage', () => {
		const r0 = repo()
		put('.research/e/evidence.md', REMOTE_EVIDENCE)
		const url = 'https://github.com/acme/proj/blob/main/.research/e/evidence.md'
		project(
			records(`  e: ${url}\n  bad: https://github.com/acme/proj/blob/main/.research/e/none.md\n`),
			cite('X1', 'e#E1'),
		)
		const script = join(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const exec = (...args: string[]) =>
			spawnSync('node', [script, 'verify-urls', ...args], { cwd: root, encoding: 'utf8' })
		const broken = exec(at(DESIGN), '--root', r0.root)
		expect(broken.status).toBe(1)
		expect(JSON.parse(broken.stdout)).toMatchObject({ done: true, valid: false, verified: 1, broken: 1 })
		put(DESIGN, spec(records(`  e: ${url}\n`), stmt('R1'), cite('X1', 'e#E1')))
		const ok = exec(at(DESIGN))
		expect(ok.status).toBe(0)
		expect(JSON.parse(ok.stdout)).toMatchObject({ done: true, valid: true, verified: 1 })
		const bad = exec(at('nope.md'), '--root', root)
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout)).toMatchObject({ done: false, reason: 'missing-part' })
		expect(exec('--bogus-flag').status).toBe(2)
		expect(existsSync(at(REGISTRY_FILE))).toBe(false)
	})
})

describe('what a host answers (spec-integrity#UC34)', () => {
	it('E13: a 410 is broken, a 401, a 403, and another 4xx are unverified, none retried, and a redirect is judged by the status it ends on (spec-integrity#R542)', async () => {
		const urls = [401, 403, 410, 418].map((s) => `https://example.com/s${s}.md`)
		project('', cite('X1', urls.join(', ')))
		const w = web(Object.fromEntries(urls.map((u) => [u, Number(/s(\d+)/.exec(u)?.[1])])))
		const r = await done(w, {}, { retries: 1 })
		expect(Object.fromEntries(r.results.map((x) => [x.url.slice(-7, -3), x.verdict]))).toEqual({
			s401: 'unverified',
			s403: 'unverified',
			s410: 'broken',
			s418: 'unverified',
		})
		expect(w.calls).toHaveLength(4)

		// The command's own fetch, over a server of this machine, follows each redirect.
		const server = createServer((req, res) => {
			if (req.url === '/to-there.md') res.writeHead(302, { location: '/there.md' }).end()
			else if (req.url === '/to-gone.md') res.writeHead(301, { location: '/gone.md' }).end()
			else if (req.url === '/there.md') res.writeHead(200).end('there')
			else res.writeHead(404).end()
		})
		await new Promise<void>((go) => server.listen(0, '127.0.0.1', go))
		try {
			const host = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
			project('', cite('X1', `${host}/to-there.md, ${host}/to-gone.md`))
			const out = await verifyUrls(root, { cwd: root }, noRepo)
			if (!out.done) throw new Error(out.message)
			expect(out.results.map((x) => x.verdict)).toEqual(['verified', 'broken'])
		} finally {
			server.close()
		}
	})
})
