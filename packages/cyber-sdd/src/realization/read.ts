// Reads realizations from a project root: `.agents/spec/<feature>/realization.md` (parent spec R190, R193).
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { type Collaboration, parseRealization } from './parse.js'
import type { Realizations } from './select.js'

const REALIZATION = 'realization.md'

/** The parsed realization of one feature, or undefined when it has none. Throws a RealizationError on a malformed line. */
function readRealization(root: string, feature: string): Collaboration[] | undefined {
	const path = join(root, '.agents/spec', feature, REALIZATION)
	if (!existsSync(path)) return undefined
	return parseRealization(readFileSync(path, 'utf8'), feature, `.agents/spec/${feature}/${REALIZATION}`)
}

/** The realizations of the named features, or of every feature that has one, as the reverse index needs. */
export function readRealizations(root: string, features?: readonly string[]): Realizations {
	const names =
		features ??
		(existsSync(join(root, '.agents/spec'))
			? readdirSync(join(root, '.agents/spec'), { withFileTypes: true })
					.filter((e) => e.isDirectory())
					.map((e) => e.name)
					.sort()
			: [])
	const map = new Map<string, Collaboration[]>()
	for (const feature of names) {
		const parsed = readRealization(root, feature)
		if (parsed) map.set(feature, parsed)
	}
	return map
}
