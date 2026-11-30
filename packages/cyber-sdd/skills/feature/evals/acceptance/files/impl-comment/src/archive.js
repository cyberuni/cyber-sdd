// Names are prefixed so they sort together.
export function archive(branches) {
	return branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)
}
