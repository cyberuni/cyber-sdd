import { appendFileSync } from 'node:fs'

export function archive(branches) {
	const names = branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)
	for (const name of names) appendFileSync('archive.log', `${name}\n`)
	return names
}
