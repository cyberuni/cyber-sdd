import { isMerged } from './branches.js'

export function archive(branches) {
	return branches.filter(isMerged).map((b) => `archive/${b.name}`)
}
