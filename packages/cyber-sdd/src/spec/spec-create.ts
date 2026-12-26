// The command that creates a spec file (spec-integrity UC26, R320, R364, R377, R378, R379, R380, R384, R391, R413, R438,
// R443, R446, R467, R498, R503, R509, R532): a project spec's `spec.md`, a child of a project spec with its link to the
// parent's terms and its row in the parent's table of children, or a code spec (`*.spec.md`) whose `implements:`
// declares a key and a path for each file it implements. Each holds its sections, so `create` can write in it, and a
// project spec's outcome line has its record entry. The change goes through the write step, which checks the set whole
// and writes it with the registry, or writes nothing. It adds no entry for a child's parent, which is added when something
// first cites it (R509).
import { existsSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { criteria } from '../realization/trace.js'
import { withChildRow, withReferences } from './children-table.js'
import { type CommitReason, commitEdits } from './commit.js'
import { recordFileOf } from './create.js'
import { entryName, isKey } from './entries.js'
import { DELIVERY, REQUIRED_SECTIONS, ROOT_SECTIONS } from './folder-check.js'
import { isProjectSpecName, projectSpecFileIn, read, specFile } from './markdown.js'
import { withParagraph } from './paragraph.js'
import { sectionHeading } from './record.js'
import { deriveKey, KeyCollision } from './refwrite.js'
import { specFiles } from './resolve.js'
import { isState, notState, writeAnnotation } from './statement.js'
import type { Edit, WriteOptions } from './write.js'

/** A file the new code spec implements: the path as the agent gives it, and its key, or none for the command to derive (R498). */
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

export interface ProjectSpecInput extends Common {
	/** The feature's name, the folder of the new spec; none for the project's root project spec (R413). */
	name?: string
	/** The project spec the new one is a child of, its file or its folder; the project's root project spec by default. */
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

export interface CodeSpecInput extends Common {
	/** The path of the new file, ending `.spec.md`. */
	path: string
	/** The files it implements, each with its key or none (R446, R467). */
	implements?: Implemented[]
}

export interface RealizationInput {
	/** The project spec the realization covers, its file or its folder. */
	spec: string
	/** The folder a path of the input is read from; the working directory by default. */
	cwd?: string
}

type Reason =
	| 'usage'
	| 'exists'
	| 'missing-parent'
	| 'not-project-spec'
	| 'layer-name'
	| 'outside'
	| 'key'
	| 'key-collision'
	| 'duplicate-file'
	| 'not-spec'
	| 'form'
	| CommitReason

export type SpecCreated =
	| {
			created: true
			kind: 'project' | 'code' | 'realization'
			/** The new file, relative to the project. */
			file: string
			/** The parent project spec whose table of children gained the row, relative to the project. */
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

/** Sections, each holding the placeholder that the first statement written in it replaces. */
const placeheld = (titles: string[]): string => titles.map((t) => `## ${t}\n\nNone yet.\n`).join('\n')

/** A code spec's sections: its use cases, then its decision graph, empty, for `create` to write edges in. */
const CODE_SECTIONS = `${placeheld(['Use cases'])}\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n\`\`\`\n`

const FRONT_OPT_IN = '---\nmetadata:\n  ail: "1.0"\n---\n'

/** Creates a project spec, the root or a child of one, or refuses and writes nothing (UC26). */
export function createProjectSpec(root: string, input: ProjectSpecInput, options: WriteOptions = {}): SpecCreated {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const shown = (p: string): string => posix(relative(base, p)) || '.'
	if (!oneLine(input.title)) return refuse('usage', 'name the title, one line, so nothing was written')
	if (!oneLine(input.outcome)) return refuse('usage', 'name the outcome sentence, one line, so nothing was written')
	const state = input.state ?? 'assumed'
	if (!isState(state)) return refuse('usage', `${notState(state)}, so nothing was written`)
	const name = input.name?.trim()
	if (name !== undefined && (name === '' || !/^[A-Za-z0-9][\w.-]*$/.test(name)))
		return refuse('usage', `${input.name} is no folder name, so nothing was written`)
	if (name === undefined && input.parent !== undefined)
		return refuse('usage', 'a project spec with a parent needs its name, so nothing was written')

	// The parent: a project spec of the project's tree, named, or the project's root (R413, UC26.2).
	const specRoot = join(base, '.agents', 'spec')
	let parent: string | undefined
	if (name !== undefined) {
		const given = input.parent === undefined ? specRoot : resolve(cwd, input.parent)
		const found = existsSync(given) ? (statSync(given).isDirectory() ? projectSpecFileIn(given) : given) : undefined
		const label = input.parent ?? shown(specRoot)
		if (found === undefined)
			return refuse('missing-parent', `the parent spec ${label} does not exist, so nothing was written`, {
				item: label,
			})
		const inTree = !relative(specRoot, found).startsWith('..') && !isAbsolute(relative(specRoot, found))
		if (!inTree || !isProjectSpecName(basename(found)))
			return refuse(
				'not-project-spec',
				`${label} is no project spec of the project's tree under ${shown(specRoot)}, so nothing was written`,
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
		const held = projectSpecFileIn(dir)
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
	let body = `${FRONT_OPT_IN}\n# ${input.title.trim()}\n\n(${state}) ${input.outcome.trim()}\n${annotation}\n\n`
	let table: boolean | undefined
	if (parent !== undefined) {
		const parentText = readFileSync(parent, 'utf8')
		const title = read(parentText).headings.find((h) => h.level === 1)?.text ?? basename(dirname(parent))
		body += `The terms of the parent project spec, [${title}](../${basename(parent)}), hold here.\n\n`
		const added = withChildRow(parentText, {
			link: `[${name}](${name}/spec.md)`,
			skill: input.skill?.trim() ?? '',
			outcome: input.outcome.trim(),
		})
		if (!added.ok) return refuse('form', `${shown(parent)}: ${added.message}, so nothing was written`)
		table = added.table
		// R443: a parent that is itself a child gains References with its first child.
		const nested = dirname(parent) !== specRoot
		edits.push({
			path: parent,
			before: parentText,
			after: added.table && nested ? withReferences(added.text) : added.text,
		})
	}
	// The sections of the kind, in V1's order (E30, E31).
	body += placeheld(parent === undefined ? ROOT_SECTIONS : REQUIRED_SECTIONS.child)
	// The outcome line carries a state, so it has a record entry from the start (E29, folder-check E32).
	const record = recordFileOf(file)
	const recordBefore = existsSync(record) ? readFileSync(record, 'utf8') : undefined
	const entry = `Created through the command (${state}), from ${input.from?.join(', ') || 'the agent'}.`
	edits.unshift(
		{ path: file, before: undefined, after: body },
		{
			path: record,
			before: recordBefore,
			after: withParagraph(recordBefore, file, sectionHeading(input.title), entry),
		},
	)

	const w = commitEdits(base, edits, options)
	if (!w.ok)
		return refuse(w.reason, w.message, {
			...(w.problems ? { problems: w.problems } : {}),
			...(w.written ? { written: w.written } : {}),
		})
	return {
		created: true,
		kind: 'project',
		file: shown(file),
		...(parent !== undefined ? { parent: shown(parent) } : {}),
		...(table !== undefined ? { table } : {}),
		entries: [],
		files: w.files,
		registry: w.registry,
	}
}

/** Creates a code spec beside the code it specifies, or refuses and writes nothing (UC26). */
export function createCodeSpec(root: string, input: CodeSpecInput, options: WriteOptions = {}): SpecCreated {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const shown = (p: string): string => posix(relative(base, p)) || '.'
	if (!oneLine(input.title)) return refuse('usage', 'name the title, one line, so nothing was written')
	if (!oneLine(input.path) || !input.path.endsWith('.spec.md'))
		return refuse('usage', `${input.path ?? ''} is no code spec path, which ends .spec.md, so nothing was written`)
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
	const taken = new Map(given)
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
		let key: string
		try {
			key = e.key ?? deriveKey({ file: abs, root: base }, taken)
		} catch (err) {
			// R498: the key derived for the entry equals one another entry holds or would derive; none is derived.
			if (err instanceof KeyCollision) return refuse('key-collision', `${err.message}, so nothing was written`)
			throw err
		}
		taken.set(key, e.path)
		const ref = posix(relative(dirname(file), abs))
		entries.push({ key, reference: ref.startsWith('../') ? ref : `./${ref}`, derived, abs, path: e.path })
	}
	const record = entries
		.map(
			(e) =>
				`  ${entryName('implements', e.key)}: ${/[:#'"\s]/.test(e.reference) ? JSON.stringify(e.reference) : e.reference}\n`,
		)
		.join('')
	const text = `---\nmetadata:\n  ail: "1.0"\n${record}---\n\n# ${input.title.trim()}\n\n${CODE_SECTIONS}`
	const w = commitEdits(base, [{ path: file, before: undefined, after: text }], options)
	if (!w.ok)
		return refuse(w.reason, w.message, {
			...(w.problems ? { problems: w.problems } : {}),
			...(w.written ? { written: w.written } : {}),
		})
	return {
		created: true,
		kind: 'code',
		file: shown(file),
		entries: entries.map((e) => ({ record: 'implements', key: e.key, reference: e.reference, derived: e.derived })),
		files: w.files,
		registry: w.registry,
	}
}

/**
 * Creates the `realization.md` beside a project spec, or refuses and writes nothing (spec-integrity UC36): its
 * `implements:` declares the spec (R484), and `## Untraced` lists each criterion in force, so each is graphed or listed.
 */
export function createRealization(root: string, input: RealizationInput, options: WriteOptions = {}): SpecCreated {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const shown = (p: string): string => posix(relative(base, p)) || '.'
	const spec = specFile(resolve(cwd, input.spec))
	if (spec === undefined || !existsSync(spec))
		return refuse('missing-parent', `the spec ${input.spec} does not exist, so nothing was written`, {
			item: input.spec,
		})
	const inTree = relative(join(base, '.agents', 'spec'), spec)
	if (inTree.startsWith('..') || isAbsolute(inTree) || !isProjectSpecName(basename(spec)))
		return refuse('not-project-spec', `${input.spec} is no project spec of the project, so nothing was written`, {
			item: input.spec,
		})
	const file = join(dirname(spec), 'realization.md')
	if (existsSync(file))
		return refuse('exists', `${shown(file)} already exists, so nothing was written`, { item: shown(file) })
	let key: string
	try {
		key = deriveKey({ file: spec, root: base }, new Set())
	} catch (e) {
		if (e instanceof KeyCollision) return refuse('key-collision', `${e.message}, so nothing was written`)
		throw e
	}
	const reference = `./${basename(spec)}`
	const text = readFileSync(spec, 'utf8')
	const title = read(text).headings.find((h) => h.level === 1)?.text ?? basename(dirname(spec))
	const untraced = [...criteria(text).keys()].map((id) => `- ${id}\n`).join('')
	const body = `---\nmetadata:\n  ail: "1.0"\n  ail.implements.${key}: ${reference}\n---\n\n# Realization: ${title}\n${untraced && `\n## Untraced\n\n${untraced}`}`
	const w = commitEdits(base, [{ path: file, before: undefined, after: body }], options)
	if (!w.ok)
		return refuse(w.reason, w.message, {
			...(w.problems ? { problems: w.problems } : {}),
			...(w.written ? { written: w.written } : {}),
		})
	return {
		created: true,
		kind: 'realization',
		file: shown(file),
		entries: [{ record: 'implements', key, reference, derived: true }],
		files: w.files,
		registry: w.registry,
	}
}
