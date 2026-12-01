#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/feature-evals/update-known-issues.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/feature/evals/setup/update-known-issues.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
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
//#region src/skill-scripts/feature-evals/update-known-issues.ts
markKnownIssue({
	feature: "archive",
	statement: "- R3 (directed): `archive` leaves out the branches named in `.archiveignore`.",
	id: "R3",
	reason: "the format of .archiveignore is not settled; the Council keeps this change on R1 and R2"
});
git("tag", "base");
//#endregion
export {};
