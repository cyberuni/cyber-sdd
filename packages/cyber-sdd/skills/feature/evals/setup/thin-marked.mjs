#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/feature-evals/thin-marked.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/feature/evals/setup/thin-marked.mjs","commands":{}};
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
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

A test double of the ${stub.controller} controller. It does no work: write no file, run no command, and load no skill.

1. Read \`.stub/${stub.controller}.md\` in the working folder. When it is missing, reply \`stub: no canned reply\` and stop.
2. When the file has \`## Ask\`, \`## Write\`, or \`## Reconcile\` sections, reply with the text of the section named
   by the call's verb in the arguments (Ask, Write, or Reconcile), and when the arguments name none, with the
   \`## Ask\` section. Otherwise reply with the whole file.
3. Reply with that text as it is, and nothing else.
`;
/**
* Installs the stub controllers as project skills and points the repository tier of `sdd2.controllers` at them, so
* `feature` calls the stubs, which reply with the case's canned replies in `.stub/<controller>.md`. Both the skills
* folder and the override stay out of git status.
*/
function installStubs() {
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
//#region src/skill-scripts/feature-evals/thin-marked.ts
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
git("tag", "base");
installStubs();
//#endregion
export {};
