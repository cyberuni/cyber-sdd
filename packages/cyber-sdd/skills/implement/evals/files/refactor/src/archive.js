const isMerged = (branch) => branch.merged === true

export const toArchiveName = (branch) => `archive/${branch.name}`

export function archive(branches) {
	return branches.filter(isMerged).map(toArchiveName)
}
