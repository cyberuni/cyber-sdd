// What changed in a feature since a revision (changes.spec.md): its files by kind and end, and the statements of each
// changed spec. It reads git and files and edits nothing; what the changes mean for the spec stays with `spec` and
// `code`.
import { existsSync, readFileSync } from 'node:fs'
import { posix } from 'node:path'
import { kindOf } from '../delete/leftovers.js'
import { readRealizations } from '../realization/read.js'
import { reverseIndex } from '../realization/select.js'
import { entries } from '../spec/conservative.js'
import { git } from '../spec/markdown.js'
import { existsAtRevision, isRecordPath, predatesMigration } from '../spec/record.js'

type FileKind = 'project-spec' | 'implementation-spec' | 'realization' | 'verdict' | 'record' | 'test' | 'code'
type End = 'spec' | 'code' | 'record'
type Status = 'added' | 'modified' | 'deleted'

type ChangedFile = { path: string; status: Status; kind: FileKind; end: End; untracked?: true }
export type StatementChange = {
	file: string
	id: string
	change: 'added' | 'removed' | 'changed'
	from?: string
	to?: string
	/** For a changed statement: whether its words differ (spaces and line breaks aside); false when only its annotation changed. */
	reworded?: boolean
}

/** A base older than the migration commit (E3): the statements were compared from that commit, and these files were not. */
type Migrated = { base: string; commit: string; review: string[]; note: string }

export type Changes = {
	feature: string
	/** The revision the code, tests, and implementation specs were compared against (the working tree is the other side). */
	codeSince: string
	/** The revision the project spec's statements were compared against. */
	specSince: string
	files: ChangedFile[]
	statements: StatementChange[]
	/** Changed files no edge of the feature's realization stands on: not the feature's, as far as the realization says. */
	unmatched: string[]
	/** The design criteria the feature's changed files touch. */
	touches: string[]
	ends: { spec: boolean; code: boolean }
	both: boolean
	/** Present when a base predates the migration commit (E3). */
	predatesMigration?: Migrated[]
}

type Raw = { path: string; status: Status; untracked?: true }

const STATUS: Record<string, Status> = { A: 'added', D: 'deleted' }

/** E1: the files that differ between a revision and the working tree, tracked or untracked and not ignored. */
function changedSince(root: string, rev: string): Raw[] {
	const diff = git(root, 'diff', '--name-status', '--no-renames', '--relative', '-z', rev, '--')
	if (diff === undefined) throw new Error(`unknown revision: ${rev}`)
	const parts = diff.split('\0').filter(Boolean)
	const out: Raw[] = []
	for (let i = 0; i + 1 < parts.length; i += 2) {
		out.push({ path: parts[i + 1] as string, status: STATUS[(parts[i] as string)[0] as string] ?? 'modified' })
	}
	const others = git(root, 'ls-files', '-z', '--others', '--exclude-standard') ?? ''
	for (const path of others.split('\0').filter(Boolean)) out.push({ path, status: 'added', untracked: true })
	return out
}

function atRevision(root: string, rev: string, path: string): string {
	return git(root, 'show', `${rev}:./${path}`) ?? ''
}

const sayState = (s: string | undefined): string => s ?? 'none'

/** E3: the statements of a spec file that differ between its text then and now, by ID. */
export function statementChanges(file: string, before: string, after: string): StatementChange[] {
	const b = entries(before).byId
	const a = entries(after).byId
	const out: StatementChange[] = []
	for (const [id, now] of a) {
		const old = b.get(id)
		if (!old) out.push({ file, id, change: 'added', to: sayState(now.state) })
		else if (old.state !== now.state || old.text !== now.text || old.annotation !== now.annotation) {
			out.push({
				file,
				id,
				change: 'changed',
				from: sayState(old.state),
				to: sayState(now.state),
				reworded: old.text !== now.text,
			})
		}
	}
	for (const [id, old] of b) if (!a.has(id)) out.push({ file, id, change: 'removed', from: sayState(old.state) })
	return out
}

/** The commit that last changed the project spec's statements: its folder, apart from the realization, the verdict records, and the record file (E2). */
function lastSpecCommit(root: string, folder: string): string | undefined {
	const out = git(
		root,
		'log',
		'-1',
		'--format=%H',
		'--',
		folder,
		`:(exclude)${folder}realization.md`,
		`:(exclude)${folder}verdicts.md`,
		`:(exclude)${folder}*.verdicts.md`,
		`:(exclude)${folder}changes.md`,
	)
	return out?.trim() || undefined
}

/**
 * A file's kind and end. Whether it is a record file is judged against the files it comes from (record.spec.md E4): a
 * path of the working tree against the working tree, and, through `has`, a path of history against the revision it
 * comes from, so the record of a deleted feature is still a record.
 */
function classify(
	root: string,
	feature: string,
	file: Raw,
	has?: (path: string) => boolean,
): { kind: FileKind; end: End } | undefined {
	const folder = `.agents/spec/${feature}/`
	const base = posix.basename(file.path)
	if (isRecordPath(root, file.path, has)) return { kind: 'record', end: 'record' }
	if (file.path.startsWith(folder)) {
		if (base === 'realization.md') return { kind: 'realization', end: 'code' }
		if (base === 'verdicts.md' || base.endsWith('.verdicts.md')) return { kind: 'verdict', end: 'record' }
		return base.endsWith('.md') ? { kind: 'project-spec', end: 'spec' } : undefined
	}
	const kind = kindOf(file.path)
	if (kind === 'spec') return { kind: 'implementation-spec', end: 'code' }
	if (kind === 'test') return { kind: 'test', end: 'code' }
	if (kind === 'code') return { kind: 'code', end: 'code' }
	return undefined
}

/**
 * E1 to E7: what changed in the feature. Without `since`, the code is compared with the commit that last changed the
 * project spec (or HEAD when none did) and the project spec's statements with HEAD; with `since`, both are compared
 * with that revision.
 */
export function changes(root: string, feature: string, since?: string): Changes {
	const folder = `.agents/spec/${feature}/`
	const specBase = since ?? 'HEAD'
	const codeBase = since ?? lastSpecCommit(root, folder) ?? 'HEAD'
	// A deleted file is classified against the revision it was deleted from, the rest against the working tree.
	const classifyFrom = (f: Raw, base: string) =>
		classify(root, feature, f, f.status === 'deleted' ? existsAtRevision(root, base) : undefined)
	const isProjectSpec = (f: Raw, base: string) => f.path.startsWith(folder) && classifyFrom(f, base)?.end === 'spec'
	const codeSide = changedSince(root, codeBase).filter((f) => !isProjectSpec(f, codeBase))
	const specSide = changedSince(root, specBase).filter((f) => isProjectSpec(f, specBase))
	const realizations = readRealizations(root, [feature])
	const outside = reverseIndex(
		realizations,
		codeSide.filter((f) => classifyFrom(f, codeBase) && !f.path.startsWith(folder)).map((f) => f.path),
		[],
	)
	const unmatched = new Set(outside.unmatched)
	const files: ChangedFile[] = []
	for (const [f, from] of [
		...specSide.map((f) => [f, specBase] as const),
		...codeSide.map((f) => [f, codeBase] as const),
	]) {
		const c = classifyFrom(f, from)
		if (!c || unmatched.has(f.path)) continue
		files.push({ path: f.path, status: f.status, ...c, ...(f.untracked ? { untracked: true as const } : {}) })
	}
	files.sort((x, y) => x.path.localeCompare(y.path))
	// A base older than the migration commit is compared from that commit: no old-form file is read (E3, parent R283).
	const migrated: Migrated[] = []
	const bases = new Map<string, string>()
	const statementBase = (base: string): string => {
		const known = bases.get(base)
		if (known !== undefined) return known
		const m = predatesMigration(root, base)
		bases.set(base, m?.predates ? m.commit : base)
		if (!m?.predates) return base
		const between = git(root, 'diff', '--name-only', '--no-renames', '--relative', '-z', base, m.commit, '--') ?? ''
		const review = between
			.split('\0')
			.filter(Boolean)
			// each path is judged against the files of the revision it comes from: the migration commit's when it holds it, else the base's
			.filter((p) => {
				const rev = existsAtRevision(root, m.commit)(p) ? m.commit : base
				return classify(root, feature, { path: p, status: 'modified' }, existsAtRevision(root, rev)) !== undefined
			})
			.sort()
		migrated.push({
			base,
			commit: m.commit,
			review,
			note: `${base} predates the migration commit ${m.commit.slice(0, 8)}: the statements are compared from it, and the files changed before it are listed for review`,
		})
		return m.commit
	}
	const statements: StatementChange[] = []
	for (const f of files) {
		if (f.kind !== 'project-spec' && f.kind !== 'implementation-spec') continue
		const now =
			f.status === 'deleted' || !existsSync(`${root}/${f.path}`) ? '' : readFileSync(`${root}/${f.path}`, 'utf8')
		const base = statementBase(f.kind === 'project-spec' ? specBase : codeBase)
		statements.push(...statementChanges(f.path, atRevision(root, base, f.path), now))
	}
	// The spec end: a design statement added, removed, or changed in its words or state; an annotation-only change is not one (E4).
	const spec = statements.some(
		(s) => s.file.startsWith(folder) && (s.change !== 'changed' || s.reworded || s.from !== s.to),
	)
	const code = files.some((f) => f.end === 'code')
	return {
		feature,
		codeSince: codeBase,
		specSince: specBase,
		files,
		statements,
		unmatched: [...unmatched].sort(),
		touches: outside.touches.map((t) => t.ref),
		ends: { spec, code },
		both: spec && code,
		...(migrated.length > 0 ? { predatesMigration: migrated } : {}),
	}
}
