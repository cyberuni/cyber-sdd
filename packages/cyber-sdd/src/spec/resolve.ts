// Whether an item of `sdd.from` or `sdd.serves` resolves to what it names (parent R295): an ID to an item of the spec, its
// parent, or its children; a qualified ID to an item of the spec or file it names; a path to a file that exists; and the
// decisions, commits, references, URLs, and `Council <date>` by their form, with nothing fetched.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { definedIds, ID, read } from './markdown.js'
import { isRecordPath } from './record.js'

export const SKIPPED = new Set(['node_modules', 'dist', '.git', '.turbo'])
/** The form of a decision or a finding ID (R295, cyber-sdd#289 O3): a prefix, a number, and one optional lowercase letter, checked by form only. */
export const DECISION = '[QOPDFJ]\\d+[a-z]?'
const STATEMENT_ID = new RegExp(`^${ID}$`)
const isFile = (p: string): boolean => existsSync(p) && statSync(p).isFile()
const FILE_NAME = /\.(?:md|ts|mts|mjs|js|json|ya?ml|feature|diff|sh|txt)$/

/** The package root of a file: the nearest folder above it that holds a `package.json`, else the folder it is in. */
export function packageRootOf(
	file: string,
	holdsPackage: (dir: string) => boolean = (dir) => existsSync(join(dir, 'package.json')),
): string {
	for (let dir = dirname(resolve(file)); ; dir = dirname(dir)) {
		if (holdsPackage(dir)) return dir
		if (dirname(dir) === dir) return dirname(resolve(file))
	}
}

/** Whether an item is a bare statement ID, one that is not a decision or a finding (cyber-sdd#289 Q109 O273). */
export const isBareId = (item: string): boolean => STATEMENT_ID.test(item) && !new RegExp(`^${DECISION}$`).test(item)

/**
 * The spec files under a root, in name order (migrate UC1 Inputs): every `*.spec.md`, and every Markdown file of a
 * `.agents/spec/` folder, record files (a record file by where it sits, record.spec.md E4) and eval stubs left out. A root that is no folder holds none.
 */
export function specFiles(root: string): string[] {
	const out: string[] = []
	const walk = (dir: string, inSpec: boolean) => {
		for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
			if (SKIPPED.has(e.name)) continue
			// A stub's reply file named `<x>.spec.md` is a reply, not a spec (migrate E18).
			if (e.isDirectory() && e.name === 'stubs' && /(^|[\\/])evals([\\/]|$)/.test(dir)) continue
			const p = join(dir, e.name)
			const spec = inSpec || (e.name === 'spec' && basename(dir) === '.agents')
			if (e.isDirectory()) walk(p, spec)
			else if (isRecordPath(root, relative(root, p))) continue
			else if (e.name.endsWith('.spec.md') || (inSpec && e.name.endsWith('.md'))) out.push(p)
		}
	}
	if (existsSync(root) && statSync(root).isDirectory()) walk(root, false)
	return out
}

export interface Resolver {
	/** Why an item of a file does not resolve, or undefined when it does. */
	why(item: string, file: string): string | undefined
}

/** A resolver over the spec files under a package root; `removed` are IDs that no longer exist (cyber-sdd#289 Q125 O315). */
export function makeResolver(root: string, removed: ReadonlyMap<string, ReadonlySet<string>> = new Map()): Resolver {
	const idsOf = new Map<string, Set<string>>()
	const ids = (file: string): Set<string> => {
		const key = resolve(file)
		let set = idsOf.get(key)
		if (!set) {
			set = new Set()
			if (existsSync(key) && statSync(key).isFile()) {
				const doc = read(readFileSync(key, 'utf8'))
				for (const id of definedIds(doc.lines, doc.skip)) set.add(id)
			}
			for (const id of removed.get(key) ?? []) set.delete(id)
			idsOf.set(key, set)
		}
		return set
	}
	let all: string[] | undefined
	const specs = () => (all ??= specFiles(root))
	/** The parent of a spec file, and its children (R295). */
	const family = (file: string): string[] => {
		const f = resolve(file)
		const out = [f]
		const dir = dirname(f)
		const isDesign = /(^|\/)\.agents\/spec\//.test(f.split('\\').join('/'))
		if (isDesign) {
			// The spec root of the folder, and each folder directly under it: the spec, its parent, and its children (R295).
			for (let d = dir; dirname(d) !== d; d = dirname(d)) {
				if (basename(d) === 'spec' && basename(dirname(d)) === '.agents') {
					out.push(join(d, 'README.md'), join(d, 'realization.md'))
					for (const e of readdirSync(d, { withFileTypes: true }))
						if (e.isDirectory() && !SKIPPED.has(e.name))
							out.push(join(d, e.name, 'README.md'), join(d, e.name, 'realization.md'))
					break
				}
			}
		} else {
			// A functional spec: its own IDs, and the design spec it implements.
			const front = read(readFileSync(f, 'utf8')).front ?? ''
			for (const m of front.matchAll(/^\s+-\s+(\S+\.md)\s*$/gm)) out.push(resolve(dir, m[1] as string))
		}
		return [...new Set(out)].filter((p) => existsSync(p))
	}
	/** The file a qualifier names: `parent`, a path, a file name, or a spec by name (R295). */
	const qualified = (qual: string, file: string): string[] => {
		const q = qual.replace(/^`|`$/g, '')
		const fam = family(file)
		if (q === 'parent') {
			const spec = fam.filter((p) => /(^|\/)\.agents\/spec\/(README|realization)\.md$/.test(p.split('\\').join('/')))
			return spec.length > 0 ? spec : fam.slice(1)
		}
		const direct = [resolve(dirname(file), q), resolve(root, q)].filter((p) => existsSync(p) && statSync(p).isFile())
		if (direct.length > 0) return direct
		// A name or a path matches whole path parts: `b.spec.md` is `src/b.spec.md`, and is not `src/ab.spec.md` (E3).
		return specs().filter((p) => {
			const rel = relative(root, p).split('\\').join('/')
			if (q.includes('/'))
				return rel === q || rel.endsWith(`/${q}`) || rel === `${q}.spec.md` || rel.endsWith(`/${q}.spec.md`)
			return basename(p) === q || basename(p) === `${q}.spec.md`
		})
	}
	const idResolves = (id: string, files: string[]): boolean => {
		if (/^[A-Z]{1,3}\*$/.test(id)) return files.some((f) => [...ids(f)].some((x) => x.startsWith(id.slice(0, -1))))
		return files.some((f) => ids(f).has(id))
	}
	return {
		why(item, file) {
			const it = item.trim()
			if (it === '') return 'it is empty'
			if (/^Council \d{4}-\d{2}-\d{2}$/.test(it)) return undefined
			if (new RegExp(`^(?:[\\w.-]+#\\d+ )?${DECISION}(?: ${DECISION})*$`).test(it)) return undefined
			if (/^[0-9a-f]{7,40}$/.test(it) && !/^\d+$/.test(it)) return undefined
			if (/^[\w.-]+#\d+$/.test(it) || /^https?:\/\/\S+$/.test(it)) return undefined
			const own = family(file)
			if (STATEMENT_ID.test(it) || /^[A-Z]{1,3}\*$/.test(it))
				return idResolves(it, own) ? undefined : `${it} is no item of the spec, its parent, or its children`
			const range = /^(\S+) to (\S+)$/.exec(it)
			if (range && STATEMENT_ID.test(range[1] as string) && STATEMENT_ID.test(range[2] as string))
				return idResolves(range[1] as string, own) && idResolves(range[2] as string, own)
					? undefined
					: `an end of the range ${it} is no item of the spec, its parent, or its children`
			const q = /^(`[^`]+`|\S+) ((?:[A-Z]{1,3}\d[\w.-]*|[A-Z]{1,3}\*)(?: to [A-Z]{1,3}\d[\w.-]*)?)$/.exec(it)
			if (q && !/\s/.test((q[1] as string).replace(/`/g, ''))) {
				const files = qualified(q[1] as string, file)
				if (files.length === 0) return `${q[1]} names no spec or file`
				const parts = (q[2] as string).split(' to ')
				return parts.every((p) => idResolves(p, files)) ? undefined : `${q[2]} is no item of ${q[1]}`
			}
			if (!/\s/.test(it) && (it.includes('/') || FILE_NAME.test(it)))
				return isFile(resolve(root, it)) ? undefined : `${it} is no file under the package root`
			return `${it} is neither an ID, a path, a decision, a commit, a reference, a URL, nor a Council date`
		},
	}
}
