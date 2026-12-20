// The command that creates a spec file (spec-integrity UC26, R320, R364, R377, R378, R379, R380, R384, R391, R413, R438,
// R443, R446, R467, R498, R503, R509, R532): a design spec's `spec.md`, a child of a design spec with its link to the
// parent's terms and its row in the parent's table of children, or a functional spec (`*.spec.md`) whose `implements:`
// declares a key and a path for each file it implements. The change goes through the write step, which checks the set whole
// and writes it with the registry, or writes nothing. It adds no entry for a child's parent, which is added when something
// first cites it (R509).
import { existsSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { type CommitReason, commitEdits } from './commit.js'
import { isKey } from './entries.js'
import { read } from './markdown.js'
import { deriveKey } from './refwrite.js'
import { specFiles } from './resolve.js'
import { isState, writeAnnotation } from './statement.js'
import { DELIVERY } from './validate.js'
import type { Edit, WriteOptions } from './write.js'

/** A file the new functional spec implements: the path as the agent gives it, and its key, or none for the command to derive (R498). */
interface Implemented {
	path: string
	key?: string
}

interface Common {
	/** The title of the file, its one H1. */
	title: string
	/** The folder a path of the input is read from; the working directory by default. */
	cwd?: string
}

export interface DesignSpecInput extends Common {
	/** The feature's name, the folder of the new spec; none for the project's root design spec (R413). */
	name?: string
	/** The design spec the new one is a child of, its file or its folder; the project's root design spec by default. */
	parent?: string
	/** The outcome sentence that follows the title. */
	outcome: string
	/** The state of the outcome sentence; `assumed` when the agent gives none. */
	state?: string
	/** The sources of the outcome sentence, its `sdd.from` items, which a state heavier than `assumed` needs (R305). */
	from?: string[]
	/** The cell under `Skill` in the parent's table of children; empty when none. */
	skill?: string
}

export interface FunctionalSpecInput extends Common {
	/** The path of the new file, ending `.spec.md`. */
	path: string
	/** The files it implements, each with its key or none (R446, R467). */
	implements?: Implemented[]
}

type Reason =
	| 'usage'
	| 'exists'
	| 'missing-parent'
	| 'not-design'
	| 'layer-name'
	| 'outside'
	| 'key'
	| 'duplicate-file'
	| 'not-spec'
	| 'form'
	| CommitReason

export type SpecCreated =
	| {
			created: true
			kind: 'design' | 'functional'
			/** The new file, relative to the project. */
			file: string
			/** The parent design spec whose table of children gained the row, relative to the project. */
			parent?: string
			/** Whether the command gave the parent its table of children (R438). */
			table?: boolean
			/** The entries of the new `implements:`, each with the key it was written under (R498). */
			entries: { record: 'implements'; key: string; reference: string; derived: boolean }[]
			files: string[]
			registry: string
	  }
	| {
			created: false
			reason: Reason
			message: string
			/** The file, folder, key, or entry a refusal names. */
			item?: string
			/** The files written before a failure in the writes themselves, which is not undone (R320). */
			written?: string[]
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const refuse = (
	reason: Reason,
	message: string,
	more: Partial<Extract<SpecCreated, { created: false }>> = {},
): SpecCreated => ({ created: false, reason, message, ...more })

const posix = (p: string): string => p.split(sep).join('/')

const oneLine = (s: string | undefined): s is string => s !== undefined && s.trim() !== '' && !/[\r\n]/.test(s)

/** The spec file of a design spec's folder: its `spec.md`, or the `README.md` the specs written before it carry. */
function designFileIn(dir: string): string | undefined {
	for (const name of ['spec.md', 'README.md']) if (existsSync(join(dir, name))) return join(dir, name)
	return undefined
}

const FRONT_OPT_IN = '---\nmetadata:\n  ail: "1.0"\n---\n'

/** The text of a table row, its cells escaped. */
const row = (cells: string[]): string => `| ${cells.map((c) => c.replaceAll('|', '\\|')).join(' | ')} |`

/**
 * The parent's text with the child's row in its table of children, the table made when it has none (R438, UC26.8): a
 * table whose first column is `Child`, else after the parent's outcome sentence.
 */
function withChildRow(
	text: string,
	cells: { link: string; skill: string; outcome: string },
): { ok: true; text: string; table: boolean } | { ok: false; message: string } {
	const doc = read(text)
	const lines = [...doc.lines]
	const isRow = (k: number): boolean => !doc.skip[k] && /^\s*\|/.test(lines[k] as string)
	for (let k = 0; k < lines.length - 1; k++) {
		if (!isRow(k) || (k > 0 && isRow(k - 1))) continue
		let end = k
		while (end + 1 < lines.length && isRow(end + 1)) end++
		const header = (lines[k] as string)
			.trim()
			.replace(/^\||\|$/g, '')
			.split('|')
		if ((header[0] as string).trim().toLowerCase() !== 'child' || end < k + 1) {
			k = end
			continue
		}
		const n = header.length
		const out = Array.from({ length: n }, () => '')
		out[0] = cells.link
		if (n > 2) out[1] = cells.skill
		if (n > 1) out[n - 1] = cells.outcome
		lines.splice(end + 1, 0, row(out))
		return { ok: true, text: lines.join('\n'), table: false }
	}
	const h1 = doc.headings.find((h) => h.level === 1)
	if (!h1) return { ok: false, message: 'it has no title, so it holds no table of children' }
	// After the outcome sentence and its annotation line, which follow the title.
	let at = h1.line
	let k = h1.line
	while (k < lines.length && (lines[k] as string).trim() === '') k++
	if (k < lines.length && /^\(\w+\)\s/.test(lines[k] as string)) {
		at = k + 1
		if (/^\s+<!--\s*ail\b.*-->\s*$/.test(lines[at] as string)) at++
	}
	lines.splice(
		at,
		0,
		'',
		'| Child | Skill | Loop |',
		'| --- | --- | --- |',
		row([cells.link, cells.skill, cells.outcome]),
	)
	return { ok: true, text: lines.join('\n'), table: true }
}

/** Creates a design spec, the root or a child of one, or refuses and writes nothing (UC26). */
export function createDesignSpec(root: string, input: DesignSpecInput, options: WriteOptions = {}): SpecCreated {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const shown = (p: string): string => posix(relative(base, p)) || '.'
	if (!oneLine(input.title)) return refuse('usage', 'name the title, one line, so nothing was written')
	if (!oneLine(input.outcome)) return refuse('usage', 'name the outcome sentence, one line, so nothing was written')
	const state = input.state ?? 'assumed'
	if (!isState(state)) return refuse('usage', `${state} is no state, so nothing was written`)
	const name = input.name?.trim()
	if (name !== undefined && (name === '' || !/^[A-Za-z0-9][\w.-]*$/.test(name)))
		return refuse('usage', `${input.name} is no folder name, so nothing was written`)
	if (name === undefined && input.parent !== undefined)
		return refuse('usage', 'a design spec with a parent needs its name, so nothing was written')

	// The parent: a design spec of the project's tree, named, or the project's root (R413, UC26.2).
	const specRoot = join(base, '.agents', 'spec')
	let parent: string | undefined
	if (name !== undefined) {
		const given = input.parent === undefined ? specRoot : resolve(cwd, input.parent)
		const found = existsSync(given) ? (statSync(given).isDirectory() ? designFileIn(given) : given) : undefined
		const label = input.parent ?? shown(specRoot)
		if (found === undefined)
			return refuse('missing-parent', `the parent spec ${label} does not exist, so nothing was written`, {
				item: label,
			})
		const inTree = !relative(specRoot, found).startsWith('..') && !isAbsolute(relative(specRoot, found))
		if (!inTree || !/^(?:spec|README)\.md$/.test(basename(found)))
			return refuse(
				'not-design',
				`${label} is no design spec of the project's tree under ${shown(specRoot)}, so nothing was written`,
				{ item: label },
			)
		parent = found
		// UC26.3: a folder named for a delivery or a layer.
		if (DELIVERY.includes(name.toLowerCase()))
			return refuse('layer-name', `${name} is the name of a delivery or a layer (V13), so nothing was written`, {
				item: name,
			})
	}

	// UC26.1: the file, or its folder, already exists.
	const dir = parent === undefined ? specRoot : join(dirname(parent), name as string)
	const file = join(dir, 'spec.md')
	if (parent === undefined) {
		const held = designFileIn(dir)
		if (held) return refuse('exists', `${shown(held)} already exists, so nothing was written`, { item: shown(held) })
	} else if (existsSync(dir))
		return refuse('exists', `${shown(dir)} already exists, so nothing was written`, { item: shown(dir) })

	let annotation: string
	try {
		annotation = writeAnnotation({ from: input.from ?? [] })
	} catch (e) {
		return refuse('form', `${e instanceof Error ? e.message : String(e)}, so nothing was written`)
	}
	const edits: Edit[] = []
	let body = `${FRONT_OPT_IN}\n# ${input.title.trim()}\n\n(${state}) ${input.outcome.trim()}\n  ${annotation}\n\n`
	let table: boolean | undefined
	if (parent !== undefined) {
		const parentText = readFileSync(parent, 'utf8')
		const title = read(parentText).headings.find((h) => h.level === 1)?.text ?? basename(dirname(parent))
		body += `The terms of the parent design spec, [${title}](../${basename(parent)}), hold here.\n\n`
		const added = withChildRow(parentText, {
			link: `[${name}](${name}/spec.md)`,
			skill: input.skill?.trim() ?? '',
			outcome: input.outcome.trim(),
		})
		if (!added.ok) return refuse('form', `${shown(parent)}: ${added.message}, so nothing was written`)
		table = added.table
		edits.push({ path: parent, before: parentText, after: added.text })
	}
	body += '## Use cases\n\n## Criteria\n\n## Open questions\n'
	edits.unshift({ path: file, before: undefined, after: body })

	const w = commitEdits(base, edits, options)
	if (!w.ok)
		return refuse(w.reason, w.message, {
			...(w.problems ? { problems: w.problems } : {}),
			...(w.written ? { written: w.written } : {}),
		})
	return {
		created: true,
		kind: 'design',
		file: shown(file),
		...(parent !== undefined ? { parent: shown(parent) } : {}),
		...(table !== undefined ? { table } : {}),
		entries: [],
		files: w.files,
		registry: w.registry,
	}
}

/** Creates a functional spec beside the code it specifies, or refuses and writes nothing (UC26). */
export function createFunctionalSpec(
	root: string,
	input: FunctionalSpecInput,
	options: WriteOptions = {},
): SpecCreated {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const shown = (p: string): string => posix(relative(base, p)) || '.'
	if (!oneLine(input.title)) return refuse('usage', 'name the title, one line, so nothing was written')
	if (!oneLine(input.path) || !input.path.endsWith('.spec.md'))
		return refuse(
			'usage',
			`${input.path ?? ''} is no functional spec path, which ends .spec.md, so nothing was written`,
		)
	const file = resolve(cwd, input.path)
	const inside = (p: string): boolean => !relative(base, p).startsWith('..') && !isAbsolute(relative(base, p))
	if (!inside(file))
		return refuse('outside', `${input.path} lies outside the project ${base}, so nothing was written`, {
			item: input.path,
		})
	if (existsSync(file))
		return refuse('exists', `${shown(file)} already exists, so nothing was written`, { item: shown(file) })

	// UC26.11: a key that breaks the key rule, a key twice, or a second entry for one file; an entry with no key is given one.
	const entries: { key: string; reference: string; derived: boolean; abs: string; path: string }[] = []
	const given = new Map<string, string>()
	for (const e of input.implements ?? []) {
		if (e.key === undefined) continue
		if (!isKey(e.key))
			return refuse('key', `the key ${e.key} breaks the key rule (R446), so nothing was written`, { item: e.key })
		if (given.has(e.key))
			return refuse('key', `the key ${e.key} is declared twice, so nothing was written`, { item: e.key })
		given.set(e.key, e.path)
	}
	const files = new Map<string, string>()
	const specs = new Set(specFiles(base).map((p) => resolve(p)))
	const taken = new Set(given.keys())
	for (const e of input.implements ?? []) {
		const abs = resolve(cwd, e.path)
		const twice = files.get(abs)
		if (twice !== undefined)
			return refuse('duplicate-file', `${twice} and ${e.path} are two entries for one file, so nothing was written`, {
				item: e.path,
			})
		files.set(abs, e.path)
		// R446: a file an `implements:` entry names is a spec file; the check does not yet say so (R507).
		if (existsSync(abs) && !specs.has(abs))
			return refuse('not-spec', `${e.path} is no spec file, which an implements: entry names, so nothing was written`, {
				item: e.path,
			})
		const derived = e.key === undefined
		const key = e.key ?? deriveKey({ file: abs, root: base }, taken)
		taken.add(key)
		const ref = posix(relative(dirname(file), abs))
		entries.push({ key, reference: ref.startsWith('../') ? ref : `./${ref}`, derived, abs, path: e.path })
	}
	const record =
		entries.length === 0
			? ''
			: `implements:\n${entries
					.map((e) => `  ${e.key}: ${/[:#'"\s]/.test(e.reference) ? JSON.stringify(e.reference) : e.reference}\n`)
					.join('')}`
	const text = `---\n${record}metadata:\n  ail: "1.0"\n---\n\n# ${input.title.trim()}\n`
	const w = commitEdits(base, [{ path: file, before: undefined, after: text }], options)
	if (!w.ok)
		return refuse(w.reason, w.message, {
			...(w.problems ? { problems: w.problems } : {}),
			...(w.written ? { written: w.written } : {}),
		})
	return {
		created: true,
		kind: 'functional',
		file: shown(file),
		entries: entries.map((e) => ({ record: 'implements', key: e.key, reference: e.reference, derived: e.derived })),
		files: w.files,
		registry: w.registry,
	}
}
