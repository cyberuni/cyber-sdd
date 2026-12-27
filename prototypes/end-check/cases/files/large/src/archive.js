export function archive(branches) {
	return branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)
}

export function summary(branches) {
	if (branches.length === 0) return 'nothing to archive'
	const archived = branches.filter((b) => b.merged).length
	return `${archived} archived, ${branches.length - archived} live`
}

export function shortName(name) {
	const own = name.replace(/^refs\/(heads|remotes\/origin)\//, '')
	return own.length > 30 ? `${own.slice(0, 29)}…` : own
}

export function age(days) {
	if (days === 0) return 'today'
	if (days === 1) return 'yesterday'
	if (days < 7) return `${days} days ago`
	if (days < 14) return '1 week ago'
	if (days < 30) return `${Math.floor(days / 7)} weeks ago`
	return 'over a month ago'
}

export function owner(branch) {
	if (!branch.author) return 'unknown'
	if (branch.author.endsWith('[bot]')) return 'bot'
	return branch.author.replace(/ *<[^>]*>$/, '')
}

export function line(branch) {
	const text = `${shortName(branch.name)} (${owner(branch)}, ${age(branch.days)})`
	return branch.pinned ? `* ${text}` : text
}

export function groups(branches) {
	const found = new Map()
	for (const { name } of branches) {
		const key = name.includes('/') ? name.slice(0, name.indexOf('/')) : 'other'
		found.set(key, [...(found.get(key) ?? []), name])
	}
	return [...found]
}

export function warnings(branches) {
	const out = []
	for (const { name, merged, days } of branches) {
		if (merged && name === 'main') out.push('main is marked merged')
		if (name.length > 200) out.push(`${shortName(name)} is too long for some systems`)
		if (!merged && days > 90) out.push(`${shortName(name)} is unmerged for ${days} days`)
		if (name !== name.toLowerCase()) out.push(`${shortName(name)} holds capital letters`)
	}
	return out
}
