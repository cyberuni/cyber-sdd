export function sync(branches) {
	return branches.filter((b) => b.remote && b.behind > 0).map((b) => b.name)
}
