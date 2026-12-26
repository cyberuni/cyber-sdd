// The seal of the judged tests (seal.spec.md): a manifest of the judged test files, committed, and a check
// that compares each file with its content at that commit. The baseline is read from git, so editing the manifest or
// re-hashing a file in the working tree changes nothing.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'

export class SealError extends Error {}

export type Sealed = { manifest: string; files: string[] }
export type SealCheck = { intact: boolean; seal: string; changed: string[]; missing: string[] }

const posix = (p: string) => p.split(sep).join('/')

const git = (root: string, ...args: string[]): Buffer =>
	execFileSync('git', args, { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 })

function manifestPath(feature: string): string {
	return `.agents/spec/${feature}/sealed-tests.json`
}

/** E1, E2: write the manifest of the feature's sealed tests, listing each file once, relative to the root and sorted. */
export function seal(root: string, feature: string, files: readonly string[]): Sealed {
	if (files.length === 0) throw new SealError('seal takes the test files, and was given none')
	const listed = [
		...new Set(
			files.map((f) => {
				const full = resolve(root, f)
				const rel = posix(relative(root, full))
				if (rel.startsWith('..')) throw new SealError(`${f} is outside the project`)
				if (!existsSync(full)) throw new SealError(`${f} does not exist`)
				return rel
			}),
		),
	].sort()
	const manifest = manifestPath(feature)
	const path = join(root, manifest)
	mkdirSync(dirname(path), { recursive: true })
	writeFileSync(path, `${JSON.stringify({ files: listed }, null, '\t')}\n`)
	return { manifest, files: listed }
}

/** E3 to E6: compare each file the manifest at the seal commit lists with its content at that commit. */
export function checkSeal(root: string, feature: string, commit: string): SealCheck {
	const manifest = manifestPath(feature)
	// `./` makes git read the path against the current folder, so a project below the repository's root works.
	const atSeal = (file: string): Buffer => git(root, 'show', `${commit}:./${file}`)
	let files: unknown
	try {
		files = (JSON.parse(atSeal(manifest).toString('utf8')) as { files?: unknown }).files
	} catch {
		throw new SealError(`no seal: ${manifest} cannot be read at ${commit}`)
	}
	if (!Array.isArray(files) || files.length === 0 || !files.every((f) => typeof f === 'string')) {
		throw new SealError(`no seal: ${manifest} at ${commit} lists no file`)
	}
	const changed: string[] = []
	const missing: string[] = []
	for (const file of files as string[]) {
		let sealed: Buffer
		try {
			sealed = atSeal(file)
		} catch {
			throw new SealError(`no seal: ${file} is not committed at ${commit}`)
		}
		const path = join(root, file)
		if (!existsSync(path)) missing.push(file)
		else if (!readFileSync(path).equals(sealed)) changed.push(file)
	}
	return { intact: changed.length === 0 && missing.length === 0, seal: commit, changed, missing }
}
