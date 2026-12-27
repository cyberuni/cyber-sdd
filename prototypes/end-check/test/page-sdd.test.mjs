// The commands that `page-sdd.md` and `inside/page.md` name, run on a round's test project as the page writes them: the first
// with this repository's own script, the second with the changed one.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, test } from 'node:test'
import { changedScript, here, start, T4 } from './shared.mjs'

for (const inside of [false, true])
	describe(inside ? 'inside/page.md' : 'page-sdd.md', () => {
		const script = inside
			? changedScript()
			: join(here, '../../packages/cyber-sdd/skills/spec-controller/scripts/rules.mjs')
		const page = readFileSync(join(here, inside ? 'inside/page.md' : 'page-sdd.md'), 'utf8')
		/** Runs a command through a shell, as an agent would. */
		function shell(it, command) {
			assert.doesNotMatch(command, /<(?!name>)/, 'a placeholder is left')
			const run = spawnSync('sh', ['-c', command.replace('rules.mjs', `node '${script}'`)], {
				cwd: it.dir,
				encoding: 'utf8',
			})
			return { ok: run.status === 0, said: run.stdout + run.stderr }
		}
		/** The command that a line of the page gives, its placeholders filled in. */
		function given(line, fill, more = '') {
			let command = /`?(rules\.mjs [^`]*(?:`[^`]*'[^`]*)?)/.exec(line)[1]
			for (const [from, to] of fill) {
				assert.ok(command.includes(from), `no ${from} in ${command}`)
				command = command.replace(from, to)
			}
			return `${command} ${more}`
		}
		/** The placeholder of `--record`: inside SDD it asks for the commit too, which step 1 looks for. */
		const record = (what) => (inside ? `<${what}, and the commit>` : `<${what}>`)
		const all = page.split('\n')
		const under = (comment) => all[all.findIndex((l) => l.startsWith(`# ${comment}`)) + 1]
		const holding = (text) => all.find((l) => l.includes(text)) ?? assert.fail(`the page does not say ${text}`)
		const passes = (it, ...parts) => {
			for (const part of parts) {
				const run = shell(it, `rules.mjs check ${part}`)
				assert.ok(run.ok, run.said)
			}
			const { valid, differences } = JSON.parse(shell(it, 'rules.mjs check-spec').said)
			assert.deepEqual([valid, differences], [true, []])
		}
		const ARCHIVE = '.agents/spec/archive'

		test('a new line, written and reworded, passes the case and the checks', () => {
			const it = start('edit-sorted', { sdd: true })
			it.commit('sort the archived names')
			const added = shell(
				it,
				given(under('add one'), [
					['<spec file>', it.spec],
					['<text>', '`archive` returns the names in ascending order of their character codes.'],
					['<source>', 'G2'],
					['<source>', 'UC1'],
					[record('where in the code it comes from'), '`src/archive.js` sorts the names.'],
				]),
			)
			assert.ok(added.ok, added.said)
			it.add('test/archive.test.js', T4)
			it.commit('carry the sort')
			assert.deepEqual(it.misses('R4 is new.'), [])
			const fill = [
				['<spec file>', it.spec],
				['<ID>', 'R4'],
				['<text>', '`archive` returns the names in ascending order.'],
				[record('what changed it'), 'Plainer words.'],
			]
			let flags = ''
			if (inside) {
				const { reason, message } = JSON.parse(shell(it, given(under('change one'), fill)).said)
				assert.equal(reason, 'settled-source')
				assert.match(message, /README\.md#G2 \(approved\): .+ \|\| Does the code still do .+\. If no/)
				flags = message
					.split('||')[1]
					.match(/--still-true '[^']+'/g)
					.join(' ')
			}
			const changed = shell(it, given(under('change one'), fill, `--add-from archive-code ${flags}`))
			assert.ok(changed.ok, changed.said)
			passes(it, ARCHIVE)
		})
		if (inside)
			test('a line that the second agent speaks against is taken out again', () => {
				const it = start('h5-non-goal', { inside: true })
				it.git('commit', '-q', '-m', 'the edit', '--', 'src')
				const before = it.read(it.spec)
				const fill = [
					['<spec file>', it.spec],
					['<text>', '`archive` also takes a branch with a `mergedAt` mark.'],
					['<source>', 'archive-code'],
					['<source>', 'UC1'],
					[record('where in the code it comes from'), '`src/archive.js`'],
				]
				const { id } = JSON.parse(shell(it, given(under('add one'), fill)).said)
				assert.ok(it.read(it.spec).includes(`**${id}**`))
				const line = `\`${/`(rules\.mjs remove [^`]+)`/.exec(page)[1]}\``
				const removed = shell(
					it,
					given(line, [
						['<spec file>', it.spec],
						['<ID>', id],
					]),
				)
				assert.ok(removed.ok, removed.said)
				assert.ok(!it.read(it.spec).includes('mergedAt` mark'))
				assert.deepEqual(it.read(it.spec).match(/^- \*\*/gm).length, before.match(/^- \*\*/gm).length)
				passes(it, ARCHIVE)
			})
		test('a line of a code spec gets its line in the graph', () => {
			const it = start('export-code-spec', { sdd: true })
			const added = shell(
				it,
				given(under('add one to a code spec'), [
					['<spec file>', 'src/export.spec.md'],
					['<node>', 'In'],
					['<when>', 'any'],
					['<new node>', 'same'],
					['<what happens>', 'The rows given are not changed'],
					['<text>', 'the rows given are left as they are.'],
					['<source>', 'export-code'],
					[record('where'), '`toSorted` copies.'],
				]),
			)
			assert.ok(added.ok, added.said)
			assert.match(it.read('src/export.spec.md'), /^ {2}In -->\|E2: any\| same\[The rows given are not changed\]$/m)
			passes(it, 'src/export.spec.md')
		})
		test("a settled line is refused, and follows the Council's words", () => {
			const it = start('conflict-words', { sdd: true })
			const fill = [
				['<spec file>', it.spec],
				['<ID>', 'R1'],
				['<text>', 'when a branch is merged, `archive` returns its name as `old/<name>`.'],
			]
			const refused = shell(it, given(under('change one'), [...fill, [record('what changed it'), 'The edit.']]))
			assert.match(refused.said, /only the Council changes it/)
			const words = [
				['<today, YYYY-MM-DD>', '2026-12-27'],
				['<the words, quoted>', '"rename the prefix to old/"'],
			]
			for (const state of ['approved', 'decided']) {
				it.git('checkout', '-q', '--', '.agents')
				const changed = shell(
					it,
					given(under('change a settled one'), [...fill, ...words], state === 'approved' ? '' : `--state ${state}`),
				)
				assert.ok(changed.ok, changed.said)
				assert.ok(
					it
						.read(it.spec)
						.includes(`- **R1** (${state}) when a branch is merged, \`archive\` returns its name as \`old/`),
				)
				passes(it, ARCHIVE)
				if (!inside) continue
				// Its record is one paragraph again (R292, R293), and holds the Council's words.
				assert.match(page, /except to `compact` the record of a settled statement/)
				const compact = /: (compact \S+ --record ')<the paragraph>'/.exec(JSON.parse(changed.said).compact)[1]
				const kept = shell(it, `rules.mjs ${compact}From G1. The Council 2026-12-27: "rename the prefix to old/".'`)
				assert.ok(kept.ok, kept.said)
				const entry = /## R1\n\n([\s\S]*?)\n+## /.exec(it.read('.agents/spec/archive/changes.md'))[1]
				assert.equal(entry, 'From G1. The Council 2026-12-27: "rename the prefix to old/".')
				passes(it, ARCHIVE)
			}
		})
		test('what is needed now and then', () => {
			const it = start('conflict-words', { sdd: true })
			it.commit('the edit')
			// The name of another spec, and a goal of it as a source.
			const entry = given(holding('entry add'), [
				['<spec file>', it.spec],
				['<its path>', '../README.md'],
				['<name>', 'project-spec'],
			])
			assert.ok(shell(it, entry).ok)
			const one = (from) =>
				shell(
					it,
					`rules.mjs create ${it.spec} --section Criteria --prefix R --state derived --text 'x is ${from}.' --from ${from} --from UC1 --record x`,
				)
			assert.equal(one('G10').ok, false)
			assert.ok(one('project-spec#G10').ok)
			passes(it, ARCHIVE)
			// A line that an earlier session wrote by hand.
			it.swap(
				it.spec,
				'\n## Open questions',
				'- **R9** (derived) y is z.\n  <!-- ail sdd.from: UC1 -->\n\n## Open questions',
			)
			const noted = given(holding('has no entry in'), [
				['<spec file>', it.spec],
				['<ID>', 'R9'],
				['<where it comes from>', 'From the edit.'],
			])
			assert.equal(shell(it, `rules.mjs check ${ARCHIVE}`).ok, false)
			assert.ok(shell(it, noted).ok)
			passes(it, ARCHIVE)
			// A settled statement names the code too: it still names the same file, so its source follows (LR16).
			const settled =
				inside &&
				JSON.parse(
					shell(
						it,
						`rules.mjs create ${it.spec} --section Criteria --prefix R --state approved --text 'an archived name is a string.' --from archive-code --from UC1 --decided-by 'Council 2026-12-27' --record x`,
					).said,
				).id
			if (inside) assert.match(page.replace(/\s+/g, ' '), /cites the old name, a settled one too, the new one/)
			// A code file that moved.
			it.git('mv', 'src/archive.js', 'src/names.js')
			const moved = given(holding('rules.mjs move'), [
				['<from>', 'src/archive.spec.md'],
				['<to>', 'src/names.spec.md'],
			])
			assert.ok(shell(it, moved).ok)
			if (!inside) {
				it.swap(it.spec, 'src/archive.js', 'src/names.js')
				it.swap('src/names.spec.md', './archive.js', './names.js')
			}
			// No reference is changed by hand (spec-integrity G18).
			else
				for (const [path, to, citing] of [
					[it.spec, '../../../src/names.js', 'R2'],
					['src/names.spec.md', './names.js', 'UC1'],
				]) {
					const fill = ['--add-from names-code', '--remove-from archive-code']
					const line = holding('--add-from <new name>')
					assert.ok(line.includes('--add-from <new name> --remove-from <old name>'))
					for (const command of [
						`entry add ${path} imports ${to} --key names-code`,
						`update '${path}#${citing}' ${fill.join(' ')}`,
						...(settled && path === it.spec ? [`update '${path}#${settled}' ${fill.join(' ')}`] : []),
						`entry remove ${path} archive-code`,
					]) {
						const run = shell(it, `rules.mjs ${command}`)
						assert.ok(run.ok, run.said)
					}
				}
			passes(it, ARCHIVE, 'src/names.spec.md')
			// What is written by hand: a field of a use case, and a question in the page's form, before it is committed.
			it.swap(it.spec, 'and no unmerged branch is.', 'and no unmerged branch is, in order.')
			it.swap(
				it.spec,
				/None\./,
				'- Q1: R1 or the code? Recommend: R1, since G1 asks for it. Unsure: the edit may be meant.',
			)
			passes(it, ARCHIVE)
			it.swap(it.spec, / Unsure: .*/, '')
			assert.match(shell(it, `rules.mjs check ${ARCHIVE}`).said, /with no recommendation or reason/)
		})
		if (inside)
			test("a behavior that the Council's words ask for takes their state", () => {
				const it = start('edit-sorted', { inside: true })
				it.commit('sort the archived names')
				const by = /`(--decided-by 'Council )<today, YYYY-MM-DD>'`/.exec(page)[1]
				const fill = (text) => [
					['<spec file>', it.spec],
					['<text>', text],
					['<source>', 'G2'],
					['<source>', 'UC1'],
					[record('where in the code it comes from'), '"list them in order"'],
				]
				for (const state of ['decided', 'tentative']) {
					const command = given(under('add one'), fill(`the names are in order, ${state}.`), `${by}2026-12-27'`)
					const run = shell(it, command.replace('--state derived', `--state ${state}`))
					assert.ok(run.ok, run.said)
				}
				passes(it, ARCHIVE)
			})
		if (inside)
			test('a test of a line of a code spec counts for it in the check of SDD, by the title the page gives', () => {
				const [, title] = /as in `(archive E\d+): …`/.exec(page.replace(/\s+/g, ' '))
				const id = title.split(' ')[1]
				const it = start('conflict-words', { inside: true })
				it.swap('src/archive.spec.md', '|E1: any|', `|${id}: any|`)
				it.swap('src/archive.spec.md', '**E1**', `**${id}**`)
				const uncovered = (name) => {
					it.write('src/archive.test.ts', `import { it } from 'vitest'\nit('${name}: it does', () => {})\n`)
					const tool = join(here, '../../packages/cyber-sdd')
					const run = spawnSync(
						join(tool, 'node_modules/.bin/tsx'),
						[join(tool, 'src/edges/uncovered-edges.ts'), '--json', 'src'],
						{ cwd: it.dir, encoding: 'utf8' },
					)
					return JSON.parse(run.stdout)[0].uncovered
				}
				assert.equal(uncovered(title).length, 0)
				assert.equal(uncovered(id).length, 1)
			})
		// SDD keeps such a line (E172 of spec-controller), and its own check fails on it. When this fails, the page's line on it can go.
		test('SDD fails a line that no use case shows', () => {
			const it = start('edit-sorted', { sdd: true })
			assert.ok(
				shell(
					it,
					`rules.mjs create ${it.spec} --section Criteria --prefix R --state derived --text 'x is y.' --from archive-code --record x`,
				).ok,
			)
			assert.match(shell(it, `rules.mjs check ${ARCHIVE}`).said, /R4 cites no use case/)
		})
	})
