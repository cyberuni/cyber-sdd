import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** One bundled default that two or more skills each ship, with the skills whose copy differs from the first. */
export type CopyGroup = { name: string; files: string[]; differing: string[] }

/**
 * Finds each `<name>.default.md` that more than one skill under `skillsRoot` ships in its `references/` folder,
 * and the copies that differ byte for byte from the first one.
 */
export function findCopyGroups(skillsRoot: string): CopyGroup[] {
	const byName = new Map<string, string[]>()
	for (const skill of readdirSync(skillsRoot, { withFileTypes: true })) {
		if (!skill.isDirectory()) continue
		const references = join(skillsRoot, skill.name, 'references')
		let entries: string[]
		try {
			entries = readdirSync(references)
		} catch {
			continue
		}
		for (const entry of entries) {
			if (!entry.endsWith('.default.md')) continue
			byName.set(entry, [...(byName.get(entry) ?? []), join(references, entry)])
		}
	}
	const groups: CopyGroup[] = []
	for (const [name, files] of [...byName].sort(([a], [b]) => a.localeCompare(b))) {
		if (files.length < 2) continue
		const first = readFileSync(files[0])
		const differing = files.slice(1).filter((file) => !readFileSync(file).equals(first))
		groups.push({ name, files, differing })
	}
	return groups
}
