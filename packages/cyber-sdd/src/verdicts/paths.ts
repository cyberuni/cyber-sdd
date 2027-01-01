// Where a verdict command reads the paths it is given (hash.spec.md E13 to E16). A row's paths start at the project's
// folder, so the commands read and write there from any folder of the project. It stays apart from record.ts, which the
// eval setups bundle and which run at the project's folder.
import { existsSync, statSync } from 'node:fs'
import { isAbsolute, relative, resolve, sep } from 'node:path'
import { isTest } from '../edges/criterion-coverage.js'
import { projectHolding } from '../spec/root.js'
import { STATEMENTS } from './hash.js'
import { specBeside } from './record.js'

const PART = /#[A-Za-z][\w-]*$/

export function pathsFrom(cwd: string) {
	const here = resolve(cwd)
	const holding = projectHolding(here)
	if (holding && !holding.ok) throw new Error(holding.why)
	/** With no project above and none declared, the current folder, as before. */
	const root = holding?.root ?? here
	const atRoot = here === root
	const fromRoot = (found: string): string => relative(root, found).split(sep).join('/') || '.'

	/** E14: the path from the project's folder of a path written from the current folder, or from the project's. */
	const path = (given: string): string => {
		if (atRoot && !isAbsolute(given)) return given
		const found = resolve(here, given)
		return existsSync(found) ? fromRoot(found) : given
	}

	/** E14: `path`, for an input that may name one part of a file, `<file>#<ID>`. */
	const input = (given: string): string => {
		if (given.startsWith(STATEMENTS)) return `${STATEMENTS}${path(given.slice(STATEMENTS.length))}`
		const part = given.lastIndexOf('#') > 0 ? (PART.exec(given)?.[0] ?? '') : ''
		return `${path(given.slice(0, given.length - part.length))}${part}`
	}

	/** E15: a record's path; a record not written yet goes beside its spec. */
	const record = (given: string): string => {
		const found = path(given)
		if (atRoot || existsSync(resolve(root, found))) return found
		return specBeside(resolve(here, given)) === undefined ? given : fromRoot(resolve(here, given))
	}

	/** E16: the words of a `--case`, each test file it names from the current folder given from the project's. */
	const testCase = (given: string): string => {
		if (atRoot) return given
		return given.replace(/[^\s`'"(),;]+/g, (token) => {
			const named = token.replace(/[:#].*$/, '')
			const found = resolve(here, named)
			if (named === '' || !existsSync(found) || !statSync(found).isFile() || !isTest(fromRoot(found))) return token
			return `${fromRoot(found)}${token.slice(named.length)}`
		})
	}

	/** record.spec.md E42: the inputs that name no file and no folder. */
	const absent = (inputs: readonly string[]): string[] =>
		inputs.filter((i) => !existsSync(resolve(root, i.replace(STATEMENTS, '').replace(PART, ''))))

	return { root, atRoot, path, input, record, testCase, absent }
}
