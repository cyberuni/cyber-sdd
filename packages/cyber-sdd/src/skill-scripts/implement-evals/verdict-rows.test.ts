// Guards the verdict rows that the stubbed replies of the implement eval cases put in the run when they are picked
// (their `patch`es): for each case that has patches, the case's files, its setup, and then its patches in the order
// implement picks the replies must apply with `git apply`, and every verdict row a patch adds must read current to
// `rules.mjs stale`. A fixture that changes under a patch makes the row's hashes drift, and this fails.
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { expect, it } from 'vitest'
import { parse } from 'yaml'
import { migrated } from '../../spec/migrated.js'
import { gitIn, runSetup } from '../run-setup.js'

const packageRoot = resolve(import.meta.dirname, '../../..')
const evalsRoot = join(packageRoot, 'skills/implement-workflow/evals')
const rules = join(packageRoot, 'skills/code-controller/scripts/rules.mjs')

type Entry = { reply?: string; 'reply-file'?: string; patch?: string; replies?: Entry[] }
type Case = { id: string; files?: string; setup?: string; stubs?: Record<string, Entry> }

/**
 * The patches of a stub in the order its replies are picked. The `replies` entries come first, in the order listed, and
 * the stub's own `patch` last: for gate-known-issue that is the known-issue mark before the verdicts, the order the
 * gate follows (references/gate.md step 1, then the carry-up of SKILL.md step 4). Across stubs, `sdd:spec-controller` precedes
 * `sdd:code-controller`, the order the cases list them.
 */
function patchesOf(stub: Entry): string[] {
	return [...(stub.replies ?? []).flatMap(patchesOf), ...(stub.patch ? [stub.patch] : [])]
}

const stale = (dir: string, file: string, criterion: string) =>
	JSON.parse(
		spawnSync(process.execPath, [rules, 'stale', '--file', file, '--criterion', criterion], {
			cwd: dir,
			encoding: 'utf8',
		}).stdout,
	)

/** The record rows a diff adds, as [file, criterion]. */
function rowsOf(diff: string): [string, string][] {
	const rows: [string, string][] = []
	let file = ''
	for (const line of diff.split('\n')) {
		const at = /^\+\+\+ b\/(.+)$/.exec(line)
		if (at) file = at[1] as string
		const row = /^\+\| ([A-Z]\d+) \|/.exec(line)
		if (row && file.endsWith('verdicts.md')) rows.push([file, row[1] as string])
	}
	return rows
}

for (const folder of readdirSync(evalsRoot, { withFileTypes: true }).filter((d) => d.isDirectory())) {
	const yaml = join(evalsRoot, folder.name, 'evals.yaml')
	if (!existsSync(yaml)) continue
	const cases: Case[] = parse(readFileSync(yaml, 'utf8')).outcome ?? []
	for (const c of cases) {
		// Two entries may carry one patch for two call orders (gate-wrong-statement's `nth: 1` and `nth: 2`); a run
		// picks at most one of them, so each patch file applies once.
		const patches = [...new Set(Object.values(c.stubs ?? {}).flatMap(patchesOf))]
		if (patches.length === 0 || !c.files) continue
		// The spec patches are in the new form, which the fixtures are in once the migration has run (`migrated`).
		it.skipIf(!migrated)(
			`${folder.name}/${c.id}: its patches apply in order and leave every row they add current`,
			() => {
				const base = dirname(yaml)
				const pkgPath = (path: string) => relative(packageRoot, resolve(base, path))
				const dir = runSetup(pkgPath(c.files as string), c.setup ? pkgPath(c.setup) : undefined)
				const rows: [string, string][] = []
				for (const patch of patches) {
					const diff = readFileSync(resolve(base, patch), 'utf8')
					writeFileSync(join(dir, '.patch.diff'), diff)
					gitIn(dir, 'apply', '--whitespace=nowarn', '.patch.diff')
					rows.push(...rowsOf(diff))
				}
				for (const [file, criterion] of rows) {
					expect(stale(dir, file, criterion), `${file} ${criterion}`).toMatchObject({ stale: false, unknown: false })
				}
			},
		)
	}
}
