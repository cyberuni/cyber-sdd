// The command that moves or renames a spec file or a project spec's folder (spec-integrity UC30, R320, R364, R380, R391,
// R415, R416, R417, R436, R438, R440, R442, R443, R460, R461, R462, R463, R464, R472, R473, R509): a project spec's folder
// with the records beside its spec and every project spec nested in it, or a code spec with its record files, is at
// the new path and gone from the old; each path of a record that names a moved file names the new path, each reference
// that names one by a path is written through a key, a project spec leaves the old parent's table of children and joins
// the new parent's, and the registry follows. The change goes through the write step, which checks the set whole and
// writes it with the registry, or writes nothing.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { testTitles } from '../realization/test-titles.js'
import { findChildRow, withChildRow, withFirstCell, withoutChildRow, withReferences } from './children-table.js'
import { headingOf, testsOf } from './citers.js'
import { type CommitReason, commitEdits } from './commit.js'
import { recordFileOf } from './create.js'
import { readEntries } from './entries.js'
import { overlay } from './files.js'
import { declaredOf } from './list-items.js'
import { type Doc, isProjectSpecName, projectSpecFileIn, read } from './markdown.js'
import { withParagraph } from './paragraph.js'
import { readProject } from './reading.js'
import { classify, LABEL } from './reference.js'
import { addEntry, deriveKey, heldKeys, isUrl, KeyCollision, pathFrom, retargetPaths } from './refwrite.js'
import { rewriteCite } from './rewrite-cites.js'
import { DELIVERY } from './validate.js'
import type { Edit, WriteOptions } from './write.js'

export interface MoveInput {
	/** The spec file, or the project spec's folder; a path read from `cwd`. */
	from: string
	/** Its new path: a folder for a project spec, a `.spec.md` file for a code spec. */
	to: string
	/** The folder both paths are read from; the working directory by default. */
	cwd?: string
	/** The source and the evidence of the change, which opens each record paragraph the command writes. */
	record?: string
}

type Reason =
	| 'usage'
	| 'missing'
	| 'no-effect'
	| 'exists'
	| 'root'
	| 'folder'
	| 'inside'
	| 'name'
	| 'outside'
	| 'parent'
	| 'layer-name'
	| 'key-collision'
	| 'form'
	| CommitReason

export type SpecMoved =
	| {
			moved: true
			kind: 'project' | 'code' | 'rename'
			/** The path the agent named and its new path, relative to the project. */
			from: string
			to: string
			/** Each file moved, relative to the project. */
			files: { from: string; to: string }[]
			/** The items written through a key in place of a path (R460, R436), those of test names among them. */
			rewritten: { file: string; line: number; list: string; from: string; to: string }[]
			/** The entries the command added so an item could name a file through a key (R473). */
			entries: { file: string; record: 'imports'; key: string; reference: string }[]
			/** The parent project specs whose table of children changed (R462, R438). */
			table: { left?: { file: string; lost: boolean }; joined?: { file: string; gained: boolean } }
			/** Every file the write step wrote or removed. */
			written: string[]
			registry: string
	  }
	| {
			moved: false
			reason: Reason
			message: string
			/** The path, name, or entry a refusal names. */
			item?: string
			/** The files written before a failure in the writes themselves, which is not undone (R320). */
			written?: string[]
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const refuse = (
	reason: Reason,
	message: string,
	more: Partial<Extract<SpecMoved, { moved: false }>> = {},
): SpecMoved => ({ moved: false, reason, message, ...more })

const CTX = { 'sdd.from': 'from', 'sdd.serves': 'serves', 'sdd.decided-by': 'decided-by' } as const
const posix = (p: string): string => p.split(sep).join('/')
const oneLine = (s: string | undefined): s is string => s !== undefined && s.trim() !== '' && !/[\r\n]/.test(s)
const inside = (base: string, p: string): boolean => {
	const r = relative(base, p)
	return r === '' || (!r.startsWith('..') && !isAbsolute(r))
}

/** A `<path>#<ID>` item, a braced group after the path, or a path alone, as a test name writes it (R460). */
const PATH_ITEM = new RegExp(
	`(?<![\\w.@/#:~-])((?:~/)?(?:[\\w@.-]+/)*[\\w@.-]*\\.[A-Za-z0-9]+)(?:#(\\{[^{}]*\\}|${LABEL}))?(?![\\w@/#-]|\\.[A-Za-z0-9])`,
	'g',
)

/** Moves or renames a spec file or a project spec's folder, or refuses and writes nothing (UC30). */
export function moveSpec(root: string, input: MoveInput, options: WriteOptions = {}): SpecMoved {
	try {
		return move(root, input, options)
	} catch (e) {
		// R498: the entry a moved file needs would derive a key another entry holds; none is derived, and nothing is written.
		if (e instanceof KeyCollision) return refuse('key-collision', `${e.message}, so nothing was written`)
		throw e
	}
}

function move(root: string, input: MoveInput, options: WriteOptions): SpecMoved {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const legacy = options.legacy ?? true
	if (!oneLine(input.from))
		return refuse('usage', 'name the spec file or the project spec’s folder, so nothing was written')
	if (!oneLine(input.to)) return refuse('usage', 'name the new path, so nothing was written')
	const reading = readProject(base, { legacy })
	const fs = reading.fs
	const shown = (p: string): string => reading.shown(p)
	const src = resolve(cwd, input.from)
	const dst = resolve(cwd, input.to)
	const specRoot = join(base, '.agents', 'spec')
	const lead = input.record !== undefined ? `${input.record.trim()} ` : ''

	// UC30.1: what the agent names does not exist, or is no spec file or project spec's folder of the project.
	if (!existsSync(src))
		return refuse('missing', `${input.from} does not exist, so nothing was written`, { item: input.from })
	const underSpec = (p: string): boolean => inside(specRoot, p) && p !== specRoot
	let kind: 'project' | 'code' | 'rename'
	let srcFile: string
	let srcDir = src
	if (statSync(src).isDirectory()) {
		const file = projectSpecFileIn(src, fs.isFile)
		if (file === undefined || !reading.files.includes(resolve(file)))
			return refuse('missing', `${input.from} is no project spec's folder of the project, so nothing was written`, {
				item: input.from,
			})
		kind = 'project'
		srcFile = resolve(file)
	} else if (isProjectSpecName(src.split(sep).at(-1) as string) && reading.files.includes(src)) {
		srcFile = src
		srcDir = dirname(src)
		// A project spec's file moved to `spec.md` in its own folder is the rename of `README.md` to `spec.md`.
		kind = dst === join(srcDir, 'spec.md') && src !== dst ? 'rename' : 'project'
	} else if (src.endsWith('.spec.md') && reading.files.includes(src)) {
		kind = 'code'
		srcFile = src
	} else
		return refuse('missing', `${input.from} is no spec file of the project, so nothing was written`, {
			item: input.from,
		})
	if (kind !== 'code' && srcDir !== specRoot && !underSpec(srcDir))
		return refuse('missing', `${input.from} is no project spec of the project's tree, so nothing was written`, {
			item: input.from,
		})

	// R535, UC30.16: the new path is the path the spec file or folder has now.
	if (dst === src || (kind === 'project' && dst === srcDir))
		return refuse(
			'no-effect',
			`${input.to} is the path ${input.from} has now, so the move has no effect and nothing was written`,
			{ item: input.to },
		)

	// UC30.2: the new path exists already.
	if (existsSync(dst)) return refuse('exists', `${input.to} already exists, so nothing was written`, { item: input.to })

	// UC30.3, UC30.4: a path that cannot hold what moves.
	if (kind === 'project' && srcDir === specRoot)
		return refuse(
			'root',
			`${input.from} is the project's root project spec, which no move takes, so nothing was written`,
			{
				item: input.from,
			},
		)
	if (kind === 'code') {
		if (!dst.endsWith('.spec.md'))
			return refuse('name', `${input.to} is no code spec path, which ends .spec.md, so nothing was written`, {
				item: input.to,
			})
		if (!inside(base, dst))
			return refuse('outside', `${input.to} lies outside the project ${base}, so nothing was written`, {
				item: input.to,
			})
	} else if (kind === 'project') {
		if (inside(srcDir, dst))
			return refuse('inside', `${input.to} lies inside the folder being moved, so nothing was written`, {
				item: input.to,
			})
		const parent = dirname(dst)
		const parentFile = projectSpecFileIn(parent, fs.isFile)
		const name = dst.split(sep).at(-1) as string
		if (
			!underSpec(dst) ||
			(parent !== specRoot && (parentFile === undefined || !reading.files.includes(resolve(parentFile))))
		)
			return refuse(
				'folder',
				`${input.to} is not in the project's ${posix(relative(base, specRoot))}/ folder or in a project spec's folder of it, so nothing was written`,
				{ item: input.to },
			)
		if (!/^[A-Za-z0-9][\w.-]*$/.test(name))
			return refuse('name', `${name} is no folder name, so nothing was written`, { item: input.to })
		if (DELIVERY.includes(name.toLowerCase()))
			return refuse('layer-name', `${name} is the name of a delivery or a layer (V13), so nothing was written`, {
				item: name,
			})
	}

	// What moves: file to new path.
	const M = new Map<string, string>()
	/** The files that are no Markdown: read and written as bytes. */
	const binary = new Set<string>()
	if (kind === 'rename') M.set(srcFile, dst)
	else if (kind === 'code') {
		M.set(srcFile, dst)
		const [from, to] = [srcFile, dst].map((f) => f.slice(0, -'.spec.md'.length)) as [string, string]
		for (const ext of ['changes.md', 'verdicts.md'])
			if (fs.isFile(`${from}.${ext}`)) {
				if (fs.exists(`${to}.${ext}`))
					return refuse('exists', `${shown(`${to}.${ext}`)} already exists, so nothing was written`, {
						item: shown(`${to}.${ext}`),
					})
				M.set(`${from}.${ext}`, `${to}.${ext}`)
			}
	} else {
		// R415: every file of the folder moves with it, and a file that is no Markdown, such as a `.feature`, `.json`, or image file, as bytes.
		const walk = (dir: string): void => {
			for (const e of fs.list(dir)) {
				const p = join(dir, e.name)
				if (e.dir) walk(p)
				else {
					const to = join(dst, relative(srcDir, p))
					M.set(p, to)
					if (!e.name.endsWith('.md')) binary.add(p).add(to)
				}
			}
		}
		walk(srcDir)
	}
	/** The new path of a file or folder the move takes. */
	const mapPath = (p: string): string => {
		const hit = M.get(p)
		if (hit !== undefined) return hit
		if (kind === 'project' && (p === srcDir || p.startsWith(srcDir + sep))) return join(dst, relative(srcDir, p))
		return p
	}
	const oldOf = new Map([...M].map(([a, b]) => [b, a]))
	const before = (p: string): string | undefined =>
		fs.isFile(p) ? (binary.has(p) ? readFileSync(p, 'latin1') : fs.read(p)) : undefined

	// R417: the move would make a project spec its `implements:` declares its parent.
	const parentOld = kind === 'code' ? undefined : projectSpecFileIn(dirname(srcDir), fs.isFile)
	const parentNew = kind === 'project' ? projectSpecFileIn(dirname(dst), fs.isFile) : parentOld
	if (kind === 'project' && parentNew !== undefined && parentNew !== parentOld) {
		const entries = readEntries(read(fs.read(srcFile)).front)
		for (const [key, ref] of entries.implements) {
			if (isUrl(ref)) continue
			const t = reading.ctx.resolver.fileOf(ref, srcFile)
			if (t !== undefined && mapPath(t) === parentNew)
				return refuse(
					'parent',
					`${key} names ${shown(parentNew)}, which would be the parent of the moved project spec, and a child project spec's entry for its parent is declared in imports: (R509), so nothing was written`,
					{ item: key },
				)
		}
	}

	// The texts the move writes: a path to its text, or to null for a file taken away.
	const cur = new Map<string, string | null>()
	const get = (p: string): string | undefined => (cur.has(p) ? (cur.get(p) ?? undefined) : before(p))
	for (const [from, to] of M) {
		cur.set(to, before(from) as string)
		cur.set(from, null)
	}
	const table: Extract<SpecMoved, { moved: true }>['table'] = {}

	// A: the parent's table of children (R462, R438, UC30.9).
	if (kind !== 'code' && parentOld !== undefined && parentNew !== undefined) {
		const oldText = get(parentOld) as string
		const found = findChildRow(oldText, dirname(parentOld), srcFile)
		const was = srcDir.split(sep).at(-1) as string
		const name = kind === 'rename' ? was : (dst.split(sep).at(-1) as string)
		const target = pathFrom(dirname(parentNew), mapPath(srcFile)).replace(/^\.\//, '')
		if (parentOld === parentNew) {
			if (found)
				cur.set(
					parentOld,
					withFirstCell(oldText, found, `[${found.link.text === was ? name : found.link.text}](${target})`),
				)
		} else {
			let skill = ''
			let outcome = ''
			if (found) {
				skill = found.cells.length > 2 ? (found.cells[1] as string) : ''
				outcome = found.cells.length > 1 ? (found.cells.at(-1) as string) : ''
				const taken = withoutChildRow(oldText, found)
				cur.set(parentOld, taken.text)
				table.left = { file: shown(parentOld), lost: taken.lost }
			} else {
				const sentence = read(fs.read(srcFile)).lines.find((l) => /^\(\w+\)\s/.test(l))
				outcome = sentence?.replace(/^\(\w+\)\s+/, '').trim() ?? ''
			}
			const joined = withChildRow(get(parentNew) as string, {
				link: `[${name}](${target})`,
				skill,
				outcome,
			})
			if (!joined.ok) return refuse('form', `${shown(parentNew)}: ${joined.message}, so nothing was written`)
			// R443: a parent that is itself a child gains References with its first child.
			const nested = dirname(parentNew) !== specRoot
			cur.set(parentNew, joined.table && nested ? withReferences(joined.text) : joined.text)
			table.joined = { file: shown(parentNew), gained: joined.table }
		}
	}

	// C and D: for each spec file, the links of its body and the paths of its records, read from where it was and written
	// for where it is (R440, R461, R462).
	const here = (f: string): string => mapPath(f)
	for (const f of reading.files) {
		const now = here(f)
		const [oldDir, newDir] = [dirname(f), dirname(now)]
		let text = get(now) as string
		const doc: Doc = read(text)
		const lines = [...doc.lines]
		const fixed = (path: string, keep: (p: string) => string): string | undefined => {
			const t = resolve(oldDir, path)
			const to = mapPath(t)
			if (resolve(newDir, path) === to) return undefined
			if (!fs.exists(t)) return undefined
			const rel = posix(relative(newDir, to))
			const out = keep(rel === '' ? '.' : rel)
			return path.endsWith('/') && !out.endsWith('/') ? `${out}/` : out
		}
		lines.forEach((line, i) => {
			if (doc.skip[i]) return
			lines[i] = line.replace(
				/(\[[^\]]*\]\()([^)\s#]+)((?:#[^)\s]*)?(?:\s+"[^"]*")?\))/g,
				(whole, open: string, path: string, rest: string) => {
					if (/^(?:[A-Za-z][A-Za-z0-9+.-]*:|#|\/|~)/.test(path)) return whole
					const to = fixed(path, (rel) => (path.startsWith('./') && !rel.startsWith('..') ? `./${rel}` : rel))
					return to === undefined ? whole : `${open}${to}${rest}`
				},
			)
		})
		text = lines.join('\n')
		const retargeted = retargetPaths(text, (record, ref) => {
			if (isUrl(ref) || ref.startsWith('~/')) return undefined
			const t = record === 'tests' ? resolve(oldDir, ref) : reading.ctx.resolver.fileOf(ref, f)
			if (t === undefined) return undefined
			const to = mapPath(t)
			if (/^\.{1,2}\//.test(ref) && resolve(newDir, ref) === to) return undefined
			if (record === 'tests' && !/^\.{1,2}\//.test(ref) && resolve(newDir, ref) === to) return undefined
			if (t === to && newDir === oldDir) return undefined
			const rel = posix(relative(newDir, to))
			return record === 'tests' && !ref.startsWith('./') && !rel.startsWith('..') ? rel : pathFrom(newDir, to)
		})
		if (!retargeted.ok) return refuse('form', `${shown(now)}: ${retargeted.message}, so nothing was written`)
		if (retargeted.text !== get(now)) cur.set(now, retargeted.text)
	}

	// B: the moved project spec's link to its new parent's terms (R462).
	if (kind === 'project' && parentOld !== undefined && parentNew !== undefined && parentOld !== parentNew) {
		const now = mapPath(srcFile)
		const oldTitle = read(fs.read(parentOld)).headings.find((h) => h.level === 1)?.text
		const newTitle = read(fs.read(parentNew)).headings.find((h) => h.level === 1)?.text
		const text = get(now) as string
		const doc = read(text)
		const lines = [...doc.lines]
		let done = false
		lines.forEach((line, i) => {
			if (doc.skip[i] || done) return
			lines[i] = line.replace(
				/\[([^\]]*)\]\(([^)\s#]+)(#[^)\s]*)?\)/g,
				(whole, label: string, path: string, frag = '') => {
					if (done || /^(?:[A-Za-z][A-Za-z0-9+.-]*:|#|\/|~)/.test(path) || resolve(dirname(now), path) !== parentOld)
						return whole
					done = true
					return `[${label === oldTitle ? (newTitle ?? label) : label}](${posix(relative(dirname(now), parentNew))}${frag})`
				},
			)
		})
		cur.set(now, lines.join('\n'))
	}

	// Pass 2: each item that names a file by a path and would no longer resolve to it is written through a key (R460, R436, R463).
	const overlaid = new Map(cur)
	const after = readProject(base, { legacy, fs: overlay(overlaid) })
	const rewritten: Extract<SpecMoved, { moved: true }>['rewritten'] = []
	const added: Extract<SpecMoved, { moved: true }>['entries'] = []
	for (const f of after.files) {
		const was = oldOf.get(f) ?? f
		const rel = shown(f)
		const entries = readEntries(after.doc(f).front)
		const declared = declaredOf(entries)
		const lines = [...after.doc(f).lines]
		const taken = heldKeys(entries)
		const keyOf = new Map<string, string>()
		const newEntries: { key: string; reference: string }[] = []
		/** The key the file declares for a target, or the one the command adds (R473). */
		const through = (target: string): string => {
			const hit = keyOf.get(target)
			if (hit !== undefined) return hit
			for (const r of ['implements', 'imports'] as const)
				for (const [key, ref] of entries[r])
					if (!isUrl(ref) && after.ctx.resolver.fileOf(ref, f) === target) {
						keyOf.set(target, key)
						return key
					}
			const key = deriveKey({ file: target, root: base }, taken)
			const reference = pathFrom(dirname(f), target)
			taken.set(key, reference)
			newEntries.push({ key, reference })
			keyOf.set(target, key)
			return key
		}
		/** The target an item names by a path, and where it must resolve to afterwards, when the move leaves it not resolving there (R463). */
		const wants = (
			list: 'from' | 'serves' | 'decided-by',
			raw: string,
		): { target: string; expected: string } | undefined => {
			const c = classify(raw, list, declared)
			if (c.kind !== 'path') return undefined
			const target = reading.ctx.resolver.fileOf(c.path, was)
			if (target === undefined) return undefined
			const expected = mapPath(target)
			return after.ctx.resolver.fileOf(c.path, f) === expected ? undefined : { target, expected }
		}
		const cites = after.findings(f).cites
		const lineOf = new Set(cites.filter((c) => wants(CTX[c.list], c.item)).map((c) => c.line - 1))
		const records = new Map<string, string | undefined>()
		for (const index of [...lineOf].sort((a, b) => a - b)) {
			const named: { from: string; to: string }[] = []
			const r = rewriteCite(after, f, index, lines, 0, `${rel}:${index + 1}`, (list, a) => {
				const w = wants(list, a.raw)
				if (!w) return false
				const key = through(w.expected)
				if (a.kind === 'ids') a.q = key
				else a.raw = key
				named.push({ from: shown(w.target), to: shown(w.expected) })
				return true
			})
			if (!r.ok) return refuse('form', `${r.message}, so nothing was written`)
			for (const x of r.changes) rewritten.push({ file: rel, line: index + 1, ...x })
			// R464: the citing statement's record entry names the old reference and the new one.
			const file = recordFileOf(f)
			if (!records.has(file)) records.set(file, get(file))
			const cite = cites.find((c) => c.line - 1 === index)
			records.set(
				file,
				withParagraph(
					records.get(file),
					f,
					headingOf(after, f, { index, ...(cite?.id !== undefined ? { id: cite.id } : {}) }),
					`${lead}The file ${[...new Set(named.map((n) => n.from))].join(', ')} was moved through the command to ${[...new Set(named.map((n) => n.to))].join(', ')} (${rel}): ${r.changes.map((x) => `${x.list} ${x.from} became ${x.to}`).join('; ')}.`,
				),
			)
		}
		// R460, R461: a test name of a test file the code spec lists that names a file by a path is rewritten the same way.
		let named = false
		if (f.endsWith('.spec.md'))
			for (const file of testsOf(f, after.doc(f).front)) {
				const source = get(file)
				if (source === undefined) continue
				const testLines = source.split('\n')
				for (const { title, line: index } of testTitles(source)) {
					const changes: { from: string; to: string }[] = []
					const name = title.replace(PATH_ITEM, (whole, path: string, fragment: string | undefined) => {
						if (fragment === undefined && !path.includes('/')) return whole
						const target = reading.ctx.resolver.fileOf(path, was)
						if (target === undefined) return whole
						const expected = mapPath(target)
						if (after.ctx.resolver.fileOf(path, f) === expected) return whole
						// R472: an item of the code spec itself is a bare ID, any other goes through a key.
						const ids = fragment?.startsWith('{') ? fragment.slice(1, -1) : fragment
						const now =
							expected === f && ids !== undefined
								? ids
								: `${through(expected)}${fragment === undefined ? '' : `#${fragment}`}`
						changes.push({ from: whole, to: now })
						return now
					})
					if (name === title) continue
					testLines[index] = (testLines[index] as string).replace(title, () => name)
					for (const c of changes) rewritten.push({ file: shown(file), line: index + 1, list: 'test name', ...c })
					named = true
				}
				const next = testLines.join('\n')
				if (next !== source) cur.set(file, next)
			}
		if (lineOf.size === 0 && !named) continue
		let text = lines.join('\n')
		for (const e of newEntries) {
			const next = addEntry(text, 'imports', e.key, e.reference)
			if (!next.ok) return refuse('form', `${rel}: ${next.message}, so nothing was written`)
			text = next.text
			added.push({ file: rel, record: 'imports', key: e.key, reference: e.reference })
		}
		if (text !== get(f)) cur.set(f, text)
		for (const [file, t] of records) if (t !== undefined) cur.set(file, t)
	}

	const edits: Edit[] = []
	for (const [path, text] of cur)
		edits.push({
			path,
			before: before(path),
			after: text,
			...(binary.has(path) ? { binary: true } : {}),
		})
	const moved = new Map([...M].filter(([a]) => reading.files.includes(a)).map(([a, b]) => [shown(a), shown(b)]))
	const w = commitEdits(base, edits, { ...options, moved })
	if (!w.ok)
		return refuse(w.reason, w.message, {
			...(w.problems ? { problems: w.problems } : {}),
			...(w.written ? { written: w.written } : {}),
		})
	return {
		moved: true,
		kind,
		from: shown(src),
		to: shown(dst),
		files: [...M].map(([a, b]) => ({ from: shown(a), to: shown(b) })),
		rewritten,
		entries: added,
		table,
		written: w.files,
		registry: w.registry,
	}
}
