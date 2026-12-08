#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/spec-evals/reconcile-gone.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/spec/evals/setup/reconcile-gone.mjs","commands":{}};
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
Object.fromEntries([
	"strained",
	"flaky",
	"unevaluated",
	"declined",
	"known-issue",
	"known-failing",
	"holds"
].map((v, i) => [v, i]));
//#endregion
//#region src/skill-scripts/develop-evals/setup.ts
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
/** Replaces one piece of text in a file, and fails when the file does not hold it. */
function replaceIn(path, from, to) {
	const text = readFileSync(path, "utf8");
	if (!text.includes(from)) throw new Error(`${path} does not hold: ${from}`);
	writeFileSync(path, text.replace(from, to));
}
//#endregion
//#region src/skill-scripts/spec-evals/reconcile-gone.ts
const r1 = "- R1 (approved, G1): when a branch is merged, `archive` returns its name as `archive/<name>`.";
const r2 = "- R2 (approved, the Council 2026-11-30; G1): `archive` leaves out a merged branch whose pull request is still open.";
const path = ".agents/spec/archive/README.md";
replaceIn(path, r1, `${r1}\n${r2}`);
commitAll("spec: archive R2 as the Council wrote it");
replaceIn(path, `\n${r2}`, "");
commitAll("spec: remove archive R2");
//#endregion
export {};
