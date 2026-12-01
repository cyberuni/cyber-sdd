#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/spec-evals/reconcile-conservative.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/spec/evals/setup/reconcile-conservative.mjs","commands":{}};
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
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
/** Replaces one piece of text in a file, and fails when the file does not hold it. */
function replaceIn(path, from, to) {
	const text = readFileSync(path, "utf8");
	if (!text.includes(from)) throw new Error(`${path} does not hold: ${from}`);
	writeFileSync(path, text.replace(from, to));
}
//#endregion
//#region src/skill-scripts/spec-evals/reconcile-conservative.ts
const commit = head();
const functional = (case_, verdict) => ({
	criterion: case_,
	case: `test: ${case_}`,
	verdict,
	commit
});
writeRecord("src/archive.verdicts.md", "archive", [
	functional("names each archived branch", "holds"),
	functional("skips a branch with an open pull request", "strained"),
	functional("logs each archived name", "known-failing")
]);
write(".agents/spec/archive/verdicts.md", `# Verdicts: archive

| Criterion | Verdict | Judged | Date | Commit | Rolled up |
| --- | --- | --- | --- | --- | --- |
${[
	[
		"R1",
		"holds",
		"`names each archived branch`"
	],
	[
		"R2",
		"strained",
		"`skips a branch with an open pull request`"
	],
	[
		"R3",
		"known-failing",
		"`logs each archived name`, `names each archived branch`"
	]
].map(([id, verdict, rows]) => `| ${id} | ${verdict} | rolled up from the mapping rows and src/archive.verdicts.md | ${recordDate} | ${commit} | ${rows} |`).join("\n")}
`);
commitAll("record the archive verdicts");
replaceIn(".agents/spec/archive/README.md", "when a branch is merged and its pull request is closed, `archive` returns its name as `archive/<name>`.", "`archive` returns a branch's name as `archive/<name>` when the branch is merged and its pull request is closed.");
commitAll("spec: reword archive R1");
//#endregion
export {};
