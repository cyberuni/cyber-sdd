export const isMerged = (branch) => branch.merged

export function archive(branches) {
	return branches.filter(isMerged).map((b) => `archive/${b.name}`)
}
