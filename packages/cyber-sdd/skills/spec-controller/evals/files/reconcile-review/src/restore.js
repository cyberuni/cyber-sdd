const cache = new Map()

export function restore(name) {
	return cache.get(name) ?? name.replace(/^archive\//, '')
}
