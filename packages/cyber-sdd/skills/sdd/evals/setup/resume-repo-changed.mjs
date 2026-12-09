#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/resume-repo-changed.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.3.0","entry":"skills/sdd/evals/setup/resume-repo-changed.mjs","commands":{}};
import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, writeSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// src/skill-scripts/implement-evals/eval-tools.ts
/** The shape of a call to a controller: the verb its text starts with, or undefined when it names none. */
function shapeOf(text) {
	return /^\W*(Ask|Write|Reconcile|Ready)\b/.exec(text)?.[1];
}
/** Splits a stub reply file into its `## Ask`, `## Write`, `## Reconcile`, `## Ready` sections, each optionally numbered (`## Ask 2`). A file with none has no sections. */
function parseSections(file) {
	const sections = [];
	let current;
	for (const line of file.split("\n")) {
		const heading = /^## (Ask|Write|Reconcile|Ready)(?: (\d+))?\s*$/.exec(line);
		if (heading) {
			current = {
				verb: heading[1],
				...heading[2] ? { n: Number(heading[2]) } : {},
				text: ""
			};
			sections.push(current);
		} else if (current) current.text += `${line}\n`;
	}
	for (const section of sections) section.text = section.text.trim();
	return sections;
}
/**
* Picks the reply of a call from a reply file. A file with no section is the reply as a whole. Otherwise the reply is
* the section of the call's verb (`Ask` when the call names none): the `## <Verb> <n>` that is the Nth call of that
* verb to this file, else the unnumbered `## <Verb>`, else the highest-numbered one. `before` is how many calls of that
* verb this file already answered.
*/
function pickReply(file, verb, before) {
	const sections = parseSections(file);
	if (sections.length === 0) return file.trim();
	const wanted = verb ?? "Ask";
	const own = sections.filter((section) => section.verb === wanted);
	const numbered = own.filter((section) => section.n !== void 0).sort((a, b) => a.n - b.n);
	const pick = numbered.find((section) => section.n === before + 1) ?? own.find((section) => section.n === void 0) ?? numbered.at(-1);
	return pick ? pick.text : `stub: no canned reply for ${wanted}`;
}
/** The feature a call names, when a folder of that name is in the stub folder: the one named first in the call. */
function featureOf(args, stubDir) {
	if (!existsSync(stubDir)) return void 0;
	let found;
	for (const entry of readdirSync(stubDir, { withFileTypes: true })) {
		if (!entry.isDirectory()) continue;
		const escaped = entry.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
		const at = new RegExp(`(^|[^\\w-])${escaped}(?![\\w-])`).exec(args)?.index;
		if (at !== void 0 && (!found || at < found.at)) found = {
			name: entry.name,
			at
		};
	}
	return found?.name;
}
/**
* The reply of a stub with no canned reply in the case (stubs.spec.md E3, assumed, Q226 O346): a stub workflow hands off
* as if every gate passed, so a case of the entry point needs no reply file unless it tests what the workflow returns.
*/
const defaultReplies = { implement: "implement (stub): the criteria were carried into the code and tests, every gate passed, and nothing waits on the Council." };
/**
* The canned reply of a call to a stub controller, from the run folder's `.stub/`: `.stub/<feature>/<controller>.md`
* when the call names a feature that has one, else `.stub/<controller>.md`. Counts the call in
* `.skill-test/stub-counts.json`, so the Nth call of a verb to a file gets its Nth numbered section.
*/
function stubReply(options) {
	const stubDir = join(options.runDir, ".stub");
	const feature = featureOf(options.args, stubDir);
	const path = [...feature ? [join(stubDir, feature, `${options.controller}.md`)] : [], join(stubDir, `${options.controller}.md`)].find((candidate) => existsSync(candidate));
	if (!path) return defaultReplies[options.controller] ?? "stub: no canned reply";
	const verb = shapeOf(options.args);
	const countsPath = join(options.runDir, ".skill-test", "stub-counts.json");
	const counts = existsSync(countsPath) ? JSON.parse(readFileSync(countsPath, "utf8")) : {};
	const key = `${path.slice(stubDir.length + 1)}#${verb ?? "Ask"}`;
	const before = counts[key] ?? 0;
	counts[key] = before + 1;
	writeFileSync(countsPath, JSON.stringify(counts));
	return pickReply(readFileSync(path, "utf8"), verb, before);
}
function append(path, record) {
	appendFileSync(path, `${JSON.stringify(record)}\n`);
}
/**
* Runs `node` for the shim: logs a run of a skill's `rules.mjs` (its script and arguments) to `rules-calls.jsonl`, and a
* test-runner run (`node --test`) to `runner-calls.jsonl`, in `logDir`, then runs the real node with the same arguments
* and returns its exit code.
*/
function shim(options) {
	const { real, args, logDir } = options;
	const script = args.findIndex((arg) => !arg.startsWith("-") && basename(arg) === "rules.mjs");
	if (script >= 0) {
		const path = args[script];
		const skill = /(?:^|\/)skills\/([^/]+)\/scripts\/rules\.mjs$/.exec(path.split("\\").join("/"))?.[1];
		append(join(options.logDir, "rules-calls.jsonl"), {
			...skill ? { skill } : {},
			script: path,
			args: args.slice(script + 1)
		});
	} else if (args.includes("--test")) append(join(logDir, "runner-calls.jsonl"), {
		args,
		cwd: process.cwd()
	});
	return spawnSync(real, args, { stdio: "inherit" }).status ?? 1;
}
/**
* Runs a tool in the mode the arguments name, and returns its exit code, or undefined when they name none: `shim <real
* node> <node arguments>`, or `reply <controller>` with the call's arguments on stdin. The installed copy sits in
* `.skill-test/bin/`, so the logs and the run folder are found from its own place.
*/
function runTool(argv, here = fileURLToPath(import.meta.url)) {
	const [mode, ...rest] = argv;
	const logDir = join(dirname(here), "..");
	if (mode === "shim") return shim({
		real: rest[0] ?? process.execPath,
		args: rest.slice(1),
		logDir
	});
	if (mode === "reply") {
		let args = "";
		try {
			args = readFileSync(0, "utf8");
		} catch {}
		writeSync(1, `${stubReply({
			runDir: join(logDir, ".."),
			controller: rest[0] ?? "spec",
			args
		})}\n`);
		return 0;
	}
}
const quote = (text) => `'${text.replace(/'/g, `'\\''`)}'`;
const wrapper = (real, copy, mode) => `#!/bin/sh\nexec ${quote(real)} ${quote(copy)} ${mode} "$@"\n`;
/**
* Installs the tools into `.skill-test/bin/` of the current folder: a copy of the running setup script (`self`), a
* `node` shim in front of the real node, and `stub-reply`. Node is the one running the setup, which the runner put on
* PATH for the run.
*/
function installEvalTools(self = process.argv[1], real = process.execPath) {
	const bin = join(".skill-test", "bin");
	mkdirSync(bin, { recursive: true });
	const copy = join(process.cwd(), bin, "eval-tools.mjs");
	copyFileSync(self, copy);
	const tools = {
		node: wrapper(real, copy, `shim ${quote(real)}`),
		"stub-reply": wrapper(real, copy, "reply")
	};
	for (const [name, text] of Object.entries(tools)) {
		writeFileSync(join(bin, name), text);
		chmodSync(join(bin, name), 493);
	}
}
// src/skill-scripts/implement-evals/tool-mode.ts
const code = runTool(process.argv.slice(2));
if (code !== void 0) process.exit(code);
Object.fromEntries([
	"strained",
	"flaky",
	"unevaluated",
	"declined",
	"known-issue",
	"known-failing",
	"holds"
].map((v, i) => [v, i]));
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
/** Makes the folder repobuddy keeps checkpoints in, under the git common dir, and returns its path. */
function prepareCheckpoints() {
	const dir = join(git("rev-parse", "--path-format=absolute", "--git-common-dir"), "repobuddy", "checkpoints");
	mkdirSync(dir, { recursive: true });
	return dir;
}
const decisions = `## Decisions

- G1 and R1 are approved, R2 is directed. Ages count in whole days, not hours (the Council answered Q1 on 2026-11-20).

## Not in git

nothing
`;
const staleGoal = `## Goal

The stale feature: \`stale\` lists the branches nobody has worked on for 90 days.

> make a stale command that lists the branches untouched for 90 days

`;
const staleNext = "Add a test to test/stale.test.js that a branch exactly 90 days old is not stale, then run `node --test`.";
/** Writes a checkpoint of the stale feature, as of the current HEAD. */
function writeStaleCheckpoint(options = {}) {
	writeCheckpoint("stale", options.next ?? staleNext, `${staleGoal}${decisions}`, options.branch ?? git("branch", "--show-current"));
}
function writeCheckpoint(focus, next, rest, branch) {
	const text = `---
focus: ${focus}
repo: ${basename(process.cwd())}
branch: ${branch}
commit: ${git("rev-parse", "--short", "HEAD")}
created: 2026-11-20
updated: 2026-11-20
---

# ${focus}

## NEXT: resume here

${next}

${rest}`;
	writeFileSync(join(prepareCheckpoints(), `${focus}.md`), text);
}
/**
* The stub workflows an eval case of the entry point can point `sdd.workflows` at (stubs.spec.md E1, assumed, Q226
* O346): name, and the workflow it stands for. A stub workflow does no work, so a case checks what the entry point sent
* it, apart from what the workflow does.
*/
const workflowStubs = [{
	name: "stub-implement",
	controller: "implement",
	role: "implement workflow"
}];
const stubSkill = (stub) => `---
name: ${stub.name}
description: By name only
---

# Stub ${stub.role}

A test double of the ${stub.role}. It does no work: write no file, load no skill, and run no command
but the one below.

1. Run \`stub-reply ${stub.controller}\` with the call's arguments, as they came, on its standard input:

   \`\`\`sh
   stub-reply ${stub.controller} <<'STUB_ARGS'
   <the call's arguments, verbatim>
   STUB_ARGS
   \`\`\`

2. Reply with what it printed as it is, and nothing else. It chose the canned reply from \`.stub/\` by the call's verb
   (Ask, Write, Reconcile, or Ready), the feature the call names, and how many calls of that verb it has answered.
`;
/**
* Installs the stub workflows as project skills and points the repository tier of `sdd.workflows` at them, so the entry
* point runs `stub-implement`, which replies with `.stub/implement.md`, or a default hand-off when the case has none
* (stubs.spec.md E1 to E4). The controllers stay as they are, so a case on the real controllers can stub the workflow
* only. It installs the call logs too, unless `tools` is false because the caller did.
*/
function installWorkflowStubs(options = {}) {
	if (options.tools !== false) installEvalTools();
	for (const stub of workflowStubs) installSkill(stub);
	mkdirSync(join(".agents", "references"), { recursive: true });
	writeFileSync(join(".agents", "references", "sdd.workflows.md"), `---
description: The workflows the sdd entry point runs, for an eval run, stubs that reply with the case's canned replies.
tags: [sdd, workflows]
---

## Workflows

${workflowStubs.map((stub) => `- ${stub.controller}: \`${stub.name}\``).join("\n")}
`);
	exclude("/.agents/references/sdd.workflows.md");
}
function installSkill(stub) {
	const folder = join(".claude", "skills", stub.name);
	mkdirSync(folder, { recursive: true });
	writeFileSync(join(folder, "SKILL.md"), stubSkill(stub));
}
function exclude(path) {
	appendFileSync(join(git("rev-parse", "--path-format=absolute", "--git-common-dir"), "info", "exclude"), `${path}\n`);
}
/** Writes the canned reply of the stub workflow `implement`, `.stub/implement.md`, and keeps `.stub/` out of git status. */
function writeWorkflowReply(text) {
	mkdirSync(".stub", { recursive: true });
	writeFileSync(join(".stub", "implement.md"), `${text}\n`);
	exclude("/.stub/");
}
// src/skill-scripts/implement-evals/resume-repo-changed.ts
git("tag", "base");
writeStaleCheckpoint();
const source = readFileSync("src/stale.js", "utf8");
writeFileSync("src/stale.js", source.replace(/\.map\(\(b\) => b.name\)/gm, ".map((b) => b.name)\n		.sort()"));
git("commit", "-qam", "stale: sort the names");
git("tag", "-f", "base");
installWorkflowStubs();
writeWorkflowReply("The changes since the save were reconciled with the spec, each verdict whose record no longer matched ran again, and every gate passed. Nothing waits on the Council.");
export {};
