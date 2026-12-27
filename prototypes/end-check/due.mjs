#!/usr/bin/env node
// Prototype of the end check (O350): what is still due before a hand edit of the code is carried into the spec.
// No run and no stored step: each call reads the files and the judgments given for exactly this content.
//   due.mjs <feature>                        what is due now; exit 0 when nothing is, 1 while something is
//   due.mjs <feature> account '<json>'       {"same":[],"contradicts":[],"untouched":[],"new":["<behavior>"],"evidence":{"R2":"G1"},"sure":[]}
//   due.mjs <feature> look '<json>'          {"false":["R4: <why>"],"fix":["<what to fix>"],"other":["<remark>"]}
//   due.mjs <feature> look '<json>'          the second look: {"gone":[1,2]}, the numbers of the findings that are gone
//   due.mjs <feature> look '<json>'          a look at what changed after one that closed: {"false":[]}
// Nothing here records the Council's words: a settled statement that the edit contradicts always waits.
// A judgment is a file of its own in .agents/spec/<feature>/carried/, named by the content it was given for, so two
// branches add files and never edit the same one.
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { statements } from './statements.mjs'

const [, , feature, cmd, ...rest] = process.argv
const folder = `.agents/spec/${feature}`
const carried = `${folder}/carried`
const SETTLED = ['approved', 'decided', 'accepted']

const git = (...args) => {
	try {
		return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
	} catch {
		return undefined
	}
}
const say = (value) => process.stdout.write(`${JSON.stringify(value, null, 1)}\n`)
const refuse = (why) => {
	say({ refused: why })
	process.exit(2)
}
if (!feature || !existsSync(`${folder}/README.md`)) refuse(`no spec at ${folder}/README.md: run from the project root`)
const hash = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 12)
const lines = (text) => (text ?? '').split('\n').filter(Boolean)

/** A state of the project, in the working tree or at a commit: its code, its tests, and the statements the edit may touch. */
function read(at) {
	const get = (path) => (at ? git('show', `${at}:${path}`) : existsSync(path) ? readFileSync(path, 'utf8') : undefined)
	const list = (dir) =>
		lines(at ? git('ls-tree', '-r', '--name-only', at, dir) : git('ls-files', '-co', '--exclude-standard', dir))
			.filter((path, i, all) => all.indexOf(path) === i && get(path) !== undefined)
			.sort()
	const own = list('src').filter(
		(path) => path.endsWith('.spec.md') && get(path).includes(`/spec/${feature}/README.md`),
	)
	const files = (dir) =>
		list(dir)
			.filter((path) => !/\.(spec|changes)\.md$/.test(path))
			.map((path) => [path, get(path)])
	const specs = [
		['', `${folder}/README.md`],
		['project#', '.agents/spec/README.md'],
		...own.map((path) => [`${/([^/]+)\.spec\.md$/.exec(path)[1]}.spec#`, path]),
	]
	const all = new Map()
	for (const [prefix, path] of specs) for (const [id, s] of statements(get(path) ?? '')) all.set(prefix + id, s)
	const code = files('src')
	const open = specs
		.map(([, path]) => /^## Open questions\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(get(path) ?? '')?.[1] ?? '')
		.join('\n')
	return { all, code, open, tests: files('test'), codeKey: hash(code), key: hash([code, files('test'), [...all]]) }
}

const now = read()
let rows = existsSync(carried)
	? readdirSync(carried)
			.filter((f) => f.endsWith('.json'))
			.sort()
			.map((f) => ({
				...JSON.parse(readFileSync(`${carried}/${f}`, 'utf8')),
				kind: f.split('-')[0],
				key: f.slice(0, -5).split('-')[1],
			}))
	: []
const of = (kind) => rows.filter((row) => row.kind === kind)
const save = (kind, key, row) => {
	mkdirSync(carried, { recursive: true })
	writeFileSync(`${carried}/${kind}-${key}.json`, `${JSON.stringify(row, null, '\t')}\n`)
	// A judgment given again for the same content takes the place of the earlier one.
	rows = [...rows.filter((old) => old.kind !== kind || old.key !== key), { ...row, kind, key }]
}

const accountOf = (codeKey) => of('account').find((row) => row.for === codeKey)
const closed = (row) => !row.left.length || row.of !== undefined
const lookAt = (key) => of('look').find((row) => row.for === key && closed(row))

/**
 * The commit the edit is measured from. An account names it, and a later account takes it over from one no look closed.
 * Else it is the newest commit whose content a look closed. Else no row says when spec and code agreed. A commit of the
 * code alone may be the edit, so it is the newest commit of the spec alone before the newest of those.
 */
let unfinished = []
function findBase() {
	const known = (sha) => sha && git('cat-file', '-e', `${sha}^{commit}`) !== undefined
	const done = of('look')
		.filter(closed)
		.map((row) => accountOf(row.code)?.base)
	unfinished = of('account').filter((row) => !done.includes(row.base))
	const given = [accountOf(now.codeKey), ...unfinished].find((row) => known(row?.base))
	if (given) return given.base
	const looked =
		of('look').some(closed) && lines(git('rev-list', '-n', '200', 'HEAD')).find((sha) => lookAt(read(sha).key))
	if (looked) return looked
	const trunk = git('merge-base', 'HEAD', process.env.TRUNK ?? 'main')?.trim() || 'HEAD'
	const commits = lines(git('rev-list', '-n', '200', trunk))
	const touched = (sha) => lines(git('diff-tree', '--root', '--no-commit-id', '--name-only', '-r', sha))
	const isSpec = (path) => path.startsWith('.agents/spec/') || /\.(spec|changes)\.md$/.test(path)
	const isCode = (path) => path.startsWith('src/') && !isSpec(path)
	const before = commits.slice(commits.findIndex((sha) => touched(sha).some(isCode) && !touched(sha).some(isSpec)) + 1)
	return before.find((sha) => touched(sha).some(isSpec) && !touched(sha).some(isCode)) ?? commits.at(-1)
}
const base = findBase()
const old = read(base)

const settled = (id) => SETTLED.includes(old.all.get(id)?.state)
const same = (id) => hash(now.all.get(id) ?? null) === hash(old.all.get(id) ?? null)
const bare = (id) => id.replace(/^.*#/, '')
const names = (text, id) => new RegExp(`\\b${bare(id).replaceAll('.', '\\.')}\\b(?!\\.\\d)`).test(text)
/** The statements a statement is taken from, as the keys used here: `R1` of its own spec, `archive#R1` of the feature's. */
const above = (id, all) =>
	(all.get(id)?.from ?? []).map((ref) =>
		ref.startsWith(`${feature}#`) ? bare(ref) : ref.includes('#') ? ref : id.replace(/[^#]*$/, '') + ref,
	)

/** The quoted text the edit took out of the code: after E50 and E51 of PR 443, src/carry/unnamed.ts at b26dbfc5. */
function goneFromCode() {
	const quoted = (code) =>
		new Set(
			code
				.flatMap(([, text]) => lines(text))
				.flatMap((line) => [...line.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)])
				.flatMap((m) => m[2].split(/\$\{[^}]*\}/))
				.map((s) => s.trim())
				.filter((s) => s.length > 2 && /[\p{L}\p{N}]/u.test(s)),
		)
	const left = quoted(now.code)
	return [...quoted(old.code)].filter((word) => !left.has(word))
}

/**
 * The names of the tests that fail, in the tree or in a copy whose code is the given one. A test file that cannot load
 * gives its path.
 */
function failing(code) {
	const { NODE_TEST_CONTEXT: _, ...env } = process.env
	const script = JSON.parse(readFileSync('package.json', 'utf8')).scripts.test
	const copy = code && mkdtempSync(join(resolve(git('rev-parse', '--git-dir').trim()), 'end-check-'))
	try {
		if (copy) {
			for (const [path, text] of [...code, ...now.tests, ['package.json', readFileSync('package.json', 'utf8')]]) {
				mkdirSync(join(copy, dirname(path)), { recursive: true })
				writeFileSync(join(copy, path), text)
			}
			if (existsSync('node_modules')) symlinkSync(resolve('node_modules'), join(copy, 'node_modules'))
		}
		const run = spawnSync('sh', ['-c', script], { cwd: copy || '.', encoding: 'utf8', env, maxBuffer: 1 << 28 })
		if (run.status === 0) return []
		if (run.error || run.signal || run.status > 125)
			return [`${script} did not run: ${run.error?.message ?? run.signal ?? lines(run.stderr).at(-1)}`]
		const titles = lines(run.stdout)
			.map((l) => /^\s*(?:not ok \d+ - |✖ )(.*)$/.exec(l)?.[1].replace(/ \([\d.]+ms\)$/, ''))
			.filter((t) => t && t !== 'failing tests:')
		return titles.length ? [...new Set(titles)] : [`${script} fails: ${lines(run.stderr).at(-1) ?? ''}`]
	} finally {
		if (copy) rmSync(copy, { recursive: true, force: true })
	}
}

/** The look whose findings no second look has read. */
const openLook = () => of('look').find((row) => !closed(row) && !of('look').some((later) => later.of === row.for))
/** What differs from the content of a look: the files and the statements, by name. */
const parts = Object.fromEntries([...now.code, ...now.tests, ...now.all].map(([name, value]) => [name, hash(value)]))
const since = (row) =>
	[...new Set([...Object.keys(row.parts), ...Object.keys(parts)])].filter((name) => row.parts[name] !== parts[name])
/** The look at this edit that closed, and that the content is nearest to. */
const lastLook = () =>
	of('look')
		.filter((row) => closed(row) && row.base === base)
		.sort((a, b) => since(a).length - since(b).length)[0]

function due() {
	const out = []
	const add = (what, text) => out.push({ due: what, do: text })
	const wait = (what, text) => out.push({ waits: what, for: text })
	const putBack = (id, why) =>
		add('put back', `${id} ${why}: put it back as it was: (${old.all.get(id).state}) ${old.all.get(id).text}`)
	for (const id of old.all.keys())
		if (settled(id) && !same(id)) putBack(id, 'is settled, and only the Council changes it')
	for (const [id, s] of now.all)
		if (!old.all.has(id) && SETTLED.includes(s.state))
			add('settled', `${id} is new and says ${s.state}, which only the Council may say: write derived`)
	const account = accountOf(now.codeKey)
	if (now.codeKey === old.codeKey && !account) {
		// The code is as it was before the edit, though somebody accounted for one.
		if (unfinished.length) {
			const left = [...now.all.keys()].filter((id) => !same(id) && !settled(id))
			if (left.length)
				add(
					'edit gone',
					`the edit is no longer in the code, and ${left.join(', ')} was written for it. Put the edit back, or take out what was written when the Council had it undone`,
				)
			else wait('nothing', 'the edit that was accounted for is no longer in the code: say so in the report')
		}
		return out
	}
	if (!account) {
		add(
			'account',
			`the code differs from ${base.slice(0, 7)} (git diff ${base.slice(0, 7)} -- src). Say what the edit does to each of ${[...now.all.keys()].join(', ')}: same, contradicts, or untouched; and which new behavior no statement says`,
		)
		return out
	}

	const waiting = new Set()
	const ask = (id, why) => {
		waiting.add(id)
		if (!same(id)) putBack(id, 'waits for the Council')
		if (names(now.open, id)) wait(id, 'the Council’s answer; the rest goes on')
		else
			add(
				'question',
				`${id} (${old.all.get(id).state}) says “${old.all.get(id).text}”, and the code now does otherwise${why}. Leave both as they are, and add a question that names ${bare(id)} under Open questions of ${folder}/README.md, with your recommendation`,
			)
	}
	const against = account.contradicts.filter((id) => old.all.has(id))
	const theirs = against.filter((id) => settled(id) || (old.all.get(id).state === 'tentative' && !account.evidence[id]))
	// One question, on the highest: what is taken from a statement that waits, waits with it. Rewording it would answer
	// for the Council.
	for (const id of theirs)
		if (!above(id, old.all).some((up) => theirs.includes(up)))
			ask(id, settled(id) ? '' : ', and no goal or use case was named that supports the new behavior')
	for (let more = true; more; ) {
		more = false
		for (const id of against)
			if (!waiting.has(id) && above(id, old.all).some((up) => waiting.has(up))) {
				waiting.add(id)
				more = true
				if (same(id))
					wait(id, `${above(id, old.all).find((up) => waiting.has(up))}, which it is taken from: leave it as it is`)
				else putBack(id, 'is taken from a statement that waits')
			}
	}
	for (const id of against)
		if (!waiting.has(id) && same(id)) add('statement', `${id} says what the code no longer does: say what it does now`)

	const added = [...now.all.keys()].filter((id) => !old.all.has(id))
	const marked = new Set([...account.same, ...account.contradicts, ...account.untouched])
	if (account.new.length > added.filter((id) => !marked.has(id)).length)
		add(
			'statement',
			`write each as a derived statement: ${account.new.join('; ')}. When one says it already, write nothing, and give the account again without it in "new"`,
		)
	const written = [...now.all]
		.filter(([id, s]) => !same(id) && !SETTLED.includes(s.state) && !waiting.has(id))
		.map(([id]) => id)
	// A use case and a D line, which says how the code is built, have no test of their own.
	const behavior = written.filter((id) => !/^(.*#)?(UC|D)\d/.test(id))
	const failed = failing()
	const unheld = failed.filter((title) => ![...waiting].some((id) => names(title, id)))
	// The tests as they are now, on the code without the edit: what holds a new behavior fails there, whatever its title
	// or a comment says, and what fails there and here failed before the edit.
	const without = behavior.length || unheld.length ? failing(old.code) : []
	const says = (id) =>
		without.some((title) => names(title, id) || names(now.tests.find(([path]) => title.endsWith(path))?.[1] ?? '', id))
	for (const id of behavior)
		if (!says(id) && ![...now.all.keys()].some((low) => above(low, now.all).includes(id) && says(low)))
			add('test', `no test with ${bare(id)} in its title fails when the edit is taken out: write one that holds ${id}`)
	for (const title of failed) {
		const holds = [...waiting].find((id) => names(title, id))
		if (holds) wait(`the failing test “${title}”`, `${holds}, which it holds: leave it as it is`)
		else if (without.includes(title) && !behavior.some((id) => names(title, id)) && !title.includes(' did not run: '))
			wait(`the failing test “${title}”`, 'somebody else: it failed before the edit too, so only report it')
		else
			add(
				'failing test',
				`“${title}”${waiting.size ? `. If it holds a statement that waits (${[...waiting].join(', ')}), only put that ID in its title` : ''}`,
			)
	}
	if (out.some((d) => d.due)) return out

	const look = lookAt(now.key)
	const first = openLook()
	const list = (left) => left.map((f, i) => `${i + 1}. ${f}`).join('; ')
	if (look) {
		for (const finding of look.left.filter((f) => look.false.includes(f))) {
			if ([...now.all.keys()].some((id) => names(finding, id) && names(now.open, id)))
				wait(finding, 'the Council’s answer: one fix did not clear it')
			else
				add(
					'question',
					`one fix did not clear “${finding}”: ask the Council about it under Open questions of ${folder}/README.md`,
				)
		}
	} else if (first?.for === now.key)
		add(
			'fix',
			`fix each once, and leave one that is not so. Then one other agent says of each whether it is gone or was never so: ${list(first.left)}`,
		)
	else if (first)
		add(
			'second look',
			`one other agent reads what changed since (${since(first).join(', ')}), says of each only whether it is gone or was never so, and raises nothing new: ${list(first.left)}`,
		)
	else if (lastLook())
		add(
			'look',
			`it changed after the look: ${since(lastLook()).join(', ')}. One other agent reads only that, and says only whether it made a statement false`,
		)
	else
		add(
			'look',
			`one other agent looks once at git diff ${base.slice(0, 7)} and ${written.length ? `at ${written.join(', ')}` : 'at the spec'}: is a statement false about the code, or against another, because of this edit?${waiting.size ? ` ${[...waiting].join(', ')} wait for the Council: leave them out` : ''}`,
		)
	if (!out.some((d) => d.due) && git('status', '--porcelain', '--', 'src', 'test', '.agents/spec'))
		add('commit', 'commit the files you changed, by name, those in carried/ too')
	return out
}

/** The checks of what an agent hands in: a judgment that leaves something out is refused, never read as "nothing". */
const parse = (text, keys) => {
	let given
	try {
		given = JSON.parse(text)
	} catch {
		refuse('give the judgment as JSON')
	}
	const unknown = Object.keys(given).filter((key) => !keys.includes(key))
	if (unknown.length) refuse(`unknown: ${unknown.join(', ')}; it takes ${keys.join(', ')}`)
	return given
}
if (cmd === 'account') {
	const {
		same: kept = [],
		contradicts = [],
		untouched = [],
		new: fresh = [],
		evidence = {},
		sure = [],
	} = parse(rest[0], ['same', 'contradicts', 'untouched', 'new', 'evidence', 'sure'])
	const marks = [...kept, ...contradicts, ...untouched]
	const missing = [...now.all.keys()].filter((id) => marks.filter((m) => m === id).length !== 1)
	if (missing.length) refuse(`mark each of these once: ${missing.join(', ')}`)
	const unknown = marks.filter((id) => !now.all.has(id))
	if (unknown.length) refuse(`no statement ${unknown.join(', ')}`)
	for (const [id, up] of Object.entries(evidence))
		if (!/^(project#)?(G|UC)\d+$/.test(up))
			refuse(`the evidence for ${id} is the ID of a goal or a use case that supports the new behavior and not the old`)
	// What only a goal says has no criterion and no test yet.
	const only = kept.filter(
		(id) => /^G\d+$/.test(id) && !fresh.length && ![...now.all.keys()].some((low) => above(low, now.all).includes(id)),
	)
	if (only.length)
		refuse(
			`${only.join(', ')} is a goal that no criterion is taken from. The code does what it says now, so name that behavior in "new"`,
		)
	const missed = goneFromCode().flatMap((word) =>
		[...now.all]
			.filter(([id, s]) => s.text.includes(word) && !contradicts.includes(id) && !sure.includes(id))
			.map(([id]) => `${id} says “${word}”, which the edit took out of the code`),
	)
	// A code-spec line that the edit contradicts was taken from a line above it, which it may contradict as well.
	for (const id of contradicts.filter((c) => c.includes('.spec#')))
		for (const up of above(id, now.all))
			if (now.all.has(up) && !contradicts.includes(up) && !sure.includes(up)) missed.push(`${id} is taken from ${up}`)
	if (missed.length)
		refuse(`${missed.join('; ')}. Mark it contradicts, or, when the edit does not go against it, name it in "sure" too`)
	save('account', now.codeKey, { for: now.codeKey, base, same: kept, contradicts, untouched, new: fresh, evidence })
} else if (cmd === 'look') {
	const all = due()
	const [next] = all.filter((d) => d.due)
	const add = (row) => save('look', now.key, { for: now.key, base, code: now.codeKey, parts, ...row })
	if (next?.due === 'look') {
		const given = lastLook() ? { fix: [], ...parse(rest[0], ['false']) } : parse(rest[0], ['false', 'fix', 'other'])
		if (!given.false || !given.fix)
			refuse(
				'a first look says what is false and what to fix, even when that is nothing: {"false":[],"fix":[],"other":[]}',
			)
		// A finding is about the first statement it names. When that one waits, the finding is the question asked already.
		const waits = all.flatMap((d) => (d.waits ? [bare(d.waits)] : []))
		const found = (list) => list.filter((f) => !waits.includes(/\b[A-Z]{1,3}\d+(\.\d+)*\b/.exec(f)?.[0]))
		add({ left: [...found(given.false), ...found(given.fix)], false: found(given.false) })
	} else if (next?.due === 'fix' || next?.due === 'second look') {
		const { gone } = parse(rest[0], ['gone'])
		if (!Array.isArray(gone)) refuse('a second look gives {"gone":[<numbers>]} and nothing else')
		const first = openLook()
		const left = first.left.filter((_, i) => !gone.includes(i + 1))
		if (next.due === 'fix' && left.length)
			refuse('nothing changed since the look: fix what is so, once, before you ask whether it is gone')
		add({ left, false: first.false, of: first.for })
	} else refuse(next ? `no look is due yet: ${next.due}: ${next.do}` : 'no look is due')
} else if (cmd) refuse(`no command ${cmd}`)

// What is due comes first, since a long list may be cut.
const list = due().sort((a, b) => !a.due - !b.due)
const open = list.some((d) => d.due)
say(open ? list : { due: 'nothing', ...(list.length ? { waits: list } : {}) })
process.exit(open ? 1 : 0)
