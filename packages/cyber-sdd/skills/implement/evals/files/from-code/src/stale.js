const DAY = 24 * 60 * 60 * 1000

export function stale(branches, now, days = 90) {
	return branches.filter((b) => !b.merged && now - b.lastCommit > days * DAY).map((b) => b.name)
}
