// Reads realizations from a project root: `.agents/spec/<feature>/realization.md` (parent spec R190, R193).
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, posix } from 'node:path'
import { type Collaboration, parseRealization } from './parse.js'
import type { Realizations } from './select.js'

const REALIZATION = 'realization.md'

/**
 * The key of the spec root's own criteria (parent R195): `parent#R6` is R6 of `.agents/spec/README.md`, realized in
 * `.agents/spec/realization.md`. Every other key is a feature folder under `.agents/spec/`. (assumed, Q226 O346)
 */
const PARENT = 'parent'

/** The folder, relative to the project root, that holds a key's design spec and realization. */
export function specDir(feature: string): string {
	return feature === PARENT ? '.agents/spec' : posix.join('.agents/spec', feature)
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
	const names =
		features ??
		(existsSync(join(root, '.agents/spec'))
			? [
					...(existsSync(join(root, '.agents/spec', REALIZATION)) ? [PARENT] : []),
					...readdirSync(join(root, '.agents/spec'), { withFileTypes: true })
						.filter((e) => e.isDirectory() && e.name !== PARENT)
						.map((e) => e.name)
						.sort(),
				]
			: [])
	const map = new Map<string, Collaboration[]>()
	for (const feature of names) {
		const parsed = readRealization(root, feature)
		if (parsed) map.set(feature, parsed)
	}
	return map
}
