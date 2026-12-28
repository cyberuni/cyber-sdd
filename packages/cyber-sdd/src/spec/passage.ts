// A passage of a statement that stands past its first paragraph (statement-update.spec.md E53 to E55, spec-integrity R564):
// found once in the statement's own paragraphs, whatever its line breaks, and replaced there.
import { type Doc, isAnnotationComment } from './markdown.js'
import { indentOf, isFieldLine, isStatementLine } from './statement.js'

interface Block {
	start: number
	lines: string[]
}

const LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s/
/** A line that opens something other than a paragraph's text: a list item, a heading, a table row, a fence, a quote, a rule. */
const OPENS = /^\s*(?:(?:[-*+]|\d+[.)])\s|#{1,6}\s|\||```|~~~|>|(?:=+|-+)\s*$)/
const TABLE_RULE = /^(?=.*\|)(?=.*-)[\s|:-]+$/

/** The paragraphs and list items between two lines, with no table, heading, fence, comment, or other statement among them. */
function blocksOf(doc: Doc, from: number, to: number): Block[] {
	const blocks: Block[] = []
	let open: Block | undefined
	for (let k = from; k < to; k++) {
		const line = doc.lines[k] as string
		if (isStatementLine(line) || isFieldLine(line)) {
			// Another statement, with all that stands deeper than its bullet.
			const indent = indentOf(line)
			while (
				k + 1 < to &&
				((doc.lines[k + 1] as string).trim() === '' || indentOf(doc.lines[k + 1] as string) > indent)
			)
				k++
			open = undefined
			continue
		}
		if (
			doc.skip[k] ||
			line.trim() === '' ||
			isAnnotationComment(line) ||
			/<!--|--!?>/.test(line) ||
			/^\s*(?:#{1,6}\s|\|)/.test(line)
		) {
			open = undefined
			continue
		}
		if (open === undefined || LIST_ITEM.test(line)) {
			open = { start: k, lines: [] }
			blocks.push(open)
		}
		open.lines.push(line)
	}
	return blocks.filter((b) => !b.lines.some((l) => TABLE_RULE.test(l)))
}

const escaped = (word: string): string => word.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&')

/** Each place a passage stands in a text, those that overlap included, with any white space between its words. */
function places(text: string, passage: string): { at: number; length: number }[] {
	const words = passage.trim().split(/\s+/).map(escaped).join('\\s+')
	return [...text.matchAll(new RegExp(`(?=(${words}))`, 'g'))].map((m) => ({
		at: m.index,
		length: (m[1] as string).length,
	}))
}

export type Replaced =
	| { ok: true; lines: string[] }
	| { ok: false; reason: 'form' | 'missing' | 'ambiguous'; message: string }

/**
 * The lines from `textEnd` to `end`, those past the statement's first paragraph and before its annotation, with the passage
 * replaced. `first` is the line the statement opens on.
 */
export function replacePassage(
	doc: Doc,
	{ first, textEnd, end }: { first: number; textEnd: number; end: number },
	passage: string,
	words: string,
): Replaced {
	const found = blocksOf(doc, textEnd, end).flatMap((block) =>
		places(block.lines.join('\n'), passage).map((place) => ({ block, ...place })),
	)
	const only = found[0]
	if (only === undefined) {
		const inFirst = places(doc.lines.slice(first, textEnd).join('\n'), passage).length > 0
		return {
			ok: false,
			reason: 'missing',
			message: `the passage stands 0 times past the first paragraph${inFirst ? '; it stands in the first paragraph, which the whole new --text replaces' : ''}`,
		}
	}
	if (found.length > 1)
		return {
			ok: false,
			reason: 'ambiguous',
			message: `the passage stands ${found.length} times past the first paragraph; give more of the words around the one to replace`,
		}
	if (/<!--|--!?>/.test(words)) return { ok: false, reason: 'form', message: 'the new words hold a comment mark' }
	const { block, at, length } = only
	const before = block.lines.join('\n')
	const lines = `${before.slice(0, at)}${words.trim()}${before.slice(at + length)}`.split('\n')
	const opens = (line: string | undefined): string | undefined => OPENS.exec(line ?? '')?.[0]
	const broken = lines.find((l, k) => opens(l) !== undefined && !(k === 0 && opens(l) === opens(block.lines[0])))
	if (broken !== undefined || lines.some((l) => TABLE_RULE.test(l)))
		return {
			ok: false,
			reason: 'form',
			message: 'the new words would open a list item, a heading, a table, a quote, or a fence at the start of a line',
		}
	return {
		ok: true,
		lines: [
			...doc.lines.slice(textEnd, block.start),
			...lines,
			...doc.lines.slice(block.start + block.lines.length, end),
		],
	}
}
