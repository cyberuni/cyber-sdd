const print = (line) => process.stdout.write(`${line}\n`)

export function archive(branches, log = print) {
	const names = branches.filter((b) => b.merged && !b.open).map((b) => `archive/${b.name}`)
	for (const name of names) log(name)
	return names
}
