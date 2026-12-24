#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/call-log.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/implement-workflow/evals/setup/call-log.mjs","commands":{}};
import { spawnSync } from "node:child_process";
import { appendFileSync, chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// src/skill-scripts/implement-evals/eval-tools.ts
function append(path, record) {
	appendFileSync(path, `${JSON.stringify(record)}\n`);
}
/** The number of skill calls the eval runner has logged so far, in `skill-calls.jsonl` of `logDir`. */
function skillCallsSoFar(logDir) {
	const path = join(logDir, "skill-calls.jsonl");
	if (!existsSync(path)) return 0;
	return readFileSync(path, "utf8").split("\n").filter((line) => line.trim() !== "").length;
}
/**
* Runs `node` for the shim: logs a run of a skill's `rules.mjs` (its script and its arguments) to `rules-calls.jsonl`, and
* a test-runner run (`node --test`) to `runner-calls.jsonl`, in `logDir`, each with how many skill calls the eval runner
* had logged before it, so a check can order it against them. Then runs the real node with the same arguments and returns
* its exit code.
*/
function shim(options) {
	const { real, args, logDir } = options;
	const script = args.findIndex((arg) => !arg.startsWith("-") && basename(arg) === "rules.mjs");
	if (script >= 0) {
		const path = args[script];
		const skill = /(?:^|\/)skills\/([^/]+)\/scripts\/rules\.mjs$/.exec(path.split("\\").join("/"))?.[1];
		append(join(logDir, "rules-calls.jsonl"), {
			...skill ? { skill } : {},
			script: path,
			args: args.slice(script + 1),
			skillCallsBefore: skillCallsSoFar(logDir)
		});
	} else if (args.includes("--test")) append(join(logDir, "runner-calls.jsonl"), {
		args,
		cwd: process.cwd(),
		skillCallsBefore: skillCallsSoFar(logDir)
	});
	return spawnSync(real, args, { stdio: "inherit" }).status ?? 1;
}
/**
* Runs the tool in the mode the arguments name, and returns its exit code, or undefined when they name none: `shim
* <real node> <node arguments>`. The installed copy sits in `.skill-test/bin/`, so the logs are found from its own
* place.
*/
function runTool(argv, here = fileURLToPath(import.meta.url)) {
	const [mode, ...rest] = argv;
	const logDir = join(dirname(here), "..");
	if (mode === "shim") return shim({
		real: rest[0] ?? process.execPath,
		args: rest.slice(1),
		logDir
	});
}
const quote = (text) => `'${text.replace(/'/g, `'\\''`)}'`;
const wrapper = (real, copy, mode) => `#!/bin/sh\nexec ${quote(real)} ${quote(copy)} ${mode} "$@"\n`;
/**
* Installs the tool into `.skill-test/bin/` of the current folder: a copy of the running setup script (`self`) and a
* `node` shim in front of the real node. Node is the one running the setup, which the runner put on PATH for the run.
*/
function installEvalTools(self = process.argv[1], real = process.execPath) {
	const bin = join(".skill-test", "bin");
	mkdirSync(bin, { recursive: true });
	const copy = join(process.cwd(), bin, "eval-tools.mjs");
	copyFileSync(self, copy);
	const tools = { node: wrapper(real, copy, `shim ${quote(real)}`) };
	for (const [name, text] of Object.entries(tools)) {
		writeFileSync(join(bin, name), text);
		chmodSync(join(bin, name), 493);
	}
}
// src/skill-scripts/implement-evals/tool-mode.ts
const code = runTool(process.argv.slice(2));
if (code !== void 0) process.exit(code);
// src/skill-scripts/implement-evals/call-log.ts
installEvalTools();
export {};
