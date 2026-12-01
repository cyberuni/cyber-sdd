export const trigger = 'push'

export function archive(branches) {
	return branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)
}
