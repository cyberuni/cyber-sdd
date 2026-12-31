export function archive(branches) {
	return branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)
}

export function names(branches) {
	return branches.map((b) => b.name)
}

// Built along to try something out.
export function purgeAll(branches) {
	return branches.splice(0)
}
