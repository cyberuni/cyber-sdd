import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { migrated } from '../spec/migrated.js'
import { parseRealization } from './parse.js'
import { specDir } from './read.js'

const root = resolve(import.meta.dirname, '../..')

const slug = (heading: string): string =>
	heading
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\s-]/gu, '')
		.replace(/\s/g, '-')

// R194: a script piece's spec and vitest tests are cited from the realization. Each cite must reach a spec heading, and
// each `vitest tests` entry must name a test whose title starts with the edge ID it is cited as (`file#E3`).
describe('the realization cites real specs and tests (R194)', () => {
	// Until the spec set is migrated (cyber-sdd#289) its realizations are in the old form, which nothing reads.
	if (!migrated) it.skip('waits for the migration of the spec set', () => {})
	for (const feature of migrated ? ['parent', 'sdd', 'implement', 'session'] : []) {
		const file = join(root, specDir(feature), 'realization.md')
		const edges = parseRealization(readFileSync(file, 'utf8'), feature, file).flatMap((c) => c.edges)
		it(`${feature}: every cite of a repository file reaches the file and its heading`, () => {
			for (const e of edges) {
				if (!e.cite) continue
				const [path, anchor] = e.cite.target.split('#') as [string, string | undefined]
				const target = resolve(dirname(file), path)
				expect(existsSync(target), `${e.id} cites ${e.cite.target}`).toBe(true)
				if (anchor !== undefined && target.endsWith('.md')) {
					const headings = [...readFileSync(target, 'utf8').matchAll(/^#{1,6} (.+)$/gm)].map((m) =>
						slug(m[1] as string),
					)
					expect(headings, `${e.id} cites ${e.cite.target}`).toContain(anchor)
				}
			}
		})
		it(`${feature}: every vitest test an edge cites exists`, () => {
			for (const e of edges.filter((x) => x.tests?.kind === 'tests')) {
				for (const id of e.tests?.ids ?? []) {
					const [path, title] = id.split('#') as [string, string]
					const test = join(root, path)
					expect(existsSync(test), `${e.id} cites ${id}`).toBe(true)
					expect(readFileSync(test, 'utf8'), `${e.id} cites ${id}`).toMatch(
						new RegExp(`\\b(?:it|test)\\(\\s*['"\`]${title}:`),
					)
				}
			}
		})
	}
})
