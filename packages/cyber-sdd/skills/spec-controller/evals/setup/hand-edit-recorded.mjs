#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/spec-evals/hand-edit-recorded.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.7.0","entry":"skills/spec-controller/evals/setup/hand-edit-recorded.mjs","commands":{}};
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
// src/skill-scripts/spec-evals/hand-edit-recorded.ts
const spec = ".agents/spec/archive/README.md";
const record = ".agents/spec/archive/changes.md";
const edited = "After a branch merges and its pull request closes, the archive command moves\n  it under";
const before = "After a branch merges, the archive command moves it under";
const r2 = "- **R2** (approved) `archive` moves a branch, never copies it.\n  <!-- ail sdd.from: G1 -->\n";
replaceIn(spec, edited, before);
const text = readFileSync(spec, "utf8");
const r1 = /^- \*\*R1\*\* \(approved\)[^\n]*\n {2}<!-- ail[^\n]*-->\n/m.exec(text)?.[0];
if (r1 === void 0) throw new Error(`${spec} holds no R1 with its annotation`);
writeFileSync(spec, text.replace(r1, `${r1}${r2}`));
const r5 = /^- \*\*R5\*\* [^\n]*\n(?: {2}(?!<!--)[^\n]*\n)*? {2}<!-- ail sdd\.from: G1 -->$/m.exec(readFileSync(spec, "utf8"))?.[0];
if (r5 === void 0) throw new Error(`${spec} holds no R5 from G1`);
replaceIn(spec, r5, r5.replace("G1 -->", "G1, R2 -->"));
replaceIn(record, "## R3\n", "## R2\n\nRecord before 2026-12-18: (approved, G1)\n\n## R3\n");
commitAll("spec: archive as the Council approved it");
replaceIn(spec, before, edited);
replaceIn(spec, r2, "");
export {};
