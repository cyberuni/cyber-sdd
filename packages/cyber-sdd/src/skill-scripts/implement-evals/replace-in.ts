import { readFileSync, writeFileSync } from 'node:fs'

/** Replaces one text in a file of the run folder, and throws when it is not there, so a changed fixture is noticed. */
export function replaceIn(file: string, from: string | RegExp, to: string): void {
	const text = readFileSync(file, 'utf8')
	const changed = text.replace(from, to)
	if (changed === text) throw new Error(`${file}: nothing to replace for ${from}`)
	writeFileSync(file, changed)
}
