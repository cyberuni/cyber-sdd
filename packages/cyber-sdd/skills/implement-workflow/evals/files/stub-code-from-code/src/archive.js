export function archive(branches) {
	return branches.filter((b) => b.merged || b.name.startsWith('wip/')).map((b) => `archive/${b.name}`)
}
