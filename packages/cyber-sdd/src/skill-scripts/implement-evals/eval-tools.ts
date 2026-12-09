// The eval-time tools a case's setup installs into the run's `.skill-test/bin/`, which the runner puts first on PATH:
// a `node` shim that logs each run of a skill's `rules.mjs` and each test-runner run, and `stub-reply`, which picks a
// stub controller's canned reply. Each is a small `sh` wrapper that runs a copy of the compiled setup script that
// installed it (`.skill-test/bin/eval-tools.mjs`) in a mode named by its first argument, so the tools stay TypeScript
// in this package. The logs are `.skill-test/rules-calls.jsonl` and `.skill-test/runner-calls.jsonl`; the `calls`
// check reads them.
import { spawnSync } from 'node:child_process'
import {
	appendFileSync,
	chmodSync,
	copyFileSync,
	existsSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	writeFileSync,
	writeSync,
} from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

/** The shape of a call to a controller: the verb its text starts with, or undefined when it names none. */
export function shapeOf(text: string): string | undefined {
	return /^\W*(Ask|Write|Reconcile|Ready)\b/.exec(text)?.[1]
}

type Section = { verb: string; n?: number; text: string }

/** Splits a stub reply file into its `## Ask`, `## Write`, `## Reconcile`, `## Ready` sections, each optionally numbered (`## Ask 2`). A file with none has no sections. */
export function parseSections(file: string): Section[] {
	const sections: Section[] = []
	let current: Section | undefined
	for (const line of file.split('\n')) {
		const heading = /^## (Ask|Write|Reconcile|Ready)(?: (\d+))?\s*$/.exec(line)
		if (heading) {
			current = { verb: heading[1] as string, ...(heading[2] ? { n: Number(heading[2]) } : {}), text: '' }
			sections.push(current)
		} else if (current) current.text += `${line}\n`
	}
	for (const section of sections) section.text = section.text.trim()
	return sections
}

/**
 * Picks the reply of a call from a reply file. A file with no section is the reply as a whole. Otherwise the reply is
 * the section of the call's verb (`Ask` when the call names none): the `## <Verb> <n>` that is the Nth call of that
 * verb to this file, else the unnumbered `## <Verb>`, else the highest-numbered one. `before` is how many calls of that
 * verb this file already answered.
 */
export function pickReply(file: string, verb: string | undefined, before: number): string {
	const sections = parseSections(file)
	if (sections.length === 0) return file.trim()
	const wanted = verb ?? 'Ask'
	const own = sections.filter((section) => section.verb === wanted)
	const numbered = own.filter((section) => section.n !== undefined).sort((a, b) => (a.n as number) - (b.n as number))
	const pick =
		numbered.find((section) => section.n === before + 1) ??
		own.find((section) => section.n === undefined) ??
		numbered.at(-1)
	return pick ? pick.text : `stub: no canned reply for ${wanted}`
}

/** The feature a call names, when a folder of that name is in the stub folder: the one named first in the call. */
export function featureOf(args: string, stubDir: string): string | undefined {
	if (!existsSync(stubDir)) return undefined
	let found: { name: string; at: number } | undefined
	for (const entry of readdirSync(stubDir, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue
		const escaped = entry.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
		const at = new RegExp(`(^|[^\\w-])${escaped}(?![\\w-])`).exec(args)?.index
		if (at !== undefined && (!found || at < found.at)) found = { name: entry.name, at }
	}
	return found?.name
}

/**
 * The reply of a stub with no canned reply in the case (stubs.spec.md E3, assumed, Q226 O346): a stub workflow hands off
 * as if every gate passed, so a case of the entry point needs no reply file unless it tests what the workflow returns.
 */
export const defaultReplies: Record<string, string> = {
	implement:
		'implement (stub): the criteria were carried into the code and tests, every gate passed, and nothing waits on the Council.',
}

/**
 * The canned reply of a call to a stub controller, from the run folder's `.stub/`: `.stub/<feature>/<controller>.md`
 * when the call names a feature that has one, else `.stub/<controller>.md`. Counts the call in
 * `.skill-test/stub-counts.json`, so the Nth call of a verb to a file gets its Nth numbered section.
 */
export function stubReply(options: { runDir: string; controller: string; args: string }): string {
	const stubDir = join(options.runDir, '.stub')
	const feature = featureOf(options.args, stubDir)
	const candidates = [
		...(feature ? [join(stubDir, feature, `${options.controller}.md`)] : []),
		join(stubDir, `${options.controller}.md`),
	]
	const path = candidates.find((candidate) => existsSync(candidate))
	if (!path) return defaultReplies[options.controller] ?? 'stub: no canned reply'
	const verb = shapeOf(options.args)
	const countsPath = join(options.runDir, '.skill-test', 'stub-counts.json')
	const counts: Record<string, number> = existsSync(countsPath) ? JSON.parse(readFileSync(countsPath, 'utf8')) : {}
	const key = `${path.slice(stubDir.length + 1)}#${verb ?? 'Ask'}`
	const before = counts[key] ?? 0
	counts[key] = before + 1
	writeFileSync(countsPath, JSON.stringify(counts))
	return pickReply(readFileSync(path, 'utf8'), verb, before)
}

function append(path: string, record: unknown): void {
	appendFileSync(path, `${JSON.stringify(record)}\n`)
}

/**
 * Runs `node` for the shim: logs a run of a skill's `rules.mjs` (its script and arguments) to `rules-calls.jsonl`, and a
 * test-runner run (`node --test`) to `runner-calls.jsonl`, in `logDir`, then runs the real node with the same arguments
 * and returns its exit code.
 */
export function shim(options: { real: string; args: string[]; logDir: string }): number {
	const { real, args, logDir } = options
	const script = args.findIndex((arg) => !arg.startsWith('-') && basename(arg) === 'rules.mjs')
	if (script >= 0) {
		const path = args[script] as string
		const skill = /(?:^|\/)skills\/([^/]+)\/scripts\/rules\.mjs$/.exec(path.split('\\').join('/'))?.[1]
		append(join(options.logDir, 'rules-calls.jsonl'), {
			...(skill ? { skill } : {}),
			script: path,
			args: args.slice(script + 1),
		})
	} else if (args.includes('--test')) {
		append(join(logDir, 'runner-calls.jsonl'), { args, cwd: process.cwd() })
	}
	const run = spawnSync(real, args, { stdio: 'inherit' })
	return run.status ?? 1
}

/**
 * Runs a tool in the mode the arguments name, and returns its exit code, or undefined when they name none: `shim <real
 * node> <node arguments>`, or `reply <controller>` with the call's arguments on stdin. The installed copy sits in
 * `.skill-test/bin/`, so the logs and the run folder are found from its own place.
 */
export function runTool(argv: string[], here = fileURLToPath(import.meta.url)): number | undefined {
	const [mode, ...rest] = argv
	const logDir = join(dirname(here), '..')
	if (mode === 'shim') return shim({ real: rest[0] ?? process.execPath, args: rest.slice(1), logDir })
	if (mode === 'reply') {
		let args = ''
		try {
			args = readFileSync(0, 'utf8')
		} catch {}
		writeSync(1, `${stubReply({ runDir: join(logDir, '..'), controller: rest[0] ?? 'spec', args })}\n`)
		return 0
	}
	return undefined
}

const quote = (text: string): string => `'${text.replace(/'/g, `'\\''`)}'`

const wrapper = (real: string, copy: string, mode: string): string =>
	`#!/bin/sh\nexec ${quote(real)} ${quote(copy)} ${mode} "$@"\n`

/**
 * Installs the tools into `.skill-test/bin/` of the current folder: a copy of the running setup script (`self`), a
 * `node` shim in front of the real node, and `stub-reply`. Node is the one running the setup, which the runner put on
 * PATH for the run.
 */
export function installEvalTools(self: string = process.argv[1] as string, real: string = process.execPath): void {
	const bin = join('.skill-test', 'bin')
	mkdirSync(bin, { recursive: true })
	const copy = join(process.cwd(), bin, 'eval-tools.mjs')
	copyFileSync(self, copy)
	const tools = { node: wrapper(real, copy, `shim ${quote(real)}`), 'stub-reply': wrapper(real, copy, 'reply') }
	for (const [name, text] of Object.entries(tools)) {
		writeFileSync(join(bin, name), text)
		chmodSync(join(bin, name), 0o755)
	}
}
