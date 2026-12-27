// The one file reader the spec reference graph reads through (spec-integrity R320, R434): the disk, or an overlay of text
// held in memory over it. The write step checks an edit set by reading the project through an overlay of it, so nothing
// is written before the set has passed; every reader of a spec file or of a file a reference names (`resolve.ts`,
// `integrity.ts`, `registry.ts`, `reading.ts`) takes it, and none reads the disk behind its back.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { isSpecial } from './readable.js'

/** An entry of a folder. */
interface Entry {
	name: string
	dir: boolean
}

export interface Files {
	/** Whether a path names a file or a folder. */
	exists(path: string): boolean
	isFile(path: string): boolean
	isDir(path: string): boolean
	/** The text of a file; throws as the disk's read does when there is none. */
	read(path: string): string
	/** The entries of a folder, as the disk lists them, in no fixed order; throws when it is no folder. */
	list(path: string): Entry[]
}

/** The folders a walk over the spec files never enters. */
export const SKIPPED = new Set(['node_modules', 'dist', '.git', '.turbo'])

export const disk: Files = {
	exists: existsSync,
	isFile: (p) => existsSync(p) && statSync(p).isFile(),
	isDir: (p) => existsSync(p) && statSync(p).isDirectory(),
	read: (p) => readFileSync(p, 'utf8'),
	list: (p) =>
		readdirSync(p, { withFileTypes: true })
			.filter((e) => !isSpecial(join(p, e.name)))
			.map((e) => ({ name: e.name, dir: e.isDirectory() })),
}

/**
 * The files of `base` with an edit set laid over them: a path to its text, or to `null` for a file removed. A file the
 * set creates gains the folders above it; a folder left with nothing the set removes stays as the base holds it.
 */
export function overlay(edits: ReadonlyMap<string, string | null>, base: Files = disk): Files {
	const set = new Map([...edits].map(([p, t]) => [resolve(p), t]))
	/** The paths of the set strictly below a folder, as the entries directly under it. */
	const below = (dir: string): Map<string, boolean> => {
		const out = new Map<string, boolean>()
		const prefix = dir.endsWith(sep) ? dir : dir + sep
		for (const [p, text] of set) {
			if (text === null || !p.startsWith(prefix)) continue
			const rest = p.slice(prefix.length).split(sep)
			out.set(rest[0] as string, rest.length > 1)
		}
		return out
	}
	const isFile = (p: string): boolean => {
		const at = set.get(resolve(p))
		return at === undefined ? base.isFile(p) : at !== null
	}
	const isDir = (p: string): boolean => {
		const abs = resolve(p)
		if (set.has(abs)) return false
		return base.isDir(abs) || below(abs).size > 0
	}
	return {
		exists: (p) => isFile(p) || isDir(p),
		isFile,
		isDir,
		read: (p) => {
			const at = set.get(resolve(p))
			if (at === null) throw Object.assign(new Error(`ENOENT: no such file, open '${p}'`), { code: 'ENOENT' })
			return at ?? base.read(p)
		},
		list: (p) => {
			const abs = resolve(p)
			const out = new Map<string, boolean>()
			if (base.isDir(abs)) for (const e of base.list(abs)) out.set(e.name, e.dir)
			for (const name of [...out.keys()]) if (set.get(join(abs, name)) === null) out.delete(name)
			for (const [name, dir] of below(abs)) out.set(name, dir)
			if (out.size === 0 && !isDir(abs)) throw new Error(`ENOTDIR: not a folder, scandir '${p}'`)
			return [...out].map(([name, dir]) => ({ name, dir }))
		},
	}
}
