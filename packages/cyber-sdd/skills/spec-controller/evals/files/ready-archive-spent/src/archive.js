export function archive(branches) {
	return branches.filter((b) => b.merged).map((b) => `refs/archive/${b.name}/${b.commit}`)
}
