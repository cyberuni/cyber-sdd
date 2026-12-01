export function archive(branches) {
	return branches.filter((b) => b.merged && !b.openPullRequest).map((b) => `archive/${b.name}`)
}
