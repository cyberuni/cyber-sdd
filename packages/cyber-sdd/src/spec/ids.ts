// The IDs a spec file defines and the next free one for a prefix (ids.spec.md), counting retired and removed ones so an ID is never reused.
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import { definedIds, git, read } from './markdown.js'
import { idsHeld, loadRegistry, REGISTRY_FILE } from './registry.js'

/** Every ID a file defines now, retired ones included. */
function idsOf(text: string): string[] {
	const doc = read(text)
	return definedIds(doc.lines, doc.skip)
}

/** Every ID the file's git history ever defined, in a line added or removed; none when the file has no history. */
export function historyIds(file: string): string[] {
	const abs = resolve(file)
	const log = git(dirname(abs), 'log', '-p', '--follow', '--format=', '--', basename(abs))
	if (!log) return []
	const lines = log
		.split('\n')
		.filter((l) => /^[-+]/.test(l) && !/^(\+\+\+|---) (a\/|b\/|\/dev\/null)/.test(l))
		.map((l) => l.slice(1))
	return definedIds(lines)
}

/** The IDs the project's registry holds for a file, in use or retired (R444, R303); none when its project has no registry, and a registry that cannot be read is refused (R397). */
export function registryIds(file: string): string[] {
	const abs = resolve(file)
	for (let dir = dirname(abs); ; dir = dirname(dir)) {
		if (existsSync(join(dir, REGISTRY_FILE))) {
			const loaded = loadRegistry(dir)
			if (loaded.state === 'corrupt')
				throw new Error(`the registry ${join(dir, REGISTRY_FILE)} cannot be read: ${loaded.why}`)
			if (loaded.state === 'none') return []
			const held = idsHeld(loaded.registry, relative(dir, abs).split(sep).join('/'))
			return [...held.inUse, ...held.retired]
		}
		if (dirname(dir) === dir) return []
	}
}

/** The prefix an ID's next number is taken from: `UC24` for `UC24.3`, `R` for `R5` (R303, R353). */
export const prefixOf = (id: string): string | undefined =>
	/^([A-Z]{1,3}\d+)\.\d+$/.exec(id)?.[1] ?? /^([A-Z]{1,3})\d+$/.exec(id)?.[1]

export interface NextId {
	id: string
	prefix: string
	highest: number
	/** Where the highest number was found: the file, its history, or another file of the family. */
	from: 'file' | 'history' | 'other' | 'registry'
}

const top = /^([A-Z]{1,3})(\d+)$/
const sub = /^([A-Z]{1,3}\d+)\.(\d+)$/

/** The next free ID for a prefix such as `R`, or `UC1` for the next extension of use case 1. `also` are the family's other files. */
export function nextId(file: string, prefix: string, also: string[] = []): NextId {
	if (!/^[A-Z]{1,3}(\d+)?$/.test(prefix))
		throw new Error(`a prefix is capital letters, as R, or an ID, as UC1: ${prefix}`)
	const parent = /^[A-Z]{1,3}\d+$/.test(prefix)
	const best = { n: 0, from: 'file' as NextId['from'] }
	const take = (ids: string[], from: NextId['from']) => {
		for (const id of ids) {
			const m = parent ? sub.exec(id) : top.exec(id)
			if (m && m[1] === prefix && Number(m[2]) > best.n) {
				best.n = Number(m[2])
				best.from = from
			}
		}
	}
	take(idsOf(readFileSync(file, 'utf8')), 'file')
	take(historyIds(file), 'history')
	take(registryIds(file), 'registry')
	for (const other of also) {
		if (!existsSync(other)) throw new Error(`no such file: ${other}`)
		take(idsOf(readFileSync(other, 'utf8')), 'other')
		take(historyIds(other), 'other')
		take(registryIds(other), 'other')
	}
	return { id: parent ? `${prefix}.${best.n + 1}` : `${prefix}${best.n + 1}`, prefix, highest: best.n, from: best.from }
}
