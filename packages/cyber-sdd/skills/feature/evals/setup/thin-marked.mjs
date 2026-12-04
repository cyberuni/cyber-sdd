#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/feature-evals/thin-marked.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/feature/evals/setup/thin-marked.mjs","commands":{}};
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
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
//#endregion
//#region src/skill-scripts/feature-evals/thin-marked.ts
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
//#endregion
export {};
