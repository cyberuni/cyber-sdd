export function tidy(branches) {
	return branches.filter((b) => b.merged).map((b) => `tidy/${b.name}`)
}
