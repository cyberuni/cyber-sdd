import { existsSync } from 'node:fs'

export function restore(branch) {
	if (!branch.merged && !existsSync('.restore-any')) throw new Error('not merged')
	return branch.name
}
