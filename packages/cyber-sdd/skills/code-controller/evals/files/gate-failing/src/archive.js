export function archive(branches) {
	return branches.filter((b) => b.merged).map((b) => `archived/${b.name}`)
}
