// One reading of a project's spec files (spec-integrity R434, R320): the files of a package read once, through one file
// reader (`files.ts`) and one resolver, so the check (`project.ts`) and the registry update (`update.ts`) share the parsed
// text, the IDs each file defines, and each file's findings, and neither reads the disk behind the other's back.
import { join, relative, resolve, sep } from 'node:path'
import { disk, type Files } from './files.js'
import { type Context, fileFindings, makeContext, namesOfCite } from './integrity.js'
import { type Doc, definedIds, read } from './markdown.js'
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
	/** Whether the forms before the keyed ones are read (resolve.ts `legacy`); true by default. */
	legacy?: boolean
	/** The files to read, the disk by default; an overlay of an edit set reads the project as it would be (files.ts). */
	fs?: Files
	/** A registry to read against, in place of the project's file. */
	registry?: Registry
	/** Whether the finding of spec-integrity R549 is reported; the switch of use-case-form.ts by default. */
	useCaseForm?: boolean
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
}

/** Reads a package's spec files once, through the one file reader. */
export function readProject(root: string, options: ReadOptions = {}): Reading {
	const base = resolve(root)
	const fs = options.fs ?? disk
	const shown = (f: string): string => relative(base, f).split(sep).join('/')
	// A tree under `evals/files/` is a fixture project of its own, not a spec file of this one.
	const files = specFiles(base, fs)
		.map((f) => resolve(f))
		.filter((f) => !/(^|\/)evals\/(?:[^/]+\/)*files\//.test(shown(f)))
	const texts = new Map(files.map((f) => [f, fs.read(f)]))
	const docs = new Map<string, Doc>()
	const doc = (f: string): Doc => {
		let d = docs.get(f)
		if (!d) docs.set(f, (d = read(texts.get(f) as string)))
		return d
	}
	// The IDs each file defines come first, since the registry's view of what was removed needs them (R331).
	const defined = new Map<string, ReadonlySet<string>>()
	for (const f of files) {
		const d = doc(f)
		defined.set(shown(f), new Set(definedIds(d.lines, d.skip)))
	}
	const loaded: Loaded = options.registry
		? { state: 'ok', path: join(base, REGISTRY_FILE), registry: options.registry }
		: loadRegistry(base, fs)
	const registry = loaded.state === 'ok' ? loaded.registry : undefined
	const ctx = makeContext(
		base,
		options.legacy ?? true,
		registry ? registryView(base, registry, defined) : undefined,
		fs,
		options.useCaseForm,
	)
	const found = new Map<string, Findings>()
	const findings = (f: string): Findings => {
		let x = found.get(f)
		if (!x) found.set(f, (x = fileFindings(f, texts.get(f) as string, doc(f), ctx)))
		return x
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
	}
}
