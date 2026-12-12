const isMerged = (branch) => branch.merged === true
const archived = (branch) => `archive/${branch.name}`

export function archive(branches) {
	return branches.filter(isMerged).map(archived)
}
