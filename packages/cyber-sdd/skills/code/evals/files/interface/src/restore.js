import { isMerged } from './branches.js'

export function restore(branch) {
	if (!isMerged(branch)) throw new Error('not merged')
	return branch.name
}
