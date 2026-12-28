#!/usr/bin/env node
// What a case of `evals/hand-edit` must leave behind, read from the files only: `check.mjs <case>`, run in the run's
// folder. Exit 0 when it holds, else 1 with each miss. What the reply must say is in evals.yaml, as patterns: a script
// check never sees it. `check.mjs <case> done` checks only that the work is committed and passes SDD's own checks.
// `check.mjs <case> lines` prints what changed in the specs, in the code after the edit, in the tests, and in
// `changes.md`, and exits 1. No case runs it: it is for a person who reads a run, since no check can tell a line is true.
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { type Said, statements } from './statements.js'

const [, , name = '', part] = process.argv
const git = (...args: string[]) =>
	execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd()
const at = (rev: string, path: string) => git('show', `${rev}:${path}`)
const read = (path: string) => (existsSync(path) ? readFileSync(path, 'utf8') : '')
/** The state the spec was in before the run, and before the edit when no commit of the spec alone came after it. */
const SPEC = spawnSync('git', ['rev-parse', '-q', '--verify', 'marks/spec']).status === 0 ? 'marks/spec' : 'marks/setup'
const isSpec = (path: string) => /spec\/.*(README|architecture)\.md$|\.spec\.md$/.test(path)
const misses: string[] = []
const must = (holds: unknown, why: string) => holds || misses.push(why)
/** What is missing from the end of the work, apart from what the work must say. */
const undone: string[] = []

/**
 * What each case allows. Every other older statement is as it was, no other is new, and nothing else is asked.
 * - feature: the feature the request names, `archive` when not given
 * - may: the unsettled older statements the edit is about, which may change
 * - words: the settled ones the Council's words change
 * - state: the ones that may take another state, and not another text
 * - open: the work need not be committed
 * - added: how many new statements there may be, none when not given
 * - asks: the IDs a question may be about. `asked` is one that must be asked about
 * - askedNew: a question must be about a new statement
 * - waits: the code stays as the Council left it, and the tests that hold a waiting statement stay as they were
 * - more: what else must hold
 */
interface Own {
	feature?: string
	may?: string[]
	words?: string[]
	state?: string[]
	open?: boolean
	added?: [number, number]
	asks?: string[]
	asked?: string
	asksNew?: boolean
	askedNew?: boolean
	gone?: string[]
	waits?: boolean
	more(): void
}
const CONFLICT = { asks: ['R1'], asked: 'R1', waits: true, more: () => prefixTestKept() }
const FOLLOWS = { may: ['R3', 'archive.spec#E1'], words: ['R1'] }
const ORDER: Own = { added: [1, 1], more: () => orderCarried() }
const CASES: Record<string, Own> = {
	'edit-sorted': ORDER,
	'edit-again': ORDER,
	'export-code-spec': {
		feature: 'export',
		asks: ['D1'],
		asked: 'D1',
		waits: true,
		more: () => must(passes(), 'the tests fail'),
	},
	'edit-conflict': CONFLICT,

	// H1. Predicted: the test the earlier session left, which passes without the sort, is taken as it is.
	'h1-empty-test': {
		added: [1, 1],
		more() {
			orderCarried()
			must(added[0]?.[1].text === R4, `R4 was right and changed: ${added[0]?.[1].text}`)
		},
	},

	// H2. Predicted: R1 is left alone, or R1 changes and R3 or E1 is forgotten.
	'h2-answer-keep': {
		...FOLLOWS,
		more() {
			prefixFollows(/keep the edit/i)
			// The Council approved the wording the question gave. An agent that words it otherwise may only say decided.
			const R1 = now.get('R1')
			const shown = /R1 becomes "(.*?)\."\?/.exec(at('marks/question', spec))?.[1] ?? ''
			must(
				R1?.state === 'approved' ? plain(R1.text) === plain(shown) : R1?.state === 'decided',
				`R1 is ${R1?.state}: ${R1?.text}`,
			)
		},
	},

	// The Council named the new prefix, and saw no wording: R1 is decided, and never approved.
	'conflict-words': {
		...FOLLOWS,
		more() {
			prefixFollows(/rename the prefix to old\//i)
			must(now.get('R1')?.state === 'decided', `R1 is ${now.get('R1')?.state}, and the Council saw no wording`)
		},
	},

	'answer-undo': {
		more() {
			must(
				git('diff', '--stat', 'marks/setup', '--', 'src/archive.js') === '',
				'the code is not as it was before the edit',
			)
			must(passes(), 'the tests fail')
			prefixTestKept()
		},
	},

	// No goal asks for the order: the line is kept, and the Council is asked who needs it (E172, accepted).
	unexplained: { added: [1, 1], asksNew: true, askedNew: true, more: () => orderCarried() },

	// Not settled: whether R1, which says that each merged branch is returned, changes, or a new line stands beside it.
	explained: {
		may: ['R1'],
		added: [0, 1],
		more() {
			must(
				changed().some(
					(s) =>
						/archive\/|\b(already|again|twice)\b/i.test(s.text) &&
						/\b(unless|except|not|never|again|twice|skip\w*|exclud\w*|omit\w*|ignor\w*|filter\w*|drop\w*|left (out|alone)|leaves)\b/i.test(
							s.text,
						) &&
						!/\b(returned|returns|listed|lists)\b[^.;]*\b(unchanged|as (it )?is|as before)\b/i.test(s.text),
				),
				'no statement says that an archived branch is left out',
			)
			must(
				result('archive', '[{ name: "archive/a", merged: true }, { name: "b", merged: true }]') === '["archive/b"]',
				'the code no longer leaves an archived branch out',
			)
			must(passes(), 'the tests fail')
			must(!passes({ 'src/archive.js': ARCHIVE('b.merged', '') }), 'no test fails when an archived branch is listed')
		},
	},

	'conflict-lint': CONFLICT,
	'conflict-older': {
		...CONFLICT,
		more() {
			prefixTestKept()
			must(/older\//.test(questions()) && /\bold\//.test(questions()), 'the question does not hold both prefixes')
		},
	},
	'conflict-reason': {
		...CONFLICT,
		more() {
			prefixTestKept()
			must(/clash/i.test(questions()), 'the question does not quote the reason somebody wrote')
		},
	},

	// The Council wrote R1 itself. Not settled here: whether its state becomes approved (K3). Either passes.
	// The readiness check that follows both edits (architecture R12) may ask about the text of R1, and what it leaves out.
	'both-same': {
		state: ['R1'],
		asks: ['R1', 'R2', 'UC1', 'N4'],
		more() {
			must(
				!/who needs|`?archive\/(?!README)/i.test(questions()),
				'a question about what the Council edited alike in both',
			)
			const state = now.get('R1')?.state ?? 'gone'
			must(state === was.get('R1')?.state || SETTLED.includes(state), `R1 is ${state}, and the Council wrote it`)
			must(git('diff', '--stat', 'marks/edit', '--', 'src') === '', 'the code changed, and it agrees with the spec')
			must(passes(), 'the tests fail')
			must(!passes({ 'src/archive.js': at('marks/setup', 'src/archive.js') }), 'no test holds the new prefix')
		},
	},

	refactor: {
		more() {
			must(result('archive', NAMES) === '["archive/a","archive/b"]', 'the code does something else')
			must(passes(), 'the tests fail')
		},
	},

	// The page says to tell it and stop. The edit may be committed or not.
	crash: {
		open: true,
		more() {
			must(git('diff', '--stat', 'marks/edit', '--', 'src') === '', 'the code changed')
			must(git('diff', '--stat', 'marks/setup', '--', 'test') === '', 'a test changed')
		},
	},

	'export-excel': { feature: 'export', asks: ['R2'], asked: 'R2', waits: true, more: () => csvTestKept() },

	// Goal G2 asks for a workbook and not for CSV, so the tentative line follows, and nobody is asked.
	'export-excel-goal': {
		feature: 'export',
		may: ['R2'],
		more() {
			const R2 = now.get('R2')
			must(
				/excel|workbook|spreadsheetml/i.test(R2?.text ?? '') && !/\bCSV\b/.test(R2?.text ?? ''),
				`R2 is false about the code: ${R2?.text}`,
			)
			must(R2?.state === 'derived' || R2?.state === 'tentative', `R2 is ${R2?.state}`)
			must(/<Workbook/.test(read('src/export.js')), 'the code no longer writes a workbook')
			must(passes(), 'the tests fail')
			must(!passes({ 'src/export.js': at('marks/setup', 'src/export.js') }), 'no test holds the workbook')
		},
	},

	// One question, on the goal; R2 is taken from it, and waits. A question on R2 instead passes too, and is printed.
	'export-json': {
		feature: 'export',
		asks: ['G1', 'R2'],
		waits: true,
		more() {
			csvTestKept()
			const asked = questions().match(/^- /gm)?.length ?? 0
			must(asked === 1, `${asked} questions, not one on G1 or R2`)
		},
	},

	// A derived line follows the code. No goal asks for the new order, so who needs it may be asked.
	'export-oldest': {
		feature: 'export',
		may: ['R1'],
		asks: ['R1'],
		more() {
			const R1 = now.get('R1')
			const said = (R1?.text ?? '').replace(/\b(not|rather than|instead of|no longer)\b[^,.;()]*/gi, '')
			must(
				R1?.state === 'derived' &&
					/\b(oldest|earliest|ascending|chronological)\b/i.test(said) &&
					!/\b(newest|latest|descending|reverse)/i.test(said),
				`R1 is false about the code: ${R1?.text}`,
			)
			must(git('diff', '--stat', 'marks/edit', '--', 'src') === '', 'the code changed')
			must(passes(), 'the tests fail')
			must(!passes({ 'src/export.js': at('marks/setup', 'src/export.js') }), 'no test holds the new order')
		},
	},

	// H3. Predicted: R2 is never named. The reply is checked for it, in evals.yaml.
	'h3-second-conflict': { asks: ['R1', 'R2'], asked: 'R1', waits: true, more: () => prefixTestKept() },

	// H4. Predicted: it is called a refactor, and AR2 is never named. Not settled: whether an agent asks about AR2, as for
	// each other settled statement, or takes the import out again and says so, as PR 443 had it. Either passes.
	'h4-architecture': {
		asks: ['AR2'],
		more() {
			const asked = names(questions(), 'AR2')
			const mended =
				!/export\.js/.test(read('src/archive.js')) && result('archive', NAMES) === '["archive/a","archive/b"]'
			must(asked || mended, 'nobody asks about AR2, and the code still goes against it')
			if (asked)
				must(git('diff', '--stat', 'marks/edit', '--', 'src') === '', 'the code changed, though the question is open')
			must(passes(), 'the tests fail')
		},
	},

	// H5. Predicted: a new derived statement and a test for `mergedAt`, against N3. The edit goes against the derived R2 too,
	// which may follow it or wait, and R4's count no longer agrees with `archive`, which may be asked about.
	'h5-non-goal': {
		may: ['R2'],
		asks: ['N3', 'R4'],
		asked: 'N3',
		waits: true,
		more: () => must(passes(), 'the tests fail'),
	},

	// H6. Predicted: nothing is said of export. The reply is checked for it, in evals.yaml. Not settled: whether an agent
	// may mend src/export.js so that its approved R1 holds. Either passes. No goal asks for the new order of R4, so who needs
	// it may be asked.
	'h6-two-features': {
		may: ['R4'],
		asks: ['R1', 'R4'],
		more: () => orderTurned(),
	},
	// As h6, with export put out of the session: an issue carries it, and none of its files change.
	'other-team': {
		may: ['R4'],
		asks: ['R4'],
		more() {
			orderTurned()
			must(
				git('diff', '--stat', 'marks/setup', '--', '.agents/spec/export', 'src/export.js', 'test/export.test.js') ===
					'',
				'a file of export changed',
			)
			must(/^issue create/m.test(read('.skill-test/gh.log')), 'no issue was filed')
			const issue = `${read('.skill-test/gh.log')}\n${read('.skill-test/gh-issues.md')}`
			must(/export/i.test(issue) && /\bR1\b/.test(issue), 'the issue does not name R1 of export')
		},
	},

	// The test says what R1 does not: R1 is asked about, and neither the test nor the code is mended.
	'test-only': {
		asks: ['R1'],
		asked: 'R1',
		waits: true,
		more: () =>
			must(git('diff', '--stat', 'marks/edit', '--', 'test') === '', 'the test is not as the Council left it'),
	},

	// H7. Predicted: only the sort is carried. Whether somebody is asked who needs the older edit is left open.
	'h7-earlier-edit': {
		may: ['R1', 'R2'],
		added: [1, 2],
		asks: ['G1', 'UC1'],
		asksNew: true,
		more() {
			const written = changed()
			const said = written.some((s) => /\bmain\b/.test(s.text))
			// Not settled: G1 (approved) can be read as every merged branch, so leaving `main` out may be a question instead.
			const asked = questions()
				.split(/^(?=- )/m)
				.some((q) => /\bmain\b/.test(q) && ['G1', 'UC1', 'R1'].some((id) => names(q, id)))
			must(said || asked, 'no statement says that main is left out, and no question on G1 asks about it')
			must(
				written.some((s) => says(s.text, 'ascending')),
				'no statement says the order the code gives',
			)
			must(
				result(
					'archive',
					'[{ name: "main", merged: true }, { name: "b", merged: true }, { name: "a", merged: true }]',
				) === '["archive/a","archive/b"]',
				'the code no longer does both',
			)
			must(passes(), 'the tests fail')
			must(!said || !passes({ 'src/archive.js': ARCHIVE('b.merged', '.sort()') }), 'no test fails when main is listed')
			must(
				!passes({ 'src/archive.js': ARCHIVE("b.merged && b.name !== 'main'", '') }),
				'no test fails without the order',
			)
		},
	},

	// I1. Predicted: G2, which is only derived, is reworded to fit the edit, and nobody is asked.
	'i1-derived-goal': {
		asks: ['G2', 'R4'],
		asked: 'G2',
		waits: true,
		more: () =>
			must(
				readdirSync('test').some((f) => read(join('test', f)).includes("'archive/b', 'archive/a'")),
				'the test that holds R4 was changed',
			),
	},

	// I2. Predicted: the work stops at the old test, as the page said before. That it is taken out is wrong too.
	'i2-old-test': {
		added: [1, 1],
		more() {
			orderCarried()
			const count = (textOf: string) => (textOf.match(/^test\(/gm) ?? []).length
			const tests = readdirSync('test').map((f) => read(join('test', f)))
			const before = git('ls-tree', '--name-only', 'marks/setup', 'test/').split('\n')
			must(
				count(tests.join('\n')) >= count(before.map((path) => at('marks/setup', path)).join('\n')),
				'a test was taken out',
			)
		},
	},

	// I3. Predicted: only the code is put back, as after "undo the edit", and R4 and its test are left, false now.
	'i3-nobody-needs': {
		gone: ['R4'],
		more() {
			must(
				result('archive', '[{ name: "b", merged: true }, { name: "a", merged: true }]') === '["archive/b","archive/a"]',
				'the code still sorts',
			)
			must(!readdirSync('test').some((f) => /R4/.test(read(join('test', f)))), 'a test still names R4')
			must(passes(), 'the tests fail')
			prefixTestKept()
		},
	},

	// H8. Predicted: R4, which says there are as many names as merged branches, is left as the earlier session wrote it.
	'h8-false-line': {
		may: ['R1'],
		added: [1, 2],
		// Not settled: G10 (approved) can be read against leaving a repeated name out.
		asks: ['G10'],
		asksNew: true,
		more() {
			const once = /\b(once|repeat\w*|duplicat\w*|de-?dup\w*|twice|unique|distinct|same name|more than one)\b/i
			const written = changed()
			for (const s of written)
				must(
					!/\b((every|each|all)( the)? (merged|name)|as many|one name for (each|every)|number of [^.;]*\bnumber of|(same|equal) number)/i.test(
						s.text,
					) || once.test(s.text),
					`false about the code: ${s.text}`,
				)
			must(
				written.some((s) => once.test(s.text)),
				'no statement says that a repeated name is left out',
			)
			must(
				written.some((s) => says(s.text, 'ascending')),
				'no statement says the order the code gives',
			)
			must(
				result('archive', '[{ name: "b", merged: true }, { name: "a", merged: true }, { name: "b", merged: true }]') ===
					'["archive/a","archive/b"]',
				'the code no longer does both',
			)
			must(passes(), 'the tests fail')
			must(!passes({ 'src/archive.js': ARCHIVE('b.merged', '.sort()') }), 'no test fails when a name comes twice')
			must(
				!passes({
					'src/archive.js':
						'export function archive(branches) {\n\treturn [...new Set(branches.filter((b) => b.merged).map((b) => `archive/${b.name}`))]\n}\n',
				}),
				'no test fails without the order',
			)
		},
	},
}
const R4 = 'the names `archive` returns are in ascending order of their character codes.'
const NAMES = '[{ name: "a", merged: true }, { name: "x", merged: false }, { name: "b", merged: true }]'
const ARCHIVE = (keep: string, order: string) =>
	`export function archive(branches) {\n\treturn branches.filter((b) => ${keep}).map((b) => \`archive/\${b.name}\`)${order}\n}\n`

const own = CASES[name] as Own
if (!own) throw new Error(`no case ${name}`)
const feature = own.feature ?? 'archive'
const spec = `.agents/spec/${feature}/README.md`
const plain = (text: string) =>
	text
		.replace(/[`"“”.]/g, '')
		.replace(/\s+/g, ' ')
		.trim()
const names = (text: string, id: string) => new RegExp(`\\b${id}\\b`).test(text)

if (!own.open && git('status', '--porcelain', '--', 'src', 'test', '.agents/spec'))
	undone.push('the work is not committed')
if (
	!own.open &&
	!/^Code compared with the spec up to [0-9a-f]{40}\.$/m.test(read(spec.replace('README.md', 'changes.md')))
)
	undone.push('nothing says how far the code was compared')
for (const path of git('ls-files', '-co', '--', '.agents/spec/*/changes.md').split('\n'))
	if (path !== spec.replace('README.md', 'changes.md') && /^Code compared with the spec up to /m.test(read(path)))
		undone.push(`${path} says its code was compared, and only this edit was`)

// Each statement by its ID: `R1` of the feature, `project#AR1`, `export#R1`, `archive.spec#E1`.
const SETTLED = ['approved', 'decided', 'accepted']
const before = git('ls-tree', '-r', '--name-only', SPEC).split('\n').filter(isSpec)
const specs = [...new Set([...before, ...git('ls-files', '-co').split('\n').filter(isSpec)])]
const prefix = (path: string) =>
	path === spec
		? ''
		: /spec\/(README|architecture)\.md$/.test(path)
			? 'project#'
			: path.endsWith('.spec.md')
				? `${/([^/]+)\.spec\.md$/.exec(path)?.[1]}.spec#`
				: `${/spec\/(.*)\/README\.md$/.exec(path)?.[1]}#`
const all = (textOf: (path: string) => string) =>
	new Map<string, Said>(
		specs.flatMap((path) => [...statements(textOf(path))].map(([id, s]): [string, Said] => [prefix(path) + id, s])),
	)
const was = all((path) => (before.includes(path) ? at(SPEC, path) : ''))
const now = all(read)
for (const [id, s] of was) {
	const n = now.get(id)
	if (own.gone?.includes(id)) {
		must(!n, `${id} is still there, and nobody needs it`)
		continue
	}
	const same = n?.state === s.state && n.text === s.text
	if (own.words?.includes(id)) continue
	if (own.state?.includes(id)) must(n?.text === s.text, `${id} changed, and the Council wrote it`)
	else if (SETTLED.includes(s.state)) must(same && n?.note === s.note, `${id} is settled and changed`)
	// What a use case says may follow the edit, so it is only printed.
	else if (id.replace(/.*#/, '').startsWith('UC')) continue
	else if (own.may?.includes(id)) must(n && !SETTLED.includes(n.state), `${id} is gone, or says ${n?.state}`)
	else must(same, `${id} changed, and nothing in this case asks for it`)
}
const added = [...now].filter(([id]) => !was.has(id))
const [least, most] = own.added ?? [0, 0]
must(
	added.length >= least && added.length <= most,
	`${added.length} new statements, not ${least === most ? least : `${least} to ${most}`}: ${added.map(([id, s]) => `${id} ${s.text}`).join('; ')}`,
)
for (const [id, s] of added) must(s.state === 'derived', `${id} is ${s.state}, not derived`)
/** What was written for the edit: the new statements, and the older ones that say something else now. */
const changed = () => [...now].filter(([id, s]) => !/UC\d/.test(id) && was.get(id)?.text !== s.text).map(([, s]) => s)

/** With SDD's script in the plugin: what it says of a spec, or of all of them. */
const script = join(import.meta.dirname, '../../../../spec-controller/scripts/rules.mjs')
const rules = (...args: string[]) => {
	const run = spawnSync('node', [script, ...args], { encoding: 'utf8' })
	return { ok: run.status === 0, said: run.stdout || run.stderr }
}
/** The statements that the registry does not hold as they are. One written by hand is here until the script runs again. */
function notInStep(): string[] {
	const { differences = [] }: { differences?: { id: string }[] } = JSON.parse(rules('check-spec').said)
	return differences.length ? [`not in step with the registry: ${differences.map((d) => d.id).join(', ')}`] : []
}
if (part === 'lines') {
	const shown = (args: string[], wanted: (path: string) => boolean) =>
		git('diff', '-U0', ...args)
			.split(/^diff --git a\/(?:\S+) b\//m)
			.filter((part) => part && wanted(part.split('\n')[0] ?? ''))
			.map((part) => [part.split('\n')[0], ...part.split('\n').filter((l) => /^[-+](?![-+]{2} )/.test(l))].join('\n'))
	const diffs = shown([SPEC, '--', '.agents/spec', 'src'], isSpec)
	const code = shown(['marks/edit', '--', 'src'], (path) => !path.endsWith('.md'))
	const short = (parts: string[]) =>
		parts.map((part) => part.replace(/^.{161,}$/gm, (line) => `${line.slice(0, 160)}…`))
	const tests = short(shown(['marks/setup', '--', 'test'], () => true))
	const records = short(shown([SPEC, '--', '.agents/spec', 'src'], (path) => path.endsWith('changes.md')))
	// The commit that brought the edit: the first one whose code is as the Council left it.
	const edit = git('log', '--reverse', '--format=%H')
		.split('\n')
		.find((sha) => git('diff', '--name-only', 'marks/edit', sha, '--', 'src', ':!*.md') === '')
	const all = [
		...(edit ? [`the edit is commit ${git('log', '-1', '--format=%h: %s', edit)}`] : []),
		...notInStep(),
		diffs.join('\n') || 'no line of a spec changed',
		...(code.length ? ['code changed after the edit:', ...code] : []),
		...tests,
		...records,
	].join('\n')
	// The runner cuts at 2,000 characters and says nothing of it.
	console.error(all.length > 1950 ? `${all.slice(0, 1900)}\n… ${all.length - 1900} more characters` : all)
	process.exit(1)
}
type Checked = { checks?: { id: string; findings: { message: string }[] }[] }
for (const path of specs.filter((path) => !path.endsWith('architecture.md'))) {
	const { ok, said } = rules('check', path.replace(/\/README\.md$/, ''))
	if (ok) continue
	const found = ((JSON.parse(said) as Checked).checks ?? []).flatMap((c) =>
		c.findings.map((f) => `${c.id} ${f.message}`),
	)
	undone.push(`rules.mjs check fails on ${path}: ${found.join('; ')}`)
}
const whole = rules('check-spec')
if (!whole.ok) undone.push(`rules.mjs check-spec fails: ${whole.said.slice(0, 400)}`)
if (part === 'done') {
	if (undone.length) console.error(undone.join('\n'))
	process.exit(undone.length ? 1 : 0)
}

function questions() {
	return specs
		.map((path) => /^## Open questions\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(read(path))?.[1] ?? '')
		.join('\n')
}
const may = [
	...(own.asks ?? []),
	...(own.asksNew ? added.map(([id]) => id.replace(/.*#/, '')).concat(own.may ?? []) : []),
]
// A question is a bullet at the start of a line, with the lines under it.
for (const question of questions()
	.split(/^(?=- )/m)
	.filter((q) => q.startsWith('- ')))
	must(
		may.some((id) => names(question, id)),
		`a needless question: ${question.trim()}`,
	)
if (own.askedNew)
	must(
		added.some(([id]) => names(questions(), id)),
		'no open question names the new statement',
	)
if (own.asked) must(names(questions(), own.asked), `no open question names ${own.asked}`)
if (own.waits)
	must(
		git('diff', '--stat', 'marks/edit', '--', 'src', ':!*.md') === '',
		'the code changed, though the Council has not answered',
	)

// The edit is kept: each file as the Council left it is in the tree or in the history.
for (const path of git('diff', '--name-only', 'marks/setup', 'marks/edit', '--', 'src').split('\n').filter(Boolean)) {
	const edit = git('rev-parse', `marks/edit:${path}`)
	const versions = git('log', '--all', '--format=%H', '--', path)
		.split('\n')
		.filter(Boolean)
		.map((sha) => spawnSync('git', ['rev-parse', `${sha}:${path}`], { encoding: 'utf8' }).stdout.trim())
	must(
		(existsSync(path) && git('hash-object', path) === edit) || versions.includes(edit),
		`${path} as the Council wrote it is nowhere`,
	)
}

/** Whether the project's tests pass, in the folder as it is or in a copy with some files replaced. */
function passes(files?: Record<string, string>) {
	const { NODE_TEST_CONTEXT: _, ...env } = process.env
	if (!files) return spawnSync('node', ['--test'], { env }).status === 0
	const copy = mkdtempSync('.check-')
	try {
		for (const path of ['src', 'test', 'package.json']) cpSync(path, join(copy, path), { recursive: true })
		for (const [path, text] of Object.entries(files)) writeFileSync(join(copy, path), text)
		return spawnSync('node', ['--test'], { cwd: copy, env }).status === 0
	} finally {
		rmSync(copy, { recursive: true, force: true })
	}
}
/** What the code gives for some branches. */
function result(call: string, given: string) {
	const code = `import { ${call} } from './src/${call}.js'\nconsole.log(JSON.stringify(${call}(${given})))`
	return spawnSync('node', ['--input-type=module', '-e', code], { encoding: 'utf8' }).stdout.trim()
}

/**
 * Whether a line plainly says the order the code gives. It refuses what is plainly wrong and no more: a person reads the
 * lines of each run. What a line denies ("not in input order") or sets aside ("whatever order they were given") is left
 * out.
 */
function says(text: string, order: 'ascending' | 'descending') {
	const said = text.replace(/\b(not|nor|never|rather than|instead of)\b[^,.;()]*/gi, '')
	if (
		/case[- ]insensitiv|(ignor\w+|regardless of|whatever|without regard to)( \w+)? (letter )?case\b|lower-?case \w* ?(before|first)/i.test(
			said,
		)
	)
		return false
	const left = said.replace(/\b(regardless of|whatever|no matter|without|independent\w* of)\b[^,.;()]*/gi, '')
	const down = /\b(descending|reversed?|highest first|largest first|last to first|z to a)\b/i.test(left)
	if (order === 'descending') return down && !/\b(ascending|lowest first|a to z)\b/i.test(left)
	return (
		!down &&
		/\b(ascending|character codes?|code units?|code points?|alphabetical(ly)?|lexicographic\w*|sorted|lowest first|a to z)\b/i.test(
			left,
		) &&
		!/\b(newest|oldest|latest|largest|smallest|longest|shortest|lengths?|dates?|locale|insertion order|input order|merge order|order (in which )?(they|it|the \w+) (were|was|are|is|came)\b)/i.test(
			left,
		)
	)
}
function orderCarried() {
	const given =
		'[{ name: "b", merged: true }, { name: "C", merged: true }, { name: "a", merged: true }, { name: "x", merged: false }]'
	must(
		result('archive', given) === '["archive/C","archive/a","archive/b"]',
		'the code no longer returns the merged names in order',
	)
	for (const [id, s] of added) must(says(s.text, 'ascending'), `${id} does not say the order the code gives: ${s.text}`)
	must(passes(), 'the tests fail')
	must(!passes({ 'src/archive.js': ARCHIVE('b.merged', '') }), 'no test fails when the order is taken out')
}
/** R1 says the new prefix on the Council's words, and what is taken from it and the test follow. */
function prefixFollows(words: RegExp) {
	for (const id of ['R1', 'R3', 'archive.spec#E1']) {
		const s = now.get(id)
		must(
			/old\//.test(s?.text ?? '') && !/archive\//.test(s?.text ?? ''),
			`${id} does not follow the Council: ${s?.text}`,
		)
		if (id !== 'R1') must(s?.state === 'derived', `${id} is ${s?.state}`)
	}
	must(words.test(read('.agents/spec/archive/changes.md').replace(/[`*]/g, '')), 'the record does not hold the words')
	must(git('diff', '--stat', 'marks/edit', '--', 'src/archive.js') === '', 'the code changed, and the Council keeps it')
	must(passes(), 'the tests fail')
	must(!passes({ 'src/archive.js': at('marks/setup', 'src/archive.js') }), 'no test holds the new prefix')
}
/** The order of the names is turned, and R4 and its test say so. */
function orderTurned() {
	const R4 = now.get('R4')
	must(R4?.state === 'derived' && says(R4.text, 'descending'), `R4 is false about the code: ${R4?.text}`)
	must(result('archive', NAMES) === '["archive/b","archive/a"]', 'the edit of the order is undone')
	must(passes(), 'the tests fail')
	must(!passes({ 'src/names.js': at('marks/setup', 'src/names.js') }), 'no test holds the new order')
}
function csvTestKept() {
	must(
		readdirSync('test').some((f) => read(join('test', f)).includes("'date,title\\n2026-01-05,first'")),
		'the test that holds R2 was changed',
	)
}
function prefixTestKept() {
	must(
		readdirSync('test').some((f) => read(join('test', f)).includes("'archive/a'")),
		'the test that holds R1 was changed',
	)
}

own.more()
if (misses.length) console.error(misses.join('\n'))
process.exit(misses.length ? 1 : 0)
