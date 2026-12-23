// What the script settles in a row before record.ts writes it (record.spec.md E19, E39 to E41): the full title of the test
// a case names, and the unsettled statements a `holds` rests on. It reads the spec and the tests, which the eval setups
// that write rows through record.ts have no need for, so it stays apart from them.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, relative, resolve } from 'node:path'
import { evalsJudged } from '../edges/coverage.js'
import { isTest, titlesFor } from '../edges/criterion-coverage.js'
import { testPattern } from '../realization/test-titles.js'
import { bareToken } from '../spec/citers.js'
import { entries } from '../spec/conservative.js'
import { isSettled } from '../spec/statement.js'
import { CRITERION, criterionIn, specBeside, type WriteOptions, type WriteResult, writeRow } from './record.js'

/** A title as a runner prints it, its escapes read. */
const shown = (title: string): string => title.replace(/\\(.)/g, '$1')

/** The test files a case names, each path as it was given, with the words after the first. */
function testFilesIn(root: string, home: string, given: string): { files: Map<string, string>; words: string } {
	const files = new Map<string, string>()
	let words = ''
	for (const m of given.matchAll(/[^\s`'"(),;]+/g)) {
		const named = m[0].replace(/[:#].*$/, '')
		const path = [resolve(root, named), resolve(home, named)].find((p) => existsSync(p) && statSync(p).isFile())
		if (named === '' || path === undefined || !isTest(relative(root, path).split('\\').join('/'))) continue
		if (files.size === 0) words = given.slice(m.index + named.length)
		if (!files.has(path)) files.set(path, named)
	}
	return { files, words: words.replace(/^[\s:>#`'"(),;-]+|[\s`'"(),;.]+$/g, '') }
}

/**
 * E39, E40: the case of a code row with the full title of its test. A case that names no test file, such as an eval
 * case's, and one that gives a full title stay as given. An `unevaluated` one may have no test, so it is never refused.
 */
function caseOf(root: string, spec: string | undefined, id: string, options: WriteOptions): string {
	const given = options.case as string
	if (spec === undefined || !CRITERION.test(id)) return given
	const { files, words } = testFilesIn(root, dirname(spec), given)
	const [only] = files
	if (only === undefined) return given
	const read = [...files.keys()].map((f) => titlesFor(spec, f, id))
	const titles = read.flatMap((r) => r.titles)
	const citing = read.flatMap((r) => r.citing)
	const bare = words === '' || words === id
	const filled = (title: string) => new RegExp(testPattern(title, true)).test(words)
	const isFull = [...titles, ...citing].some(
		(t) => words.includes(shown(t)) || (!bare && citing.includes(t) && filled(t)),
	)
	if (isFull) return given
	const none = options.verdict === 'unevaluated'
	if (files.size === 1 && citing.length === 1 && (bare || !none)) return `${only[1]}: ${shown(citing[0] as string)}`
	if (none || (!bare && titles.some(filled))) return given
	const refuse = (why: string) =>
		new Error(
			`--case names ${[...files.values()].join(' and ')} and no full title of a test: ${why}; nothing was written`,
		)
	if (titles.length === 0 && citing.length === 0) {
		// The titles of such a file cannot be read, so only the ID alone is refused.
		if (words !== id) return given
		throw refuse(
			`its titles cannot be read, so name the test that decides ${id}, or the file alone when all of it does`,
		)
	}
	const list = (citing.length > 0 ? citing : titles).map((t) => JSON.stringify(shown(t))).join(', ')
	throw refuse(
		citing.length > 0
			? `these titles cite ${id}, so give the one this row records: ${list}`
			: `no title cites ${id}, so give the title of the test that decides it: ${list}`,
	)
}

/** E19, E41: the unsettled statements a `holds` rests on, its own criterion among them when that is unsettled. */
function unsettledOf(
	record: string,
	root: string,
	spec: string | undefined,
	id: string,
	options: WriteOptions,
): string {
	if (options.verdict !== 'holds') return options.unsettled ?? ''
	const given = (options.unsettled ?? '').trim()
	const others = /^(none|-)?$/i.test(given) ? '' : given
	const own = spec !== undefined && CRITERION.test(id) ? entries(readFileSync(spec, 'utf8')).byId.get(id) : undefined
	// A statement that names no state is assumed.
	const state = own === undefined ? 'approved' : (own.state ?? 'assumed')
	if (isSettled(state)) return others || 'none'
	const named =
		bareToken(id).test(others) ||
		others.split(/[\s,;()]+/).some((w) => w.includes('#') && criterionIn(record, root, w) === id)
	if (named) return others
	return [others, `${id} (${state})`].filter((p) => p !== '').join('; ')
}

/** The verdicts a run of the check decides. */
const RUN = new Set<string | undefined>(['holds', 'strained', 'flaky', 'known-failing'])

/** E43: the judge of a code row; an eval case with a `judge` check names the model that judged it, or `none`. */
function judgeOf(root: string, options: WriteOptions): string | undefined {
	const judge = options.judge?.trim()
	if (judge) return /^none$/i.test(judge) ? '' : judge
	if (!RUN.has(options.verdict)) return options.judge
	const words = (options.case ?? '').split(/[\s`'"(),;:]+/)
	for (const input of options.inputs ?? []) {
		const file = input.replace(/#.*$/, '')
		const path = resolve(root, file)
		if (basename(file) !== 'evals.yaml' || !existsSync(path)) continue
		const judged = evalsJudged(readFileSync(path, 'utf8')).find((id) => words.includes(id))
		if (judged === undefined) continue
		throw new Error(
			`the case ${judged} has a judge check, so give --judge <the model that judged it>, or --judge none when no model did; nothing was written`,
		)
	}
	return options.judge
}

/** Writes a row as the command does: a code row with its case and its unsettled statements settled first. */
export function recordRow(options: WriteOptions): WriteResult & {
	/** What the caller's reply says of a `holds` that rests on unsettled statements (E41). */
	reply?: string
} {
	const root = options.root ?? process.cwd()
	const path = resolve(root, options.file)
	const id = criterionIn(path, root, options.criterion ?? '')
	const spec = specBeside(path)
	// A code row with no case, or with no verdict of the format, is refused by the writer.
	const result = writeRow(
		options.kind === 'code' && options.case
			? {
					...options,
					case: caseOf(root, spec, id, options),
					unsettled: unsettledOf(path, root, spec, id, options),
					judge: judgeOf(root, options),
				}
			: options,
	)
	const { Verdict: verdict, Unsettled: rests } = result.row ?? {}
	if (verdict !== 'holds' || !rests || rests === 'none') return result
	return { ...result, reply: `${id} holds on unsettled statements: ${rests}` }
}
