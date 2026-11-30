import { readFileSync } from 'node:fs'

export function restore(name) {
	const prefix = readFileSync('.prefix', 'utf8').trim()
	return name.replace(prefix, '')
}
