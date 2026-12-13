#!/usr/bin/env node
// Copies every .feature file under a v1 source into <project>/.agents/v1-features/, byte for byte.
// Usage: backup-features.mjs --source <v1-source> --project <project> [--verbose]
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export type BackupFile = {
	from: string
	to: string
	bytes: number
	/** Gherkin Then lines from the feature file (JSON field name is load-bearing). */
	then: string[]
}

export type BackupOutcome = {
	code: number
	stdout: string
	stderr: string
	files: BackupFile[]
}

export function backupFeatures(args: {
	source: string
	project: string
	cwd?: string
	verbose?: boolean
}): BackupOutcome {
	const cwd = args.cwd ?? process.cwd()
	const source = resolve(cwd, args.source)
	const project = resolve(cwd, args.project)
	if (!existsSync(source) || !statSync(source).isDirectory()) {
		return { code: 1, stdout: '', stderr: `source is not a directory: ${args.source}\n`, files: [] }
	}
	const copied: BackupFile[] = []
	for (const file of featureFiles(source).sort()) {
		const from = relative(source, file).split('\\').join('/')
		const dest = join(project, '.agents', 'v1-features', from)
		const bytes = readFileSync(file)
		mkdirSync(dirname(dest), { recursive: true })
		writeFileSync(dest, bytes)
		if (!readFileSync(dest).equals(bytes)) {
			return { code: 1, stdout: '', stderr: `copy differs: ${from}\n`, files: copied }
		}
		copied.push({
			from,
			to: relative(cwd, dest).split('\\').join('/'),
			bytes: bytes.length,
			// biome-ignore lint/suspicious/noThenProperty: stdout JSON contract uses `then` for Then lines
			then: thenLines(bytes.toString('utf8')),
		})
	}
	const stderr = args.verbose ? `backed up ${copied.length} feature file${copied.length === 1 ? '' : 's'}\n` : ''
	return { code: 0, stdout: `${JSON.stringify({ files: copied })}\n`, stderr, files: copied }
}

function featureFiles(dir: string): string[] {
	const found: string[] = []
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name)
		if (entry.isDirectory()) found.push(...featureFiles(path))
		else if (entry.isFile() && entry.name.endsWith('.feature')) found.push(path)
	}
	return found
}

function thenLines(text: string): string[] {
	const lines: string[] = []
	for (const line of text.split(/\r?\n/)) {
		const match = /^\s*Then\s+(.+?)\s*$/.exec(line)
		if (match?.[1]) lines.push(match[1])
	}
	return lines
}

function flag(name: string): string | undefined {
	const index = process.argv.indexOf(name)
	const value = index >= 0 ? process.argv[index + 1] : undefined
	if (!value || value.startsWith('--')) return undefined
	return value
}

const isMain = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
	const source = flag('--source')
	const project = flag('--project')
	if (!source || !project) {
		process.stderr.write('usage: backup-features.mjs --source <v1-source> --project <project>\n')
		process.exitCode = 1
	} else {
		const result = backupFeatures({ source, project, verbose: process.argv.includes('--verbose') })
		process.stdout.write(result.stdout)
		process.stderr.write(result.stderr)
		process.exitCode = result.code
	}
}
