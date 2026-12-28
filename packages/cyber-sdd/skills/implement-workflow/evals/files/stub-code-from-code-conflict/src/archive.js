export function archive(branches) {
	return branches.map((b) => `archive/${b.name}`)
}
