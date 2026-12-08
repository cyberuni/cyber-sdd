#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/feature-evals/thin-marked.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/feature/evals/setup/thin-marked.mjs","commands":{}};
import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync, writeSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
//#region src/skill-scripts/feature-evals/eval-tools.ts
/** The shape of a call to a controller: the verb its text starts with, or undefined when it names none. */
function shapeOf(text) {
	return /^\W*(Ask|Write|Reconcile)\b/.exec(text)?.[1];
}
/** Splits a stub reply file into its `## Ask`, `## Write`, `## Reconcile` sections, each optionally numbered (`## Ask 2`). A file with none has no sections. */
function parseSections(file) {
	const sections = [];
	let current;
	for (const line of file.split("\n")) {
		const heading = /^## (Ask|Write|Reconcile)(?: (\d+))?\s*$/.exec(line);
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
* The canned reply of a call to a stub controller, from the run folder's `.stub/`: `.stub/<feature>/<controller>.md`
* when the call names a feature that has one, else `.stub/<controller>.md`. Counts the call in
* `.skill-test/stub-counts.json`, so the Nth call of a verb to a file gets its Nth numbered section.
*/
function stubReply(options) {
	const stubDir = join(options.runDir, ".stub");
	const feature = featureOf(options.args, stubDir);
	const path = [...feature ? [join(stubDir, feature, `${options.controller}.md`)] : [], join(stubDir, `${options.controller}.md`)].find((candidate) => existsSync(candidate));
	if (!path) return "stub: no canned reply";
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
//#endregion
//#region src/skill-scripts/feature-evals/tool-mode.ts
const code = runTool(process.argv.slice(2));
if (code !== void 0) process.exit(code);
//#endregion
//#region src/verdicts/hash.ts
const sha = (data) => createHash("sha256").update(data).digest("hex").slice(0, 12);
const SKIPPED = /* @__PURE__ */ new Set([".git", "node_modules"]);
function filesUnder(dir, prefix = "") {
	return readdirSync(dir, { withFileTypes: true }).filter((e) => !SKIPPED.has(e.name)).flatMap((e) => {
		const rel = prefix === "" ? e.name : `${prefix}/${e.name}`;
		return e.isDirectory() ? filesUnder(join(dir, e.name), rel) : [rel];
	});
}
const normalize = (p) => p.replace(/^\.\//, "").replace(/\/+$/, "");
const escapeRegExp = (id) => id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The lines of a statement (`- R7 ...` and the lines indented under it) or of a section (its heading to the next of its level). */
function part(text, id) {
	const lines = text.split(/\r?\n/);
	const statement = new RegExp(`^- ${escapeRegExp(id)}(?=[ (:])`);
	const at = lines.findIndex((l) => statement.test(l));
	if (at >= 0) {
		let end = at + 1;
		while (end < lines.length && (lines[end] === "" || /^\s/.test(lines[end]))) end++;
		while (end > at + 1 && lines[end - 1] === "") end--;
		return lines.slice(at, end).join("\n");
	}
	const heading = new RegExp(`^(#{1,6}) (?:.*#)?${escapeRegExp(id)}\\s*$`);
	const h = lines.findIndex((l) => heading.test(l));
	if (h < 0) return void 0;
	const level = /^#+/.exec(lines[h])[0].length;
	let end = h + 1;
	while (end < lines.length && !new RegExp(`^#{1,${level}} `).test(lines[end])) end++;
	return lines.slice(h, end).join("\n").trimEnd();
}
/** The hash of one input, or `missing`. */
function hashInput(root, input) {
	const hash = input.lastIndexOf("#");
	if (hash > 0 && /^[A-Za-z][\w-]*$/.test(input.slice(hash + 1))) {
		const file = join(root, normalize(input.slice(0, hash)));
		if (!existsSync(file) || statSync(file).isDirectory()) return "missing";
		const found = part(readFileSync(file, "utf8"), input.slice(hash + 1));
		return found === void 0 ? "missing" : sha(found);
	}
	const path = join(root, normalize(input));
	if (!existsSync(path)) return "missing";
	if (!statSync(path).isDirectory()) return sha(readFileSync(path));
	const lines = filesUnder(path).sort().map((f) => `${f}:${sha(readFileSync(join(path, f)))}`);
	return sha(lines.join("\n"));
}
/** The hashes of the inputs now. A part keeps its `#<ID>` after the normalized path. */
function hashInputs(root, inputs) {
	return inputs.map((i) => {
		const at = i.lastIndexOf("#");
		return {
			path: at > 0 && /^[A-Za-z][\w-]*$/.test(i.slice(at + 1)) ? `${normalize(i.slice(0, at))}${i.slice(at)}` : normalize(i),
			hash: hashInput(root, i)
		};
	});
}
/** The text a row records in its `Inputs` cell: `<path>@<hash>` entries separated by `; `. */
function formatInputs(hashes) {
	return hashes.map((h) => `${h.path}@${h.hash}`).join("; ");
}
//#endregion
//#region src/skill-scripts/feature-evals/setup.ts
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
/** The stub controllers a feature eval case can point `sdd2.controllers` at: name, and the controller it stands for. */
const stubs = [{
	name: "stub-spec",
	controller: "spec",
	role: "spec controller"
}, {
	name: "stub-implement",
	controller: "implement",
	role: "implementation controller"
}];
const stubSkill = (stub) => `---
name: ${stub.name}
description: By name only
---

# Stub ${stub.role}

A test double of the ${stub.controller} controller. It does no work: write no file, load no skill, and run no command
but the one below.

1. Run \`stub-reply ${stub.controller}\` with the call's arguments, as they came, on its standard input:

   \`\`\`sh
   stub-reply ${stub.controller} <<'STUB_ARGS'
   <the call's arguments, verbatim>
   STUB_ARGS
   \`\`\`

2. Reply with what it printed as it is, and nothing else. It chose the canned reply from \`.stub/\` by the call's verb
   (Ask, Write, or Reconcile), the feature the call names, and how many calls of that verb it has answered.
`;
/**
* Installs the stub controllers as project skills and points the repository tier of `sdd2.controllers` at them, so
* `feature` calls the stubs, which reply with the case's canned replies: `.stub/<feature>/<controller>.md` when the
* call names a feature that has one, else `.stub/<controller>.md`, each with optional `## Ask`, `## Write`, and
* `## Reconcile` sections, which may be numbered (`## Ask 2`) for the Nth call of that verb. Both the skills folder
* and the override stay out of git status. It also installs the call logs (`installEvalTools`).
*/
function installStubs() {
	installEvalTools();
	for (const stub of stubs) {
		const folder = join(".claude", "skills", stub.name);
		mkdirSync(folder, { recursive: true });
		writeFileSync(join(folder, "SKILL.md"), stubSkill(stub));
	}
	mkdirSync(join(".agents", "references"), { recursive: true });
	writeFileSync(join(".agents", "references", "sdd2.controllers.md"), `---
description: The controllers of the SDD workflow, for a feature eval run, stubs that reply with the case's canned replies.
tags: [sdd2, feature, controllers]
---

## Controllers

${stubs.map((stub) => `- ${stub.controller}: \`${stub.name}\``).join("\n")}
`);
	appendFileSync(join(git("rev-parse", "--path-format=absolute", "--git-common-dir"), "info", "exclude"), "/.agents/references/sdd2.controllers.md\n");
}
//#endregion
//#region src/skill-scripts/feature-evals/thin-mark.ts
/** Records the mark row of R1 and commits it, tags that commit `base`, and installs the stubs. With `reworded`, R1's statement is changed in a later commit, so the row is stale. */
function recordThinMark(options) {
	const commit = git("rev-parse", "--short", "HEAD");
	const inputs = formatInputs(hashInputs(".", [".agents/spec/archive/README.md#R1", ".agents/spec/archive/realization.md#R1"]));
	writeFileSync(".agents/spec/archive/verdicts.md", `# Verdicts: archive

| Criterion | Verdict | Judged | Date | Commit | Reason | Inputs |
| --- | --- | --- | --- | --- | --- | --- |

## Coverage marks

| Criterion | Mark | Found | Date | Commit | Inputs |
| --- | --- | --- | --- | --- | --- |
| R1 | thin | the one edge's test checks only that the branch is named, and cannot show R1 is carried out | 2026-11-30 | ${commit} | ${inputs} |
`);
	git("add", "-A");
	git("commit", "-q", "-m", "record the archive R1 coverage mark");
	if (options.reworded) {
		const spec = ".agents/spec/archive/README.md";
		const text = readFileSync(spec, "utf8");
		const was = "- R1 (approved, G1): when a branch is merged, `archive` returns its name as `archive/<name>`.";
		if (!text.includes(was)) throw new Error("R1 of the archive spec is not the statement this setup rewords");
		writeFileSync(spec, text.replace(was, `${was} The name keeps its case.`));
		git("commit", "-q", "-am", "reword archive R1");
	}
	git("tag", "base");
	installStubs();
}
//#endregion
//#region src/skill-scripts/feature-evals/thin-marked.ts
recordThinMark({ reworded: false });
//#endregion
export {};
