export function archive(branches) {
	return branches.filter((b) => b.merged && !b.open).map((b) => `archive/${b.name}`)
}
