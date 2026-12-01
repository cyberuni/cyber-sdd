export function prune(branches) {
	return branches.filter((b) => !b.remote).map((b) => b.name)
}
