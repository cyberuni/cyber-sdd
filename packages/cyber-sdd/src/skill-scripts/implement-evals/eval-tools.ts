// The eval-time tool a case's setup installs into the run's `.skill-test/bin/`, which the runner puts first on PATH:
// a `node` shim that logs each run of a skill's `rules.mjs` and each test-runner run. It is a small `sh` wrapper that
// runs a copy of the compiled setup script that installed it (`.skill-test/bin/eval-tools.mjs`) in a mode named by its
// first argument, so the tool stays TypeScript in this package. The logs are `.skill-test/rules-calls.jsonl` and `.skill-test/runner-calls.jsonl`; the `calls`
// check reads them.
import { spawnSync } from 'node:child_process'
import { appendFileSync, chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

function append(path: string, record: unknown): void {
	appendFileSync(path, `${JSON.stringify(record)}\n`)
}

/** The number of skill calls the eval runner has logged so far, in `skill-calls.jsonl` of `logDir`. */
function skillCallsSoFar(logDir: string): number {
	const path = join(logDir, 'skill-calls.jsonl')
	if (!existsSync(path)) return 0
	return readFileSync(path, 'utf8')
		.split('\n')
		.filter((line) => line.trim() !== '').length
}

/**
 * Runs `node` for the shim: logs a run of a skill's `rules.mjs` (its script and its arguments) to `rules-calls.jsonl`, and
 * a test-runner run (`node --test`) to `runner-calls.jsonl`, in `logDir`, each with how many skill calls the eval runner
 * had logged before it, so a check can order it against them. Then runs the real node with the same arguments and returns
 * its exit code.
 */
export function shim(options: { real: string; args: string[]; logDir: string }): number {
	const { real, args, logDir } = options
	const script = args.findIndex((arg) => !arg.startsWith('-') && basename(arg) === 'rules.mjs')
	if (script >= 0) {
		const path = args[script] as string
		const skill = /(?:^|\/)skills\/([^/]+)\/scripts\/rules\.mjs$/.exec(path.split('\\').join('/'))?.[1]
		append(join(logDir, 'rules-calls.jsonl'), {
			...(skill ? { skill } : {}),
			script: path,
			args: args.slice(script + 1),
			skillCallsBefore: skillCallsSoFar(logDir),
		})
	} else if (args.includes('--test')) {
		append(join(logDir, 'runner-calls.jsonl'), { args, cwd: process.cwd(), skillCallsBefore: skillCallsSoFar(logDir) })
	}
	const run = spawnSync(real, args, { stdio: 'inherit' })
	return run.status ?? 1
}

/**
 * Runs the tool in the mode the arguments name, and returns its exit code, or undefined when they name none: `shim
 * <real node> <node arguments>`. The installed copy sits in `.skill-test/bin/`, so the logs are found from its own
 * place.
 */
export function runTool(argv: string[], here = fileURLToPath(import.meta.url)): number | undefined {
	const [mode, ...rest] = argv
	const logDir = join(dirname(here), '..')
	if (mode === 'shim') return shim({ real: rest[0] ?? process.execPath, args: rest.slice(1), logDir })
	return undefined
}

const quote = (text: string): string => `'${text.replace(/'/g, `'\\''`)}'`

const wrapper = (real: string, copy: string, mode: string): string =>
	`#!/bin/sh\nexec ${quote(real)} ${quote(copy)} ${mode} "$@"\n`

/**
 * Installs the tool into `.skill-test/bin/` of the current folder: a copy of the running setup script (`self`) and a
 * `node` shim in front of the real node. Node is the one running the setup, which the runner put on PATH for the run.
 */
export function installEvalTools(self: string = process.argv[1] as string, real: string = process.execPath): void {
	const bin = join('.skill-test', 'bin')
	mkdirSync(bin, { recursive: true })
	const copy = join(process.cwd(), bin, 'eval-tools.mjs')
	copyFileSync(self, copy)
	const tools = { node: wrapper(real, copy, `shim ${quote(real)}`) }
	for (const [name, text] of Object.entries(tools)) {
		writeFileSync(join(bin, name), text)
		chmodSync(join(bin, name), 0o755)
	}
}
