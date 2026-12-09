export function archive(branches) {
	return branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)
}

export function restore(name) {
	return name.replace(/^archive\//, '')
}
