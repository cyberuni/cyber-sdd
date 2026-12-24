// The read of the forms before the keyed ones (parent R295, spec-integrity R341), kept whole in this file so that
// spec-integrity unit 8 removes it by deleting the file and the one `makeLegacy` call in `resolve.ts`: `parent R295`,
// `R1 to R3`, bare IDs and range ends read through the family, package-root paths, and the old space-qualified items.
import { basename, dirname, join, relative, resolve } from 'node:path'
import { type Files, SKIPPED } from './files.js'
import { read } from './markdown.js'
import { type Ctx, DECISION_ID, DECISION_LABEL_FORM, STATEMENT_ID } from './reference.js'

const FILE_NAME = /\.(?:md|ts|mts|mjs|js|json|ya?ml|feature|diff|sh|txt)$/

/** What the legacy read asks of the resolver that holds it. */
export interface LegacyHost {
	root: string
	fs: Files
	/** The IDs a file defines, less the ones the migration removes. */
	ids(file: string): Set<string>
	/** The spec files under the package root. */
	specs(): string[]
}

/** The statements of the files an item names: the files to read, and the IDs to find in them. */
interface LegacyNames {
	files: string[]
	ids: string[]
}

export interface Legacy {
	/** Why an item resolves to nothing by the old forms, or undefined when it resolves (the old `legacyWhy`). */
	why(item: string, citing: string): { why: string; unrecognized?: true } | undefined
	/** The range of IDs a bare range covers, each end read through the family (R490). */
	range(
		item: string,
		ids: string[],
		citing: string,
	): { ok: true; covers: { file: string; id: string }[] } | { ok: false; why: string }
	/** The files a bare ID names: the family of the citing file, and none for a decision or a finding. */
	idFiles(item: string, citing: string): string[]
	/** The statements an item names by an old form (`R1 to R3`, `parent R295`), or undefined when it is no old form. */
	names(item: string, citing: string, ctx: Ctx): LegacyNames | undefined
}

/** The legacy read over the files a resolver reads. */
export function makeLegacy(host: LegacyHost): Legacy {
	const { root, fs } = host
	const isFile = (p: string): boolean => fs.isFile(p)
	/** The parent of a spec file, and its children (R295). */
	const family = (file: string): string[] => {
		const f = resolve(file)
		const out = [f]
		const dir = dirname(f)
		const isProjectSpec = /(^|\/)\.agents\/spec\//.test(f.split('\\').join('/'))
		if (isProjectSpec) {
			// The spec root of the folder, and each folder directly under it: the spec, its parent, and its children (R295).
			for (let d = dir; dirname(d) !== d; d = dirname(d)) {
				if (basename(d) === 'spec' && basename(dirname(d)) === '.agents') {
					out.push(join(d, 'spec.md'), join(d, 'README.md'), join(d, 'realization.md'))
					for (const e of fs.list(d))
						if (e.dir && !SKIPPED.has(e.name))
							out.push(join(d, e.name, 'spec.md'), join(d, e.name, 'README.md'), join(d, e.name, 'realization.md'))
					break
				}
			}
		} else {
			// A code spec: its own IDs, and the project spec it implements.
			const front = read(fs.read(f)).front ?? ''
			for (const m of front.matchAll(/^\s+-\s+(\S+\.md)\s*$/gm)) out.push(resolve(dir, m[1] as string))
		}
		return [...new Set(out)].filter((p) => fs.exists(p))
	}
	/** The file a qualifier names: `parent`, a path, a file name, or a spec by name (R295). */
	const qualified = (qual: string, file: string): string[] => {
		const q = qual.replace(/^`|`$/g, '')
		const fam = family(file)
		if (q === 'parent') {
			const spec = fam.filter((p) =>
				/(^|\/)\.agents\/spec\/(README|spec|realization)\.md$/.test(p.split('\\').join('/')),
			)
			return spec.length > 0 ? spec : fam.slice(1)
		}
		const direct = [resolve(dirname(file), q), resolve(root, q)].filter((p) => isFile(p))
		if (direct.length > 0) return direct
		// A name or a path matches whole path parts: `b.spec.md` is `src/b.spec.md`, and is not `src/ab.spec.md` (E3).
		return host.specs().filter((p) => {
			const rel = relative(root, p).split('\\').join('/')
			if (q.includes('/'))
				return rel === q || rel.endsWith(`/${q}`) || rel === `${q}.spec.md` || rel.endsWith(`/${q}.spec.md`)
			return basename(p) === q || basename(p) === `${q}.spec.md`
		})
	}
	const idResolves = (id: string, files: string[]): boolean => {
		if (/^[A-Z]{1,3}\*$/.test(id)) return files.some((f) => [...host.ids(f)].some((x) => x.startsWith(id.slice(0, -1))))
		return files.some((f) => host.ids(f).has(id))
	}
	return {
		why: (item, file) => {
			const no = (why: string, unrecognized?: true) => ({ why, ...(unrecognized ? { unrecognized } : {}) })
			const it = item.trim()
			if (it === '') return no('it is empty')
			// Decisions, commits, and issue references by their form.
			if (/^Council \d{4}-\d{2}-\d{2}$/.test(it)) return undefined
			if (new RegExp(`^(?:[\\w.-]+[#!]\\d+ )?${DECISION_LABEL_FORM}(?: ${DECISION_LABEL_FORM})*$`).test(it))
				return undefined
			if (/^[0-9a-f]{7,40}$/.test(it) && !/^\d+$/.test(it)) return undefined
			if (/^[\w.-]+[#!]\d+$/.test(it) || /^https?:\/\/\S+$/.test(it)) return undefined
			// An ID read through the family.
			const own = family(file)
			if (STATEMENT_ID.test(it) || /^[A-Z]{1,3}\*$/.test(it))
				return idResolves(it, own) ? undefined : no(`${it} is no item of the spec, its parent, or its children`)
			// `R1 to R3`
			const range = /^(\S+) to (\S+)$/.exec(it)
			if (range && STATEMENT_ID.test(range[1] as string) && STATEMENT_ID.test(range[2] as string))
				return idResolves(range[1] as string, own) && idResolves(range[2] as string, own)
					? undefined
					: no(`an end of the range ${it} is no item of the spec, its parent, or its children`)
			// The space-qualified items, `parent R295` among them.
			const q = /^(`[^`]+`|\S+) ((?:[A-Z]{1,3}\d[\w.-]*|[A-Z]{1,3}\*)(?: to [A-Z]{1,3}\d[\w.-]*)?)$/.exec(it)
			if (q && !/\s/.test((q[1] as string).replace(/`/g, ''))) {
				const files = qualified(q[1] as string, file)
				if (files.length === 0) return no(`${q[1]} names no spec or file`)
				const parts = (q[2] as string).split(' to ')
				return parts.every((p) => idResolves(p, files)) ? undefined : no(`${q[2]} is no item of ${q[1]}`)
			}
			// A path read from the package root.
			if (!/\s/.test(it) && (it.includes('/') || FILE_NAME.test(it)))
				return isFile(resolve(root, it)) ? undefined : no(`${it} is no file under the package root`, true)
			return no(`${it} is neither an ID, a path, a decision, a commit, a reference, a URL, nor a Council date`, true)
		},
		range: (item, ids, citing) => {
			const own = family(citing)
			// A range covers the IDs declared between its ends; an end that is declared nowhere does not resolve (R490).
			const missing = ids.find((id, i) => (i === 0 || i === ids.length - 1) && !idResolves(id, own))
			return missing === undefined
				? { ok: true, covers: ids.filter((id) => idResolves(id, own)).map((id) => ({ file: citing, id })) }
				: { ok: false, why: `${missing}, in the range ${item}, is no item of the spec, its parent, or its children` }
		},
		// A decision or finding such as `Q280` is read by its form, and names no statement.
		idFiles: (item, citing) => (DECISION_ID.test(item) ? [] : family(citing)),
		names: (item, citing, ctx) => {
			if (ctx === 'decided-by') return undefined
			const range = /^(\S+) to (\S+)$/.exec(item)
			if (range && STATEMENT_ID.test(range[1] as string) && STATEMENT_ID.test(range[2] as string))
				return { files: family(citing), ids: [range[1] as string, range[2] as string] }
			const q = /^(`[^`]+`|\S+) ([A-Z]{1,3}\d[\w.-]*)(?: to ([A-Z]{1,3}\d[\w.-]*))?$/.exec(item)
			if (q && !/\s/.test((q[1] as string).replace(/`/g, '')))
				return { files: qualified(q[1] as string, citing), ids: [q[2] as string, ...(q[3] ? [q[3]] : [])] }
			return undefined
		},
	}
}
