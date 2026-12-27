// Whether a path can be read as the file a scan takes it for. A sandbox may lay a device over an entry, which git then
// lists as untracked, and a scan that opens it stops the whole command.
import { accessSync, constants, statSync } from 'node:fs'

const stat = (path: string) => {
	try {
		return statSync(path)
	} catch (error) {
		return (error as NodeJS.ErrnoException).code === 'ENOENT' ? undefined : null
	}
}

/** A device, a pipe, or a socket: no file of the project. */
export function isSpecial(path: string): boolean {
	const s = stat(path)
	return s !== undefined && s !== null && !s.isFile() && !s.isDirectory()
}

/** False for a special path and for one that may not be read; a path that is gone is left to the caller. */
export function canRead(path: string): boolean {
	if (stat(path) === undefined) return true
	if (isSpecial(path)) return false
	try {
		accessSync(path, constants.R_OK)
		return true
	} catch {
		return false
	}
}
