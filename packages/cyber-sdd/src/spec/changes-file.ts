// The list of changes `update --batch` reads (statement-update.spec.md E45): a JSON list whose objects hold the fields
// of one update. A field not named here is refused, so no change is made in part.
import { readFileSync } from 'node:fs'
import type { UpdateInput } from './statement-update.js'

const TEXTS = ['statement', 'text', 'replace', 'with', 'state', 'why', 'edge', 'record'] as const
const LISTS = [
	'addFrom',
	'removeFrom',
	'addServes',
	'removeServes',
	'addDecidedBy',
	'removeDecidedBy',
	'stillTrue',
] as const

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const isStrings = (x: unknown): boolean => Array.isArray(x) && x.every((y) => typeof y === 'string')
const isEntries = (x: unknown): boolean =>
	Array.isArray(x) &&
	x.every((e) => isObject(e) && typeof e.key === 'string' && typeof e.url === 'string' && Object.keys(e).length === 2)

/** What is wrong with one change of the list, or undefined. */
function problem(change: unknown): string | undefined {
	if (!isObject(change)) return 'is no object'
	if (typeof change.statement !== 'string' || change.statement === '') return 'names no statement'
	for (const [field, value] of Object.entries(change)) {
		const [fits, shape] = (TEXTS as readonly string[]).includes(field)
			? [typeof value === 'string', 'a text']
			: field === 'removeWhy'
				? [typeof value === 'boolean', 'true or false']
				: (LISTS as readonly string[]).includes(field)
					? [isStrings(value), 'a list of texts']
					: field === 'entries'
						? [isEntries(value), 'a list of objects of `key` and `url`']
						: [undefined, '']
		if (fits === undefined) return `holds "${field}", which is no field of an update`
		if (!fits) return `holds a "${field}" that is not ${shape}`
	}
	return undefined
}

/** The changes a file lists, or why it holds no such list. */
export function readChanges(path: string): UpdateInput[] | string {
	let data: unknown
	try {
		data = JSON.parse(readFileSync(path, 'utf8'))
	} catch (e) {
		return `${path} cannot be read as JSON: ${(e as Error).message}`
	}
	if (!Array.isArray(data) || data.length === 0) return `${path} holds no list of changes`
	for (const [k, change] of data.entries()) {
		const why = problem(change)
		if (why !== undefined) return `change ${k + 1} of ${path} ${why}`
	}
	return data as UpdateInput[]
}
