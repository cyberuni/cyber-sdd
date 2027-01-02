// The packages a repository's workspace settings name (workspace.spec.md, init R3, R11), which are the folders a new
// project spec is offered beside the repository root. The settings are the package manager's own; SDD adds none.
import { join, relative, sep } from 'node:path'
import { parse } from 'yaml'
import { disk, type Files, SKIPPED } from './files.js'
import { isWorktreesFolder } from './resolve.js'

export type Workspace = { ok: true; packages: string[] } | { ok: false; file: string }

type Patterns = { patterns: string[] } | { file: string }

const strings = (value: unknown): string[] =>
	Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string' && v !== '') : []

/** The patterns of the pnpm workspace file when it lists any, else those of the root `package.json` (workspace.spec.md E3). */
function patternsOf(repo: string, fs: Files): Patterns {
	const yaml = join(repo, 'pnpm-workspace.yaml')
	if (fs.isFile(yaml)) {
		try {
			const patterns = strings((parse(fs.read(yaml)) as { packages?: unknown } | null)?.packages)
			if (patterns.length > 0) return { patterns }
		} catch {
			return { file: yaml }
		}
	}
	const json = join(repo, 'package.json')
	if (!fs.isFile(json)) return { patterns: [] }
	try {
		const workspaces = (JSON.parse(fs.read(json)) as { workspaces?: unknown } | null)?.workspaces
		// Yarn's object form keeps the patterns under `packages`.
		return { patterns: strings((workspaces as { packages?: unknown } | undefined)?.packages ?? workspaces) }
	} catch {
		return { file: json }
	}
}

/** A workspace pattern as a test of a folder's path from the repository root. */
function matcher(pattern: string): RegExp {
	const source = pattern
		.replace(/^\.\//, '')
		.replace(/\/+$/, '')
		.replace(/\*\*\/|\/\*\*|\*\*|\*|\?|\{([^{}]*)\}|[.+^$()|[\]\\{}]/g, (token, choices: string | undefined) => {
			if (token === '**/') return '(?:.*/)?'
			if (token === '/**') return '(?:/.*)?'
			if (token === '**') return '.*'
			if (token === '*') return '[^/]*'
			if (token === '?') return '[^/]'
			if (choices !== undefined) return `(?:${choices.split(',').join('|')})`
			return `\\${token}`
		})
	return new RegExp(`^${source}$`)
}

/** The folders below the repository root that hold a `package.json` and match the workspace patterns, in name order. */
export function workspacePackages(repo: string, fs: Files = disk): Workspace {
	const read = patternsOf(repo, fs)
	if ('file' in read) return { ok: false, file: read.file }
	const wanted = read.patterns.filter((p) => !p.startsWith('!')).map(matcher)
	const left = read.patterns.filter((p) => p.startsWith('!')).map((p) => matcher(p.slice(1)))
	const packages: string[] = []
	const walk = (dir: string) => {
		for (const e of fs.list(dir).sort((a, b) => a.name.localeCompare(b.name))) {
			if (!e.dir || SKIPPED.has(e.name) || isWorktreesFolder(dir, e.name)) continue
			const p = join(dir, e.name)
			if (fs.exists(join(p, '.git'))) continue
			const at = relative(repo, p).split(sep).join('/')
			if (fs.isFile(join(p, 'package.json')) && wanted.some((w) => w.test(at)) && !left.some((l) => l.test(at)))
				packages.push(at)
			walk(p)
		}
	}
	if (wanted.length > 0) walk(repo)
	return { ok: true, packages }
}
