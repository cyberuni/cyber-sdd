// Which criteria of a code spec no test and no eval case covers (criterion-coverage.spec.md), split by whether the change
// since a base added or reworded them. It reads names, never what a test decides, and edits nothing.
import { existsSync, readFileSync, realpathSync } from 'node:fs'
import { basename, dirname, join, posix, relative, resolve, sep } from 'node:path'
import { kindOf, projectFiles } from '../delete/leftovers.js'
import { testTitles } from '../realization/test-titles.js'
import { statementChanges } from '../sdd/changes.js'
import { bareToken, keyedToken, testsOf } from '../spec/citers.js'
import { entries } from '../spec/conservative.js'
import { readEntries } from '../spec/entries.js'
import { git, read } from '../spec/markdown.js'
import { evalsCoverage, evalsGraded } from './coverage.js'
import { edgeLabels, parseGraph } from './parse-graph.js'

export type Uncovered = {
	spec: string
	base: string
	/** How many criteria the spec has. */
	criteria: number
	/** The uncovered criteria the change added or reworded since the base: `unevaluated` at the gate. */
	changed: { id: string; change: 'added' | 'reworded' }[]
	/** The uncovered criteria older than the change: reported, and no block. */
	older: string[]
	/** Where a test or an eval case was looked for, given when a criterion is uncovered. */
	looked?: Looked
}

type Looked = {
	/** The test files whose titles cover a criterion by its bare ID. */
	bareId: string[]
	/** How many other test files there are, whose titles cover one only by a name or a key. */
	otherTests: number
	/** The eval files read. */
	evals: string[]
	/** How a test is matched to a criterion. */
	match: string
}

/** An accepted departure, `CMT-1: <reason>` or `the departure from check CMT-1 ...`: it says which check does not apply, so there is nothing for a test to cover. */
const DEPARTURE = /^[A-Z]{2,5}-\d+: |\bdeparture\b.*\b[A-Z]{2,5}-\d+\b/

/** E1, E2: the edges of the decision graph, or, with no graph, the statements labeled E; an accepted departure is neither. */
export function criteriaOf(text: string): string[] {
	const edges = parseGraph(text)
	const { byId } = entries(text)
	const ids = edges.length > 0 ? edges : [...byId.keys()].filter((id) => /^E\d+$/.test(id))
	return ids.filter((id) => !DEPARTURE.test(byId.get(id)?.text ?? ''))
}

/** The package a spec is in: the nearest folder above it with a `package.json` or `.agents/spec/`, else its repository. */
function packageOf(spec: string): string {
	for (let dir = dirname(spec); ; dir = dirname(dir)) {
		if (['package.json', '.agents/spec', '.git'].some((p) => existsSync(join(dir, p)))) return dir
		if (dirname(dir) === dir) throw new Error(`${spec} is in no git repository`)
	}
}

const SCRIPT = /\.[cm]?[jt]sx?$/
export const isTest = (file: string): boolean =>
	!/(^|\/)evals\//.test(file) &&
	!/\.(md|ya?ml|json|snap)$/.test(file) &&
	(kindOf(file) === 'test' || /^test_|(_test|_spec|Tests?)\.\w+$/.test(posix.basename(file)))

/** The name a test file has in common with the spec it tests: `archive` of `archive.test.ts`, `test_archive.py`, `archive_test.go`. */
const plain = (name: string): string => name.toLowerCase().replace(/_/g, '-')
function namedFor(file: string, name: string): boolean {
	const stem = plain(posix.basename(file).replace(/\.\w+$/, '')).replace(/^test-|[.-](test|spec)$/g, '')
	return stem === plain(name) || stem.startsWith(`${plain(name)}.`)
}

/** The title of a call that takes its table first under another name than `testTitles` reads, `myIt.each([...])('E1: ...')`. */
const TABLE_NAME = /[)`]\s*\(\s*(['"`])((?:\\.|(?!\1)[^\\])*)\1/g

/** The test titles of a script file, `group` those of a `describe`; a skipped or a to-do test checks nothing, so its title is left out. */
function titlesOf(text: string, file: string): { title: string; group: boolean }[] {
	const named = testTitles(text, file).filter((t) => !t.modifiers.some((m) => m === 'skip' || m === 'todo'))
	return [
		...named.map((t) => ({ title: t.title, group: t.fn === 'describe' })),
		...[...text.matchAll(TABLE_NAME)].map((m) => ({ title: m[2] as string, group: false })),
	]
}

/** An ID in a test file of another language, whose titles have no one form: `test_e1_merged`, `TestE1Merged`, `"E1: ..."`. */
const mention = (id: string): RegExp =>
	new RegExp(`(?:(?<![A-Za-z0-9])|(?<=[Tt]est))[${id[0]}${id[0]?.toLowerCase()}]${id.slice(1)}(?![0-9])`)

/** E3 to E8: the test files of a package, and which titles in one cite a criterion of the spec. */
function testsAround(root: string, spec: string, front: string | undefined) {
	const files = projectFiles(root).filter((f) => !/(^|\/)evals\/(.+\/)?files\//.test(f) && existsSync(join(root, f)))
	const shown = (abs: string): string => relative(root, abs).split(sep).join('/')
	const self = shown(spec)
	const name = basename(spec, '.spec.md')
	const folder = posix.dirname(self)
	const tests = files.filter(isTest)
	const frontOf = (f: string) => read(readFileSync(join(root, f), 'utf8')).front
	const others = files.filter((f) => f.endsWith('.spec.md') && f !== self).map((f) => ({ file: f, front: frontOf(f) }))
	const listedBy = (file: string, f: string | undefined): string[] => testsOf(join(root, file), f).map(shown)
	const beside = (test: string, file: string): boolean =>
		posix.dirname(test) === posix.dirname(file) && namedFor(test, posix.basename(file, '.spec.md'))
	// A test file another spec lists, or that sits beside it under its name, is that spec's, so its bare IDs are too.
	const theirs = new Map<string, typeof others>()
	for (const o of others)
		for (const t of new Set([...listedBy(o.file, o.front), ...tests.filter((t) => beside(t, o.file))]))
			theirs.set(t, [...(theirs.get(t) ?? []), o])
	const alone = !others.some((o) => posix.dirname(o.file) === folder)
	const listed = new Set(listedBy(self, front))
	const own = (t: string): boolean =>
		listed.has(t) ||
		beside(t, self) ||
		(!theirs.has(t) &&
			(namedFor(t, name) ||
				(alone && [folder, `${folder}/test`, `${folder}/tests`, `${folder}/__tests__`].includes(posix.dirname(t)))))
	/** The keys other specs of a test file declare for this spec, for a title that cites it as `<key>#E1`. */
	const keysFor = (t: string): Set<string> =>
		new Set(
			(theirs.get(t) ?? []).flatMap((o) => {
				const e = readEntries(o.front)
				return [...e.implements, ...e.imports]
					.filter(([, ref]) => resolve(dirname(join(root, o.file)), ref) === spec)
					.map(([key]) => key)
			}),
		)
	/** Whether a title of a test file cites a criterion, its bare ID counting where `bare` says the file is the spec's. */
	const citing = (t: string, bare: boolean) => {
		const keys = keysFor(t)
		return (title: string, id: string): boolean =>
			((bare || title.startsWith(`${name} E`)) && title.match(bareToken(id)) !== null) ||
			[...title.matchAll(keyedToken(id))].some((m) => keys.has(m[1] as string))
	}
	return { files, folder, tests, listed, own, theirs, citing }
}

/** The titles of the tests in one test file, and those among them that cite a criterion of the spec. */
export type FileTitles = { titles: string[]; citing: string[] }

/** The titles a caller that names a test file means: its bare IDs are the spec's, unless the file is another spec's. */
export function titlesFor(specPath: string, testPath: string, id: string): FileTitles {
	const spec = realpathSync(specPath)
	const test = realpathSync(testPath)
	const text = readFileSync(test, 'utf8')
	if (!SCRIPT.test(test)) return { titles: [], citing: [] }
	const root = packageOf(spec)
	const t = relative(root, test).split(sep).join('/')
	const around = testsAround(root, spec, read(readFileSync(spec, 'utf8')).front)
	const cites = around.citing(t, around.own(t) || !around.theirs.has(t))
	const all = titlesOf(text, test)
	const tests = all.filter((x) => !x.group).map((x) => x.title)
	const inTests = tests.filter((x) => cites(x, id))
	// A `describe` names the check only when no test in it does.
	const groups = all.filter((x) => x.group && cites(x.title, id)).map((x) => x.title)
	return { titles: tests, citing: inTests.length > 0 ? inTests : groups }
}

/** E17: how a test is matched to a criterion of the spec `name`. */
const matching = (name: string): string =>
	`a title of a test or its group names the ID, in a file listed in \`bareId\`: one the spec lists under \`tests:\` in its front matter, one named for the spec, or one in the folder of a spec that is alone there. In any other test file the title names it as \`${name} E<n>\` or \`<key>#E<n>\`. An eval case names it under \`edges\`. An \`ail.imports\` entry lists no test file.`

/** E3 to E9: the covered IDs among `ids`, each with the files, from the package, whose tests or eval cases cover it, and E17: where it looked. */
function coveredIn(root: string, spec: string, front: string | undefined, ids: string[]) {
	const { files, folder, tests, listed, own, citing } = testsAround(root, spec, front)
	const all = [...new Set([...tests, ...listed])].filter((t) => existsSync(join(root, t)))
	const bareId = all.filter(own).sort()
	const evals = files.filter(
		(f) => f.startsWith(folder === '.' ? 'evals/' : `${folder}/evals/`) && posix.basename(f) === 'evals.yaml',
	)
	const looked: Looked = {
		bareId,
		otherTests: all.length - bareId.length,
		evals,
		match: matching(basename(spec, '.spec.md')),
	}
	const covered = new Map<string, string[]>()
	const add = (id: string, file: string) => covered.set(id, [...new Set([...(covered.get(id) ?? []), file])])
	for (const t of all) {
		const text = readFileSync(join(root, t), 'utf8')
		if (!SCRIPT.test(t)) {
			if (own(t)) for (const id of ids) if (mention(id).test(text)) add(id, t)
			continue
		}
		const titles = titlesOf(text, t)
		const cites = citing(t, own(t))
		for (const id of ids) if (titles.some((x) => cites(x.title, id))) add(id, t)
	}
	for (const f of evals) {
		const text = readFileSync(join(root, f), 'utf8')
		for (const id of [...evalsCoverage(text), ...evalsGraded(text)]) add(id, f)
	}
	return { covered, looked }
}

/** The files whose tests or eval cases cover each criterion of a code spec, as absolute paths. */
export function checksOf(path: string): Map<string, string[]> {
	const spec = realpathSync(path)
	const root = packageOf(spec)
	const text = readFileSync(spec, 'utf8')
	const { covered } = coveredIn(root, spec, read(text).front, criteriaOf(text))
	return new Map([...covered].map(([id, files]) => [id, files.map((f) => join(root, f))]))
}

/** The spec's text at the base, under its old path when the change moved it; empty when it did not exist. */
function textAt(root: string, file: string, rev: string): string {
	const at = git(root, 'show', `${rev}:./${file}`)
	if (at !== undefined) return at
	const moved = (
		git(root, 'diff', '-M', '--name-status', '--diff-filter=R', '--relative', '-z', rev, '--') ?? ''
	).split('\0')
	const to = moved.indexOf(file)
	return to > 0 ? (git(root, 'show', `${rev}:./${moved[to - 1]}`) ?? '') : ''
}

/** E10 to E16: the uncovered criteria of a code spec, by whether the change since `base` added or reworded each. */
export function uncoveredCriteria(path: string, base: string): Uncovered {
	if (!path.endsWith('.spec.md') || !existsSync(path)) throw new Error(`no code spec at ${path}`)
	const spec = realpathSync(path)
	const root = packageOf(spec)
	const file = relative(root, spec).split(sep).join('/')
	const text = readFileSync(spec, 'utf8')
	const ids = criteriaOf(text)
	const { covered, looked } = coveredIn(root, spec, read(text).front, ids)
	const missing = ids.filter((id) => !covered.has(id))
	const result: Uncovered = { spec: file, base, criteria: ids.length, changed: [], older: [] }
	let before = ''
	if (base !== 'none') {
		if (git(root, 'rev-parse', '--verify', '--quiet', `${base}^{commit}`) === undefined)
			throw new Error(`unknown revision: ${base}`)
		before = textAt(root, file, base)
	}
	const had = new Set(criteriaOf(before))
	const words = new Set(
		statementChanges(file, before, text)
			.filter((c) => c.reworded)
			.map((c) => c.id),
	)
	const stated = entries(text).byId
	const [was, now] = [edgeLabels(before), edgeLabels(text)]
	for (const id of missing) {
		// An edge with no statement of its own is worded by its label.
		if (!had.has(id)) result.changed.push({ id, change: 'added' })
		else if (stated.has(id) ? words.has(id) : was.get(id) !== now.get(id))
			result.changed.push({ id, change: 'reworded' })
		else result.older.push(id)
	}
	if (missing.length > 0) result.looked = looked
	return result
}
