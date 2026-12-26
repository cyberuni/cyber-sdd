// One reading of a project's spec files (spec-integrity R434, R320): the files of a package read once, through one file
// reader (`files.ts`) and one resolver, so the check (`project.ts`) and the registry update (`update.ts`) share the parsed
// text, the IDs each file defines, and each file's findings, and neither reads the disk behind the other's back.
import { join, relative, resolve, sep } from 'node:path'
import { disk, type Files, overlay } from './files.js'
import { type Context, fileFindings, makeContext, namesOfCite, type Statement, statementsOf } from './integrity.js'
import { type Doc, declaredIds, read } from './markdown.js'
import {
	type Loaded,
	loadRegistry,
	REGISTRY_FILE,
	type Registry,
	registryView,
	type SnapFile,
	type Snapshot,
	snapshotFile,
} from './registry.js'
import { specFiles } from './resolve.js'

type Findings = ReturnType<typeof fileFindings>

export interface ReadOptions {
	/** The files to read, the disk by default; an overlay of an edit set reads the project as it would be (files.ts). */
	fs?: Files
	/** A registry to read against, in place of the project's file. */
	registry?: Registry
}

export interface Reading {
	/** The project's folder, absolute. */
	base: string
	fs: Files
	/** The spec files of the project, absolute, fixture trees left out. */
	files: string[]
	/** A file relative to the project, with `/`. */
	shown: (absolute: string) => string
	text: (file: string) => string
	doc: (file: string) => Doc
	/** The IDs each file defines, by its path relative to the project. */
	defined: ReadonlyMap<string, ReadonlySet<string>>
	/** The registry as the project holds it (R392, R400). */
	loaded: Loaded
	/** The registry, when the project has one that can be read. */
	registry: Registry | undefined
	ctx: Context
	/** The findings of a spec file, read once. */
	findings: (file: string) => Findings
	/** Each statement of each file with its references and whether they are all valid, read once (R434). */
	snapshot: () => Snapshot
	/** The statements of a spec file, with no reference resolved (E5). */
	statements: (file: string) => readonly Statement[]
	/** This reading with the text of some files replaced, the disk untouched and no other file read again (E6). */
	with: (changes: ReadonlyMap<string, string>) => Reading
}

/** Reads a package's spec files once, through the one file reader. */
export function readProject(root: string, options: ReadOptions = {}): Reading {
	const base = resolve(root)
	const fs = options.fs ?? disk
	const shown = shownFrom(base)
	// A tree under `evals/files/` is a fixture project of its own, not a spec file of this one.
	const files = specFiles(base, fs)
		.map((f) => resolve(f))
		.filter((f) => !/(^|\/)evals\/(?:[^/]+\/)*files\//.test(shown(f)))
	const texts = new Map(files.map((f) => [f, fs.read(f)]))
	const docs = new Map<string, Doc>()
	// The IDs each file defines come first, since the registry's view of what was removed needs them (R331).
	const defined = new Map<string, ReadonlySet<string>>()
	for (const f of files) {
		const d = read(texts.get(f) as string)
		docs.set(f, d)
		defined.set(shown(f), new Set(declaredIds(f, d)))
	}
	const loaded: Loaded = options.registry
		? { state: 'ok', path: join(base, REGISTRY_FILE), registry: options.registry }
		: loadRegistry(base, fs)
	return readingOf({ base, root: fs, changed: new Map(), fs, files, texts, docs, defined, loaded })
}

const shownFrom =
	(base: string) =>
	(f: string): string =>
		relative(base, f).split(sep).join('/')

/** What a reading holds that a second one over changed texts takes as it is. */
interface Held {
	base: string
	/** The reader under the changed texts, and those texts by path. */
	root: Files
	changed: ReadonlyMap<string, string>
	fs: Files
	files: string[]
	texts: ReadonlyMap<string, string>
	docs: ReadonlyMap<string, Doc>
	defined: ReadonlyMap<string, ReadonlySet<string>>
	loaded: Loaded
}

// A document is never changed, so its statements are read once for every reading that holds it.
const statementsIn = new WeakMap<Doc, readonly Statement[]>()

function readingOf(held: Held): Reading {
	const { base, fs, files, texts, docs, defined, loaded } = held
	const shown = shownFrom(base)
	const doc = (f: string): Doc => docs.get(f) as Doc
	const registry = loaded.state === 'ok' ? loaded.registry : undefined
	const ctx = makeContext(base, registry ? registryView(base, registry, defined) : undefined, fs)
	const found = new Map<string, Findings>()
	const findings = (f: string): Findings => {
		let x = found.get(f)
		if (!x) found.set(f, (x = fileFindings(f, texts.get(f) as string, doc(f), ctx)))
		return x
	}
	const statements = (f: string): readonly Statement[] => {
		const d = doc(f)
		let s = statementsIn.get(d)
		if (!s) statementsIn.set(d, (s = statementsOf(d)))
		return s
	}
	const replaced = (changes: ReadonlyMap<string, string>): Reading => {
		const changed = new Map(held.changed)
		const nextTexts = new Map(texts)
		const nextDocs = new Map(docs)
		const nextDefined = new Map(defined)
		for (const [path, text] of changes) {
			const f = resolve(path)
			changed.set(f, text)
			// A record file, which is no spec file, is read through the reader alone.
			if (!texts.has(f)) continue
			const d = read(text)
			nextTexts.set(f, text)
			nextDocs.set(f, d)
			nextDefined.set(shown(f), new Set(declaredIds(f, d)))
		}
		return readingOf({
			...held,
			changed,
			fs: overlay(changed, held.root),
			texts: nextTexts,
			docs: nextDocs,
			defined: nextDefined,
		})
	}
	let snap: Map<string, SnapFile> | undefined
	const snapshot = (): Snapshot => {
		if (!snap) {
			snap = new Map()
			for (const f of files) {
				const x = findings(f)
				snap.set(
					shown(f),
					snapshotFile(f, x.cites, x.statements, defined.get(shown(f)) ?? new Set(), shown, (c) =>
						namesOfCite(ctx, f, c),
					),
				)
			}
		}
		return snap
	}
	return {
		base,
		fs,
		files,
		shown,
		text: (f) => texts.get(f) as string,
		doc,
		defined,
		loaded,
		registry,
		ctx,
		findings,
		snapshot,
		statements,
		with: replaced,
	}
}
