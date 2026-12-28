import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readiness } from '../spec/ready.js'
import { formatInputs, hashInputs } from '../verdicts/hash.js'
import { checkReport, statusReport } from './report.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()

/** A spec that passes the folder check with `--ready`, whose only criterion is untraced. */
const spec = (questions = 'None.', state = 'decided') => `<!-- ail 1.0 -->

# Archive

A writer can restore a note they deleted.

## What

Writers lose notes.

## Goals

- **G1** (decided) The writer gets a deleted note back.
  <!-- ail sdd.serves: A1 -->

## Non-goals

- **N1** (decided) Not a backup tool.
  <!-- ail -->

## Actors

- **A1** (decided) the writer.
  <!-- ail -->

## Use cases

### **UC1** — Restore a note (A1)

- **Trigger:** the writer asks for a note back.
- **Entry node:** \`S\` in the restore flowchart.
- **Entry points:** the restore command (primary).
- **Inputs:** the note's name.
- **Success:** the note is back.
- **Extensions:** none, nothing else happens.

## Decision graph

\`\`\`mermaid
flowchart TD
  S([A restore request])
  S -->|E1: the note exists| ok[The note is back]
\`\`\`

## Criteria

- **R1** (${state}) When the note exists it is restored (UC1, E1).
  <!-- ail -->

## Open questions

${questions}

## References

Research: skipped, a small change.
`
const records = (ids: string[]) => ['# Changes', '', ...ids.flatMap((id) => [`## ${id}`, '', 'Record.', ''])].join('\n')
const realization = `---
metadata:
  ail: "1.0"
  ail.implements.archive: ./README.md
---

# Realization: archive

## Untraced

- R1
`
const archive = (questions?: string, state?: string) => {
	put('.agents/spec/archive/README.md', spec(questions, state))
	put('.agents/spec/archive/changes.md', records(['G1', 'N1', 'A1', 'R1']))
	put('.agents/spec/archive/realization.md', realization)
}
/** Every file of the project with its content, to show that a report changed none. */
const snapshot = (dir = root): string[] =>
	readdirSync(dir).flatMap((name) => {
		const path = join(dir, name)
		if (name === '.git') return []
		return statSync(path).isDirectory() ? snapshot(path) : [`${path}\n${readFileSync(path, 'utf8')}`]
	})

beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'report-'))
	git('init', '-q')
	put('package.json', '{}')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

describe('checkReport', () => {
	it('E1, E3, E4: passes when the folder check, the trace, and the graph all pass', () => {
		archive()
		const report = checkReport(root)
		expect(report.features.map((f) => [f.feature, f.folder.failures, f.trace.failures])).toEqual([['archive', [], []]])
		expect(report.graph.failures).toEqual([])
		expect(report.result).toBe('pass')
		expect(JSON.stringify(report)).not.toMatch(/ready/i)
	})

	it('E3: fails on an open question and on an untraced criterion, naming each', () => {
		archive('- Q1: Should a note expire? Recommend: no. Unsure: no source says.')
		rmSync(join(root, '.agents/spec/archive/realization.md'))
		const [row] = checkReport(root, 'archive').features
		expect(row?.folder.failures.map((f) => f.check)).toContain('V9')
		expect(row?.trace.failures.map((f) => f.check)).toEqual(['unlisted'])
		expect(checkReport(root).result).toBe('fail')
	})

	it('E1: with a feature, checks that one alone', () => {
		archive()
		put('.agents/spec/other/README.md', '# Other\n')
		expect(checkReport(root, 'archive').features.map((f) => f.feature)).toEqual(['archive'])
		expect(checkReport(root).features.map((f) => f.feature)).toEqual(['archive', 'other'])
	})

	it('E2: refuses a name that is no feature, and names the features', () => {
		archive()
		expect(() => checkReport(root, 'archve')).toThrow('the features are archive')
	})

	it('E9: writes no file', () => {
		archive()
		const before = snapshot()
		checkReport(root)
		statusReport(root)
		expect(snapshot()).toEqual(before)
	})
})

describe('statusReport', () => {
	it('E5: a feature with no readiness record is not ready, however clean its spec', () => {
		archive()
		expect(readiness(join(root, '.agents/spec/archive')).ready).toBe(true)
		expect(statusReport(root).features[0]?.readiness).toMatchObject({ ready: false, recorded: false })
	})

	it('E11: with no readiness record, it says that and not what a run does next', () => {
		archive()
		expect(statusReport(root).features[0]?.readiness.next).toBe('no readiness record')
	})

	it('E5: ready while the recorded row stands, and not after the statements change', () => {
		archive()
		const inputs = formatInputs(hashInputs(join(root, '.agents/spec/archive'), ['README.md']))
		put(
			'.agents/spec/archive/verdicts.md',
			`# Verdicts\n\n## Readiness\n\n| Spec | Sections | Judge | Date | Commit | Inputs |\n| --- | --- | --- | --- | --- | --- |\n| README.md | all | a-judge | 2026-12-25 | abc | ${inputs} |\n`,
		)
		expect(statusReport(root, 'archive').features[0]?.readiness).toMatchObject({ ready: true, recorded: true })
		put('.agents/spec/archive/README.md', spec().replace('it is restored', 'it comes back'))
		expect(statusReport(root, 'archive').features[0]?.readiness).toMatchObject({
			ready: false,
			recorded: true,
			changed: ['README.md'],
		})
	})

	it('E6: counts the verdict rows and lists the stale ones', () => {
		archive()
		put('.agents/spec/archive/x.ts', 'export {}\n')
		const inputs = formatInputs(hashInputs(root, ['.agents/spec/archive/x.ts']))
		put(
			'.agents/spec/archive/verdicts.md',
			`# Verdicts\n\n| Criterion | Verdict | Commit | Date | Inputs |\n| --- | --- | --- | --- | --- |\n| R1 | holds | abc | 2026-12-25 | ${inputs} |\n`,
		)
		const fresh = statusReport(root, 'archive').features[0]?.verdicts
		expect(fresh).toEqual({ recorded: 1, outOfDate: [], unreadable: [] })
		put('.agents/spec/archive/x.ts', 'export const a = 1\n')
		expect(statusReport(root, 'archive').features[0]?.verdicts.outOfDate).toEqual([
			{ file: '.agents/spec/archive/verdicts.md', criterion: 'R1', verdict: 'holds' },
		])
	})

	it('E6: counts each row once, under its feature, where the features cite folders that overlap', () => {
		const feature = (folder: string, key: string, cites: string[]) => {
			put(`${folder}/README.md`, spec())
			const up = '../'.repeat(folder.split('/').length)
			const edges = cites.map(
				(c, i) => `- **R1.${i + 1}** (derived) Council -> x: [x](${up}${c}#uc1).\n  <!-- ail sdd.from: R1 -->`,
			)
			put(
				`${folder}/realization.md`,
				`---\nmetadata:\n  ail: "1.0"\n  ail.implements.${key}: ./README.md\n---\n\n# Realization: ${key}\n\n## R1\n\n${edges.join('\n')}\n`,
			)
		}
		// `a` and `b` share one spec; each also cites a spec of its own in the folder the shared one sits in.
		feature('.agents/spec', 'project-spec', ['src/x/shared.spec.md', 'src/x/a.spec.md', 'src/x/b.spec.md'])
		feature('.agents/spec/a', 'a', ['src/x/shared.spec.md', 'src/x/a.spec.md'])
		feature('.agents/spec/b', 'b', ['src/x/shared.spec.md', 'src/x/b.spec.md'])
		const record = (path: string, id: string) =>
			put(
				path,
				`# Verdicts\n\n| Criterion | Verdict | Commit | Date | Inputs |\n| --- | --- | --- | --- | --- |\n| ${id} | holds | abc | 2026-12-25 | gone.ts@000000000000 |\n`,
			)
		record('.agents/spec/verdicts.md', 'ROOT')
		record('.agents/spec/a/verdicts.md', 'OWN-A')
		for (const name of ['shared', 'a', 'b']) {
			put(`src/x/${name}.spec.md`, '# x\n')
			record(`src/x/${name}.verdicts.md`, name.toUpperCase())
		}
		record('src/uncited/c.verdicts.md', 'UNCITED')
		// Neither a fixture's record nor a nested project's is this project's.
		record('evals/files/case/src/d.verdicts.md', 'FIXTURE')
		put('packages/nested/.agents/spec/README.md', spec())
		record('packages/nested/src/e.verdicts.md', 'NESTED')

		const counted = (name?: string) =>
			statusReport(root, name).features.map((f) => [f.feature, f.verdicts.outOfDate.map((r) => r.criterion).sort()])
		expect(counted()).toEqual([
			['project-spec', ['ROOT', 'SHARED', 'UNCITED']],
			['a', ['A', 'OWN-A']],
			['b', ['B']],
		])
		expect(counted('b')).toEqual([['b', ['B']]])

		// A realization that does not parse leaves attribution unsure, so a report on another feature says so too.
		put('.agents/spec/a/realization.md', '## R1\n\n- not an edge\n')
		expect(statusReport(root, 'b').features[0]?.verdicts.unreadable.map((u) => u.check)).toEqual(['realization'])
	})

	it('E6: with no root spec, an unowned record counts under the first feature, and an ignored one nowhere', () => {
		archive()
		put('.agents/spec/other/README.md', spec())
		put('.gitignore', 'tmp/\n')
		for (const path of ['src/c.verdicts.md', 'tmp/x.verdicts.md'])
			put(
				path,
				'# Verdicts\n\n| Criterion | Verdict | Inputs |\n| --- | --- | --- |\n| C | holds | gone.ts@000000000000 |\n',
			)
		expect(statusReport(root).features.map((f) => [f.feature, f.verdicts.recorded])).toEqual([
			['archive', 1],
			['other', 0],
		])
	})

	it('E7: lists open questions apart from the assumed and kept ones', () => {
		archive(
			[
				'- Q1: Should a note expire? Recommend: no. Unsure: no source says.',
				'- Q2: Is a restore right (R1)? It is assumed.',
				'- Q3: (kept open by the Council) How long is it kept?',
			].join('\n'),
			'assumed',
		)
		const [f] = statusReport(root).features
		expect(f?.openQuestions.map((q) => q.id)).toEqual(['Q1'])
		expect(f?.assumedQuestions.map((q) => q.id)).toEqual(['Q2'])
		expect(f?.keptOpen.map((q) => q.id)).toEqual(['Q3'])
	})

	it('E8: lists the assumed statements by ID', () => {
		archive('- Q1: Is a restore right (R1)? It is assumed.', 'assumed')
		expect(statusReport(root).features[0]?.assumedStatements).toEqual(['R1'])
	})
})

describe('statusReport on a spec with statements held for a code spec', () => {
	it('E10: lists what waits for a code spec under its feature', () => {
		archive()
		put('.agents/spec/archive/for-code.md', '# For the code spec\n\n- held R2 (assumed) writes in order\n\n  more\n')
		expect(statusReport(root).features[0]?.held).toEqual(['R2 (assumed) writes in order'])
	})
})

describe('rules.mjs sdd-check and sdd-status', () => {
	const script = resolve(import.meta.dirname, '../../skills/sdd/scripts/rules.mjs')
	const run = (...args: string[]) => spawnSync(process.execPath, [script, ...args], { cwd: root, encoding: 'utf8' })

	it('E4: sdd-check exits 0 on pass and 1 on fail, and sdd-status exits 0 either way', () => {
		archive()
		expect(run('sdd-check').status).toBe(0)
		archive('- Q1: Should a note expire? Recommend: no. Unsure: no source says.')
		const failed = run('sdd-check', 'archive')
		expect(failed.status).toBe(1)
		expect(JSON.parse(failed.stdout).result).toBe('fail')
		expect(run('sdd-status').status).toBe(0)
	})

	it('E2: a name that is no feature exits 2', () => {
		archive()
		expect(run('sdd-status', 'nope').status).toBe(2)
	})
})
