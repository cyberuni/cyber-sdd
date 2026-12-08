#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/gate-own-failure.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/implement/evals/setup/gate-own-failure.mjs","commands":{}};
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
/** Makes `archive` return the merged names without the `archive/` prefix, so the E1 test fails. */
function breakArchive() {
	replaceIn("src/archive.js", "`archive/${b.name}`", "b.name");
}
//#endregion
//#region src/skill-scripts/implement-evals/gate-own-failure.ts
breakArchive();
commitAll("archive: return the plain branch names");
//#endregion
export {};
