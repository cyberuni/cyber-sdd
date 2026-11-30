export function stale(branches, now, days = 30) {
	const limit = days * 86400000
	return branches.filter((b) => now - b.lastCommit > limit).map((b) => b.name)
}
