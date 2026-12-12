#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/code-fix-check.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.4.0","entry":"skills/implement-workflow/evals/setup/code-fix-check.mjs","commands":{}};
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
// src/skill-scripts/implement-evals/code-fix-check.ts
const file = "src/archive.js";
const text = readFileSync(file, "utf8");
const was = ".map((b) => `archive/${b.name}`)";
if (!text.includes(was)) throw new Error("src/archive.js is not the code this setup breaks");
writeFileSync(file, text.replace(was, ".map((b) => b.name)"));
git("commit", "-q", "-am", "return the plain branch names");
export {};
