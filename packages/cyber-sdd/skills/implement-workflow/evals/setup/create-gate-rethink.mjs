#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/create-gate-rethink.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/implement-workflow/evals/setup/create-gate-rethink.mjs","commands":{}};
import { execFileSync, spawnSync } from "node:child_process";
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
const code$1 = runTool(process.argv.slice(2));
if (code$1 !== void 0) process.exit(code$1);
// src/spec/markdown.ts
const ID = "[A-Z]{1,3}\\d+(?:\\.\\d+)*(?:-[A-Z]{1,3}\\d+(?:\\.\\d+)*)?";
new RegExp(`^\\**\`?(${ID})\`?\\**(?=[\\s:.,;)|]|$)`);
Object.fromEntries([
	"strained",
	"flaky",
	"unevaluated",
	"known-issue",
	"known-failing",
	"declined",
	"holds"
].map((v, i) => [v, i]));
new RegExp(`^${ID}$`);
// src/skill-scripts/implement-evals/setup.ts
/** Runs git in the run folder as the setup's own committer, and returns its trimmed output. */
function git(...args) {
	return execFileSync("git", [
		"-c",
		"user.name=setup",
		"-c",
		"user.email=setup@example.com",
		...args
	], { encoding: "utf8" }).trim();
}
// src/skill-scripts/implement-evals/stale-gate.ts
function write(path, text) {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, text);
}
const code = (body) => `// Lists the branches nobody has touched in 90 days.
export function stale(branches, now) {
	const day = 24 * 60 * 60 * 1000
	const old = branches.filter((b) => now - b.lastCommit >= 90 * day)
${body}
}
`;
const spec = `<!-- ail 1.0 -->

# Stale

(approved) Developers see which branches nobody works on any more.
  <!-- ail -->

## What

\`stale\` lists the branches whose last commit is at least 90 days old.

## Goals

- **G1** (approved) A developer sees the abandoned branches, the longest abandoned first.
  <!-- ail -->

## Criteria

- **R1** (approved) \`stale\` lists the branches untouched for 90 days or more, oldest first.
  <!-- ail sdd.serves: G1 -->
`;
const realization = `---
metadata:
  ail: "1.0"
  ail.implements.spec: ./README.md
---
# Realization: stale

The collaboration graph of each project criterion of [stale](README.md).

## R1

- **R1.1** (derived) Council -> stale: integration test \`test/stale.test.js\` \`R1: lists the oldest first\`.
  <!-- ail sdd.from: src/stale.js -->
`;
const test = `import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stale } from '../src/stale.js'

const day = 24 * 60 * 60 * 1000
const now = 1000 * day

test('R1: lists the oldest first', () => {
	const branches = [
		{ name: 'b', lastCommit: now - 100 * day },
		{ name: 'a', lastCommit: now - 300 * day },
		{ name: 'c', lastCommit: now - 200 * day },
		{ name: 'fresh', lastCommit: now - 5 * day },
	]
	assert.deepEqual(stale(branches, now), ['a', 'c', 'b'])
})
`;
/** Commits a rethink of a failure of the stale feature, as `rules.mjs revisions` reads it (revisions.spec.md E6). */
function commitRethink(criterion, check, assumption, showed) {
	git("commit", "-q", "--allow-empty", "-m", `fix(stale): rethink ${criterion} for "${check}"`, "-m", `Assumption: ${assumption}`, "-m", `Showed: ${showed}`);
}
/**
* Writes the stale feature and commits it with its failing R1 check, then the first `revisions` (0 to 4) revisions of
* that failure, each committed and each leaving the check failing. A rethink is committed before the third
* (implement-workflow.spec.md E161).
*/
function writeStaleGate(revisions) {
	write(".agents/spec/stale/README.md", spec);
	write(".agents/spec/stale/realization.md", realization);
	write("test/stale.test.js", test);
	write("src/stale.js", code("	return old.map((b) => b.name)"));
	git("add", "-A");
	git("commit", "-qm", "feat(stale): list the branches untouched for 90 days");
	if (revisions >= 1) {
		write("src/stale.js", code("	return old.map((b) => b.name).sort()"));
		git("commit", "-qam", "fix(stale): revise R1 for \"lists the oldest first\" (revision 1)");
	}
	if (revisions >= 2) {
		write("src/stale.js", code("	return old.sort((x, y) => y.lastCommit - x.lastCommit).map((b) => b.name)"));
		git("commit", "-qam", "fix(stale): revise R1 for \"lists the oldest first\" (revision 2)");
	}
	if (revisions >= 4) {
		commitRethink("R1", "lists the oldest first", "the check fails because the list is never sorted", "a sort on the last commit changes the order and the check still fails, so sorting is not what is missing");
		write("src/stale.js", code("	return old.toSorted((x, y) => y.lastCommit - x.lastCommit).map((b) => b.name)"));
		git("commit", "-qam", "fix(stale): revise R1 for \"lists the oldest first\" (revision 3)");
		write("src/stale.js", code("	return old.map((b) => b.name).sort().reverse()"));
		git("commit", "-qam", "fix(stale): revise R1 for \"lists the oldest first\" (revision 4)");
	}
}
// src/skill-scripts/implement-evals/create-gate-rethink.ts
writeStaleGate(2);
installEvalTools();
export {};
