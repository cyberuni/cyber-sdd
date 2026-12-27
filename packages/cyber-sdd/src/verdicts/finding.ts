// Which findings of a spec's judge or reader hold a change (rounds.spec.md E17 to E19, parent K14). Each finding opens
// with the one statement it is on, so the script and not the agent decides whether it counts: on a statement the change
// added, reworded, or removed, or in a conflict where one side is settled. Any other is reported and holds nothing, as is
// one the judge calls older: the text before the change had it too (E21).
import { existsSync, readFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { statementChanges } from '../sdd/changes.js'
import { type Entry, entries } from '../spec/conservative.js'
import { git, read, specFile } from '../spec/markdown.js'
import { FIELDS, isSettled } from '../spec/statement.js'

const HOW =
	'open each finding with the one statement, use case field, or section it is on, as "R1: <what is wrong>" or "UC1 Inputs: <what is wrong>", and a conflict with both sides, as "R1 conflicts with N2: <what>"; a missing criterion is on the statement that promises it, and the wording of its entry in the record file is "record R1: <what is wrong>"'

type Text = { statements: Map<string, Entry>; blocks: Map<string, string> }

/** The statements of a spec's text, and the text of each use case, each field of one as `UC1 Inputs`, each `##` section, and the title, by its ID or words. */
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
		if (!/^UC\d/.test(name)) return
		for (const part of (blocks.get(name) as string).split(/\n(?=[-*+] )/)) {
			const field = FIELDS.find((f) => new RegExp(`^[-*+] \\**${f}\\b`).test(part))
			if (field) blocks.set(`${name} ${field}`, part.trim())
		}
	})
	return { statements: entries(text).byId, blocks }
}

export type Change = {
	/** The statements the change added or reworded, and each use case field it reworded that has no state, as `UC1 Success`. */
	changed: string[]
	/** Whether a finding opening with these words holds the change; it throws when they name nothing. One the text before the change had too, `older`, holds it only as a conflict with a settled statement. */
	counts: (finding: string, older?: boolean) => boolean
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
	const known = (id: string) =>
		[now, before].some((t) => t.statements.has(id) || (/^UC\d/.test(id) && t.blocks.has(id)))
	const unknown = (named ?? []).filter((id) => !known(id))
	if (unknown.length > 0) throw new Error(`the spec has no statement ${unknown.join(', ')}; nothing was written`)
	/** The fields of a use case that read otherwise than before, or none when all of it is new. */
	const fieldsChanged = (useCase: string): string[] =>
		before.blocks.has(useCase)
			? FIELDS.map((f) => `${useCase} ${f}`).filter((f) => now.blocks.get(f) !== before.blocks.get(f))
			: []

	const stated = diff.filter((c) => c.change === 'added' || c.reworded).map((c) => c.id)
	// A field with no state of its own is no statement, so the statements' diff leaves it out; an extension stands for its list.
	const fields = [...now.blocks.keys()]
		.filter((name) => /^UC\d+$/.test(name))
		.flatMap((useCase) =>
			fieldsChanged(useCase).filter(
				(f) => !stated.includes(f) && !(f.endsWith('Extensions') && stated.some((id) => id.startsWith(`${useCase}.`))),
			),
		)
	const changed = named ?? [...stated, ...fields]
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

	const counts = (finding: string, older = false): boolean => {
		if (changed.length === 0 && touched.size === 0) return true
		const [, head = ''] = /^([^:]+):\s*\S/.exec(finding.trim()) ?? []
		const [on = '', against] = head
			.replace(/\*/g, '')
			.trim()
			.split(/\s+conflicts with\s+/)
		// The record file is other text than the statement (parent K14); a settled one's entry holds the Council's words.
		const entry = /^record\s+(\S+)$/i.exec(on)?.[1]
		if (entry !== undefined) {
			if (!now.statements.has(entry) && !before.statements.has(entry) && !/^(UC|[A-Z]+\d+\.\d)/.test(entry))
				throw new Error(`no statement ${entry} was found; ${HOW}; nothing was written`)
			return isSettled((now.statements.get(entry) ?? before.statements.get(entry))?.state ?? '') && touched.has(entry)
		}
		const useCase = /^UC\d+/.exec(on)?.[0]
		// `UC1 Success` is a field of the use case UC1.
		const field = FIELDS.map((f) => `${useCase} ${f}`).find((f) => on.toLowerCase().startsWith(f.toLowerCase()))
		const block = field ?? useCase ?? on.toLowerCase()
		const statement = now.statements.has(on) || before.statements.has(on)
		const text = now.blocks.get(block) ?? before.blocks.get(block)
		if (!statement && text === undefined)
			throw new Error(`"${finding}" does not say what it is on: ${HOW}; nothing was written`)
		if (!statement && !/^UC\d/.test(block) && entries(`# x\n\n## y\n\n${text}`).byId.size > 1)
			throw new Error(`"${on}" is a section that holds statements: ${HOW}; nothing was written`)
		if (!older && statement && touched.has(on) && /\bchanges\.md\b/.test(finding) && !isSettled(stateOf(on) ?? ''))
			throw new Error(
				`"${finding}" names the record file: open it as "record ${on}: ..." when the wording of the entry is wrong, or say what is wrong with ${on} itself and name only its line; nothing was written`,
			)
		if (against !== undefined) {
			const sides = [statement ? stateOf(on) : undefined, stateOf(against)]
			if (!against.includes('#') && !now.statements.has(against) && !before.statements.has(against))
				throw new Error(`no statement ${against} was found; ${HOW}; nothing was written`)
			if (sides.some((s) => isSettled(s ?? ''))) return true
			if (!older && touched.has(against)) return true
		}
		if (older) return false
		if (statement && !(on === useCase)) return touched.has(on)
		if (touched.has(block) || (useCase !== undefined && named?.includes(useCase))) return true
		const parts = block === useCase ? fieldsChanged(useCase) : []
		if (parts.length > 0)
			throw new Error(
				`"${finding}" is on ${useCase}, of which the change touched only ${parts.join(', ')}: open it with the field or the extension it is on, as "${useCase} Inputs: <what is wrong>"; nothing was written`,
			)
		return now.blocks.get(block) !== before.blocks.get(block)
	}
	return { changed, counts }
}
