// Which findings of a spec's judge or reader hold a change (rounds.spec.md E17 to E19, parent K14). Each finding opens
// with the one statement it is on, so the script and not the agent decides whether it counts: on a statement the change
// added, reworded, or removed, or in a conflict where one side is settled. Any other is reported and holds nothing.
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { statementChanges } from '../sdd/changes.js'
import { type Entry, entries } from '../spec/conservative.js'
import { git, read, specFile } from '../spec/markdown.js'
import { isSettled } from '../spec/statement.js'

const HOW =
	'open each finding with the one statement, use case, or section it is on, as "R1: <what is wrong>", and a conflict with both sides, as "R1 conflicts with N2: <what>"; a missing criterion is on the statement that promises it'

type Text = { statements: Map<string, Entry>; blocks: Map<string, string> }

/** The statements of a spec's text, and the text of each use case, each `##` section, and the title, by its ID or words. */
function readText(text: string): Text {
	const doc = read(text)
	const blocks = new Map<string, string>()
	doc.headings.forEach((h, i) => {
		const name = /^\**(UC\d+)\b/.exec(h.text)?.[1] ?? (h.level <= 2 ? h.text.toLowerCase() : undefined)
		if (name === undefined) return
		// The title's own text ends at the first section.
		const next = doc.headings.slice(i + 1).find((n) => h.level === 1 || n.level <= h.level)
		blocks.set(
			name,
			doc.lines
				.slice(h.line, next ? next.line - 1 : undefined)
				.join('\n')
				.trim(),
		)
	})
	return { statements: entries(text).byId, blocks }
}

export type Change = {
	/** The statements the change added or reworded. */
	changed: string[]
	/** Whether a finding opening with these words holds the change; it throws when they name nothing. */
	counts: (finding: string) => boolean
}

/**
 * What the change is: the spec against its last commit, or the statements the caller names, which a change committed on
 * the way needs. With no statement changed, the whole spec is
 * reviewed, so every finding counts and none has to say what it is on.
 */
export function changeOf(root: string, spec: string, named?: string[]): Change {
	const now = readText(readFileSync(spec, 'utf8'))
	const head = git(dirname(spec), 'show', `HEAD:./${basename(spec)}`) ?? ''
	const before = readText(head)
	const diff = statementChanges(spec, head, readFileSync(spec, 'utf8'))
	const unknown = (named ?? []).filter((id) => !now.statements.has(id) && !before.statements.has(id))
	if (unknown.length > 0) throw new Error(`the spec has no statement ${unknown.join(', ')}; nothing was written`)
	const changed = named ?? diff.filter((c) => c.change === 'added' || c.reworded).map((c) => c.id)
	const touched = new Set([...changed, ...diff.filter((c) => c.change === 'removed').map((c) => c.id)])

	/** The state of a side of a conflict: a statement of this spec, or `<feature>#<ID>` or `<path>#<ID>` of another. */
	const stateOf = (ref: string): string | undefined => {
		const at = ref.lastIndexOf('#')
		if (at < 0) return (now.statements.get(ref) ?? before.statements.get(ref))?.state
		const [place, id] = [ref.slice(0, at), ref.slice(at + 1)]
		const file = [
			resolve(root, place),
			join(root, '.agents/spec', place),
			...(place === 'project-spec' ? [join(root, '.agents/spec')] : []),
		]
			.filter((p) => existsSync(p))
			.map((p) => specFile(p))
			.find((p) => p !== undefined)
		const held = file === undefined ? undefined : entries(readFileSync(file, 'utf8')).byId.get(id)
		if (held === undefined) throw new Error(`no statement ${ref} was found; ${HOW}; nothing was written`)
		return held.state
	}

	const counts = (finding: string): boolean => {
		if (changed.length === 0 && touched.size === 0) return true
		const [, head = ''] = /^([^:]+):\s*\S/.exec(finding.trim()) ?? []
		const [on = '', against] = head
			.replace(/\*/g, '')
			.trim()
			.split(/\s+conflicts with\s+/)
		// `UC1 Success` is a field of the use case UC1.
		const block = /^UC\d+/.exec(on)?.[0] ?? on.toLowerCase()
		const statement = now.statements.has(on) || before.statements.has(on)
		const text = now.blocks.get(block) ?? before.blocks.get(block)
		if (!statement && text === undefined)
			throw new Error(`"${finding}" does not say what it is on: ${HOW}; nothing was written`)
		if (!statement && !/^UC\d/.test(block) && entries(`# x\n\n## y\n\n${text}`).byId.size > 1)
			throw new Error(`"${on}" is a section that holds statements: ${HOW}; nothing was written`)
		if (against !== undefined) {
			const sides = [statement ? stateOf(on) : undefined, stateOf(against)]
			if (!against.includes('#') && !now.statements.has(against) && !before.statements.has(against))
				throw new Error(`no statement ${against} was found; ${HOW}; nothing was written`)
			if (sides.some((s) => isSettled(s ?? ''))) return true
			if (touched.has(against)) return true
		}
		return statement ? touched.has(on) : now.blocks.get(block) !== before.blocks.get(block)
	}
	return { changed, counts }
}
