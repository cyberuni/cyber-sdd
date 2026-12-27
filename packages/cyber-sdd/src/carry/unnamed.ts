// The statements an edit may contradict that `derive` was told nothing about (carry.spec.md E50): the feature or project
// statement a contradicted code-spec statement comes from, and each settled one that holds words the edit took out of
// the code. An agent's list of matches is no proof that it is whole, and one missed settled statement goes unasked.
import { existsSync, readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { kindOf } from '../delete/leftovers.js'
import { type Entry, entries } from '../spec/conservative.js'
import { git } from '../spec/markdown.js'
import { makeResolver } from '../spec/resolve.js'
import { isSettled, readAnnotation } from '../spec/statement.js'
import { isCodeSpec, nameOf, type Run } from './run.js'

/** The words inside the quotes and templates of a source text, read line by line. */
function literals(text: string): Set<string> {
	const out = new Set<string>()
	for (const line of text.split('\n'))
		for (const [, , inner = ''] of line.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g))
			for (const part of inner.split(/\$\{[^}]*\}/)) {
				const word = part.trim()
				if (word.length > 2 && /[\p{L}\p{N}]/u.test(word)) out.add(word)
			}
	return out
}

/** Whether a statement names the literal: within a code span or quotes, or anywhere when it is no plain word. */
const holds = (text: string, literal: string): boolean =>
	/[^\p{L}\p{N}\s]/u.test(literal)
		? text.includes(literal)
		: [...text.matchAll(/`([^`]*)`|"([^"]*)"|“([^”]*)”/g)].some(([span]) => span.includes(literal))

export interface Unnamed {
	ref: string
	state: string
	text: string
	why: string
}

export const cut = (text: string) => (text.length > 160 ? `${text.slice(0, 159)}…` : text)

/** The settled statements of the run's features that no entry names, each cut to what tells whether to open it. */
export function settledRest(run: Run, named: ReadonlySet<string>): Omit<Unnamed, 'why'>[] {
	return Object.keys(run.before)
		.filter((path) => !isCodeSpec(path) && run.features.includes(nameOf(path)))
		.flatMap((path) =>
			[...entries(run.before[path] ?? '').byId].flatMap(([id, { state = '', text }]) => {
				const ref = `${nameOf(path)}#${id}`
				return isSettled(state) && !named.has(ref) ? [{ ref, state, text: cut(text) }] : []
			}),
		)
}

/** The statements of each code spec beside a changed file that no entry names one of: what the change is judged against first. */
export function besideRest(root: string, run: Run, named: ReadonlySet<string>): Unnamed[] {
	return Object.keys(run.files)
		.filter((path) => kindOf(path) !== 'test')
		.flatMap((path) => {
			const spec = path.replace(/\.[^./]+$/, '.spec.md')
			if (!existsSync(resolve(root, spec)) || [...named].some((ref) => ref.startsWith(`${spec}#`))) return []
			return [...entries(readFileSync(resolve(root, spec), 'utf8')).byId].flatMap(([id, { state, text }]) =>
				state ? [{ ref: `${spec}#${id}`, state, text: cut(text), why: `${spec} stands beside ${path}` }] : [],
			)
		})
}

/** Each statement the edit may contradict that no entry names in `matches`, and what points at it. */
export function unnamed(root: string, run: Run, contradicted: string[], named: ReadonlySet<string>): Unnamed[] {
	const out = new Map<string, Unnamed>()
	const add = (path: string, entry: Entry | undefined, why: string) => {
		const ref = `${nameOf(path)}#${entry?.id}`
		if (entry?.state && !named.has(ref) && !out.has(ref))
			out.set(ref, { ref, state: entry.state, text: entry.text, why })
	}
	const specs = Object.keys(run.before).filter((p) => !isCodeSpec(p))
	const resolver = makeResolver(root)
	for (const ref of contradicted) {
		const at = ref.lastIndexOf('#')
		const path = ref.slice(0, at)
		if (!isCodeSpec(path)) continue
		const annotation = entries(run.before[path] ?? '').byId.get(ref.slice(at + 1))?.annotation
		const read = annotation === undefined ? undefined : readAnnotation(annotation)
		for (const item of read?.ok ? read.annotation.from : [])
			for (const { file, id } of resolver.names(item, resolve(root, path), 'from')) {
				const above = relative(root, file)
				if (specs.includes(above))
					add(above, entries(run.before[above] ?? '').byId.get(id), `${ref}, which the edit contradicts, comes from it`)
			}
	}
	for (const path of Object.keys(run.files)) {
		// A test says what the old spec asked, and the script's failures already answer for it.
		if (kindOf(path) === 'test') continue
		const now = literals(existsSync(resolve(root, path)) ? readFileSync(resolve(root, path), 'utf8') : '')
		const before = [...new Set(Object.values(run.base))].map((from) => git(root, 'show', `${from}:./${path}`) ?? '')
		for (const literal of literals(before.join('\n'))) {
			if (now.has(literal)) continue
			for (const spec of specs)
				for (const entry of entries(run.before[spec] ?? '').byId.values())
					if (isSettled(entry.state ?? '') && holds(entry.text, literal))
						add(spec, entry, `it names ${JSON.stringify(literal)}, which the edit took out of ${path}`)
		}
	}
	return [...out.values()]
}
