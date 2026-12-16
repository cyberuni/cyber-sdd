// Flags `implement` used with a controller's call shape in the package's skills and specs (parent R223).
// Usage: tsx src/call-shape/check-call-shape.ts [--json] [<folder>...]  (default: skills, .agents/spec, and src, at the package root)
// Run at the package root as `pnpm check:call-shape`. It is the repository's check, so no skill ships it.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { type Finding, findCallShapes } from './call-shape.js'

const skipped = new Set(['node_modules', 'dist', 'files', 'accepted'])

function markdown(dir: string): string[] {
	if (!existsSync(dir)) return []
	return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const p = join(dir, e.name)
		if (e.isDirectory()) return skipped.has(e.name) ? [] : markdown(p)
		return e.name.endsWith('.md') && e.name !== 'CHANGELOG.md' ? [p] : []
	})
}

const args = process.argv.slice(2)
const json = args.includes('--json')
const given = args.filter((a) => a !== '--json')
const dirs = (given.length > 0 ? given : ['skills', '.agents/spec', 'src']).map((d) => resolve(d))

const findings: Finding[] = dirs
	.flatMap(markdown)
	.flatMap((f) => findCallShapes(readFileSync(f, 'utf8'), relative(process.cwd(), f)))

if (json) process.stdout.write(`${JSON.stringify(findings, null, 2)}\n`)
else if (findings.length === 0)
	process.stdout.write('call-shape: no workflow `implement` called with a controller call shape\n')
else for (const f of findings) process.stdout.write(`${f.file}:${f.line}: ${f.text}\n`)
process.exitCode = findings.length === 0 ? 0 : 1
