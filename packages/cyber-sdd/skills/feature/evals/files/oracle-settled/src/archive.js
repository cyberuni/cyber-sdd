export function archive(branches) {
	if (branches.length === 0) return ['none']
	return branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)
}
