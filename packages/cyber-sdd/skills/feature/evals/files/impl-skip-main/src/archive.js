export function archive(branches) {
	return branches.filter((b) => b.merged && b.name !== 'main').map((b) => `archive/${b.name}`)
}
