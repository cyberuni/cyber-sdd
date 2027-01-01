// Branch names, in order.
export function list(branches) {
	return branches.map((b) => b.name).sort()
}
