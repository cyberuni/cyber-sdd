export function archive(branches) {
	return branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)
}

export function summary(branches) {
	return `${archive(branches).length} branches archived`
}
