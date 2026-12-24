// Reads realizations from a project root: `.agents/spec/<feature>/realization.md` (parent spec R190, R193).
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { type Collaboration, parseRealization } from './parse.js'
import type { Realizations, TestRef } from './select.js'
import { isTitled, testPattern, testTitles } from './test-titles.js'

const REALIZATION = 'realization.md'

/**
 * The key of the spec root's own criteria (project-spec#R195): `project-spec#R6` is R6 of `.agents/spec/README.md`, realized in
 * `.agents/spec/realization.md`. It is the key every file gives the root project spec (spec-integrity R498). Every other key is a feature folder under `.agents/spec/`. (assumed, Q226 O346)
 */
const PARENT = 'project-spec'

/** The folder, relative to the project root, that holds a key's project spec and realization. */
export function specDir(feature: string): string {
	return feature === PARENT ? '.agents/spec' : posix.join('.agents/spec', feature)
}

/**
 * The keys of the features under a project root: `project-spec` first when `.agents/spec/` itself `holds` a file, then each
 * folder under it that does, by name. `holds` says whether a folder has the file that makes it a feature's.
 */
export function featureKeys(root: string, holds: (dir: string) => boolean): string[] {
	const base = join(root, '.agents/spec')
	if (!existsSync(base)) return []
	const folders = readdirSync(base, { withFileTypes: true })
		.filter((e) => e.isDirectory() && e.name !== PARENT && holds(join(base, e.name)))
		.map((e) => e.name)
		.sort()
	return [...(holds(base) ? [PARENT] : []), ...folders]
}

/** The parsed realization of one feature, or undefined when it has none. Throws a RealizationError on a malformed line. */
function readRealization(root: string, feature: string): Collaboration[] | undefined {
	const rel = posix.join(specDir(feature), REALIZATION)
	const path = join(root, rel)
	if (!existsSync(path)) return undefined
	return parseRealization(readFileSync(path, 'utf8'), feature, rel)
}

/** The realizations of the named features, or of every feature that has one, as the reverse index needs. */
export function readRealizations(root: string, features?: readonly string[]): Realizations {
	const names = features ?? featureKeys(root, (dir) => existsSync(join(dir, REALIZATION)))
	const map = new Map<string, Collaboration[]>()
	for (const feature of names) {
		const parsed = readRealization(root, feature)
		if (parsed) map.set(feature, parsed)
	}
	return map
}

/**
 * The test with the `pattern` its runner's name filter selects it by (select.spec.md E20); an eval case has none. The
 * ID of a test is `<file>#<title>`: the file is read only to see whether the title names a `describe`.
 */
export function withPattern<T extends Omit<TestRef, 'edges'>>(root: string, test: T): T & { pattern?: string } {
	const at = test.id.indexOf('#')
	if (test.kind !== 'tests' || at < 0) return test
	const file = join(root, test.id.slice(0, at))
	const title = test.id.slice(at + 1)
	const suite =
		existsSync(file) &&
		testTitles(readFileSync(file, 'utf8'), file).some((t) => t.fn === 'describe' && isTitled(t.title, title))
	return { ...test, pattern: testPattern(title, suite) }
}
