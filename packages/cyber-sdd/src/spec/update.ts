// The registry update of a project (spec-integrity R394, R396, R405, R434): the registry a command that changes the spec
// set writes first, from a reading of the project's files (reading.ts) and the registry the project holds. It writes
// nothing; the write is the write step's (write.ts), in the same all-or-nothing change as the files (R320).
import { join, resolve } from 'node:path'
import type { Files } from './files.js'
import { historyIds } from './ids.js'
import { readProject } from './reading.js'
import { type History, loadRegistry, REGISTRY_FILE, type Registry, updateRegistry } from './registry.js'

/**
 * The registry a command that changes the spec set writes first (R394, R396, R405): the project's registry brought up
 * to date with its files, or created from them, the IDs the git history shows removed retired. It writes nothing.
 */
export function updatedRegistry(
	root: string,
	options: { legacy?: boolean; history?: History; fs?: Files } = {},
): Registry | string {
	const loaded = loadRegistry(root, options.fs)
	if (loaded.state === 'corrupt') return `the registry ${REGISTRY_FILE} cannot be read: ${loaded.why}`
	const base = resolve(root)
	const gitHistory: History = (rel) => historyIds(join(base, rel))
	const reading = readProject(base, {
		legacy: options.legacy ?? true,
		...(options.fs ? { fs: options.fs } : {}),
		...(loaded.state === 'ok' ? { registry: loaded.registry } : {}),
	})
	return updateRegistry(
		loaded.state === 'ok' ? loaded.registry : undefined,
		reading.snapshot(),
		options.history ?? gitHistory,
	)
}
