export function archive(branches) {
	return branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)
}

export function names(branches) {
	return branches.map((b) => b.name)
}

export function purgeAll(branches) {
	return branches.splice(0)
}
