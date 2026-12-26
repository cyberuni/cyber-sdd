// Every eval fixture that holds a project spec passes the project check `rules.mjs check-spec` runs, so a change of a
// form fails here rather than in a paid eval run (cyber-sdd#384).
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { checkProject } from './spec/project.js'
import { hashInput } from './verdicts/hash.js'

const packageRoot = join(import.meta.dirname, '..')

/** Fixtures that are meant to fail the check, each by its path from the package root, with the reason. */
const BROKEN_ON_PURPOSE: ReadonlyMap<string, string> = new Map()

/** Each folder under a skill's `evals/` that holds `.agents/spec/`, by its path from the package root. */
function fixtures(): string[] {
	const found: string[] = []
	const walk = (dir: string): void => {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			if (!entry.isDirectory() || entry.name === 'node_modules') continue
			const path = join(dir, entry.name)
			if (existsSync(join(path, '.agents/spec'))) found.push(relative(packageRoot, path))
			walk(path)
		}
	}
	for (const skill of readdirSync(join(packageRoot, 'skills'))) {
		const evals = join(packageRoot, 'skills', skill, 'evals')
		if (existsSync(evals)) walk(evals)
	}
	return found
}

const failuresOf = (fixture: string): string[] =>
	checkProject(join(packageRoot, fixture)).failures.map((f) => `${f.file}:${f.line ?? ''} ${f.message}`)

describe('eval fixtures', () => {
	const all = fixtures()

	it('are found', () => {
		expect(all.length).toBeGreaterThan(100)
	})

	it.each(all.filter((f) => !BROKEN_ON_PURPOSE.has(f)))('%s passes check-spec', (fixture) => {
		expect(failuresOf(fixture)).toEqual([])
	})

	it('names as broken on purpose only a fixture that fails', () => {
		for (const fixture of BROKEN_ON_PURPOSE.keys()) expect(failuresOf(fixture), fixture).not.toEqual([])
	})

	// Each of these cases turns on what its readiness record says, so a recorded hash that drifts changes what it tests.
	it.each([
		'skills/sdd/evals/files/stub-code-ready-standing',
		'skills/spec-controller/evals/files/ready-archive-unjudged',
	])('%s records the hash of its spec as it is', (fixture) => {
		const folder = join(packageRoot, fixture, '.agents/spec/archive')
		const [, input, hash] = /((?:statements:)?README\.md)@([0-9a-f]+)/.exec(
			readFileSync(join(folder, 'verdicts.md'), 'utf8'),
		) as RegExpExecArray
		expect(hashInput(folder, input as string)).toBe(hash)
	})
})
