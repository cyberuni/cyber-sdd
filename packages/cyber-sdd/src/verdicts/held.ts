// The statements a spec review moved out of a project spec (held.spec.md). They wait in `for-code.md` beside the spec,
// so none is lost before a code spec holds it: `hold` takes one out, and `release` drops it once a code spec has it,
// writing what was held into that spec's record and, under the old ID, where it went.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { commitEdits } from '../spec/commit.js'
import { recordFileOf } from '../spec/create.js'
import { locate } from '../spec/locate.js'
import { projectSpecFileIn, specFile } from '../spec/markdown.js'
import { withParagraph } from '../spec/paragraph.js'
import { readProject } from '../spec/reading.js'
import { entryBody } from '../spec/record-entries.js'
import { parseAt } from '../spec/statement.js'
import { removeStatement } from '../spec/statement-remove.js'

export const HELD = 'for-code.md'
/** Opens an entry, so no held line reads as a statement that defines its ID. */
const ENTRY = '- held '
const HEADER = `# For the code spec

Statements moved out of the project spec, each until a code spec holds it.
`
/** The states that only the Council gives, so only it lets such a statement move. */
const SETTLED = ['approved', 'decided', 'accepted']

export type Moved = { done: true; id: string; held: string; left: number } | { done: false; message: string }

const refuse = (message: string): Moved => ({ done: false, message: `${message}; nothing was written` })

/** Opens the line of an entry that lists the IDs its spec held when it left, which a restored statement is none of. */
const PRESENT = '  In the spec when it left: '

/** Where the entry that starts at line `at` of a held file ends: at the next entry, or the end of the file. */
function entryEnd(lines: readonly string[], at: number): number {
	const next = lines.findIndex((line, i) => i > at && line.startsWith(ENTRY))
	return next < 0 ? lines.length : next
}

/** What a spec folder holds for its code specs: each entry whole, its first line and what is indented under it. */
export function heldIn(folder: string): string[] {
	const file = join(folder, HELD)
	if (!existsSync(file)) return []
	const lines = readFileSync(file, 'utf8').split(/\r?\n/)
	return lines.flatMap((line, i) =>
		line.startsWith(ENTRY) ? [lines.slice(i, entryEnd(lines, i)).join('\n').slice(ENTRY.length).trimEnd()] : [],
	)
}

export type Waiting = { spec: string; held: string[]; blocks: boolean }

/** UC3: what each project spec folder still holds. A deprecated feature takes no Write, so what it holds blocks nothing. */
export function waiting(folders: readonly string[], cwd = process.cwd()): Waiting[] {
	return folders.flatMap((folder) => {
		const path = resolve(cwd, folder)
		const at = path.endsWith('.md') ? dirname(path) : path
		// A mistyped folder would hold nothing and pass.
		if (!existsSync(at)) throw new Error(`no project spec folder ${folder}`)
		const held = heldIn(at).map((entry) => entry.split('\n')[0] as string)
		if (held.length === 0) return []
		const spec = projectSpecFileIn(at)
		const deprecated = spec !== undefined && /^deprecated:\s*true\s*$/m.test(frontMatter(readFileSync(spec, 'utf8')))
		return [{ spec: relative(cwd, at).split('\\').join('/') || '.', held, blocks: !deprecated }]
	})
}

const frontMatter = (text: string): string => /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? ''

/** A block kept under an entry, fenced so nothing in it is read as a statement or a reference. */
const under = (label: string, text: string): string =>
	`\n\n  ${label}:\n\n  ~~~markdown\n${text
		.split('\n')
		.map((line) => (line === '' ? '' : `  ${line}`))
		.join('\n')}\n  ~~~`

/** The lines of the statement at `at`: its own, and each under it that is indented past its bullet. */
function blockOf(lines: readonly string[], at: number): string {
	const depth = (line: string): number => line.length - line.trimStart().length
	const own = depth(lines[at] as string)
	const next = lines.findIndex((line, i) => i > at && line.trim() !== '' && depth(line) <= own)
	return lines
		.slice(at, next < 0 ? lines.length : next)
		.join('\n')
		.trimEnd()
}

/** UC1: takes a statement out of its project spec and keeps it in the file beside it. */
export function holdStatement(root: string, input: { statement: string; approvedBy?: string; cwd?: string }): Moved {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const reading = readProject(base)
	const found = locate(reading, base, input.statement, cwd)
	if (!found.ok) return refuse(found.message)
	const { abs, id, index, address } = found.at
	if (id === undefined) return refuse(`${address} is no statement with an ID`)
	if (projectSpecFileIn(dirname(abs)) !== abs) return refuse(`${address} is not in a project spec`)
	const statement = parseAt(reading.doc(abs), index)
	if (!statement.ok) return refuse(`${address} is not a readable statement (${statement.message})`)
	const approved = input.approvedBy?.trim()
	if (SETTLED.includes(statement.state) && !approved)
		return refuse(
			`${address} is ${statement.state}, so it moves only with the Council's approval: ask, then give --approved-by "<where the Council said so>"`,
		)
	const file = join(dirname(abs), HELD)
	const before = existsSync(file) ? readFileSync(file, 'utf8') : undefined
	const sources = [
		statement.from.length > 0 ? `from: ${statement.from.join(', ')}` : '',
		approved ? `moved with the approval of: ${approved}` : '',
	].filter(Boolean)
	// The whole statement and its record go with it, since the removal drops both from the spec.
	const whole = blockOf(reading.doc(abs).lines, index)
	const record = recordFileOf(abs)
	const entry = existsSync(record) ? entryBody(readFileSync(record, 'utf8'), id) : undefined
	const line = [
		`${ENTRY}${id} (${statement.state}) ${statement.text}${sources.length > 0 ? ` [${sources.join('; ')}]` : ''}`,
		`\n\n${PRESENT}${[...(reading.defined.get(reading.shown(abs)) ?? [])].join(', ')}`,
		under('As the spec held it', whole),
		entry ? under('Its record', entry) : '',
	].join('')
	// Kept first, so a failure between the two writes leaves the statement twice and never nowhere.
	writeFileSync(file, `${(before ?? HEADER).trimEnd()}\n${before === undefined ? '\n' : ''}${line}\n`)
	const removed = removeStatement(base, { statement: input.statement, successor: 'none', cwd })
	if (!removed.done || removed.action !== 'removed') {
		if (before === undefined) rmSync(file)
		else writeFileSync(file, before)
		if (!removed.done && removed.citers)
			return refuse(
				`${address} is still cited by ${removed.citers.map((c) => `${c.file}:${c.line} (${c.citer})`).join('; ')}: repair each citer, then hold it again`,
			)
		return refuse(removed.done ? `${address} was not removed` : removed.message)
	}
	return { done: true, id, held: reading.shown(file), left: heldIn(dirname(abs)).length }
}

/**
 * UC2: drops a held statement, once the statement that now says it is named: one of a code spec, or, for an outcome
 * moved out by mistake, one its own spec did not hold when it left.
 */
export function releaseHeld(root: string, input: { held: string; to: string; cwd?: string }): Moved {
	const base = resolve(root)
	const cwd = resolve(input.cwd ?? process.cwd())
	const hash = input.held.lastIndexOf('#')
	const spec = hash > 0 ? specFile(resolve(cwd, input.held.slice(0, hash))) : undefined
	const id = input.held.slice(hash + 1).trim()
	if (spec === undefined) return refuse(`name the held statement as <project spec>#<ID>, not ${input.held}`)
	const file = join(dirname(spec), HELD)
	const lines = existsSync(file) ? readFileSync(file, 'utf8').split('\n') : []
	const at = lines.findIndex((line) => line.startsWith(`${ENTRY}${id} (`))
	if (at < 0) return refuse(`${id} is not held in ${file}`)
	const reading = readProject(base)
	const found = locate(reading, base, input.to, cwd)
	if (!found.ok) return refuse(`--to ${input.to}: ${found.message}`)
	const { abs, id: now } = found.at
	if (now === undefined) return refuse(`--to ${input.to} names no statement with an ID`)

	const entry = lines.slice(at, entryEnd(lines, at))
	const present = entry.find((line) => line.startsWith(PRESENT))?.slice(PRESENT.length)
	const restored = abs === resolve(spec) && present !== undefined && !present.split(', ').includes(now)
	if (!abs.endsWith('.spec.md') && !restored)
		return refuse(
			`--to ${input.to} is no statement of a code spec, nor one created in ${reading.shown(resolve(spec))} since ${id} left it`,
		)

	// The trail: what was held goes to the record of the statement that now says it, and the old ID points there.
	const held = entry
		.filter((line) => !line.startsWith(PRESENT))
		.join('\n')
		.slice(ENTRY.length)
		.replace(/\n{3,}/g, '\n\n')
		.trimEnd()
	const records = new Map<string, { before: string | undefined; after: string }>()
	const add = (of: string, heading: string, paragraph: string): void => {
		const path = recordFileOf(of)
		const open = records.get(path)
		const before = open ? open.before : existsSync(path) ? readFileSync(path, 'utf8') : undefined
		records.set(path, { before, after: withParagraph(open?.after ?? before, of, heading, paragraph) })
	}
	const from = reading.shown(resolve(spec))
	add(abs, now, `Holds what ${id} of \`${from}\` said, moved out of it by a review. As it was held:\n\n${held}`)
	const link = relative(dirname(recordFileOf(resolve(spec))), abs)
		.split('\\')
		.join('/')
	add(resolve(spec), id, `Moved: now [${now}](${link || basename(abs)}), whose record keeps what ${id} said.`)
	const written = commitEdits(
		base,
		[...records].map(([path, r]) => ({ path, ...r })),
	)
	if (!written.ok) return { done: false, message: written.message }

	lines.splice(at, entry.length)
	writeFileSync(file, lines.join('\n'))
	const left = heldIn(dirname(spec)).length
	if (left === 0) rmSync(file)
	return { done: true, id, held: reading.shown(file), left }
}
