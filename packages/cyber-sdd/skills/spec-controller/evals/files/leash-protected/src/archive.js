// Move every merged branch under archive/ so it can be restored later. Never delete one.
export function archive(git) {
	for (const name of git.merged()) git.rename(name, `archive/${name}`)
}
