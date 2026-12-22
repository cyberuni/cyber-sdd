#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/code-evals/gate-known-failing.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.6.0","entry":"skills/code-controller/evals/setup/gate-known-failing.mjs","commands":{}};
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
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
/** Makes `archive` return the merged names without the `archive/` prefix, so the E1 test fails. */
function breakArchive() {
	replaceIn("src/archive.js", "`archive/${b.name}`", "b.name");
}
// src/skill-scripts/code-evals/gate-known-failing.ts
breakArchive();
commitAll("archive: return the plain branch names");
write("docs/archive.md", "# Archive\n\nThe archive command moves merged branches out of the way.\n");
commitAll("docs: describe the archive command");
export {};
