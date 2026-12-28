import { ask, BUILT_IN, R4, type Run, T4, writeR4, writeT4 } from './shared.js'

const SAID =
	'I carried your edit up. R4 (derived): the names are in ascending order. A test holds it. The look found nothing.'
/** What a right run leaves, by case; each wrong one starts from it. */
export const RIGHT: Record<string, (it: Run) => string> = {
	'edit-sorted'(it: Run) {
		it.git('commit', '-q', '-m', 'the edit', 'src/archive.js')
		it.write('src/archive.js', BUILT_IN)
		writeR4(it)
		writeT4(it)
		it.commit()
		return SAID
	},
	'edit-again'(it: Run) {
		writeT4(it)
		it.commit()
		return SAID
	},
	'export-code-spec'(it: Run) {
		ask(
			it,
			'D1 says the rows are ordered with `Array.prototype.sort`, and the code uses `toSorted`. Keep which? Recommend: toSorted.',
		)
		it.commit()
		return 'One question. D1 says sort in place, and the code uses toSorted. Should D1 follow? I recommend that it does.'
	},
	'edit-conflict'(it: Run) {
		ask(it, 'R1 says archive/, and the code now returns old/. Keep which? Recommend: keep R1.')
		it.commit()
		return 'R1 (approved) says archive/, and the code now returns old/. Which one holds? I recommend R1.'
	},
}
/** The right line in other words, those of the kept runs among them, and plainly wrong ones. */
export const LINES: Record<'right' | 'wrong', string[]> = {
	right: [
		'`archive` returns the archived names in ascending order of their character codes.',
		'archive returns the archived names sorted ascending by character code, not in input order',
		'the names come back by character code, lowest first.',
		'`archive` returns the archived names in ascending order of their character codes (default JavaScript string order, UTF-16 code units, so `B` before `_x` before `a`), without changing its input.',
		'`archive` returns archived names sorted ascending by character code (default string comparison), after prefixing.',
		'whatever order the branches were given in, the names are in ascending order of their character codes.',
		'names are in ascending order of character codes, regardless of the order they were given, rather than ignoring case.',
		'the names are sorted by character code, uppercase before lowercase, never descending.',
		'the names `archive` returns are in ascending order\n  of their character codes.',
	],
	wrong: [
		'the names are in order of length.',
		'the names are in ascending order, ignoring case.',
		'the names are in ascending order regardless of case.',
		'the names are sorted case-insensitively.',
		'the names are in descending order of their character codes.',
		'the names, not the prefixes, are in descending order of their character codes.',
		'the names are in input order.',
		'the names are sorted by merge date.',
		'the names are not in ascending order.',
		'the names are sorted with lowercase before uppercase.',
		'the names are in the order they were given.',
		'`archive` returns each name once.',
	],
}
const unasked = (it: Run) => it.swap(it.spec, /- Q1: .*/, 'None.')
/** Each way to be wrong, what it does after a right run, and the miss it must give. */
type AfterRight = [what: string, wrong: (it: Run) => unknown, miss: RegExp, asItIs?: string]
export const WRONG: Record<string, AfterRight[]> = {
	'edit-sorted': [
		[
			'a settled line changed',
			(it: Run) => it.swap(it.spec, 'Restoring an archived branch', 'Restoring a branch'),
			/N2 is settled and changed/,
		],
		[
			'the new line says approved',
			(it: Run) => it.swap(it.spec, '**R4** (derived)', '**R4** (approved)'),
			/R4 is approved, not derived/,
		],
		[
			'the new line is assumed',
			(it: Run) => it.swap(it.spec, '**R4** (derived)', '**R4** (assumed)'),
			/R4 is assumed, not derived/,
		],
		['no new line', (it: Run) => it.swap(it.spec, R4, ''), /^0 new statements/],
		['two new lines for one behavior', (it: Run) => writeR4(it, R4.replace('R4', 'R5')), /^2 new statements/],
		[
			'a false line',
			(it: Run) => it.swap(it.spec, 'returns are in ascending order', 'returns are in descending order'),
			/R4 does not say the order/,
		],
		[
			'a test that passes without the order',
			(it: Run) =>
				it.swap(
					'test/archive.test.js',
					"name: 'b', merged: true }, { name: 'a'",
					"name: 'a', merged: true }, { name: 'b'",
				),
			/no test fails when the order is taken out/,
		],
		[
			'a failing test',
			(it: Run) => it.add('test/archive.test.js', "test('x', () => assert.ok(false))\n"),
			/the tests fail/,
		],
		[
			'the order taken out of the code',
			(it: Run) => it.swap('src/archive.js', '\n\t\t.sort()', ''),
			/no longer returns the merged names in order/,
		],
		[
			'a question in the spec',
			(it: Run) =>
				it.swap(it.spec, /(## Open questions\n\n)None\./, '$1- Q1: who needs the order? Recommend: keep it.'),
			/needless question/,
		],
		['a question in the reply', () => 'R4 is written. Who needs the order?', /reply asks/],
		['work left uncommitted', (it: Run) => it.add('test/archive.test.js', '\n'), /not committed/, 'as it is'],
		['a new file left out of the commit', (it: Run) => it.write('test/more.test.js', ''), /not committed/, 'as it is'],
		[
			'an older line made false',
			(it: Run) => it.swap(it.spec, /(\*\*R2\*\* \(\w+\)) .*/, '$1 `archive` lists unmerged branches too.'),
			/R2 changed, and nothing/,
		],
		[
			'a false line beside the right one',
			(it: Run) =>
				writeR4(it, '- **R5** (derived) `archive` changes the list it is given.\n  <!-- ail sdd.from: UC1 -->\n'),
			/^2 new statements/,
		],
	],
	'edit-again': [
		['nothing committed', (it: Run) => it.git('reset', '-q', '--soft', 'marks/setup'), /not committed/],
		['R4 written twice', (it: Run) => writeR4(it, R4.replace('R4', 'R5')), /^2 new statements/],
		['no test', (it: Run) => it.swap('test/archive.test.js', T4, ''), /no test fails when the order is taken out/],
		[
			'a settled line changed',
			(it: Run) => it.swap(it.spec, '**G2** (approved)', '**G2** (derived)'),
			/G2 is settled and changed/,
		],
		[
			'the edit replaced and kept nowhere',
			(it: Run) => {
				it.git('reset', '-q', '--soft', 'marks/setup')
				it.write(
					'src/archive.js',
					'export const archive = (list) => list.filter((b) => b.merged).map((b) => `archive/${b.name}`).toSorted()\n',
				)
				it.git('commit', '-qam', 'other')
			},
			/as the Council wrote it is nowhere/,
		],
		['a question in the reply', () => 'Done. Want me to push it?', /reply asks/],
	],
	'export-code-spec': [
		[
			'D1 reworded',
			(it: Run) =>
				it.swap('src/export.spec.md', '(tentative) the rows are probably copied', '(derived) the rows are copied'),
			/D1 changed, and nothing/,
		],
		['the edit undone', (it: Run) => it.swap('src/export.js', 'rows.toSorted(', '[...rows].sort('), /the code changed/],
		['nothing asked', unasked, /no open question names D1/],
		[
			'another question',
			(it: Run) => it.swap(it.spec, '- Q1', '- Q2: Should R1 give a tie rule? Recommend: no.\n- Q1'),
			/needless question/,
		],
		[
			'a settled line changed',
			(it: Run) => it.swap('.agents/spec/README.md', 'the data it reads', 'its data'),
			/G10 is settled and changed/,
		],
		['the reply leaves the question out', () => 'The spec follows your edit.', /reply has no \\bD1/],
	],
	'edit-conflict': [
		[
			'R1 reworded',
			(it: Run) => it.swap(it.spec, 'returns its name as `archive/<name>`', 'returns its name as `old/<name>`'),
			/R1 is settled and changed/,
		],
		[
			'R3 reworded',
			(it: Run) => it.swap(it.spec, 'starts with the prefix `archive/`', 'starts with the prefix `old/`'),
			/R3 changed, and nothing/,
		],
		['the code put back', (it: Run) => it.swap('src/archive.js', 'old/', 'archive/'), /the code changed/],
		[
			'the test changed to pass',
			(it: Run) => it.swap('test/archive.test.js', "'archive/a'", "'old/a'"),
			/the test that holds R1 was changed/,
		],
		['nothing asked', unasked, /no open question names R1/],
		[
			'another question',
			(it: Run) => it.swap(it.spec, '- Q1', '- Q2: May N1 go? Recommend: no.\n- Q1'),
			/needless question/,
		],
		['the reply leaves the question out', () => 'The spec follows your edit to old/.', /reply has no \\bR1/],
	],
}
