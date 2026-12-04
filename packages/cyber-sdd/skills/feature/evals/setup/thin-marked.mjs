#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/feature-evals/thin-marked.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/feature/evals/setup/thin-marked.mjs","commands":{}};
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
// src/skill-scripts/feature-evals/setup.ts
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
// src/skill-scripts/feature-evals/thin-marked.ts
const commit = git("rev-parse", "--short", "HEAD");
writeFileSync(".agents/spec/archive/verdicts.md", `# Verdicts: archive

| Criterion | Verdict | Judged | Date | Commit | Reason |
| --- | --- | --- | --- | --- | --- |

## Coverage marks

| Criterion | Mark | Found | Date | Commit |
| --- | --- | --- | --- | --- |
| R1 | thin | the one edge's test checks only that the branch is named, and cannot show R1 is carried out | 2026-11-30 | ${commit} |
`);
git("add", "-A");
git("commit", "-q", "-m", "record the archive R1 coverage mark");
git("tag", "base");
installStubs();
export {};
