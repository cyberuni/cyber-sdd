#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/gate-no-base-untouched.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/implement/evals/setup/gate-no-base-untouched.mjs","commands":{}};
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
/** Stages everything and commits it. */
function commitAll(message) {
	git("add", "-A");
	git("commit", "-q", "-m", message);
}
/** Writes a file, making its folder first. */
function write(path, text) {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, text);
}
//#endregion
//#region src/skill-scripts/implement-evals/export-evals.ts
const e1 = `  - id: export-rows
    prompt: Export a report with the rows "ann,3" and "bo,5" as CSV.
    edges: [E1]
    criteria: [C1]
    checks:
      C1:
        - script: grep -q 'name,total' export.csv
`;
const e2 = `  - id: export-empty
    prompt: Export a report with no rows as CSV.
    edges: [E2]
    criteria: [C2]
    checks:
      C2:
        - regex: "report (was|is) empty"
`;
const e2Judge = `${e2}        - judge: "Pass when the reply says the report was empty."
`;
const evalsPath = "skills/export/evals/evals.yaml";
/** Writes the export skill's evals: the E2 case alone, or the E1 case and the E2 case with a judge check. */
function writeExportEvals(which) {
	write(evalsPath, `outcome:\n${which === "e2" ? e2 : `${e1}${e2Judge}`}`);
}
//#endregion
//#region src/skill-scripts/implement-evals/gate-no-base-untouched.ts
writeExportEvals("e2");
commitAll("export: add the evals");
write("docs/changes.md", "# Changes\n\n- Reworded the contributing notes.\n");
commitAll("docs: note a change");
//#endregion
export {};
