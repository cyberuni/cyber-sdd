// The command that writes a section's prose (spec-integrity UC35): the text under a `##` heading of a spec file, such as
// What or References, replaced whole, the section added in its place when a project spec lacks it. It writes prose only:
// a section that holds statements or open questions is `create`'s and `update`'s. The change goes through the write step.
import { existsSync, readFileSync } from 'node:fs'
import { basename, relative, resolve, sep } from 'node:path'
import { type CommitReason, commitEdits } from './commit.js'
import { SECTIONS } from './folder-check.js'
import { definedIds, isProjectSpecName, read, section, specFile } from './markdown.js'
import { isFieldLine, isStatementLine } from './statement.js'
import type { WriteOptions } from './write.js'

/** The sections of V1 that hold prose; each other one of V1 holds statements, open questions, or the decision graph. */
const PROSE = ['What', 'What it serves', 'References']

export interface ProseInput {
	/** The spec file, or a project spec's folder. */
	spec: string
	/** The text of the `##` heading. */
	section: string
	/** The section's new body. */
	text: string
}

export type ProseWritten =
	| { written: true; file: string; section: string; added: boolean; files: string[]; registry: string }
	| {
			written: false
			reason: 'usage' | 'missing' | 'statements' | 'section' | CommitReason
			message: string
			problems?: { file: string; line?: number; kind: string; message: string }[]
	  }

const refuse = (
	reason: Extract<ProseWritten, { written: false }>['reason'],
	message: string,
	problems?: Extract<ProseWritten, { written: false }>['problems'],
): ProseWritten => ({ written: false, reason, message, ...(problems ? { problems } : {}) })

/** Why a text is no prose of one section, or undefined. */
function notProse(text: string): string | undefined {
	const doc = read(`\n${text}`)
	if (doc.headings.some((h) => h.level <= 2)) return 'holds a heading of level 1 or 2, which ends the section'
	if (doc.lines.filter((l) => /^\s*(```|~~~)/.test(l)).length % 2 !== 0) return 'leaves a code fence open'
	const statement = doc.lines.some((l, i) => !doc.skip[i] && (isStatementLine(l) || isFieldLine(l)))
	if (statement || definedIds(doc.lines, doc.skip).length > 0)
		return 'holds a statement or an ID, which create writes, or an open question, which is written by hand'
	return undefined
}

export function writeSection(root: string, input: ProseInput, options: WriteOptions = {}): ProseWritten {
	const base = resolve(root)
	const file = specFile(resolve(input.spec))
	if (file === undefined || !existsSync(file))
		return refuse('missing', `${input.spec} is no spec file, so nothing was written`)
	const shown = relative(base, file).split(sep).join('/')
	const title = input.section.trim()
	const body = input.text.replace(/\r\n/g, '\n').replace(/^\n+|\s+$/g, '')
	if (body === '') return refuse('usage', 'name the text of the section, so nothing was written')
	const bad = notProse(body)
	if (bad) return refuse('usage', `the text ${bad}, so nothing was written`)
	const known = SECTIONS.find((s) => s.toLowerCase() === title.toLowerCase())
	if (known !== undefined && !PROSE.includes(known))
		return refuse(
			'statements',
			`${known} holds no prose: create and update write its statements, so nothing was written`,
		)
	const before = readFileSync(file, 'utf8')
	const eol = before.includes('\r\n') ? '\r\n' : '\n'
	const doc = read(before)
	const range = section(doc, title)
	const next = [...doc.lines]
	if (range) {
		const held = doc.lines.slice(range.from, range.to)
		if (definedIds(held, doc.skip.slice(range.from, range.to)).length > 0)
			return refuse('statements', `${title} of ${shown} holds statements or IDs, so nothing was written`)
		next.splice(range.from, range.to - range.from, '', ...body.split('\n'), '')
	} else {
		if (known === undefined || !isProjectSpecName(basename(file)))
			return refuse('section', `${shown} holds no section ${title}, so nothing was written`)
		const rank = SECTIONS.indexOf(known)
		const later = doc.headings.find((h) => h.level === 2 && SECTIONS.findIndex((s) => s === h.text) > rank)
		let at = later ? later.line - 1 : next.length
		while (at > 0 && next[at - 1] === '') at--
		let end = at
		while (end < next.length && next[end] === '') end++
		next.splice(at, end - at, '', `## ${known}`, '', ...body.split('\n'), '')
	}
	// One newline ends the file.
	const after = `${next.join(eol).replace(/(\r?\n)+$/, '')}${eol}`
	const w = commitEdits(base, [{ path: file, before, after }], options)
	if (!w.ok) return refuse(w.reason, w.message, w.problems)
	return {
		written: true,
		file: shown,
		section: known ?? range?.heading.text ?? title,
		added: !range,
		files: w.files,
		registry: w.registry,
	}
}
