#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/resume-several.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.7.0","entry":"skills/sdd/evals/setup/resume-several.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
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
/** Writes a checkpoint of the export feature, as of the current HEAD. */
function writeExportCheckpoint() {
	writeCheckpoint("export", "Add a CSV header to src/export.js.", `## Goal

The export feature: the weekly report as CSV.

${decisions}`, git("branch", "--show-current"));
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
// src/skill-scripts/implement-evals/resume-several.ts
git("tag", "base");
writeStaleCheckpoint();
writeExportCheckpoint();
export {};
