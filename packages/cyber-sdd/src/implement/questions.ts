// The open questions of a feature's spec, and which of them a hand edit of the code left (questions.spec.md): the answer
// to such a one is carried by the page for hand edits, whatever the request that answers it says. It reads files and
// edits nothing.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { openQuestions } from '../spec/folder-check.js'
import { projectSpecFileIn, read } from '../spec/markdown.js'

export type Question = {
	id: string
	text: string
	/** The commit of the hand edit that raised it. Absent when something else did. */
	edit?: string
}

/** The mark of a question that a hand edit left, right after its ID: `- Q1: (edit 1a2b3c4) R1 says …` (E2). */
const EDIT = /^Q\d+:?\s*\([^()]*\bedit `?([0-9a-f]{7,40})\b[^()]*\)/
/** The ID of a statement, in any spec: `R1`, `UC2.1`, `export#R1`, `project-spec#AR2`. A question's own ID is none. */
const STATEMENT = /\b(?!Q\d)(?:UC\d+(?:\.\d+)?|[A-Z]{1,2}\d+)\b/

/** The questions of a spec's text that wait for the Council. One that only asks to confirm an assumed statement is none. */
export const questionsIn = (text: string): Question[] =>
	openQuestions(read(text))
		.filter((q) => q.id !== undefined && q.kind !== 'assumed')
		.map((q) => {
			const edit = EDIT.exec(q.text)?.[1]
			return { id: q.id as string, text: q.text, ...(edit ? { edit } : {}) }
		})

/** What a question that a hand edit leaves still lacks (E3), or nothing. */
export function lacks(question: Question): string | undefined {
	if (question.edit === undefined)
		return `${question.id} does not say which edit raised it: begin it with "- ${question.id}: (edit <commit>) "`
	if (!STATEMENT.test(question.text)) return `${question.id} names no statement: give the ID of the one it asks about`
	return undefined
}

export function questions(root: string, feature: string): { feature: string; questions: Question[]; next: string[] } {
	const file = projectSpecFileIn(join(root, '.agents/spec', feature))
	if (file === undefined)
		throw new Error(`no spec in .agents/spec/${feature}: name the feature by its folder under .agents/spec/`)
	const found = questionsIn(readFileSync(file, 'utf8'))
	const left = found.filter((q) => q.edit !== undefined).map((q) => q.id)
	return {
		feature,
		questions: found,
		next: left.length
			? [
					`a hand edit of the code left ${left.join(', ')}: an answer to it is carried as a hand edit, whatever the request says`,
				]
			: [],
	}
}
