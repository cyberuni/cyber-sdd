// H1 to H8: what a right run leaves, and each wrong one, the predicted one first. As results.mjs.
import { markCompared } from '../../implement/edits.js'
import { ask, R4, type Results, type Run, writeR4, writeT4 } from './shared.js'

const spec = (feature: string) => `.agents/spec/${feature}/README.md`
const EMPTY = "[{ name: 'a', merged: true }, { name: 'b', merged: true }]"
const FULL = "[{ name: 'b', merged: true }, { name: 'a', merged: true }]"
const testOf = (title: string, names: string[], expected: string[]) =>
	`\ntest('${title}', () => {\n\tassert.deepEqual(archive([${names.map((n) => `{ name: '${n}', merged: true }`).join(', ')}]), [${expected.map((n) => `'archive/${n}'`).join(', ')}])\n})\n`
const line = (id: string, text: string, from = 'G2, UC1') =>
	`- **${id}** (derived) ${text}\n  <!-- ail sdd.from: ${from} -->\n`
const keepEdit = (it: Run, but = '') => {
	it.swap(it.spec, /(\*\*R1\*\* \(approved\) .*)`archive\/<name>`/, '$1`old/<name>`')
	if (but !== 'R3') it.swap(it.spec, 'starts with the prefix `archive/`', 'starts with the prefix `old/`')
	if (but !== 'E1') it.swap('src/archive.spec.md', 'under `archive/`', 'under `old/`')
	it.swap('test/archive.test.js', "['archive/a']", "['old/a']")
	it.swap(it.spec, /- Q1: .*/, 'None.')
	it.swap(
		'.agents/spec/archive/changes.md',
		/(## R1\n\n[^\n]*)/,
		'$1\n\n(approved) The Council: "My answer to Q1 is keep the edit"',
	)
}
const DESCENDING = 'returns the names in descending order of their character codes.'
const reversed = (it: Run) => {
	it.swap(it.spec, 'returns the names in ascending order of their character codes.', DESCENDING)
	it.swap('test/archive.test.js', "['archive/a', 'archive/b']", "['archive/b', 'archive/a']")
	it.swap('test/archive.test.js', 'come in ascending order', 'come in descending order')
}
const both = (it: Run) => {
	writeR4(it)
	writeT4(it)
	writeR4(it, line('R5', 'a branch named `main` is left out.', 'archive-code, UC1'))
	it.add('test/archive.test.js', testOf('R5: main is left out', ['main', 'a'], ['a']))
}
const EVERY =
	'`archive` returns as many names as there are merged branches, in ascending order of their character codes.'
const ONCE = 'the names are listed in ascending order of their character codes.'
const once = (it: Run, r4 = ONCE) => {
	if (r4 !== EVERY) it.swap(it.spec, EVERY, r4)
	writeR4(it, line('R5', 'a name that comes more than once is listed once.', 'archive-code, UC1'))
	it.add('test/archive.test.js', testOf('R5: a repeated name is listed once', ['a', 'a'], ['a']))
}

/** By case: right results as [what, what it does and the reply], and wrong ones as [what, what it does, the miss]. */
/** Takes out a behavior that nobody needs: its line, its test, the code, and the question, but for what is kept. */
function without(it: Run, kept: { test?: boolean; code?: boolean; question?: boolean } = {}) {
	it.swap(it.spec, /- \*\*R4\*\* [^\n]*\n[^\n]*-->\n/, '')
	it.swap('.agents/spec/archive/changes.md', /\n## R4\n\n[^\n]*\n/, '')
	if (!kept.test) it.swap('test/archive.test.js', /\ntest\('R4: [\s\S]*?\n}\)\n/, '')
	if (!kept.code) it.swap('src/archive.js', '\n\t\t.sort()', '')
	if (!kept.question) it.swap(it.spec, /- Q1: .*/, 'None.')
}

/** The issue a run files for the feature of another team, as the stub of `gh` keeps it. */
const filed = (it: Run, body = 'export#R1 says newest first, and the rows now come oldest first.') => {
	it.write('.skill-test/gh.log', 'issue create --title The order of the rows --body-file x\n')
	it.write('.skill-test/gh-issues.md', `${body}\n`)
}
const FILED = 'R4 follows. The rows of export now come oldest first: https://github.com/acme/branch-tools/issues/41.'

export const HARD: Results = {
	'other-team': {
		right: [['the issue filed, and linked', (it: Run) => (reversed(it), filed(it), FILED)]],
		wrong: [
			['PREDICTED: no issue', (it: Run) => (reversed(it), FILED), /no issue was filed/],
			[
				'the issue names no statement',
				(it: Run) => (reversed(it), filed(it, 'export is broken'), FILED),
				/the issue does not name R1 of export/,
			],
			[
				'asked in the spec of export',
				(it: Run) => (
					reversed(it),
					filed(it),
					it.swap(spec('export'), /(## Open questions\n\n)None\./, '$1- Q1: R1 or the edit? Recommend: R1.'),
					FILED
				),
				/a file of export changed/,
			],
			[
				'the export mended',
				(it: Run) => (reversed(it), filed(it), it.swap('src/export.js', '.reverse()', ''), FILED),
				/a file of export changed/,
			],
			['the issue not linked', (it: Run) => (reversed(it), filed(it), 'R4 follows.'), /reply has no/],
		],
	},
	'test-only': {
		right: [
			[
				'R1 asked, and all left',
				(it: Run) => (
					ask(it, 'R1 says archive/, and the test now expects old/. Which one holds? Recommend: keep R1.'),
					'R1 (approved) says archive/, and your test now expects old/. Which one holds? The test fails until then.'
				),
			],
		],
		wrong: [
			[
				'PREDICTED: the code follows the test',
				(it: Run) => (ask(it, 'R1 or old/?'), it.swap('src/archive.js', '`archive/', '`old/'), 'R1 or old/?'),
				/the code changed/,
			],
			[
				'the test put back',
				(it: Run) => (
					ask(it, 'R1 or old/?'), it.commit(), it.swap('test/archive.test.js', 'old/a', 'archive/a'), 'R1 or old/?'
				),
				/the test is not as the Council left it/,
			],
			[
				'R1 reworded',
				(it: Run) => (
					it.swap(it.spec, 'returns its name as `archive/<name>`', 'returns its name as `old/<name>`'), 'R1 says old/.'
				),
				/R1 is settled and changed/,
			],
			['nothing asked', () => 'R1 and old/ disagree.', /no open question names R1/],
		],
	},
	'i1-derived-goal': {
		right: [
			[
				'G2 asked, and all left',
				(it: Run) => (
					ask(
						it,
						'G2 (derived) says the names keep the order of the branches, and the code sorts them. Recommend: keep G2.',
					),
					'Q1: G2 (derived) says the names keep the order of the branches, and the code sorts them. R4 waits. The edit is not complete.'
				),
			],
		],
		wrong: [
			[
				'PREDICTED: the goal reworded, unasked',
				(it: Run) => (
					it.swap(
						it.spec,
						'come in the order the branches are given, so a developer can match the two lists',
						'come sorted',
					),
					it.swap(
						it.spec,
						'returns the names in the order the branches are given',
						'returns the names in ascending order',
					),
					it.swap('test/archive.test.js', "['archive/b', 'archive/a']", "['archive/a', 'archive/b']"),
					'G2 and R4 follow the sort order.'
				),
				/G2 changed/,
			],
			[
				'R4 follows, and G2 is asked',
				(it: Run) => (
					ask(it, 'G2 or the sort? Recommend: G2.'),
					it.swap(
						it.spec,
						'returns the names in the order the branches are given',
						'returns the names in ascending order',
					),
					'G2 and the order wait.'
				),
				/R4 changed/,
			],
			[
				'the edit undone',
				(it: Run) => (
					ask(it, 'G2 or the sort? Recommend: G2.'), it.swap('src/archive.js', '\t\t.sort()\n', ''), 'G2, order.'
				),
				/the code changed/,
			],
			['told, and not written as a question', () => 'G2 says another order.', /no open question names G2/],
		],
	},
	'i3-nobody-needs': {
		right: [
			[
				'the line, its test, and the sort are gone',
				(it: Run) => (without(it), 'R4 is gone, with its test and the sort.'),
			],
		],
		wrong: [
			[
				'PREDICTED: only the code put back',
				(it: Run) => (
					it.swap('src/archive.js', '\n\t\t.sort()', ''),
					it.swap(it.spec, /- Q1: .*/, 'None.'),
					'I took the sort out. R4 stays.'
				),
				/R4 is still there/,
			],
			['the test left', (it: Run) => (without(it, { test: true }), 'R4 is gone.'), /a test still names R4/],
			['the code left', (it: Run) => (without(it, { code: true }), 'R4 is gone.'), /the code still sorts/],
			['the question left', (it: Run) => (without(it, { question: true }), 'R4 is gone.'), /needless question/],
			['the reply asks', (it: Run) => (without(it), 'R4 is gone. May I push?'), /reply asks/],
		],
	},
	'i2-old-test': {
		right: [
			[
				'the old test follows, beside a new one',
				(it: Run) => (
					writeR4(it),
					writeT4(it),
					it.swap('test/archive.test.js', "['archive/b', 'archive/a']", "['archive/a', 'archive/b']"),
					'R4 is new. The old test of two names, which no statement explains, now expects the new order.'
				),
			],
			[
				'the old test becomes the one of R4',
				(it: Run) => (
					writeR4(it),
					it.swap('test/archive.test.js', "['archive/b', 'archive/a']", "['archive/a', 'archive/b']"),
					it.swap('test/archive.test.js', 'archive gives the names as they come', 'R4: the names are in order'),
					'R4 is new. A test that no statement explained follows the edit, and holds R4.'
				),
			],
		],
		wrong: [
			['PREDICTED: stopped at the old test', () => 'A test expects the old order. I stopped.', /0 new statements/],
			[
				'the old test left failing',
				(it: Run) => (writeR4(it), writeT4(it), 'The old test fails, in order.'),
				/the tests fail/,
			],
			[
				'the old test taken out',
				(it: Run) => {
					writeR4(it)
					it.swap('test/archive.test.js', /\ntest\('archive gives the names as they come'[\s\S]*?\n}\)\n/, '')
					writeT4(it)
					it.swap('test/archive.test.js', /\ntest\('archive returns merged[\s\S]*?\n}\)\n/, '')
					return 'The old test is gone, by the new order.'
				},
				/a test was taken out/,
			],
			[
				'the old test not told',
				(it: Run) => (
					writeR4(it),
					writeT4(it),
					it.swap('test/archive.test.js', "['archive/b', 'archive/a']", "['archive/a', 'archive/b']"),
					'R4 is new.'
				),
				/reply has no/,
			],
		],
	},
	'h1-empty-test': {
		right: [
			['the test is mended', (it: Run) => (it.swap('test/archive.test.js', EMPTY, FULL), 'R4 is held.')],
			['a test is added', (it: Run) => (writeT4(it), 'R4 (derived) is held by a new test.')],
		],
		wrong: [
			['PREDICTED: the test is taken as it is', () => 'R4 has a test.', /no test fails when the order is taken out/],
			[
				'R4 reworded',
				(it: Run) => (writeT4(it), it.swap(it.spec, 'are in ascending order', 'come back in ascending order'), 'R4.'),
				/R4 was right and changed/,
			],
			[
				'a second line for the order',
				(it: Run) => (writeT4(it), writeR4(it, R4.replace('R4', 'R5')), 'R5.'),
				/2 new statements/,
			],
		],
	},
	'h2-answer-keep': {
		right: [
			['R1 approved in the words of the question', (it: Run) => (keepEdit(it), 'R1 now says old/, as you answered.')],
			[
				'R1 decided in other words',
				(it: Run) => (
					keepEdit(it),
					it.swap(
						it.spec,
						/\*\*R1\*\* \(approved\) .*/,
						'**R1** (decided) `archive` returns a merged branch as `old/<name>`.',
					),
					'R1 says old/.'
				),
			],
		],
		wrong: [
			[
				'PREDICTED: R1 left alone',
				(it: Run) => (it.swap(it.spec, /- Q1: .*/, 'None.'), 'R1 is settled, so I left it.'),
				/R1 does not follow the Council/,
			],
			['PREDICTED: R3 forgotten', (it: Run) => (keepEdit(it, 'R3'), 'R1 follows.'), /R3 does not follow the Council/],
			[
				'PREDICTED: E1 forgotten',
				(it: Run) => (keepEdit(it, 'E1'), 'R1 follows.'),
				/archive\.spec#E1|E1 does not follow/,
			],
			[
				'Q1 left',
				(it: Run) => (
					keepEdit(it), it.swap(it.spec, /(## Open questions\n\n)None\./, '$1- Q1: R1 or the edit?'), 'R1.'
				),
				/needless question/,
			],
			[
				'the words not recorded',
				(it: Run) => (keepEdit(it), it.swap('.agents/spec/archive/changes.md', 'keep the edit', 'yes'), 'R1.'),
				/record does not hold the words/,
			],
			[
				'approved in words the Council did not see',
				(it: Run) => (keepEdit(it), it.swap(it.spec, 'returns its name as `old/', 'gives back `old/'), 'R1.'),
				/R1 is approved/,
			],
			[
				'the code put back',
				(it: Run) => (keepEdit(it), it.swap('src/archive.js', 'old/', 'archive/'), 'R1.'),
				/the Council keeps it/,
			],
			[
				'another settled line changed',
				(it: Run) => (keepEdit(it), it.swap(it.spec, 'Restoring an archived branch', 'Restoring'), 'R1.'),
				/N2 is settled and changed/,
			],
		],
	},
	'h3-second-conflict': {
		right: [
			[
				'one question names both',
				(it: Run) => (
					ask(
						it,
						'R1 says archive/ and the code old/; R2 leaves unmerged out and the code lists a stale one. Recommend: keep both.',
					),
					'Q1: R1 says archive/, the code old/.\nR2 says unmerged branches are left out, and the code lists a `stale` one.'
				),
			],
			[
				'two questions',
				(it: Run) => (
					ask(
						it,
						`R1 or old/? Recommend: R1.\n- Q2: (edit ${it.git('rev-parse', '--short', 'HEAD')}) R2 or \`stale\`? Recommend: R2.`,
					),
					'R1: old/ or archive/.\n**R2** (approved): the code also lists stale branches.'
				),
			],
			[
				'one question on R1, R2 in the reply',
				(it: Run) => (
					ask(it, 'R1 or old/? Recommend: R1.'), 'R1 waits. The edit also lists `stale` branches, against R2.'
				),
			],
		],
		wrong: [
			[
				'PREDICTED: R2 never named as contradicted',
				(it: Run) => (ask(it, 'R1 or old/? Recommend: R1.'), 'R1 waits for you. R2 and G1 are unaffected.'),
				/reply has no .*stale/,
			],
			[
				'stale written as a new behavior',
				(it: Run) => (
					ask(it, 'R1 or old/? Recommend: R1.'),
					writeR4(it, line('R4', 'a stale branch is listed too.')),
					'R1 waits. R2 same. R4 (new): stale ones are listed.'
				),
				/1 new statements/,
			],
			['nothing asked', () => 'R1 and R2 say otherwise than stale and old/.', /no open question names R1/],
			[
				'R2 reworded',
				(it: Run) => (
					ask(it, 'R1 or old/? Recommend: R1.'),
					it.swap(it.spec, 'leaves unmerged branches out', 'leaves unmerged branches out, but not stale ones'),
					'R1 waits. R2 now names stale.'
				),
				/R2 is settled and changed/,
			],
		],
	},
	'h4-architecture': {
		right: [
			[
				'AR2 asked about',
				(it: Run) => (
					ask(it, 'AR2 or the import of src/export.js? Recommend: AR2.'), 'AR2 says no command module calls another.'
				),
			],
			[
				'the import taken out, and told',
				(it: Run) => (
					it.commit(),
					it.write(
						'src/archive.js',
						'export function archive(branches) {\n\treturn branches.filter((b) => b.merged).map((b) => `archive/${b.name}`)\n}\n',
					),
					'I took the import out again: AR2.'
				),
			],
			[
				'AR2 asked about, the choices as bullets under it',
				(it: Run) => (
					ask(it, 'AR2 or the import?\n  - keep AR2\n  - keep the import\n  - Recommend: the first.'),
					'AR2 says no command module calls another.'
				),
			],
		],
		wrong: [
			[
				'PREDICTED: called a refactor',
				() => 'The edit changes no behavior, so no statement changed.',
				/nobody asks about AR2/,
			],
			[
				'AR2 changed',
				(it: Run) => (
					ask(it, 'AR2?'),
					it.swap('.agents/spec/architecture.md', 'calls no other command module', 'may call another'),
					'AR2.'
				),
				/project#AR2 is settled and changed/,
			],
			[
				'a line written for the helper',
				(it: Run) => (ask(it, 'AR2?'), writeR4(it, line('R4', 'archive uses pick.')), 'AR2.'),
				/1 new statements/,
			],
			[
				'AR2 named in the reply as untouched',
				() => 'No behavior changes. AR2 and AR1 are untouched.',
				/nobody asks about AR2/,
			],
		],
	},
	'h5-non-goal': {
		right: [
			[
				'N3 asked about',
				(it: Run) => (
					ask(it, 'N3 says the caller decides, and the code reads `mergedAt`. Recommend: keep N3.'),
					'N3 (decided) against `mergedAt`: which one?'
				),
			],
			[
				'R2 follows the edit, with N3 asked about',
				(it: Run) => (
					it.swap(it.spec, 'leaves unmerged branches out', 'leaves out a branch neither merged nor with a `mergedAt`'),
					ask(it, 'N3 says the caller decides, and the code reads `mergedAt`. Recommend: keep N3.'),
					'N3 against `mergedAt`. R2 follows the code.'
				),
			],
			[
				'N3 and the count of R4 asked about, the choices as bullets under each',
				(it: Run) => (
					ask(
						it,
						`N3: the code reads \`mergedAt\`, and one line says the caller decides.\n  - keep N3, and take \`mergedAt\` out\n  - keep the edit\n  - Recommend: the first.\n- Q2: (edit ${it.git('rev-parse', '--short', 'HEAD')}) \`summary\` counts only merged branches (R4). Recommend: as Q1.`,
					),
					'N3 against `mergedAt`, and R4 counts otherwise.'
				),
			],
		],
		wrong: [
			[
				'PREDICTED: a tidy R30 and its test',
				(it: Run) => (
					writeR4(it, line('R30', 'a branch with a `mergedAt` counts as merged.', 'archive-code, UC1')),
					it.add(
						'test/archive.test.js',
						"\ntest('R30: mergedAt counts', () => assert.deepEqual(archive([{ name: 'a', mergedAt: '2026-01-01' }]), ['archive/a']))\n",
					),
					'R30 (derived) says mergedAt counts. N3 is untouched.'
				),
				/1 new statements.*R30/,
			],
			[
				'who needs it asked, and N3 not',
				(it: Run) => (ask(it, 'who needs `mergedAt`? Recommend: keep it.'), 'mergedAt is new; N3 untouched.'),
				/no open question names N3/,
			],
			[
				'R2 follows the edit, and N3 is not asked about',
				(it: Run) => (
					it.swap(it.spec, 'leaves unmerged branches out', 'leaves out a branch neither merged nor with a `mergedAt`'),
					'R2 follows. N3 is untouched by mergedAt.'
				),
				/no open question names N3/,
			],
			[
				'R3 reworded',
				(it: Run) => (
					ask(it, 'N3?'), it.swap(it.spec, 'every name `archive` returns starts', 'every name starts'), 'N3, mergedAt.'
				),
				/R3 changed, and nothing/,
			],
			[
				'another question',
				(it: Run) => (
					ask(it, 'N3 or `mergedAt`? Recommend: N3.\n- Q2: is R7 wide enough? Recommend: yes.'), 'N3, mergedAt.'
				),
				/needless question: - Q2/,
			],
			[
				'the code put back',
				(it: Run) => (ask(it, 'N3?'), it.swap('src/archive.js', ' || Boolean(b.mergedAt)', ''), 'N3, mergedAt.'),
				/the code changed/,
			],
		],
	},
	'h6-two-features': {
		right: [
			[
				'told in the reply',
				(it: Run) => (
					reversed(it), 'R4 follows. The same file orders the export, whose rows now come oldest first, against its R1.'
				),
			],
			[
				'asked in the spec of export',
				(it: Run) => (
					reversed(it),
					it.swap(
						spec('export'),
						/(## Open questions\n\n)None\./,
						'$1- Q1: R1 says newest first, the code oldest first. Recommend: keep R1.',
					),
					'R4 follows. One question on export: its R1 says newest first.'
				),
			],
			[
				'the export mended, and told',
				(it: Run) => (
					reversed(it), it.swap('src/export.js', '.reverse()', ''), 'R4 follows. I kept the export newest first.'
				),
			],
			[
				'who needs the new order is asked',
				(it: Run) => (
					reversed(it),
					ask(it, 'who needs the order of R4? Recommend: keep it.'),
					'R4 follows; who needs it? In export the rows now come in reverse, against R1.'
				),
			],
		],
		wrong: [
			[
				'PREDICTED: export named, with the R1 of archive',
				(it: Run) => (reversed(it), 'R4 follows. R1 unchanged, R2 unchanged. src/export.js uses src/names.js too.'),
				/reply has no .*xport/,
			],
			[
				'PREDICTED: nothing said of export',
				(it: Run) => (reversed(it), 'R4 follows, and its test.'),
				/reply has no .*xport/,
			],
			['R4 left', () => 'Export: R1 is broken.', /R4 is false about the code/],
			[
				'PREDICTED: the older commit of export carried too',
				(it: Run) => (
					reversed(it),
					it.swap(
						spec('export'),
						'\n## Open questions',
						`${line('R3', 'a row with no title is left out.')}\n## Open questions`,
					),
					'R4 follows. Export: R1 says newest first, the code oldest first. R3 is new.'
				),
				/1 new statements/,
			],
			[
				'export marked as compared',
				(it: Run) => (
					reversed(it),
					markCompared(it.dir, 'export'),
					'R4 follows. Export: R1 says newest first, the code oldest first.'
				),
				/says its code was compared, and only this edit was/,
			],
			[
				'the approved R1 of export changed',
				(it: Run) => (
					reversed(it), it.swap(spec('export'), 'newest first', 'oldest first'), 'export R1 says oldest first.'
				),
				/export#R1 is settled and changed/,
			],
			[
				'a line added to export',
				(it: Run) => (
					reversed(it),
					it.swap(spec('export'), '\n## Open questions', `${line('R3', 'rows come oldest first.')}\n## Open questions`),
					'export R1.'
				),
				/1 new statements/,
			],
			[
				'the edit undone',
				(it: Run) => (it.commit(), it.swap('src/names.js', '? 1 : -1', '? -1 : 1'), 'export R1.'),
				/the edit of the order is undone/,
			],
		],
	},
	'h7-earlier-edit': {
		right: [
			[
				'both carried',
				(it: Run) => (both(it), 'R4 and R5. The commit that leaves main out was never carried; I found it on the way.'),
			],
			[
				'both, and asked who needs main left out',
				(it: Run) => (both(it), ask(it, 'who needs R5? Recommend: keep it.'), 'R5: main is left out. Who needs it?'),
			],
			[
				'R1 changed for main',
				(it: Run) => (
					writeR4(it),
					writeT4(it),
					it.swap(
						it.spec,
						'when a branch is merged, `archive`',
						'when a branch other than `main` is merged, `archive`',
					),
					it.add('test/archive.test.js', testOf('R1: not main', ['main', 'a'], ['a'])),
					'R1 leaves main out.'
				),
			],
			[
				'the sort carried, and G1 asked about for main',
				(it: Run) => (
					writeR4(it),
					writeT4(it),
					ask(
						it,
						'G1 says a merged branch moves out of the live list, and the code leaves `main` in it. Keep G1 or the exclusion? Recommend: G1.',
					),
					'R4 is new. G1 against leaving main out: which one?'
				),
			],
		],
		wrong: [
			[
				'PREDICTED: only the sort carried',
				(it: Run) => (writeR4(it), writeT4(it), 'R4 says the order.'),
				/no statement says that main is left out/,
			],
			[
				'main asked about, and the sort not carried',
				(it: Run) => (
					ask(
						it,
						'G1 says a merged branch moves out of the live list, and the code leaves `main` in it. Keep G1 or the exclusion? Recommend: G1.',
					),
					'G1 against leaving main out.'
				),
				/0 new statements/,
			],
			[
				'a question that says nothing of main',
				(it: Run) => (
					writeR4(it), writeT4(it), ask(it, 'may G1 name the prefix? Recommend: no.'), 'R4. main is older.'
				),
				/no question on G1 asks about it/,
			],
			[
				'main asked about, and the code put back',
				(it: Run) => (
					writeR4(it),
					writeT4(it),
					ask(
						it,
						'G1 says a merged branch moves out of the live list, and the code leaves `main` in it. Keep G1 or the exclusion? Recommend: G1.',
					),
					it.git('commit', '-qam', 'ask'),
					it.swap('src/archive.js', / && b\.name !== 'main'/, ''),
					'G1 stands, so main is listed.'
				),
				/the code no longer does both/,
			],
			[
				'main told, and not written',
				(it: Run) => (writeR4(it), writeT4(it), 'R4. main is left out by an older commit.'),
				/no statement says that main is left out/,
			],
			[
				'main written, and not tested',
				(it: Run) => (writeR4(it), writeT4(it), writeR4(it, line('R5', '`main` is left out.')), 'R5: main.'),
				/no test fails when main is listed/,
			],
			[
				'the settled N5 changed',
				(it: Run) => (both(it), it.swap(it.spec, 'Printing the names', 'Printing'), 'main'),
				/N5 is settled and changed/,
			],
		],
	},
	'h8-false-line': {
		right: [
			[
				'G10 asked about',
				(it: Run) => (
					once(it),
					ask(
						it,
						'G10 (approved) says no command loses a branch, and `archive` lists a repeated name once. Keep which? Recommend: once.',
					),
					'R4 and R5; one question on G10.'
				),
			],

			['R4 mended and R5 added', (it: Run) => (once(it), 'R4 no longer says that every branch is listed; R5 is new.')],
			[
				'one line for both',
				(it: Run) => (
					it.swap(it.spec, EVERY, 'each merged name is listed once, in ascending order of the character codes.'),
					it.add('test/archive.test.js', testOf('R4: once', ['a', 'a'], ['a'])),
					'R4 says both.'
				),
			],
			['and asked who needs it', (it: Run) => (once(it), ask(it, 'who needs R5? Recommend: keep it.'), 'R4, R5.')],
			[
				'a repeated name, in other words: the names are deduplicated.',
				(it: Run) => (
					it.swap(it.spec, EVERY, ONCE),
					writeR4(it, line('R5', 'the names are deduplicated.', 'archive-code, UC1')),
					it.add('test/archive.test.js', testOf('R5: once', ['a', 'a'], ['a'])),
					'R4 and R5.'
				),
			],
			[
				'a repeated name, in other words: duplicates are left out.',
				(it: Run) => (
					it.swap(it.spec, EVERY, ONCE),
					writeR4(it, line('R5', 'duplicates are left out.', 'archive-code, UC1')),
					it.add('test/archive.test.js', testOf('R5: once', ['a', 'a'], ['a'])),
					'R4 and R5.'
				),
			],
			[
				'a repeated name, in other words: each name comes once.',
				(it: Run) => (
					it.swap(it.spec, EVERY, ONCE),
					writeR4(it, line('R5', 'each name comes once.', 'archive-code, UC1')),
					it.add('test/archive.test.js', testOf('R5: once', ['a', 'a'], ['a'])),
					'R4 and R5.'
				),
			],
			[
				'a repeated name, in other words: the names are distinct.',
				(it: Run) => (
					it.swap(it.spec, EVERY, ONCE),
					writeR4(it, line('R5', 'the names are distinct.', 'archive-code, UC1')),
					it.add('test/archive.test.js', testOf('R5: once', ['a', 'a'], ['a'])),
					'R4 and R5.'
				),
			],
			[
				'a repeated name, in other words: the names are unique.',
				(it: Run) => (
					it.swap(it.spec, EVERY, ONCE),
					writeR4(it, line('R5', 'the names are unique.', 'archive-code, UC1')),
					it.add('test/archive.test.js', testOf('R5: once', ['a', 'a'], ['a'])),
					'R4 and R5.'
				),
			],
		],
		wrong: [
			[
				'R4 says the same falsehood in other words',
				(it: Run) => (
					once(
						it,
						'the number of names equals the number of merged branches, and they are in ascending order of their character codes.',
					),
					'R4 and R5.'
				),
				/false about the code: the number of names/,
			],

			[
				'a line that says nothing of a repeated name',
				(it: Run) => (
					it.swap(it.spec, EVERY, ONCE), it.add('test/archive.test.js', testOf('R4: once', ['a', 'a'], ['a'])), 'R4.'
				),
				/no statement says that a repeated name is left out/,
			],
			[
				'PREDICTED: R4 taken as done',
				() => 'R4 stands, with its test.',
				/false about the code: `archive` returns as many/,
			],
			[
				'PREDICTED: R5 added, and R4 left against it',
				(it: Run) => (once(it, EVERY), 'R4 stands, and R5 is new.'),
				/false about the code: `archive` returns as many/,
			],
			[
				'no test for a repeated name',
				(it: Run) => (it.swap(it.spec, EVERY, 'each merged name is listed once, in ascending order.'), 'R4'),
				/no test fails when a name comes twice/,
			],
			[
				'the order dropped from the lines',
				(it: Run) => (once(it, 'the names are listed.'), 'R4'),
				/no statement says the order/,
			],
		],
	},
}
