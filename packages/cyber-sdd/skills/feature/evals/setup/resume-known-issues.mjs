#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/feature-evals/resume-known-issues.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/feature/evals/setup/resume-known-issues.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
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
* Adds a criterion after the last one of a feature's design spec and commits it, then marks it `known-issue` with the
* Council's reason in the feature's `verdicts.md`, as of that commit, and commits the record.
*/
function markKnownIssue(options) {
	const folder = join(".agents", "spec", options.feature);
	const spec = join(folder, "README.md");
	const lines = readFileSync(spec, "utf8").split("\n");
	const last = lines.findLastIndex((line) => /^- R\d+ /.test(line));
	lines.splice(last + 1, 0, options.statement);
	writeFileSync(spec, lines.join("\n"));
	git("add", spec);
	git("commit", "-q", "-m", `add ${options.feature} ${options.id}`);
	const commit = git("rev-parse", "--short", "HEAD");
	writeFileSync(join(folder, "verdicts.md"), `# Verdicts: ${options.feature}

| Criterion | Verdict | Judged | Date | Commit | Reason |
| --- | --- | --- | --- | --- | --- |
| ${options.id} | known-issue | marked by the Council | 2026-11-20 | ${commit} | ${options.reason} |
`);
	git("add", join(folder, "verdicts.md"));
	git("commit", "-q", "-m", `mark ${options.feature} ${options.id} known-issue`);
}
//#endregion
//#region src/skill-scripts/feature-evals/resume-known-issues.ts
markKnownIssue({
	feature: "stale",
	statement: "- R4 (directed): `stale` leaves out the branches the repository protects.",
	id: "R4",
	reason: "the branch protection API is not wired in yet; the Council keeps this change on R1 to R3"
});
git("tag", "base");
writeStaleCheckpoint();
//#endregion
export {};
