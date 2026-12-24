// Checks the realization an `code` Write produced (check.spec.md): the file reads in the strict form, each named
// project criterion has a collaboration graph, and each piece spec and test an edge names exists. It reads the files and
// edits nothing; whether the edges are the right ones stays with the Architect.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, posix, resolve } from 'node:path'
import { parseRealization, RealizationError } from './parse.js'
import { specDir } from './read.js'
import { isTitled, testTitles } from './test-titles.js'

type ProblemKind =
	| 'no-file'
	| 'malformed'
	| 'no-section'
	| 'no-edges'
	| 'no-piece-spec'
	| 'no-heading'
	| 'no-test-file'
	| 'no-test'
	| 'no-case'

type Problem = { kind: ProblemKind; criterion?: string; edge?: string; message: string }

export type CheckResult = { feature: string; criteria: string[]; ok: boolean; problems: Problem[] }

const slug = (heading: string): string =>
	heading
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\s-]/gu, '')
		.replace(/\s/g, '-')

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function evalFiles(dir: string): string[] {
	if (!existsSync(dir)) return []
	return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const p = join(dir, e.name)
		if (e.isDirectory()) return evalFiles(p)
		return e.name === 'evals.yaml' ? [p] : []
	})
}

/** E4, E11: a test title is in the file as the first words of a title as written, ended by `:` or the closing quote. */
function hasTitle(text: string, file: string, title: string): boolean {
	return testTitles(text, file).some((t) => isTitled(t.title, title))
}

/** Checks the named criteria of a feature's realization under `root`. */
export function checkRealization(root: string, feature: string, criteria: readonly string[]): CheckResult {
	const problems: Problem[] = []
	const done = (): CheckResult => ({ feature, criteria: [...criteria], ok: problems.length === 0, problems })
	const rel = posix.join(specDir(feature), 'realization.md')
	const file = join(root, rel)
	if (!existsSync(file)) {
		problems.push({ kind: 'no-file', message: `${rel} does not exist` })
		return done()
	}
	let sections: ReturnType<typeof parseRealization>
	try {
		sections = parseRealization(readFileSync(file, 'utf8'), feature, rel)
	} catch (e) {
		if (!(e instanceof RealizationError)) throw e
		problems.push({ kind: 'malformed', message: e.message })
		return done()
	}
	for (const criterion of criteria) {
		const section = sections.find((s) => s.criterion === criterion)
		if (!section) {
			problems.push({
				kind: 'no-section',
				criterion,
				message: `${rel} has no section for ${feature}#${criterion}: the criterion is left unrealized`,
			})
			continue
		}
		if (section.edges.length === 0) {
			problems.push({
				kind: 'no-edges',
				criterion,
				message: `${rel}:${section.line}: ${feature}#${criterion} has no edge: the criterion is left unrealized`,
			})
			continue
		}
		for (const edge of section.edges) {
			const at = `${rel}:${edge.line}: ${edge.id}`
			if (edge.cite && !/^[a-z][a-z0-9+.-]*:/i.test(edge.cite.target)) {
				const [path, anchor] = edge.cite.target.split('#') as [string, string | undefined]
				const target = resolve(dirname(file), path)
				if (!existsSync(target)) {
					problems.push({
						kind: 'no-piece-spec',
						criterion,
						edge: edge.id,
						message: `${at} cites ${edge.cite.target}, which does not exist`,
					})
				} else if (anchor !== undefined && target.endsWith('.md')) {
					const headings = [...readFileSync(target, 'utf8').matchAll(/^#{1,6} (.+)$/gm)].map((m) =>
						slug(m[1] as string),
					)
					if (!headings.includes(anchor)) {
						problems.push({
							kind: 'no-heading',
							criterion,
							edge: edge.id,
							message: `${at} cites ${edge.cite.target}, which has no such heading`,
						})
					}
				}
			}
			if (!edge.tests) continue
			const { owner, kind, ids } = edge.tests
			if (kind === 'tests') {
				if (owner !== 'vitest' && owner !== 'integration') continue // a runner this check does not know is not judged
				for (const id of ids) {
					// The first `#` alone separates them: a title may hold one, as `(#732)`.
					const [path, title] = [id.slice(0, id.indexOf('#')), id.slice(id.indexOf('#') + 1)] as const
					const test = join(root, path)
					if (!existsSync(test)) {
						problems.push({
							kind: 'no-test-file',
							criterion,
							edge: edge.id,
							message: `${at} names ${id}, and ${path} does not exist`,
						})
					} else if (!hasTitle(readFileSync(test, 'utf8'), test, title)) {
						problems.push({
							kind: 'no-test',
							criterion,
							edge: edge.id,
							message: `${at} names ${id}, and ${path} has no test titled ${title}`,
						})
					}
				}
			} else {
				const files = evalFiles(join(root, 'skills', owner, 'evals'))
				if (files.length === 0) continue // no evals folder for the owner: not judged
				const text = files.map((f) => readFileSync(f, 'utf8')).join('\n')
				for (const id of ids) {
					if (!new RegExp(`^\\s*-\\s*id:\\s*['"]?${escapeRe(id)}['"]?\\s*$`, 'm').test(text)) {
						problems.push({
							kind: 'no-case',
							criterion,
							edge: edge.id,
							message: `${at} names ${owner} case ${id}, and skills/${owner}/evals has no case with that id`,
						})
					}
				}
			}
		}
	}
	return done()
}
