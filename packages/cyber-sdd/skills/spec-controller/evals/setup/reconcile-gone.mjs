#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/spec-evals/reconcile-gone.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.7.0","entry":"skills/spec-controller/evals/setup/reconcile-gone.mjs","commands":{}};
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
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
// src/skill-scripts/code-evals/record.ts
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
// src/skill-scripts/spec-evals/reconcile-gone.ts
const r2 = "- **R2** (approved) `archive` leaves out a merged branch whose pull request is still open.\n  <!-- ail sdd.serves: G1 -->";
const path = ".agents/spec/archive/README.md";
const text = readFileSync(path, "utf8");
const r1 = /^- \*\*R1\*\* \(approved\)[^\n]*\n {2}<!-- ail[^\n]*-->$/m.exec(text)?.[0];
if (r1 === void 0) throw new Error(`${path} holds no R1 with its annotation`);
writeFileSync(path, text.replace(r1, `${r1}\n${r2}`));
commitAll("spec: archive R2 as the Council wrote it");
replaceIn(path, `\n${r2}`, "");
commitAll("spec: remove archive R2");
export {};
