// The front matter edit that deprecates a feature (deprecate.spec.md): `deprecated: true` and `replaced-by`, in the project spec only.
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { read } from './markdown.js'
import { packageRootOf } from './resolve.js'
import { optedIn, withOptIn } from './statement.js'
import { writeEdits } from './write.js'

export interface Deprecation {
	action: 'marked' | 'replacement-changed' | 'unchanged'
	file: string
	replacedBy: string | null
	/** The `replaced-by` the front matter held before, when the action changed it. */
	previous: string | null
}

const value = (line: string | undefined): string | null => {
	if (line === undefined) return null
	const v = line
		.replace(/^[^:]+:\s*/, '')
		.replace(/\s+#.*$/, '')
		.replace(/^["']|["']$/g, '')
		.trim()
	return v === '' ? null : v
}

export function deprecate(file: string, replacement?: string): Deprecation {
	if (!existsSync(file)) throw new Error(`no such file: ${file}`)
	if (replacement !== undefined && !/^[^\s:#]+$/.test(replacement))
		throw new Error(`not a feature name: ${replacement}`)
	const text = readFileSync(file, 'utf8')
	const eol = text.includes('\r\n') ? '\r\n' : '\n'
	const lines = text.split(/\r?\n/)
	const close = lines[0] === '---' ? lines.indexOf('---', 1) : -1
	const front = close > 0 ? lines.slice(1, close) : []
	const find = (key: string) => front.findIndex((l) => new RegExp(`^${key}:`).test(l))
	const d = find('deprecated')
	const r = find('replaced-by')
	const marked = value(front[d]) === 'true'
	const current = value(front[r])
	const done = (action: Deprecation['action'], replacedBy: string | null): Deprecation => ({
		action,
		file,
		replacedBy,
		previous: action === 'replacement-changed' ? current : null,
	})
	if (marked && (replacement === undefined || replacement === current)) return done('unchanged', current)
	const set = (key: string, v: string) => {
		const i = find(key)
		if (i >= 0) front[i] = `${key}: ${v}`
		else front.push(`${key}: ${v}`)
	}
	set('deprecated', 'true')
	if (replacement !== undefined) set('replaced-by', replacement)
	const body = close > 0 ? lines.slice(close + 1) : lines
	const next = ['---', ...front, '---', ...body].join(eol)
	// A file opted in by the comment that gains front matter is opted in by the key instead (parent R284, R301).
	// The write goes through the write step (R345), which checks the edit whole against the project and writes the registry with it.
	const wrote = writeEdits(packageRootOf(file), [
		{ path: resolve(file), before: text, after: close <= 0 && optedIn(read(text)) ? withOptIn(next) : next },
	])
	if (!wrote.written) throw new Error(wrote.message)
	return done(marked ? 'replacement-changed' : 'marked', replacement ?? current)
}
