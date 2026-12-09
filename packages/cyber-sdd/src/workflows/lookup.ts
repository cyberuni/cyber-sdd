// The lookup over workflow declarations (lookup.spec.md, parent R221): which workflows read or own a set, read from the
// `metadata.reads` and `metadata.owns` of each skill's SKILL.md front matter. It reads files and edits nothing; which sets
// an intent touches stays with the entry point and the controllers it asks.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'

type Role = 'reads' | 'owns'

/** One workflow's declaration: the sets it reads and the sets it owns (parent R222). */
export type Declaration = { workflow: string; reads: string[]; owns: string[] }

export type Lookup = { set: string; workflows: Array<{ workflow: string; role: Role }> }

export class LookupError extends Error {}

/** E2, E3: a list of set names, written as one string separated by spaces, as `metadata.references` is. */
function sets(value: unknown, where: string): string[] {
	if (value === undefined || value === null) return []
	if (typeof value !== 'string') throw new LookupError(`${where} is not a string of set names separated by spaces`)
	return value.split(/\s+/).filter((s) => s.length > 0)
}

/** E1 to E4: the declaration in one SKILL.md's front matter, or none when it declares neither reads nor owns. */
export function readDeclaration(text: string, workflow: string): Declaration | undefined {
	const m = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text)
	if (!m) return undefined
	const front: unknown = parse(m[1] as string)
	if (front === null || typeof front !== 'object') return undefined
	const metadata = (front as Record<string, unknown>).metadata
	if (metadata === null || typeof metadata !== 'object') return undefined
	const md = metadata as Record<string, unknown>
	if (md.reads === undefined && md.owns === undefined) return undefined
	return {
		workflow,
		reads: sets(md.reads, `${workflow}: metadata.reads`),
		owns: sets(md.owns, `${workflow}: metadata.owns`),
	}
}

/** E5: every declaration under a skills folder, one per skill folder holding a SKILL.md, by folder name. */
export function readDeclarations(skillsDir: string): Declaration[] {
	if (!existsSync(skillsDir)) throw new LookupError(`no skills folder at ${skillsDir}`)
	return readdirSync(skillsDir)
		.sort()
		.flatMap((name) => {
			const file = join(skillsDir, name, 'SKILL.md')
			if (!statSync(join(skillsDir, name)).isDirectory() || !existsSync(file)) return []
			const d = readDeclaration(readFileSync(file, 'utf8'), name)
			return d ? [d] : []
		})
}

/** E6, E7: for each set asked, the workflows that own it and those that read it, owners first, each once. */
export function lookup(declarations: readonly Declaration[], asked: readonly string[]): Lookup[] {
	return asked.map((set) => {
		const workflows: Lookup['workflows'] = []
		for (const role of ['owns', 'reads'] as const) {
			for (const d of declarations) {
				if (d[role].includes(set) && !workflows.some((w) => w.workflow === d.workflow)) {
					workflows.push({ workflow: d.workflow, role })
				}
			}
		}
		return { set, workflows }
	})
}
