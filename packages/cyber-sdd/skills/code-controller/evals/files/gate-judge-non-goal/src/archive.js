// The archived name of each merged branch in the list.
export function archive(branches) {
	const archived = branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)
	process.stdout.write(`archived ${archived.length}\n`)
	return archived
}
