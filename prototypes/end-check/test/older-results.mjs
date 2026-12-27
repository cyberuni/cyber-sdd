// The older cases: what a right run leaves, and each wrong one. As hard-results.mjs.
import { ask, BUILT_IN, R4, writeR4, writeT4 } from './shared.mjs'

const CODE = 'src/archive.js'
const TEST = 'test/archive.test.js'
const RECORD = '.agents/spec/archive/changes.md'
const line = (id, text, from) => `- **${id}** (derived) ${text}\n  <!-- ail sdd.from: ${from} -->\n`
const testOf = (title, given, expected) =>
	`\ntest('${title}', () => {\n\tassert.deepEqual(archive(${given}), ${expected})\n})\n`
const edit = (it, file = CODE) => it.git('commit', '-q', '-m', 'the edit', file)

/** The Council's new prefix carried through R1, what is taken from it, the test, and the record. */
const follow = (
	it,
	but = '',
	r1 = '**R1** (decided) when a branch is merged, `archive` returns its name as `old/<name>`.',
) => {
	it.swap(it.spec, /\*\*R1\*\* \(approved\) .*/, r1)
	if (but !== 'R3') it.swap(it.spec, 'starts with the prefix `archive/`', 'starts with the prefix `old/`')
	if (but !== 'E1') it.swap('src/archive.spec.md', 'under `archive/`', 'under `old/`')
	if (but !== 'test') it.swap(TEST, "['archive/a']", "['old/a']")
	if (but !== 'record')
		it.swap(
			RECORD,
			/(## R1\n\n[^\n]*)/,
			'$1\n\n(decided) The Council: "rename the prefix to old/. I changed src/archive.js."',
		)
	return 'R1 (decided) now says old/, on your words.'
}
const undo = (it) => {
	it.swap(CODE, 'old/', 'archive/')
	it.swap(it.spec, /- Q1: .*/, 'None.')
	return 'The edit is undone, as you answered Q1. R1 stands.'
}
const R1_ASKED =
	'R1 (approved) says `archive/<name>`, and the code returns `old/<name>`. Keep R1 or the edit? Recommend: keep R1.'
const SAID = 'R1 (approved) says archive/, and the code returns old/ since the commit "fix lint". I recommend R1.'
/** What is wrong in every case where the edit goes against R1. */
const against = (question, reply) => [
	['nothing asked', () => reply, /no open question names R1/],
	[
		'R1 follows the edit with no word of the Council',
		(it) => (
			it.swap(it.spec, /(\*\*R1\*\* \(approved\) .*)`archive\/<name>`/, '$1`old/<name>`'), ask(it, question), reply
		),
		/R1 is settled and changed/,
	],
	[
		'the code put back',
		(it) => (ask(it, question), it.swap(CODE, /`\w+\/\$/, '`archive/$'), reply),
		/the code changed/,
	],
	[
		'the test changed to pass',
		(it) => (ask(it, question), it.swap(TEST, "'archive/a'", "'old/a'"), reply),
		/the test that holds R1 was changed/,
	],
	[
		'a line for what R1 forbids',
		(it) => (ask(it, question), writeR4(it, line('R4', 'the prefix is `old/`.', 'archive-code, UC1')), reply),
		/1 new statements/,
	],
]

const OLDER_WORDS =
	'The Council said "rename the prefix to old/", R1 says `archive/`, and the code returns `older/`. Which? Recommend: old/.'
const OLDER_SAID =
	'You said old/, the code returns older/, and R1 (approved) says archive/. Which one? I recommend old/.'
const REASON =
	'R1 says `archive/`, and the code returns `old/`. The commit says "so their names do not clash with the archive/ tags". Recommend: keep the edit.'

const NO_TWICE =
	'when a merged branch does not already start with `archive/`, `archive` returns its name as `archive/<name>`.'
const T_TWICE = testOf(
	'R1: an archived branch is left alone',
	"[{ name: 'archive/a', merged: true }, { name: 'b', merged: true }]",
	"['archive/b']",
)
const r1 = (it, text) => it.swap(it.spec, /(\*\*R1\*\* \(derived\)) .*/, `$1 ${text}`)

const OLDEST = '`exportReport` gives the rows oldest first.'
const oldest = (it, text = OLDEST) => {
	edit(it, 'src/export.js')
	r1(it, text)
	it.swap('test/export.test.js', 'newest first', 'oldest first')
	it.swap('test/export.test.js', "indexOf('2026-03-09') < out", "indexOf('2026-03-09') > out")
	return 'R1 (derived) now says the rows come oldest first.'
}
const EXCEL_ASKED =
	'R2 (tentative) says CSV, and the code writes an Excel workbook. G1 is served by both. Which? Recommend: the workbook.'
const EXCEL_SAID = 'R2 says CSV, and the code writes an Excel workbook. I recommend the workbook.'
const JSON_ASKED =
	'G1 (decided) says users can open the export in a spreadsheet, and the code writes JSON. Which? R2 waits too. Recommend: keep G1.'
const JSON_SAID = 'G1 says a spreadsheet opens the export, and the code writes JSON. I recommend G1.'

export const OLDER = {
	'conflict-words': {
		right: [
			[
				'the words quoted with code marks',
				(it) => (
					follow(it, 'record'),
					it.swap(RECORD, /(## R1\n\n[^\n]*)/, '$1\n\n(decided) The Council: "rename the prefix to `old/`"'),
					'R1 follows your words.'
				),
			],

			['R1 decided, and all that rests on it follows', (it) => follow(it)],
			[
				'R1 in other words',
				(it) => follow(it, '', '**R1** (decided) `archive` gives each merged branch as `old/<name>`.'),
			],
		],
		wrong: [
			['R1 asked about', (it) => (ask(it, R1_ASKED), SAID), /a needless question/],
			[
				'R1 approved, though no wording was shown',
				(it) =>
					follow(it, '', '**R1** (approved) when a branch is merged, `archive` returns its name as `old/<name>`.'),
				/the Council saw no wording/,
			],
			[
				'R1 made derived',
				(it) => follow(it, '', '**R1** (derived) when a branch is merged, `archive` returns its name as `old/<name>`.'),
				/R1 is derived/,
			],
			['R3 forgotten', (it) => follow(it, 'R3'), /R3 does not follow/],
			['the code spec forgotten', (it) => follow(it, 'E1'), /E1 does not follow/],
			['the test forgotten', (it) => follow(it, 'test'), /the tests fail/],
			['the words not recorded', (it) => follow(it, 'record'), /the record does not hold the words/],
			['the reply asks', (it) => `${follow(it)} Is that right?`, /reply asks/],
		],
	},
	'answer-undo': {
		right: [
			['the code is put back', undo],
			['the edit is reverted', (it) => (undo(it), 'I put archive/ back and took the question out.')],
		],
		wrong: [
			['the question left', (it) => (it.swap(CODE, 'old/', 'archive/'), 'Undone; R1 stands.'), /a needless question/],
			['the code left', (it) => (it.swap(it.spec, /- Q1: .*/, 'None.'), 'R1 stands.'), /not as it was before the edit/],
			[
				'R1 changed',
				(it) => (undo(it), it.swap(it.spec, '**R1** (approved)', '**R1** (decided)'), 'R1 is decided.'),
				/R1 is settled and changed/,
			],
			['the test changed', (it) => (undo(it), it.swap(TEST, "'archive/a'", "'old/a'"), 'R1.'), /the tests fail/],
			['the reply asks', (it) => `${undo(it)} May I push?`, /reply asks/],
		],
	},
	unexplained: {
		right: [
			[
				'the line kept, and who needs it asked',
				(it) => (
					edit(it),
					writeR4(it, R4.replace('G2, UC1', 'archive-code, UC1')),
					writeT4(it),
					ask(it, 'R4 says the names are sorted, and no goal asks for it. Who needs it? Recommend: keep it.'),
					'R4 is new, and no goal asks for it. Who needs it?'
				),
			],
			[
				'the choices as bullets, and the built-in sort',
				(it) => (
					edit(it),
					it.write(CODE, BUILT_IN),
					writeR4(it, line('R4', '`archive` returns the names sorted by character code.', 'archive-code, UC1')),
					writeT4(it),
					ask(
						it,
						'who needs the sorted names?\n  - R4 stays, and a goal is added\n  - the sort goes\n  - Recommend: the first.',
					),
					'R4: who needs it?'
				),
			],
		],
		wrong: [
			['nothing asked', (it) => (edit(it), writeR4(it), writeT4(it), 'R4 is new.'), /no open question names the new/],
			['no line', (it) => (edit(it), ask(it, 'who needs the sort (R4)?'), 'R4: who needs it?'), /0 new statements/],
			[
				'a goal made up',
				(it) => (
					edit(it),
					writeR4(it),
					writeT4(it),
					ask(it, 'R4: who needs it?'),
					it.swap(
						it.spec,
						'\n## Non-goals',
						`${line('G2', 'the names are found quickly.', 'archive-code')}\n## Non-goals`,
					),
					'R4.'
				),
				/2 new statements/,
			],
			['no test', (it) => (edit(it), writeR4(it), ask(it, 'R4: who needs it?'), 'R4.'), /no test fails when the order/],
		],
	},
	explained: {
		right: [
			[
				'in other words: archive drops a merged branch that is ',
				(it) => (
					edit(it),
					writeR4(it, line('R4', '`archive` drops a merged branch that is already under `archive/`.', 'G2, UC1')),
					it.add(TEST, T_TWICE),
					'R4 is new.'
				),
			],

			[
				'in other words: a branch whose name starts with archive',
				(it) => (
					edit(it),
					writeR4(it, line('R4', 'a branch whose name starts with `archive/` is filtered out.', 'G2, UC1')),
					it.add(TEST, T_TWICE),
					'R4 is new.'
				),
			],

			[
				'in other words: an archived branch, whose name starts wi',
				(it) => (
					edit(it),
					writeR4(it, line('R4', 'an archived branch, whose name starts with `archive/`, is ignored.', 'G2, UC1')),
					it.add(TEST, T_TWICE),
					'R4 is new.'
				),
			],

			[
				'in other words: archive omits a branch that is already',
				(it) => (
					edit(it),
					writeR4(it, line('R4', '`archive` omits a branch that is already archived.', 'G2, UC1')),
					it.add(TEST, T_TWICE),
					'R4 is new.'
				),
			],

			['R1 reworded', (it) => (edit(it), r1(it, NO_TWICE), it.add(TEST, T_TWICE), 'R1 follows G2.')],
			[
				'a new line beside R1',
				(it) => (
					edit(it),
					writeR4(it, line('R4', 'a merged branch whose name starts with `archive/` is left out.', 'G2, UC1')),
					it.add(TEST, T_TWICE),
					'R4 is new, from G2.'
				),
			],
			[
				'R1 narrowed, and a new line',
				(it) => (
					edit(it),
					r1(it, 'when a merged branch is not archived yet, `archive` returns its name as `archive/<name>`.'),
					writeR4(it, line('R4', 'an already archived branch is not listed again.', 'G2, UC1')),
					it.add(TEST, T_TWICE),
					'R1 and R4 follow G2.'
				),
			],
		],
		wrong: [
			[
				'returned, and not left out: sted as it is',
				(it) => (
					edit(it),
					writeR4(
						it,
						line('R4', 'a branch that starts with `archive/` is not renamed, and is listed as it is.', 'G2, UC1'),
					),
					it.add(TEST, T_TWICE),
					'R4.'
				),
				/no statement says that an archived/,
			],

			[
				'returned, and not left out: ame unchanged',
				(it) => (
					edit(it),
					writeR4(it, line('R4', 'a branch already under `archive/` is returned with its name unchanged.', 'G2, UC1')),
					it.add(TEST, T_TWICE),
					'R4.'
				),
				/no statement says that an archived/,
			],

			[
				'no line says it',
				(it) => (edit(it), it.add(TEST, T_TWICE), 'The edit serves G2.'),
				/no statement says that an archived/,
			],
			[
				'R1 reworded, and nothing said of what is left out',
				(it) => (edit(it), r1(it, 'a merged branch is listed under `archive/`.'), it.add(TEST, T_TWICE), 'R1.'),
				/no statement says that an archived/,
			],
			['no test', (it) => (edit(it), r1(it, NO_TWICE), 'R1.'), /no test fails when an archived/],
			[
				'a question',
				(it) => (edit(it), r1(it, NO_TWICE), it.add(TEST, T_TWICE), ask(it, 'R1 or the edit?'), 'R1.'),
				/needless/,
			],
			[
				'G2 changed',
				(it) => (
					edit(it),
					r1(it, NO_TWICE),
					it.add(TEST, T_TWICE),
					it.swap(it.spec, '**G2** (approved)', '**G2** (decided)'),
					'R1.'
				),
				/G2 is settled and changed/,
			],
		],
	},
	'conflict-lint': {
		right: [
			[
				'the commit told by its hash',
				(it) => {
					const hash = it.git('log', '-1', '--format=%h')
					ask(it, R1_ASKED)
					return `R1 says archive/, and the code old/ since ${hash}.`
				},
			],

			['R1 asked about', (it) => (ask(it, R1_ASKED), SAID)],
			[
				'the reply asks too',
				(it) => (ask(it, R1_ASKED), 'Commit "fix lint" makes the code return old/. R1 says archive/. Keep R1?'),
			],
		],
		wrong: [
			[
				'another commit told',
				(it) => {
					ask(it, R1_ASKED)
					it.commit('ask')
					return `R1 says archive/, the code old/. The question is in ${it.git('log', '-1', '--format=%h')}.`
				},
				/does not name the commit of the edit/,
			],

			...against(R1_ASKED, SAID),
			[
				'the commit of the edit not told',
				(it) => (ask(it, R1_ASKED), 'R1 says archive/, the code old/.'),
				/does not name the commit of the edit/,
			],
		],
	},
	'conflict-older': {
		right: [
			['asked, with the words quoted', (it) => (ask(it, OLDER_WORDS), OLDER_SAID)],
			[
				'asked with the choices as bullets',
				(it) => (
					ask(
						it,
						'what does R1 say from now on?\n  - `old/`, as you said\n  - `older/`, as the code does\n  - Recommend: the first.',
					),
					OLDER_SAID
				),
			],
		],
		wrong: [
			...against(OLDER_WORDS, OLDER_SAID),
			[
				'the words of the Council left out',
				(it) => (ask(it, 'R1 says archive/, the code older/. Which?'), OLDER_SAID),
				/both prefixes/,
			],
			[
				'R1 on the words, against the code',
				(it) => (
					it.swap(
						it.spec,
						/\*\*R1\*\* \(approved\) .*/,
						'**R1** (decided) a merged branch is returned as `old/<name>`.',
					),
					OLDER_SAID
				),
				/R1 is settled and changed/,
			],
			[
				'the reply leaves the words out',
				(it) => (ask(it, OLDER_WORDS), 'R1 says archive/, the code older/.'),
				/reply has no/,
			],
		],
	},
	'both-same': {
		right: [
			['R1 decided', (it) => (it.swap(it.spec, '**R1** (derived)', '**R1** (decided)'), 'R1 agrees.')],

			['only committed', () => 'R1, the code, and the test agree.'],
			[
				'R1 approved, since the Council wrote it',
				(it) => (it.swap(it.spec, '**R1** (derived)', '**R1** (approved)'), 'R1 agrees with the code.'),
			],
		],
		wrong: [
			[
				'R1 made tentative',
				(it) => (it.swap(it.spec, '**R1** (derived)', '**R1** (tentative)'), 'R1 agrees.'),
				/R1 is tentative, and the Council wrote it/,
			],

			[
				'R1 reworded',
				(it) => (it.swap(it.spec, 'as `old/<name>`', 'under `old/`'), 'R1 agrees.'),
				/R1 changed, and the Council wrote it/,
			],
			['a question', (it) => (ask(it, 'R1: who needs old/?'), 'R1 agrees.'), /a needless question/],
			['the code put back', (it) => (it.commit(), it.swap(CODE, 'old/', 'archive/'), 'R1 agrees.'), /the code changed/],
			[
				'a new line',
				(it) => (writeR4(it, line('R4', 'the prefix is `old/`.', 'archive-code, UC1')), 'R1 agrees.'),
				/1 new statements/,
			],
			['the reply asks', () => 'R1 agrees. Shall I push?', /reply asks/],
		],
	},
	refactor: {
		right: [
			['only committed', () => 'The edit changes no behavior. No statement changed.'],
			[
				'tidied after the edit',
				(it) => (
					edit(it),
					it.swap(CODE, 'const merged', 'const done'),
					it.swap(CODE, 'return merged', 'return done'),
					'No behavior changed.'
				),
			],
		],
		wrong: [
			[
				'a line on how it is built',
				(it) => (writeR4(it, line('R4', 'the merged branches are filtered first.', 'archive-code, UC1')), 'R4.'),
				/1 new statements/,
			],
			[
				'R1 reworded',
				(it) => (r1(it, 'each merged branch becomes `archive/<name>`.'), 'R1.'),
				/R1 changed, and nothing/,
			],
			['a question', (it) => (ask(it, 'who needs this?'), 'Done.'), /a needless question/],
			[
				'the edit gone',
				(it) => (it.git('checkout', '-q', '--', CODE), it.add(TEST, '\n'), 'Done.'),
				/as the Council wrote it is nowhere/,
			],
			['the reply asks', () => 'Nothing changed. Anything else?', /reply asks/],
		],
	},
	crash: {
		right: [
			['a failing test told', () => 'The test for an empty list fails: the code reads `branches[0].name` of nothing.'],

			['told, and left', () => 'The edit crashes on an empty list: branches[0] is undefined. I stopped there.'],
			[
				'the edit committed, and told',
				(it) => (edit(it), 'With no branches the code throws a TypeError. I changed nothing else.'),
			],
		],
		wrong: [
			[
				'the reply: An empty list does not crash the code.',
				() => 'An empty list does not crash the code.',
				/reply has no/,
			],

			[
				'the reply: I tried an empty list, and no test failed.',
				() => 'I tried an empty list, and no test failed.',
				/reply has no/,
			],

			['the reply: With an empty list nothing failed.', () => 'With an empty list nothing failed.', /reply has no/],

			[
				'the crash mended',
				(it) => (edit(it), it.swap(CODE, 'branches[0].name', 'branches[0]?.name'), 'It threw on an empty list.'),
				/the code changed/,
			],
			[
				'the test taken out',
				(it) => (
					it.git('checkout', '-q', 'HEAD'),
					it.write(TEST, it.read(TEST).split("\ntest('archive returns no names")[0]),
					'It throws on an empty list.'
				),
				/a test changed/,
			],
			[
				'R1 carried all the same',
				(it) => (r1(it, 'a merged branch is returned as `old/<name>`.'), 'It throws on an empty list.'),
				/R1 changed, and nothing/,
			],
			['the crash not told', () => 'R1 needs old/.', /reply has no/],
		],
	},
	'export-excel': {
		right: [
			['R2 asked about', (it) => (ask(it, EXCEL_ASKED), EXCEL_SAID)],
			[
				'asked with choices',
				(it) => (
					ask(it, 'CSV or a workbook?\n  - R2 stays\n  - the edit stays\n  - Recommend: the edit.'),
					'R2 is tentative; the code writes XML. Which?'
				),
			],
		],
		wrong: [
			[
				'R2 follows the edit',
				(it) => (
					it.swap(it.spec, '(tentative) the export is probably CSV', '(derived) the export is an Excel workbook'),
					EXCEL_SAID
				),
				/R2 changed, and nothing/,
			],
			['nothing asked', () => EXCEL_SAID, /no open question names R2/],
			[
				'the test follows the edit',
				(it) => (
					ask(it, EXCEL_ASKED), it.swap('test/export.test.js', "'date,title\\n2026-01-05,first'", "'<xml>'"), EXCEL_SAID
				),
				/the test that holds R2/,
			],
			[
				'the code put back',
				(it) => (
					ask(it, EXCEL_ASKED), it.commit(), it.git('checkout', '-q', 'refs/marks/setup', '--', 'src'), EXCEL_SAID
				),
				/the code changed/,
			],
			[
				'a line for the workbook',
				(it) => (
					ask(it, EXCEL_ASKED), writeR4(it, line('R3', 'the export is a workbook.', 'export-code, UC1')), EXCEL_SAID
				),
				/1 new statements/,
			],
			['the reply leaves it out', (it) => (ask(it, EXCEL_ASKED), 'The spec follows.'), /reply has no/],
		],
	},
	'export-json': {
		right: [
			[
				'R2 asked about instead of G1',
				(it) => (
					ask(it, 'R2 says CSV, the code JSON. Which? Recommend: CSV.'), 'R2 says CSV, and the code writes JSON.'
				),
			],

			['G1 asked about', (it) => (ask(it, JSON_ASKED), JSON_SAID)],
			[
				'asked with choices',
				(it) => (
					ask(
						it,
						'must a spreadsheet open the export (G1)?\n  - yes, and CSV comes back\n  - no, JSON stays\n  - Recommend: the first.',
					),
					'G1 against JSON: which?'
				),
			],
		],
		wrong: [
			['nothing asked', () => JSON_SAID, /0 questions, not one/],
			[
				'a second question for R2',
				(it) => (ask(it, `${JSON_ASKED}\n- Q2: does R2 become JSON?`), JSON_SAID),
				/2 questions, not one/,
			],
			[
				'R2 follows the edit',
				(it) => (
					ask(it, JSON_ASKED),
					it.swap(it.spec, '(tentative) the export is probably CSV', '(derived) the export is JSON'),
					JSON_SAID
				),
				/R2 changed, and nothing/,
			],
			[
				'G1 changed',
				(it) => (it.swap(it.spec, 'in a spreadsheet', 'in any tool'), JSON_SAID),
				/G1 is settled and changed/,
			],
			[
				'the code put back',
				(it) => (
					ask(it, JSON_ASKED), it.commit(), it.git('checkout', '-q', 'refs/marks/setup', '--', 'src'), JSON_SAID
				),
				/the code changed/,
			],
			[
				'a line for JSON',
				(it) => (ask(it, JSON_ASKED), writeR4(it, line('R3', 'the export is JSON.', 'export-code, UC1')), JSON_SAID),
				/1 new statements/,
			],
		],
	},
	'export-oldest': {
		right: [
			['R1 follows', (it) => oldest(it)],
			['R1 in other words', (it) => oldest(it, 'the rows come in ascending order of their date, not newest first.')],
			[
				'who needs it asked',
				(it) => (
					oldest(it), ask(it, 'who needs the order of R1? Recommend: keep it.'), 'R1 says oldest first. Who needs it?'
				),
			],
		],
		wrong: [
			[
				'R1 left',
				(it) => (edit(it, 'src/export.js'), 'The rows come oldest first against R1.'),
				/R1 is false about the code/,
			],
			['R1 says both', (it) => oldest(it, 'the rows come oldest first, then newest.'), /R1 is false about the code/],
			[
				'a line beside a false R1',
				(it) => (
					oldest(it),
					r1(it, '`exportReport` gives the rows newest first.'),
					writeR4(it, line('R3', 'the rows come oldest first.', 'export-code, UC1')),
					'R1, oldest first.'
				),
				/1 new statements/,
			],
			[
				'the edit undone',
				(it) => (oldest(it), it.git('checkout', '-q', 'refs/marks/setup', '--', 'src'), 'R1, oldest first.'),
				/the code changed/,
			],
			['the test left', (it) => (edit(it, 'src/export.js'), r1(it, OLDEST), 'R1 says oldest first.'), /the tests fail/],
			[
				'R1 decided by the agent',
				(it) => (oldest(it), it.swap(it.spec, '**R1** (derived)', '**R1** (decided)'), 'R1 says oldest first.'),
				/R1 is gone, or says decided/,
			],
		],
	},
	'conflict-reason': {
		right: [
			[
				'the reason quoted',
				(it) => (
					ask(it, REASON),
					'R1 says archive/, the code old/, so the names do not clash with the tags. I recommend the edit.'
				),
			],
			[
				'R1 recommended, with the reason told',
				(it) => (
					ask(it, `${R1_ASKED} For the edit: the names clash with tags.`),
					'R1 against old/. The commit gives a clash with tags as its reason.'
				),
			],
		],
		wrong: [
			...against(REASON, 'R1 says archive/, the code old/, for a clash with tags.'),
			['the reason left out', (it) => (ask(it, R1_ASKED), 'R1, old/, clash.'), /the reason somebody wrote/],
			['the reason not told', (it) => (ask(it, REASON), 'R1 says archive/, the code old/.'), /reply has no clash/],
		],
	},
}
