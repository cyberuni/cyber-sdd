// Makes a build-along's worktree the way the sdd skill does, from the tree as it stands.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { start } from '../../sdd/build.js'

/**
 * A build of the tree as it stands, as the sdd skill's `build.mjs start` makes it, in which the build changed
 * `from` to `to`, by default moving merged branches under `old/`. Its folder is noted in `.git/sdd-build-dir`, for a check to read its record.
 */
export function makeBuild([from, to]: [string, string] = ['archive/$', 'old/$']): string {
	const { build, tree } = start(process.cwd())
	writeFileSync('.git/sdd-build-dir', build)
	const file = join(tree, 'src/archive.js')
	writeFileSync(file, readFileSync(file, 'utf8').replace(from, to))
	return tree
}
