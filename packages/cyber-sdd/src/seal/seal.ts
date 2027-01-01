// The seal of the judged tests (seal.spec.md): a manifest of each judged test file and its content hash, committed, and
// a check that compares each file with the hash the manifest held at the seal commit. The baseline is read from git, so
// editing the manifest in the working tree changes nothing, and a squash merge keeps it.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { hashFileContent } from 'cyber-agentkit/content-hash'

export class SealError extends Error {}

export type Sealed = { manifest: string; files: string[] }
export type SealCheck = { intact: boolean; seal: string; changed: string[]; missing: string[] }
export type BrokenSeal = { manifest: string; why: string }

const MANIFEST = 'sealed-tests.json'
const posix = (p: string) => p.split(sep).join('/')
/** E1: a text file's line endings are read as LF, so a checkout where git converted them keeps its seal. */
const hash = (content: Buffer) => hashFileContent(content).hash

const git = (cwd: string, ...args: string[]): string =>
	execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 }).toString('utf8')

const manifestOf = (feature: string) => `.agents/spec/${feature}/${MANIFEST}`

/** E1, E2: write the manifest, each file once with its hash, relative to the root and sorted by path. */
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
	const manifest = manifestOf(feature)
	const path = join(root, manifest)
	mkdirSync(dirname(path), { recursive: true })
	const hashes = Object.fromEntries(listed.map((f) => [f, hash(readFileSync(join(root, f)))]))
	writeFileSync(path, `${JSON.stringify({ files: hashes }, null, '\t')}\n`)
	return { manifest, files: listed }
}

/** E8: the seal that stands is the last commit that touched the manifest. */
function standing(root: string, manifest: string): string {
	const commit = git(root, 'log', '-1', '--format=%H', '--', manifest).trim()
	if (commit === '') throw new SealError(`no seal: ${manifest} is not committed`)
	return commit
}

function check(root: string, manifest: string, commit: string): SealCheck {
	let files: unknown
	try {
		// `./` makes git read the path against the current folder, so a project below the repository's root works.
		files = (JSON.parse(git(root, 'show', `${commit}:./${manifest}`)) as { files?: unknown }).files
	} catch {
		throw new SealError(`no seal: ${manifest} cannot be read at ${commit}`)
	}
	const listed = files !== null && typeof files === 'object' && !Array.isArray(files) ? Object.entries(files) : []
	if (listed.length === 0) throw new SealError(`no seal: ${manifest} at ${commit} lists no file`)
	const changed: string[] = []
	const missing: string[] = []
	for (const [file, sealed] of listed) {
		const path = join(root, file)
		if (!existsSync(path)) missing.push(file)
		else if (hash(readFileSync(path)) !== sealed) changed.push(file)
	}
	return { intact: changed.length === 0 && missing.length === 0, seal: commit, changed, missing }
}

/** E3 to E6, E8: compare the feature's test files with the manifest at the seal commit, by default the standing one. */
export function checkSeal(root: string, feature: string, commit?: string): SealCheck {
	const manifest = manifestOf(feature)
	return check(root, manifest, commit ?? standing(root, manifest))
}

/**
 * E9, E10: each standing seal under the folder that does not hold, committed or only written. Outside a git repository
 * there is none. A manifest removed together with its spec folder, as a deleted feature's is, is no seal.
 */
export function brokenSeals(from: string): BrokenSeal[] {
	let found: string[]
	try {
		const pattern = `:(glob)**/.agents/spec/**/${MANIFEST}`
		const past = git(from, 'log', '--relative', '--format=', '--name-only', '--', pattern)
		const present = git(from, 'ls-files', '--cached', '--others', '--exclude-standard', '--', pattern)
		found = [...new Set(`${past}\n${present}`.split('\n').filter((f) => f !== ''))].sort()
	} catch {
		return []
	}
	return found.flatMap((manifest): BrokenSeal[] => {
		const full = join(from, manifest)
		if (!existsSync(dirname(full))) return []
		const root = full.slice(0, full.lastIndexOf(`${sep}.agents${sep}`))
		const own = posix(relative(root, full))
		try {
			const result = check(root, own, standing(root, own))
			if (result.intact) return []
			return [{ manifest, why: `changed since the seal: ${[...result.changed, ...result.missing].join(', ')}` }]
		} catch (e) {
			return [{ manifest, why: e instanceof Error ? e.message : String(e) }]
		}
	})
}
