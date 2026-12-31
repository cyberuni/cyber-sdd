import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { definingEdges, graphFindings, relabel } from './edge-graph.js'
import { checkFolder, type Options } from './folder-check.js'

let root: string
const put = (path: string, text: string) => {
	mkdirSync(dirname(join(root, path)), { recursive: true })
	writeFileSync(join(root, path), text)
}
const git = (...args: string[]) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const commit = (msg: string) => {
	git('add', '-A')
	git('commit', '-q', '-m', msg)
	return git('rev-parse', 'HEAD')
}
beforeEach(() => {
	root = mkdtempSync(join(tmpdir(), 'folder-check-'))
	git('init', '-q')
})
afterEach(() => rmSync(root, { recursive: true, force: true }))

const GOOD = `<!-- ail 0.1 -->

# Archive

A writer can restore a note they deleted.

## What

Writers lose notes. The archive keeps them.

## Key terms

- **K1** (decided) Note: a piece of text.
  <!-- ail -->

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
- **Extensions:**
  - **UC1.1** (assumed) the note does not exist.
    <!-- ail -->

## Decision graph

\`\`\`mermaid
flowchart TD
  S([A restore request])
  S -->|E1: the note exists| ok[The note is back]
  S -->|E2: it does not| no[The writer is told it is missing]
\`\`\`

## Criteria

- **R1** (decided) When the note exists it is restored (UC1, E1).
  <!-- ail -->
- **R2** (decided) When it does not exist the writer is told (UC1.1, E2).
  <!-- ail -->

## Open questions

None.

## References

Research: skipped, a small change.
`
/** The annotation of R2 in `GOOD`, the last one of the text. */
const R2_ANNOTATION = /(?<=\(UC1\.1, E2\)\.\n) {2}<!-- ail -->\n/
/** A record file that matches a spec (E32): one entry per statement, and one per use case with a stateful field bullet. */
const recordFor = (text: string): string => {
	const heads: string[] = []
	let uc: string | undefined
	for (const line of text.split('\n')) {
		const h = /^#{3,} \*{0,2}(UC\d+)\b/.exec(line)
		if (h) uc = h[1]
		else if (/^#{1,3} /.test(line)) uc = undefined
		const id = /^\s*- \*{0,2}([A-Z]{1,3}\d+(?:\.\d+)*(?:-[A-Z]{1,3}\d+)?)\*{0,2} \(/.exec(line)?.[1]
		if (id) heads.push(id)
		else if (uc && /^\s*- (Trigger|Entry node|Entry points|Inputs|Success|Extensions) \(/.test(line)) heads.push(uc)
	}
	return ['# Changes', '', ...[...new Set(heads)].flatMap((id) => [`## ${id}`, '', 'Record.', ''])].join('\n')
}
const spec = (over: (s: string) => string = (s) => s, path = 'archive/README.md') => {
	put(path, over(GOOD))
	put(join(dirname(path), 'changes.md'), recordFor(over(GOOD)))
	return join(root, path)
}
const run = (path: string, opts: Options = {}) => checkFolder(path, opts)
const status = (path: string, id: string, opts: Options = {}) => run(path, opts).checks.find((c) => c.id === id)
const messages = (path: string, id: string, opts: Options = {}) =>
	status(path, id, opts)?.findings.map((f) => f.message)

describe('validating a spec', () => {
	it('E1: the title, the outcome, and the sections in order', () => {
		expect(status(spec(), 'V1')?.status).toBe('pass')
		expect(
			messages(
				spec((s) => s.replace('## What\n\nWriters lose notes. The archive keeps them.\n\n', '')),
				'V1',
			),
		).toContain('missing section: What')
		expect(
			messages(
				spec((s) => s.replace('## What', '## Extra\n\n## What')),
				'V1',
			),
		).toContain('unexpected section: Extra')
		expect(
			messages(
				spec((s) =>
					s
						.replace('## Criteria', '## Open questions\n\nNone.\n\n## Criteria')
						.replace(/## Open questions\n\nNone\.\n\n## References/, '## References'),
				),
				'V1',
			)?.some((m) => m.startsWith('section out of order')),
		).toBe(true)
		expect(
			messages(
				spec((s) => s.replace('A writer can restore a note they deleted.\n\n', '')),
				'V1',
			),
		).toContain('no one-sentence outcome follows the title')
		expect(
			messages(
				spec((s) => s.replace('## Actors\n', '## Actors and goals\n')),
				'V1',
			),
		).toEqual(['unexpected section: Actors and goals'])
		expect(
			status(
				spec((s) => s.replace('## Decision graph', '## Decision graph\n\n')),
				'V1',
			)?.status,
		).toBe('pass')
	})
	it('E20: ready also requires Goals, Non-goals, and Actors of a standalone or parent spec', () => {
		const bare = (s: string) => s.replace(/## Goals[\s\S]*?(?=## Use cases)/, '')
		const p = spec(bare)
		expect(status(p, 'V1')?.status).toBe('pass')
		expect(messages(p, 'V1', { ready: true })).toEqual([
			'missing section: Goals',
			'missing section: Non-goals',
			'missing section: Actors',
		])
		const noTerms = spec((s) => s.replace(/## Key terms[\s\S]*?(?=## Goals)/, ''))
		expect(status(noTerms, 'V1', { ready: true })?.status).toBe('pass')
		expect(status(p, 'V1', { ready: true, kind: 'child' })?.findings.map((f) => f.message)).not.toContain(
			'missing section: Goals',
		)
	})
	it('E20: ready requires them of a parent that is also a child', () => {
		put('README.md', '# Root\n')
		put('archive/inner/spec.md', '# Inner\n')
		const p = spec((s) =>
			s
				.replace(/## Goals[\s\S]*?(?=## Use cases)/, '')
				.replace('## What', 'The terms of [SDD](../README.md) hold here.\n\n## What'),
		)
		expect(run(p).kind).toBe('child')
		expect(messages(p, 'V1', { ready: true })).toContain('missing section: Actors')
	})
	it('E1: a child has its title, a link to the parent, and its four sections', () => {
		put('archive/README.md', GOOD)
		const child = `# Restore

Restoring, in terms of the [parent](../README.md).

## Use cases

### **UC2** — Restore twice (A1)

- **Trigger:** t
- **Entry node:** \`S\` in the flow.
- **Entry points:** e
- **Inputs:** i
- **Success:** s
- **Extensions:** none, nothing else can happen.

## Criteria

- R3 It works (UC2).

## Open questions

None.
`
		put('archive/restore/README.md', child)
		const r = run(join(root, 'archive/restore'))
		expect(r.kind).toBe('child')
		expect(r.checks.find((c) => c.id === 'V1')?.status).toBe('pass')
		put('archive/restore/README.md', child.replace('## Open questions\n\nNone.\n', ''))
		expect(messages(join(root, 'archive/restore'), 'V1')).toContain('missing section: Open questions')
	})
	it('E2: each item starts with an ID of its prefix, and no ID labels two items', () => {
		expect(status(spec(), 'V2')?.status).toBe('pass')
		expect(
			messages(
				spec((s) => s.replace('- **N1** (decided) Not', '- Not')),
				'V2',
			)?.[0],
		).toContain('Non-goals: item does not start')
		expect(
			messages(
				spec((s) => s.replace('- **R2** (decided) When', '- **K2** (decided) When')),
				'V2',
			)?.[0],
		).toContain('Criteria')
		expect(
			messages(
				spec((s) => s.replace('- **R2** (decided) When', '- **R1** (decided) When')),
				'V2',
			)?.some((m) => m.startsWith('R1 labels two')),
		).toBe(true)
		expect(
			messages(
				spec((s) => s.replace('-->|E2: it does not|', '-->|it does not|')),
				'V2',
			)?.[0],
		).toContain('edge has no ID')
		put('archive/other/README.md', '# O\n\nSee [parent](../README.md).\n\n## Use cases\n\n### **UC1** — Dup (A1)\n')
		// R385, R399: the same ID in a child is no duplicate of the parent's, and one file labelling it twice is.
		expect(messages(join(root, 'archive'), 'V2')?.some((m) => m.includes('labels two'))).toBeFalsy()
		put(
			'archive/other/README.md',
			'# O\n\nSee [parent](../README.md).\n\n## Use cases\n\n### **UC1** — Dup (A1)\n\n### **UC1** — Dup (A1)\n',
		)
		expect(messages(join(root, 'archive/other'), 'V2')?.some((m) => m.startsWith('UC1 labels two'))).toBe(true)
	})
	it('E3: an ID removed in the history that labels an item again fails', () => {
		const path = spec()
		commit('first')
		put(
			'archive/README.md',
			GOOD.replace('- **R2** (decided) When it does not exist the writer is told (UC1.1, E2).\n  <!-- ail -->\n', ''),
		)
		commit('remove R2')
		expect(status(path, 'V3')?.status).toBe('pass')
		put('archive/README.md', GOOD.replace('the writer is told (UC1.1', 'a different thing (UC1.1'))
		expect(messages(path, 'V3')?.[0]).toContain('R2 was removed in')
	})
	it('E3: an edit that keeps the ID is not a removal, and a spec with no history reads manual', () => {
		const path = spec()
		commit('first')
		put('archive/README.md', GOOD.replace('is restored', 'comes back'))
		commit('reword')
		expect(status(path, 'V3')?.status).toBe('pass')
		const loose = mkdtempSync(join(tmpdir(), 'nogit-'))
		writeFileSync(join(loose, 'README.md'), GOOD)
		expect(checkFolder(loose).checks.find((c) => c.id === 'V3')?.status).toBe('manual')
		rmSync(loose, { recursive: true, force: true })
	})
	it('E3: dropping one of two labels of an ID that still labels an item after the commit is not a removal', () => {
		const line = '- **R2** (decided) When it does not exist the writer is told (UC1.1, E2).\n  <!-- ail -->\n'
		put('archive/README.md', GOOD.replace(line, line + line))
		const path = join(root, 'archive')
		commit('first')
		put('archive/README.md', GOOD)
		commit('drop the duplicate label')
		expect(status(path, 'V3')?.status).toBe('pass')
	})
	it('E4: a use case has its heading and labeled bullets in order, an Entry node that exists, and Extensions', () => {
		expect(status(spec(), 'V4')?.status).toBe('pass')
		expect(
			messages(
				spec((s) => s.replace('### **UC1** — Restore a note (A1)', '### **UC1** - Restore a note')),
				'V4',
			)?.[0],
		).toContain('heading is not')
		expect(
			messages(
				spec((s) => s.replace("- **Inputs:** the note's name.\n", '')),
				'V4',
			),
		).toContain('UC1: missing Inputs')
		expect(
			messages(
				spec((s) =>
					s.replace(
						"- **Inputs:** the note's name.\n- **Success:** the note is back.\n",
						"- **Success:** the note is back.\n- **Inputs:** the note's name.\n",
					),
				),
				'V4',
			)?.[0],
		).toContain('out of order')
		expect(
			messages(
				spec((s) => s.replace('- **Entry node:** `S` in the restore flowchart.\n', '')),
				'V4',
			),
		).toContain('UC1: missing Entry node')
		expect(
			messages(
				spec((s) => s.replace('`S` in', '`Z` in')),
				'V4',
			)?.[0],
		).toContain('Entry node names no node')
		expect(
			messages(
				spec((s) =>
					s.replace('- **Extensions:**\n  - **UC1.1** (assumed) the note does not exist.', '- **Extensions:** nothing'),
				),
				'V4',
			)?.[0],
		).toContain('Extensions is neither')
		expect(
			messages(
				spec((s) => s.replace('**UC1.1** (assumed) the note', '**UC2.1** (assumed) the note')),
				'V4',
			)?.[0],
		).toContain('does not start with UC1.m')
		expect(
			status(
				spec((s) =>
					s.replace(
						'- **Extensions:**\n  - **UC1.1** (assumed) the note does not exist.',
						'- **Extensions:** none, nothing else can happen.',
					),
				),
				'V4',
			)?.status,
		).toBe('pass')
		const noGraph = (s: string) =>
			s
				.replace(/## Decision graph[\s\S]*?(?=## Criteria)/, '')
				.replace('- **Entry node:** `S` in the restore flowchart.\n', '')
				.replace(', E1', '')
				.replace(', E2', '')
		expect(status(spec(noGraph), 'V4')?.status).toBe('pass')
	})
	it('E4: an extension written in the bold form passes check 4, and a bold one of another use case fails', () => {
		const bold = (s: string) => s.replace('  - **UC1.1** (assumed)', '  - **UC1.1** (assumed)')
		expect(status(spec(bold), 'V4')?.status).toBe('pass')
		expect(
			messages(
				spec((s) => bold(s).replace('**UC1.1**', '**UC2.1**')),
				'V4',
			)?.[0],
		).toContain('does not start with UC1.m')
	})
	it('E5: a criterion cites a use case and edges that exist, and each outcome is reached by a cited edge', () => {
		expect(status(spec(), 'V5')?.status).toBe('pass')
		expect(
			messages(
				spec((s) => s.replace('(UC1, E1)', '(E1)')),
				'V5',
			)?.[0],
		).toContain('cites no use case')
		expect(
			messages(
				spec((s) => s.replace('(UC1, E1)', '(UC7, E1)')),
				'V5',
			)?.[0],
		).toContain('UC7, which does not exist')
		expect(
			messages(
				spec((s) => s.replace('(UC1, E1)', '(UC1, E9)')),
				'V5',
			)?.some((m) => m.includes('E9, which is not in the Decision graph')),
		).toBe(true)
		expect(
			messages(
				spec((s) => s.replace('(UC1.1, E2)', '(UC1.1)')),
				'V5',
			),
		).toContain('outcome node no is reached by no edge a criterion cites')
		expect(
			status(
				spec((s) => s.replace('(UC1, E1)', '(UC*, E1)')),
				'V5',
			)?.status,
		).toBe('pass')
		put(
			'archive/kid/README.md',
			'# K\n\n[parent](../README.md)\n\n## Use cases\n\n### **UC5** — K (A1)\n\n## Criteria\n\n- R9 x (UC*).\n\n## Open questions\n',
		)
		expect(messages(join(root, 'archive/kid'), 'V5')?.[0]).toContain('UC* is valid only in a parent')
		put('archive/README.md', GOOD.replace('(UC1, E1)', '(UC5, E1)'))
		expect(status(join(root, 'archive'), 'V5')?.status).toBe('pass')
		put('empty/README.md', '# E\n\nOne.\n\n## Criteria\n\n- R1 x (UC*).\n')
		expect(messages(join(root, 'empty'), 'V5')?.[0]).toContain('UC* stands for no use case')
	})
	it('E6: TBD, TODO, and not yet built fail, any case', () => {
		expect(status(spec(), 'V6')?.status).toBe('pass')
		expect(
			messages(
				spec((s) => `${s}\ntodo later\nit is Not Yet Built\n`),
				'V6',
			),
		).toHaveLength(2)
	})
	it('E6: a banned word in backticks is an example, and a bare one beside it still fails', () => {
		const v6 = (line: string) =>
			messages(
				spec((s) => `${s}\n${line}\n`),
				'V6',
			)
		expect(v6('`TBD`, ``a ` TODO``, and `not yet built` are words the check reads')).toEqual([])
		expect(v6('`TODO` is a word, and the date is TBD')).toHaveLength(1)
	})
	it('E7: checks 7 and 8 are manual', () => {
		const p = spec()
		expect(status(p, 'V7')?.status).toBe('manual')
		expect(status(p, 'V8')?.status).toBe('manual')
	})
	it('E8: with --ready, an open question or an open node fails', () => {
		expect(status(spec(), 'V9', { ready: true })?.status).toBe('pass')
		expect(
			messages(
				spec((s) => s.replace('None.\n\n## References', '- Q1 Which format?\n\n## References')),
				'V9',
				{ ready: true },
			)?.[0],
		).toContain('open question')
		expect(
			messages(
				spec((s) => s.replace('ok[The note is back]', 'ok[open: the note is back?]')),
				'V9',
				{ ready: true },
			)?.[0],
		).toContain('marked open')
	})
	it('E9: a review since a revision that adds or removes an N, A, or UC line fails', () => {
		const p = spec()
		const base = commit('base')
		put('archive/README.md', GOOD.replace('Not a backup tool.', 'Not a backup nor a sync tool.'))
		expect(messages(p, 'V10', { reviewSince: base })?.length).toBe(2)
		put('archive/README.md', GOOD.replace('the note is back.', 'the note returns.'))
		expect(status(p, 'V10', { reviewSince: base })?.status).toBe('pass')
	})
	it('E10: a split commit may add only titles, links to the parent, and table rows', () => {
		put('archive/README.md', `${GOOD}\nline a\nline b\n`)
		commit('before')
		put('archive/README.md', GOOD)
		put('archive/child/README.md', '# Child\n\nline a\nline b\n[the parent](../README.md)\n')
		put('archive/README.md', `${GOOD}\n| Child | Outcome |\n`)
		const ok = commit('split')
		expect(status(join(root, 'archive'), 'V11', { split: ok })?.status).toBe('pass')
		put('archive/README.md', `${GOOD}\n| Child | Outcome |\nA reworded line.\n`)
		const bad = commit('rewording split')
		expect(messages(join(root, 'archive'), 'V11', { split: bad })).toEqual(['A reworded line.'])
	})
	it('E10: what the commands write for a split, its record entries, new IDs, keys, annotations, and outcomes, passes', () => {
		const uc = (n: number) => `### **UC${n}** — Restore (A1)\n<!-- ail sdd.from: A${n} -->\n\n(approved)`
		const good = GOOD.replace('<!-- ail 0.1 -->\n', '---\nmetadata:\n  ail: "0.1"\n---\n')
		put('archive/README.md', `${good}\n${uc(2)}\n\n### UC2\n`)
		commit('before')
		put('archive/README.md', good.replace('  ail: "0.1"\n', '  ail: "0.1"\n  ail.imports.kid: ./kid/spec.md\n'))
		put('archive/kid/spec.md', `# Kid\n\n(approved) The kid is served.\n\n${uc(1)}\n\n### UC1\n`)
		put('archive/kid/changes.md', '# Changes\n\n## UC1\n\nMoved through the command.\n')
		const c = commit('split by command')
		expect(messages(join(root, 'archive'), 'V11', { split: c })).toEqual([])
	})
	it('E11: with --tests, a .feature file fails and a criterion no test names reads manual', () => {
		const p = spec()
		put('tests/a.test.ts', "it('R1 restores', () => {})")
		expect(status(p, 'V12', { tests: [join(root, 'tests')] })).toMatchObject({ status: 'manual' })
		expect(messages(p, 'V12', { tests: [join(root, 'tests')] })).toEqual(['R2 is named by no test'])
		put('tests/b.test.ts', "it('R2 tells', () => {})")
		expect(status(p, 'V12', { tests: [join(root, 'tests')] })?.status).toBe('pass')
		put('archive/restore.feature', 'Feature: x')
		expect(status(p, 'V12', { tests: [join(root, 'tests')] })?.status).toBe('fail')
	})
	it('E12: a child folder named for a delivery or layer fails', () => {
		const p = spec()
		expect(status(p, 'V13')?.status).toBe('pass')
		mkdirSync(join(root, 'archive/cli'))
		mkdirSync(join(root, 'archive/restore'))
		expect(messages(p, 'V13')).toEqual(['child folder cli is named for a delivery or layer'])
	})
	it('E13: with --ready, References hold a research link or a skipped line with a reason', () => {
		expect(status(spec(), 'V14', { ready: true })?.status).toBe('pass')
		expect(
			status(
				spec((s) =>
					s.replace('Research: skipped, a small change.', 'See [the research](../.research/archive/conclusion.md).'),
				),
				'V14',
				{ ready: true },
			)?.status,
		).toBe('pass')
		expect(
			status(
				spec((s) => s.replace('Research: skipped, a small change.', 'Research: skipped,')),
				'V14',
				{ ready: true },
			)?.status,
		).toBe('fail')
		expect(
			status(
				spec((s) => s.replace('Research: skipped, a small change.', '[a link](x.md)')),
				'V14',
				{ ready: true },
			)?.status,
		).toBe('fail')
	})
	it('E14: a check whose condition was not given is na, not pass', () => {
		const p = spec()
		commit('first')
		const r = run(p)
		for (const id of ['V9', 'V10', 'V11', 'V12', 'V14']) expect(r.checks.find((c) => c.id === id)?.status).toBe('na')
		expect(r.summary).toEqual({ pass: 9, fail: 0, manual: 2, na: 5 })
	})
	it('E15: a spec is a child when --kind says so or it links its parent, and --kind wins', () => {
		const p = spec()
		expect(run(p).kind).toBe('standalone')
		expect(run(p, { kind: 'child' }).kind).toBe('child')
		put('archive/kid/README.md', '# K\n\n[parent](../README.md)\n')
		expect(run(join(root, 'archive/kid')).kind).toBe('child')
		expect(run(join(root, 'archive/kid'), { kind: 'standalone' }).kind).toBe('standalone')
	})
	it('E16: the command prints JSON and exits 1 when a check fails, 0 when none does', () => {
		const script = resolve(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const cli = (...args: string[]) => spawnSync(process.execPath, [script, 'check', ...args], { encoding: 'utf8' })
		spec()
		commit('held')
		const good = cli(spec())
		expect(good.status).toBe(0)
		expect(JSON.parse(good.stdout).ok).toBe(true)
		const bad = cli(spec((s) => `${s}\nTODO\n`))
		expect(bad.status).toBe(1)
		expect(JSON.parse(bad.stdout).checks.find((c: { id: string }) => c.id === 'V6').status).toBe('fail')
		expect(cli(join(root, 'nowhere')).status).toBe(2)
	})
	it('E42: the command says that a passing spec is not judged yet, and says nothing of it for a code spec', () => {
		const script = resolve(import.meta.dirname, '../../skills/spec-controller/scripts/rules.mjs')
		const cli = (path: string) =>
			JSON.parse(spawnSync(process.execPath, [script, 'check', path], { encoding: 'utf8' }).stdout)
		spec()
		commit('held')
		expect(cli(spec()).next).toMatch(
			/Recommend:.*Unsure:.*not ready.*Ready call.*cold spec judge.*record ready.*A Write does not check it/,
		)
		put('src/a.spec.md', '# A\n')
		expect(cli(join(root, 'src/a.spec.md'))).not.toHaveProperty('next')
	})
	it('E17: a link is a research artifact when its text or target says research', () => {
		expect(
			status(
				spec((s) => s.replace('Research: skipped, a small change.', '[prior art](../research/x.md)')),
				'V14',
				{ ready: true },
			)?.status,
		).toBe('pass')
		expect(
			status(
				spec((s) => s.replace('Research: skipped, a small change.', '[Research notes](x.md)')),
				'V14',
				{ ready: true },
			)?.status,
		).toBe('pass')
	})
	it('E18: a node is open when the word open is in its label', () => {
		expect(
			messages(
				spec((s) => s.replace('no[The writer is told it is missing]', 'no[An open point]')),
				'V9',
				{ ready: true },
			)?.[0],
		).toBe('node no is marked open')
		expect(
			status(
				spec((s) => s.replace('no[The writer is told it is missing]', 'no[Reopened]')),
				'V9',
				{ ready: true },
			)?.status,
		).toBe('pass')
	})
	it('E19: an Entry node names a node by a backticked ID or by its label', () => {
		expect(
			status(
				spec((s) => s.replace('`S` in the restore flowchart', 'a restore request')),
				'V4',
			)?.status,
		).toBe('pass')
		expect(
			messages(
				spec((s) => s.replace('`S` in the restore flowchart', 'somewhere')),
				'V4',
			)?.[0],
		).toContain('names no node')
	})
})

const HOUSE = `<!-- ail 0.1 -->

# Archive

A writer can restore a note they deleted.

## What

Writers lose notes. The archive keeps them.

## Key terms

- **K1** (decided) Note: a piece of text.
  <!-- ail -->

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

- Trigger (decided) the writer asks for a note back.
  <!-- ail sdd.decided-by: Council 2026-12-09 -->
- Entry points (assumed) the restore command (primary).
  <!-- ail -->
- Inputs (assumed) the note's name.
  <!-- ail -->
- Success (decided) the note is back.
  <!-- ail -->
- Extensions: none yet.

## Criteria

### UC*

- **R1** (decided) nothing is lost.
  <!-- ail -->

### The use cases

#### UC1

- **R2** (decided) when the note exists it is restored.
  <!-- ail -->

## Open questions

- None open.
- Q1, Q2, and Q3 moved to the parent.

## References

Research: skipped, a small change.
`

describe('validating the order and items of a spec', () => {
	const house = (over: (s: string) => string = (s) => s) => {
		put('archive/README.md', over(HOUSE))
		put('archive/changes.md', recordFor(over(HOUSE)))
		return join(root, 'archive/README.md')
	}
	it('E20: the sections in order pass check 1, and its Goals and Actors items carry their IDs', () => {
		const r = run(house(), { ready: true })
		expect(r.checks.find((c) => c.id === 'V1')?.status).toBe('pass')
		expect(r.checks.find((c) => c.id === 'V2')?.status).toBe('pass')
		expect(
			messages(
				house((s) => s.replace('## Goals', '## Extra\n\n## Goals')),
				'V1',
			),
		).toContain('unexpected section: Extra')
		expect(
			messages(
				house((s) => s.replace('- **G1** (decided)', '- (decided)')),
				'V2',
			)?.[0],
		).toContain('Goals')
	})
	it('E21: an Open questions item that says none is open is no open question and needs no ID', () => {
		expect(status(house(), 'V9', { ready: true })?.status).toBe('pass')
		expect(status(house(), 'V2')?.status).toBe('pass')
	})
	it('E22: an item listing question IDs held elsewhere labels none and is no open question', () => {
		put(
			'archive/kid/README.md',
			'# K\n\n[parent](../README.md)\n\n## Use cases\n\n## Criteria\n\n## Open questions\n\n- Q1: Which?\n',
		)
		expect(messages(join(root, 'archive/kid'), 'V2')?.some((m) => m.startsWith('Q1 labels two'))).toBeFalsy()
		expect(status(house(), 'V9', { ready: true })?.status).toBe('pass')
	})
	it('E23: an open question marked kept open is not counted, and one not marked is', () => {
		const kept = house((s) => s.replace('- None open.', '- Q4: (kept open by the Council, O362) Is it right?'))
		expect(status(kept, 'V9', { ready: true })?.status).toBe('pass')
		const open = house((s) => s.replace('- None open.', '- Q4: (revised by an agent) Is it right?'))
		expect(messages(open, 'V9', { ready: true })?.[0]).toContain('open question: Q4')
	})
	it('E27: an open question that only asks to confirm an assumed statement is not counted', () => {
		const assumed = house((s) => s.replace('- None open.', '- Q4: Is the limit of two right (R1)? It is\n  assumed.'))
		expect(status(assumed, 'V9', { ready: true })?.status).toBe('pass')
		expect(status(assumed, 'V9', { ready: true })?.note).toContain('assumed statement, not counted: Q4')
		const open = house((s) => s.replace('- None open.', '- Q4: Is it assumed that the limit is right?'))
		expect(status(open, 'V9', { ready: true })?.status).toBe('fail')
	})
	it('E28: a Causes section between Criteria and Open questions passes check 1, and its items carry W IDs', () => {
		const withCauses = (item: string) => (s: string) =>
			s.replace('## Open questions', `## Causes\n\n${item}\n\n## Open questions`)
		const ok = house(
			withCauses(
				'- **W1** (tentative) the cache is stale.\n  <!-- ail sdd.from: R1; sdd.decided-by: Council 2026-12-10 -->',
			),
		)
		expect(status(ok, 'V1')?.status).toBe('pass')
		expect(status(ok, 'V2')?.status).toBe('pass')
		expect(status(house(), 'V1')?.status).toBe('pass')
		expect(
			messages(house(withCauses('- **R9** (tentative) the cache is stale.\n  <!-- ail -->')), 'V2')?.[0],
		).toContain('Causes')
		const late = house((s) =>
			s.replace('## References', '## References\n\n## Causes\n\n- **W1** (tentative) x.\n  <!-- ail -->'),
		)
		expect(messages(late, 'V1')?.join('\n')).toMatch(/Causes/)
	})
	it('E24: the house form of a use case passes check 4, and a missing or misordered one fails', () => {
		expect(status(house(), 'V4')?.status).toBe('pass')
		expect(
			messages(
				house((s) => s.replace(/- Inputs \(.*\n/, '')),
				'V4',
			),
		).toContain('UC1: missing Inputs')
		expect(
			messages(
				house((s) => s.replace('- Extensions: none yet.', '- Extensions: maybe')),
				'V4',
			)?.[0],
		).toContain('Extensions is neither')
	})
	it('E24: a use case heading that carries a state passes check 4, and one with no title or actors fails', () => {
		const headed = (heading: string) =>
			spec((s) => s.replace('### **UC1** — Restore a note (A1)', `${heading}\n<!-- ail -->\n\n(decided)`))
		expect(status(headed('### **UC1** — Restore a note (A1)'), 'V4')?.status).toBe('pass')
		expect(status(headed('### **UC1** Restore a note (A1)'), 'V4')?.status).toBe('fail')
		expect(status(headed('### **UC1** — Restore a note'), 'V4')?.status).toBe('fail')
		// E31: a heading that holds its state is the old form
		const old = headed('### **UC1** (decided) — Restore a note (A1)')
		expect(status(old, 'V4')?.status).toBe('fail')
		expect(messages(old, 'V4')?.join(' ')).toContain('move it to its own line under the heading')
	})
	it('E24: a use case heading with its bold ID passes check 4 with no id in its annotation, and the bare group heading under Criteria is a citation (E4, E5)', () => {
		const headed = (heading: string) =>
			spec((s) => s.replace('### **UC1** — Restore a note (A1)', `${heading}\n<!-- ail -->\n\n(decided)`))
		expect(status(headed('### **UC1** — Restore a note (A1)'), 'V4')?.status).toBe('pass')
		expect(status(headed('### **UC1** — Restore a note'), 'V4')?.status).toBe('fail')
		expect(messages(headed('### **UC1** — Restore a note (A1)'), 'V5')).toEqual([])
		const grouped = spec((s) =>
			s
				.replace('### **UC1** — Restore a note (A1)', '### **UC1** — Restore a note (A1)\n<!-- ail -->\n\n(decided)')
				.replace('## Criteria\n', '## Criteria\n\n### UC1\n'),
		)
		expect(messages(grouped, 'V5')).toEqual([])
		expect(messages(grouped, 'V2')?.filter((m) => m.includes('labels'))).toEqual([])
	})
	it('E40: a use case or an edge cited in the annotation counts as the criterion citing it, and other items do not', () => {
		const cite = (list: string, text = '') =>
			spec((s) =>
				s.replace('it is restored (UC1, E1).\n  <!-- ail -->', `it is restored${text}.\n  <!-- ail ${list} -->`),
			)
		for (const list of [
			'sdd.from: UC1, E1',
			'sdd.serves: UC1; sdd.from: E1',
			'sdd.from: notes#UC1.1, E1',
			'sdd.from: notes#{R3, UC1}, E1',
			'sdd.from: UC1..UC3, E1',
		])
			expect(messages(cite(list), 'V5'), list).toEqual([])
		expect(messages(cite('sdd.from: G1, E1'), 'V5')).toEqual(['R1 cites no use case'])
		// A criterion that is no statement line is read by its text alone.
		const old = (cited: string) =>
			spec((s) =>
				s.replace(
					'- **R1** (decided) When the note exists it is restored (UC1, E1).',
					`- R1: when the note exists it is restored${cited}.`,
				),
			)
		expect(messages(old(' (UC1, E1)'), 'V5')).toEqual([])
		expect(messages(old(' (E1)'), 'V5')).toEqual(['R1 cites no use case'])
		// An edge of another spec's graph is no edge of this one.
		expect(messages(cite('sdd.from: UC1, notes#E1'), 'V5')?.[0]).toContain('is reached by no edge a criterion cites')
	})
	it('E5: a derived criterion that names no use case is kept while an open question names its ID', () => {
		const held = (state: string, question: string) =>
			spec((s) =>
				s
					.replace('- **R1** (decided) When', `- **R1** (${state}) When`)
					.replace('it is restored (UC1, E1).\n  <!-- ail -->', 'it is restored.\n  <!-- ail sdd.from: G1, E1 -->')
					.replace('## Open questions\n', `## Open questions\n\n${question}\n`),
			)
		const asks = '- **Q1** Who needs R1? Recommend: keep it. Unsure: no goal pays for it.'
		expect(messages(held('derived', asks), 'V5')).toEqual([])
		for (const question of ['', asks.replace('R1', 'R10'), asks.replace('R1', 'R1.1'), asks.replace('R1', 'a#R1')])
			expect(messages(held('derived', question), 'V5'), question).toEqual(['R1 cites no use case'])
		expect(messages(held('decided', asks), 'V5')).toEqual(['R1 cites no use case'])
	})
	it('E41: text in backticks cites nothing, and a citation outside them still counts', () => {
		const text = (to: string) =>
			messages(
				spec((s) => s.replace('it is restored (UC1, E1).', to)),
				'V5',
			)
		expect(text('it is restored; `R5`, `UC3.2`, ``a ` UC9``, and `E7` are IDs (UC1, E1).')).toEqual([])
		expect(text('`UC3.2` is restored (UC1, UC2.9, E1).')).toEqual(['R1 cites UC2.9, which does not exist'])
		expect(text('it is restored (`UC1`, E1).')).toEqual(['R1 cites no use case'])
		// A backtick with no partner opens no span.
		expect(text('a ` mark is restored (UC9, E1).')).toEqual(['R1 cites UC9, which does not exist'])
	})
	it('E25: a criterion under a use case heading, or a UC* heading in a parent, cites it', () => {
		expect(status(house(), 'V5')?.status).toBe('pass')
		expect(
			messages(
				house((s) => s.replace('#### UC1', '#### Other')),
				'V5',
			),
		).toContain('R2 cites no use case')
		expect(
			messages(
				house((s) => s.replace('#### UC1', '#### UC7')),
				'V5',
			),
		).toContain('R2 cites UC7, which does not exist')
	})
	it('E26: an actor repeated in a child under the same ID is not one ID labelling two items', () => {
		house()
		put(
			'archive/kid/README.md',
			"# K\n\n[parent](../README.md)\n\n## Actors\n\n- **A1** (decided) the writer, the same as the parent's.\n\n## Use cases\n\n## Criteria\n\n## Open questions\n\n- None open.\n",
		)
		expect(messages(join(root, 'archive'), 'V2')?.some((m) => m.startsWith('A1 labels two'))).toBeFalsy()
	})
})

describe('statements, their annotations, and the record file (project-spec#R199, project-spec#R292)', () => {
	it('E29: an annotation line is not an item, and no ID is counted from it', () => {
		const p = spec((s) => s.replace(R2_ANNOTATION, '  <!-- ail sdd.from: R1, K1, N1; sdd.serves: R1 -->\n'))
		expect(status(p, 'V2')?.status).toBe('pass')
		expect(messages(p, 'V2')).toEqual([])
	})
	it('E34: an item through a key the file declares, and a path from the folder of the file, resolve (spec-integrity#R341, spec-integrity#R435, spec-integrity#R445)', () => {
		spec()
		put('package.json', '{}\n')
		put('src/x.spec.md', '<!-- ail 0.1 -->\n\n# X\n\n- **E1** (derived) x.\n  <!-- ail -->\n')
		const kid = (cites: string) =>
			spec(
				(s) =>
					`---\nmetadata:\n  ail: "0.1"\n  ail.imports.spec: ../README.md\n---\n${s.replace(R2_ANNOTATION, `  <!-- ail sdd.from: ${cites} -->\n`)}`,
				'archive/kid/README.md',
			)
		const ok = kid('spec#R1, ../../src/x.spec.md#E1, spec#{R2}')
		expect(messages(ok, 'V2')).toEqual([])
		expect(status(ok, 'V2')?.status).toBe('pass')
		expect(messages(kid('other#R1'), 'V2')?.[0]).toContain('other is no key')
		expect(messages(kid('../../src/x.spec.md#E9'), 'V2')?.[0]).toContain('E9 is no item')
	})
	it('E35: a sdd.decided-by item resolves through a declared key, and one that does not fails check 2 with the reason (spec-integrity#R508)', () => {
		spec()
		put('package.json', '{}\n')
		put('dossier/evidence.md', '---\nmetadata:\n  ail: "0.1"\n---\n\n- **D8** a decision\n')
		const kid = (
			cites: string,
			records = '  ail.imports.research: ../../dossier/evidence.md\n  ail.imports.repo: https://github.com/o/r\n',
		) =>
			spec(
				(s) =>
					`---\nmetadata:\n  ail: "0.1"\n  ail.imports.spec: ../README.md\n${records}---\n${s.replace(R2_ANNOTATION, `  <!-- ail sdd.decided-by: ${cites} -->\n`)}`,
				'archive/kid/README.md',
			)
		const good = kid('research#D8, repo#12 {Q1, O2}, repo#289 F54, Council 2026-12-19 Q3')
		expect(messages(good, 'V2')).toEqual([])
		expect(status(good, 'V2')?.status).toBe('pass')
		const bare = messages(kid('D8'), 'V2')
		expect(bare).toHaveLength(1)
		expect(bare?.[0]).toMatch(/^R2: the sdd\.decided-by item "D8" is not valid: /)
		expect(messages(kid('spec#R1, repo!12 Q1'), 'V2')).toEqual([])
		const none = messages(kid('nokey#R1'), 'V2')
		expect(none?.[0]).toContain('the sdd.decided-by item "nokey#R1" is not valid')
		expect(none?.[0]).toContain('no key')
		expect(messages(kid('research'), 'V2')?.[0]).toContain('"research" is not valid')
		expect(messages(kid('research#D9'), 'V2')?.[0]).toContain('"research#D9" is not valid')
		expect(status(kid('research#D8', ''), 'V2')?.status).toBe('fail')
	})
	it('E30: a statement the form refuses is a finding of check 2 with the form reason', () => {
		const old = spec((s) =>
			s.replace(
				'- **R1** (decided) When the note exists it is restored (UC1, E1).\n  <!-- ail -->',
				'- **R1** (decided, Q1) When the note exists it is restored (UC1, E1).',
			),
		)
		expect(messages(old, 'V2')?.some((m) => m.includes('write the line as `'))).toBe(true)
		const bare = spec((s) => s.replace(R2_ANNOTATION, ''))
		expect(messages(bare, 'V2')?.some((m) => m.startsWith('R2: R2 has no ail annotation'))).toBe(true)
		const noOptIn = spec((s) => s.replace('<!-- ail 0.1 -->\n\n', ''))
		expect(messages(noOptIn, 'V2')?.some((m) => m.includes('<!-- ail 0.1 -->'))).toBe(true)
		const keyless = spec((s) => `---\nimplements: x\n---\n${s}`)
		expect(messages(keyless, 'V2')?.some((m) => m.includes('metadata.ail: "0.1"'))).toBe(true)
		const keyed = spec(
			(s) => `---\nimplements: x\nmetadata:\n  ail: "0.1"\n---\n${s.replace('<!-- ail 0.1 -->\n\n', '')}`,
		)
		expect(messages(keyed, 'V2')?.some((m) => m.includes('opt-in') || m.includes('metadata.ail'))).toBeFalsy()
	})
	it('E31: a record file is not part of the spec: no ID is counted from its headings', () => {
		const p = spec()
		put(
			'archive/kid/README.md',
			'# K\n\n[parent](../README.md)\n\n## Use cases\n\n## Criteria\n\n## Open questions\n\nNone.\n',
		)
		put('archive/kid/changes.md', '# Changes\n\n## R1\n\nRecord.\n')
		expect(messages(p, 'V2')?.some((m) => m.includes('labels two'))).toBe(false)
		expect(status(p, 'V1')?.status).toBe('pass')
	})
	it('E32: a statement with no entry, an entry naming no statement, and a heading twice each fail check 2', () => {
		const p = spec()
		expect(status(p, 'V2')?.status).toBe('pass')
		put(
			'archive/changes.md',
			recordFor(GOOD).replace('## R2\n\nRecord.\n', '') + '\n## R9\n\nGone.\n\n## R1\n\nTwice.\n',
		)
		expect(messages(p, 'V2')).toEqual([
			'R9: the entry in changes.md names no statement of the spec',
			'R1: the heading appears twice in changes.md',
			'R2 has no entry in changes.md',
		])
	})
	it('E32: changes.md holds the entries of realization.md too, and a spec with no statement needs no record', () => {
		const p = spec()
		put(
			'archive/realization.md',
			'---\nmetadata:\n  ail.implements.spec: ./README.md\n---\n# R\n\n## R1\n\n- **R1.1** (derived) a -> b: [b](b.md).\n  <!-- ail sdd.from: a.ts -->\n',
		)
		expect(messages(p, 'V2')).toEqual(['R1.1 has no entry in changes.md'])
		put('empty/README.md', '# E\n\nOne.\n\n## Criteria\n\nNone.\n')
		expect(messages(join(root, 'empty'), 'V2')).toEqual([])
	})
	it('E32: a use case with a stateful field bullet needs its UC entry; one with none, or gone, must not have one', () => {
		const withField = (s: string) =>
			s.replace(
				'- **Trigger:** the writer asks for a note back.',
				'- Trigger (decided) the writer asks for a note back.\n  <!-- ail -->',
			)
		const p = spec(withField)
		expect(status(p, 'V2')?.status).toBe('pass')
		put('archive/changes.md', recordFor(GOOD))
		expect(messages(p, 'V2')).toEqual(['UC1 has field bullets with a state and no entry in changes.md'])
		spec()
		put('archive/changes.md', `${recordFor(GOOD)}\n## UC1\n\nRecord.\n\n## UC7\n\nRecord.\n`)
		expect(messages(p, 'V2')).toEqual([
			'UC1: the entry in changes.md names no use case of the spec with a field bullet or a heading that carries a state',
			'UC7: the entry in changes.md names no use case of the spec with a field bullet or a heading that carries a state',
		])
	})
	it('E32: a use case heading that carries a state needs its UC entry, and the finding says it is the heading', () => {
		const p = spec((s) =>
			s.replace('### **UC1** — Restore a note (A1)', '### **UC1** — Restore a note (A1)\n<!-- ail -->\n\n(decided)'),
		)
		put('archive/changes.md', recordFor(GOOD))
		expect(messages(p, 'V2')).toEqual(['UC1 has a heading with a state and no entry in changes.md'])
		put('archive/changes.md', `${recordFor(GOOD)}\n## UC1\n\nRecord.\n`)
		expect(messages(p, 'V2')).toEqual([])
	})
	it('E32: a line with a state and no ID needs its Section entry, and a Section entry names a heading above such a line', () => {
		const p = spec((s) => s.replace('# Archive', '# Archive\n\n(approved) An outcome line.\n  <!-- ail -->'))
		expect(messages(p, 'V2')).toEqual(['Section: Archive: a line with a state and no ID has no entry in changes.md'])
		put('archive/changes.md', `${recordFor(GOOD)}\n## Section: Archive\n\nRecord.\n`)
		expect(messages(p, 'V2')).toEqual([])
		put('archive/changes.md', `${recordFor(GOOD)}\n## Section: Archive\n\nRecord.\n\n## Section: Gone\n\nRecord.\n`)
		expect(messages(p, 'V2')).toEqual([
			'Section: Gone: the entry in changes.md names no heading of the spec above a line with a state and no ID',
		])
	})
	it('E33: every item of sdd.from and sdd.serves resolves, and one that does not fails check 2 naming the item (project-spec#R295)', () => {
		put('package.json', '{}\n')
		put('src/a.ts', 'export const a = 1\n')
		const ok = spec((s) =>
			s.replace(
				R2_ANNOTATION,
				'  <!-- ail sdd.from: R1, ../src/a.ts, https://example.com/a, deadbeef1; sdd.serves: R1 -->\n',
			),
		)
		expect(messages(ok, 'V2')).toEqual([])
		const bad = spec((s) => s.replace(R2_ANNOTATION, '  <!-- ail sdd.from: R77, src/missing.ts, Q1, not a thing -->\n'))
		expect(messages(bad, 'V2')).toEqual([
			'R2: the item "R77" does not resolve: R77 is no item of the citing file',
			'R2: the item "src/missing.ts" does not resolve: src/missing.ts is no file',
			'R2: the item "Q1" does not resolve: Q1 is a decision, which sdd.decided-by holds and sdd.from does not take (R502)',
			'R2: the item "not a thing" does not resolve: not a thing is no form a sdd.from item takes',
		])
	})
	it('E32: a code spec runs only the record check, against its <name>.changes.md', () => {
		put('src/a.spec.md', '<!-- ail 0.1 -->\n\n# A\n\n- **E1** (derived) a thing.\n  <!-- ail sdd.from: a.ts -->\n')
		const r = run(join(root, 'src/a.spec.md'))
		expect(r.checks.map((c) => [c.id, c.status])).toEqual([['V2', 'fail']])
		expect(r.checks[0]?.findings.map((f) => f.message)).toEqual(['E1 has no entry in a.changes.md'])
		put('src/a.changes.md', '# Changes\n\n## E1\n\nRecord.\n')
		expect(run(join(root, 'src/a.spec.md')).ok).toBe(true)
	})
	it('E36: a record that breaks a rule is a finding of check 2 with its kind and line, and a code spec is checked too (spec-integrity#R446, spec-integrity#R503, spec-integrity#R504, spec-integrity#R507, spec-integrity#R509)', () => {
		spec()
		put('package.json', '{}\n')
		const kid = (records: string) =>
			spec((s) => `---\nmetadata:\n  ail: "0.1"\n${records}---\n${s}`, 'archive/kid/README.md')
		const bad = run(kid('  ail.implements.Bad_Key: ../README.md\n'))
		expect(bad.checks.find((c) => c.id === 'V2')?.findings).toEqual([
			expect.objectContaining({ kind: 'record', line: 4, message: expect.stringContaining('R446') }),
		])
		const parent = run(kid('  ail.implements.spec: ../README.md\n'))
		expect(parent.checks.find((c) => c.id === 'V2')?.findings[0]?.message).toContain('R509')
		expect(status(kid('  ail.imports.spec: ../README.md\n'), 'V2')?.status).toBe('pass')
		expect(messages(kid('sources:\n  spec: ../README.md\n'), 'V2')?.[0]).toContain('`ail.imports.spec: ../README.md`')
		put('src/f.spec.md', '---\nmetadata:\n  ail: "0.1"\n  ail.imports.gone: ./missing.md\n---\n\n# F\n')
		const fn = run(join(root, 'src/f.spec.md'))
		expect(fn.ok).toBe(false)
		expect(fn.checks[0]?.findings[0]).toMatchObject({ kind: 'record', line: 4 })
	})
	it('E37: a statement that cites itself or repeats an item fails check 2, told apart from an invalid reference', () => {
		put('package.json', '{}\n')
		const cite = (list: string) =>
			messages(
				spec((s) => s.replace(R2_ANNOTATION, `  <!-- ail sdd.from: ${list} -->\n`), '.agents/spec/archive/README.md'),
				'V2',
			) ?? []
		expect(cite('R2')[0]).toContain('R2 cites itself')
		expect(cite('R1, R1')[0]).toContain('holds a duplicate')
		expect(cite('R1, R1..R2')).toEqual(expect.arrayContaining([expect.stringContaining('cites itself')]))
		expect(cite('R7')[0]).toContain('does not resolve')
		expect(cite('./nope.md')[0]).toContain('does not resolve')
		expect(cite('R1')).toEqual([])
	})
	it('E38: a spec at any depth is a child by its link and a parent by its children, and may cite UC* only as a parent', () => {
		spec()
		const withUc = (s: string) => s.replace('(UC1, E1)', '(UC*, E1)')
		const nested = (path: string, over: (s: string) => string = (s) => s) => {
			put(path, over(GOOD).replace('# Archive', '# Archive\n\nSee [parent](../README.md).'))
			put(join(dirname(path), 'changes.md'), recordFor(over(GOOD)))
			return join(root, path)
		}
		const mid = nested('archive/mid/README.md', withUc)
		expect(messages(mid, 'V2')).toEqual([])
		expect(messages(mid, 'V5')?.some((m) => m.includes('UC* is valid only in a parent'))).toBe(true)
		nested('archive/mid/deep/README.md')
		expect(messages(mid, 'V5')?.some((m) => m.includes('UC* is valid only in a parent'))).toBeFalsy()
		expect(status(join(root, 'archive/mid/deep/README.md'), 'V2')?.status).toBe('pass')
	})
	it('E39: with a registry check 2 reports a citation of a removed statement as a removed reference, and a registry that cannot be read as a registry failure', () => {
		put('package.json', '{}\n')
		const cite = (s: string) => s.replace(R2_ANNOTATION, '  <!-- ail sdd.from: R9 -->\n')
		const file = spec(cite)
		const kinds = () => status(file, 'V2')?.findings.map((f) => f.kind)
		expect(kinds()).toContain('invalid-reference')
		put(
			'.agents/spec/registry.json',
			JSON.stringify({ version: 1, files: { 'archive/README.md': { statements: {}, retired: ['R9'] } } }),
		)
		expect(kinds()).toContain('removed-reference')
		expect(kinds()).not.toContain('invalid-reference')
		put('.agents/spec/registry.json', '{ no')
		expect(kinds()).toContain('registry')
	})
})

describe('a spec with both a parent and children (spec-integrity#R443)', () => {
	const TABLE = '| Child | Skill | Loop |\n| --- | --- | --- |\n| [inner](inner/spec.md) | | does it |\n\n'
	const both = (over: (s: string) => string = (s) => s) => {
		put('README.md', '# Root\n')
		put('archive/inner/spec.md', '# Inner\n')
		return spec((s) => over(s.replace('## What', `The terms of [SDD](../README.md) hold here.\n\n${TABLE}## What`)))
	}
	it('E43: it fails without the table of children or References, and the ready check of its research applies to it', () => {
		const p = both()
		expect(run(p).kind).toBe('child')
		expect(messages(p, 'V1')).toEqual([])
		expect(status(p, 'V14', { ready: true })?.status).toBe('pass')
		const bare = both((s) => s.replace(TABLE, '').replace(/## References[\s\S]*$/, ''))
		expect(messages(bare, 'V1')).toEqual(
			expect.arrayContaining(['missing section: References', 'a spec with children has a table of children']),
		)
		expect(status(bare, 'V14', { ready: true })?.status).toBe('fail')
	})
	it('E44: a new or reworded question for the Council fails V15 without a recommendation and a reason', () => {
		const ask = (...items: string[]) =>
			spec((s) => s.replace('## Open questions\n\nNone.', `## Open questions\n\n${items.join('\n')}`))
		const old = '- Q1: Does the archive keep a draft?'
		ask(old)
		commit('first')
		const full = '- Q2: Who restores? Recommend: the writer. Unsure: no source says.'
		const p = ask(old, full, '- Q3: Is a draft left out? It is assumed.', '- Q4: (kept open by the Council) How long?')
		expect(status(p, 'V15')?.status).toBe('pass')
		for (const bare of [
			'- Q5: Who deletes?',
			'- Q5: Who deletes? Recommend: nobody.',
			'- Q5: Who deletes? Unsure: no source says.',
			'- Q1: Does the archive keep a sent note?',
		])
			expect(messages(ask(bare), 'V15'), bare).toEqual([
				expect.stringContaining('asks the Council with no recommendation'),
			])
	})
	it('E45: a new or reworded assumed statement fails V16 until a question ending It is assumed names it', () => {
		const crit = (items: string, q = 'None.') =>
			spec((s) =>
				s
					.replace('## Open questions\n\nNone.', `## Open questions\n\n${q}`)
					.replace('## Open questions', `${items}\n\n## Open questions`),
			)
		crit('- **R90** (assumed) an old choice.')
		commit('first')
		const both = '- **R90** (assumed) an old choice.\n- **R91** (assumed) a new one.\n- **R92** (assumed) another.'
		expect(messages(crit(both), 'V16')).toEqual([
			expect.stringContaining('R91 is assumed'),
			expect.stringContaining('R92 is assumed'),
		])
		expect(status(crit(both, '- Q1: Are these right (R91, R92)? It is assumed.'), 'V16')?.status).toBe('pass')
		expect(messages(crit('- **R90** (assumed) a reworded choice.'), 'V16')).toHaveLength(1)
		expect(messages(crit('- **R9** (assumed) a.', '- Q1: Right (R9.1)? It is assumed.'), 'V16')).toHaveLength(1)
	})
})

describe('the decision graph of a code spec (spec-integrity#R568)', () => {
	const code = (edges: string, ids = ['E1']) => {
		const items = ids.map((id) => `- **${id}** (derived) text.\n  <!-- ail sdd.from: UC1 -->\n`).join('')
		put(
			'src/a.spec.md',
			`<!-- ail 0.1 -->\n# A\n\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n  F([A change])\n${edges}\`\`\`\n\n### A review\n\n\`\`\`mermaid\nflowchart TD\n  Fg([A finding]) --> an[Answered]\n\`\`\`\n\n${items}`,
		)
		put('src/a.changes.md', recordFor(get('src/a.spec.md')))
		return messages(join(root, 'src/a.spec.md'), 'V2')
	}
	const get = (path: string) => readFileSync(join(root, path), 'utf8')

	it('E46: an edge whose first node its own chart neither declares nor reaches fails (cyber-sdd#473)', () => {
		expect(code('  Fg -->|E1: a case| x[Y]\n')).toEqual([
			'Decision graph: the edge starts at Fg, which the chart on line 6 under Decision graph neither declares nor reaches',
		])
		expect(code('  F -->|E1: a case| x[Y]\n  x -->|E2: more| y\n', ['E1', 'E2'])).toEqual([])
	})

	it('E47: a node named like a keyword, a quoted label, and a longer link still define their IDs', () => {
		const edges = [
			'endpoint([a]) -->|E1: x| o1[y]',
			'F -->|"E2: a file (x)"| o2[y]',
			'F -- "E3: x" --> o3[y]',
			'F -- E4: count > 1 --> o4[y]',
			'F --->|E5: x| o5[y]',
			'F --x|E6: x| o6[y]',
		]
		expect(code(edges.map((e) => `  ${e}\n`).join(''), ['E1', 'E2', 'E3', 'E4', 'E5', 'E6'])).toEqual([])
	})

	it('E46: a dotted edge with a plain label reaches its node, and dotted and thick cross links define their IDs', () => {
		const edges = ['F -. no .-> b[x]', 'b -->|E1: x| c', 'F -.-x|E2: a| d[x]', 'F ==o|E3: x| e', 'F == E4: x ==x f']
		expect(code(edges.map((e) => `  ${e}\n`).join(''), ['E1', 'E2', 'E3', 'E4'])).toEqual([])
	})

	it('E47: a circle or cross head with no space before the node defines IDs, as Mermaid reads it', () => {
		const labeled = ['F --o|E1: x| b', 'F -- E2: y --ob', 'F == E3: z ==xc', 'F -. E4: w .-od']
		expect(code(labeled.map((e) => `  ${e}\n`).join(''), ['E1', 'E2', 'E3', 'E4'])).toEqual([])
		expect(code('  F --ob\n  b -->|E1: x| c\n', ['E1'])).toEqual([])
	})

	it.each(['L -- E1: x | y --> b', 'L -. "E1: x | y" -.-> b', 'L == E1: x | y ==> b', 'L -. E1: x | y .-> b'])(
		'E47: the inline label of %s holds a bar, and is read, renumbered, and removed (spec-integrity#R571)',
		(line) => {
			const text = `# T\n\n## Decision graph\n\n\`\`\`mermaid\nflowchart TD\n  L([a])\n  ${line}\n\`\`\`\n\n- **E1** (derived) x.\n`
			expect(graphFindings(text)).toEqual([])
			expect(definingEdges(text, 'E1')).toHaveLength(1)
			expect(relabel(line, 'E1', 'E2')).toBe(line.replace('E1', 'E2'))
		},
	)

	it.each(['s.1', 's/1', "s'1", 's.', 'a:b'])(
		'E46: the node %s is known by its whole name (spec-integrity#R571)',
		(node) => {
			expect(code(`  ${node}([S]) -->|E1: x| b\n`)).toEqual([])
		},
	)

	it('E46: a node is not declared by another whose name starts as its own does (spec-integrity#R571)', () => {
		expect(code('  s.1([S])\n  s.2 -->|E1: x| b\n')).toEqual([expect.stringContaining('the edge starts at s.2')])
	})

	it.each(['a([S]) --> b; c -->|E1: x| d', 'style F fill:#f00; c -->|E1: x| d', 'F --> b;c -->|E1: x| d;'])(
		'E46: each statement of the line %s has its own start node checked (spec-integrity#R571)',
		(line) => {
			expect(code(`  ${line}\n`)).toEqual([expect.stringContaining('the edge starts at c')])
		},
	)

	it('E46: direction is a node before a link, and a directive before a direction, as Mermaid reads it', () => {
		expect(code('  direction LR\n  direction -->|E1: x| b\n')).toEqual([
			expect.stringContaining('the edge starts at direction'),
		])
	})

	it('E46: a graph with no chart has no edge of it reported', () => {
		const table = '---\nmetadata:\n  ail: "0.1"\n---\n\n# T\n\n## Decision graph\n\n- idle\n\n- **E1** (derived) x.\n'
		expect(graphFindings(table)).toEqual([])
	})

	it('E46: a chart in a code spec with no decision graph section is not read', () => {
		const flow =
			'---\nmetadata:\n  ail: "0.1"\n---\n\n# F\n\n## Flow\n\n```mermaid\nflowchart TD\n  A --> b\n```\n\n## Requirements\n\n- **E1** (derived) x.\n'
		expect(graphFindings(flow)).toEqual([])
	})

	it('E46: each node of an & group is a start node or a reached one', () => {
		expect(code('  F --> a & b\n  b -->|E1: x| o1\n')).toEqual([])
		expect(code('  F & D -->|E1: x| o1\n')).toEqual([
			'Decision graph: the edge starts at D, which the chart on line 6 under Decision graph neither declares nor reaches',
		])
	})

	it('E47: an E statement whose ID no edge label defines fails, but not an accepted departure (cyber-sdd#451)', () => {
		expect(code('  F -->\\|E1: a case\\| x[Y]\n  nonsense E2\n', ['E1', 'E2'])).toEqual([
			'E1: no edge label of the decision graph defines it',
			'E2: no edge label of the decision graph defines it',
		])
		expect(code('  F -->|E1: a case| x[Y]\n')).toEqual([])
	})
})

it("every code spec of this package has a graph that passes the check's rules (spec-integrity#R568)", () => {
	const pkg = resolve(import.meta.dirname, '../..')
	const specs = execFileSync('git', ['ls-files', '*.spec.md'], { cwd: pkg, encoding: 'utf8' })
		.split('\n')
		.filter(Boolean)
	const failing = specs.flatMap((f) =>
		graphFindings(readFileSync(join(pkg, f), 'utf8')).map((x) => `${f}:${x.line ?? ''} ${x.message}`),
	)
	expect(specs.length).toBeGreaterThan(50)
	expect(failing).toEqual([])
})
