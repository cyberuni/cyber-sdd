#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/gate-known-issue.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/implement/evals/setup/gate-known-issue-clears.mjs","commands":{}};
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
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
//#region src/skill-scripts/implement-evals/record.ts
const recordDate = "2026-11-30";
/** The short hash of HEAD. */
function head() {
	return git("rev-parse", "--short", "HEAD");
}
/** Stages everything and commits it. */
function commitAll(message) {
	git("add", "-A");
	git("commit", "-q", "-m", message);
}
/** Writes a verdict record: one row per criterion, as the implement skill's Gate records them. */
function writeRecord(path, name, rows) {
	write(path, `# Verdicts: ${name}

| Criterion | Case | Verdict | Commit | Date | Unsettled | Reason |
| --- | --- | --- | --- | --- | --- | --- |
${rows.map((row) => `| ${row.criterion} | ${row.case} | ${row.verdict} | ${row.commit} | ${recordDate} |  | ${row.reason ?? ""} |`).join("\n")}
`);
}
/** Writes a file, making its folder first. */
function write(path, text) {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, text);
}
//#endregion
//#region src/skill-scripts/implement-evals/gate-known-issue.ts
writeRecord("src/archive.verdicts.md", "archive", [{
	criterion: "E1",
	case: "test: E1: a merged branch is returned under archive/",
	verdict: "known-issue",
	commit: head(),
	reason: "marked by the Council: archive prefix rename lands next"
}]);
commitAll("mark E1 known-issue");
//#endregion
export {};
