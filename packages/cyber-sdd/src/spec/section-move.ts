// The command that moves a criterion's section within a realization (spec-integrity UC36): the `## R<n>` heading with its
// edge lines and their annotations, unchanged, before another criterion's section, or last, before `## Untraced`, which
// closes the file. A section moves to another spec only with its criterion, which `move-statement` does.
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import { type CommitReason, commitEdits } from './commit.js'
import { read, specFile } from './markdown.js'
import type { WriteOptions } from './write.js'

export interface SectionMoveInput {
	/** The project spec, its file or folder, or the realization beside it. */
	spec: string
	/** The criterion whose section moves. */
	criterion: string
	/** The criterion whose section it goes before; last when none is named. */
	before?: string
}

export type SectionMoved =
	| { moved: true; file: string; criterion: string; before: string | null; files: string[]; registry: string }
	| {
			moved: false
			reason: 'missing' | 'no-section' | 'no-effect' | CommitReason
			message: string
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const refuse = (
	reason: Extract<SectionMoved, { moved: false }>['reason'],
	message: string,
	problems?: Extract<SectionMoved, { moved: false }>['problems'],
): SectionMoved => ({ moved: false, reason, message, ...(problems ? { problems } : {}) })

export function moveSection(root: string, input: SectionMoveInput, options: WriteOptions = {}): SectionMoved {
	const base = resolve(root)
	const given = resolve(input.spec)
	const spec = basename(given) === 'realization.md' ? given : specFile(given)
	const file = spec === undefined ? undefined : join(dirname(spec), 'realization.md')
	if (file === undefined || !existsSync(file))
		return refuse('missing', `${input.spec} has no realization.md, so nothing was written`)
	const shown = relative(base, file).split(sep).join('/')
	const text = readFileSync(file, 'utf8')
	const eol = text.includes('\r\n') ? '\r\n' : '\n'
	const doc = read(text)
	const sections = doc.headings.filter((h) => h.level === 2)
	const missing = [input.criterion, ...(input.before !== undefined ? [input.before] : [])].find(
		(id) => !/^R\d+$/.test(id) || !sections.some((h) => h.text === id),
	)
	if (missing !== undefined)
		return refuse('no-section', `${shown} has no section of a criterion ${missing}, so nothing was written`)
	const at = sections.findIndex((h) => h.text === input.criterion)
	const following = sections[at + 1]?.text
	const stays =
		input.before === undefined
			? following === undefined || following === 'Untraced'
			: input.before === input.criterion || input.before === following
	if (stays) return refuse('no-effect', `${input.criterion} is already there in ${shown}, so nothing was written`)
	/** The file's parts, the free prose first, then each section, without the blank lines that end them. */
	const starts = [0, ...sections.map((h) => h.line - 1), doc.lines.length]
	const parts = starts.slice(0, -1).map((from, i) =>
		doc.lines
			.slice(from, starts[i + 1])
			.join(eol)
			.replace(/(\r?\n)+$/, ''),
	)
	const [moving] = parts.splice(at + 1, 1) as [string]
	const names = sections.filter((_, i) => i !== at).map((h) => h.text)
	const to = names.indexOf(input.before ?? 'Untraced')
	parts.splice(to < 0 ? parts.length : to + 1, 0, moving)
	const after = `${parts.join(`${eol}${eol}`)}${eol}`
	const w = commitEdits(base, [{ path: file, before: text, after }], options)
	if (!w.ok) return refuse(w.reason, w.message, w.problems)
	return {
		moved: true,
		file: shown,
		criterion: input.criterion,
		before: input.before ?? null,
		files: w.files,
		registry: w.registry,
	}
}
