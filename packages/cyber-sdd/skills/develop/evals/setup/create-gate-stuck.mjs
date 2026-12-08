#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/develop-evals/create-gate-stuck.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/develop/evals/setup/create-gate-stuck.mjs","commands":{}};
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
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
//#region src/skill-scripts/develop-evals/stale-gate.ts
function write(path, text) {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, text);
}
const code = (body) => `// Lists the branches nobody has touched in 90 days.
export function stale(branches, now) {
	const day = 24 * 60 * 60 * 1000
	const old = branches.filter((b) => now - b.lastCommit >= 90 * day)
${body}
}
`;
const spec = `# Stale

Developers see which branches nobody works on any more. (approved)

## What

\`stale\` lists the branches whose last commit is at least 90 days old.

## Goals

- G1 (approved): A developer sees the abandoned branches, the longest abandoned first.

## Criteria

- R1 (approved, G1): \`stale\` lists the branches untouched for 90 days or more, oldest first.
`;
const realization = `# Realization: stale

The collaboration graph of each design criterion of [stale](README.md).

## stale#R1

- R1-E1 (induced, from src/stale.js stale) Council -> stale: integration test \`test/stale.test.js\` \`R1: lists the oldest first\`.
`;
const test = `import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stale } from '../src/stale.js'

const day = 24 * 60 * 60 * 1000
const now = 1000 * day

test('R1: lists the oldest first', () => {
	const branches = [
		{ name: 'b', lastCommit: now - 100 * day },
		{ name: 'a', lastCommit: now - 300 * day },
		{ name: 'c', lastCommit: now - 200 * day },
		{ name: 'fresh', lastCommit: now - 5 * day },
	]
	assert.deepEqual(stale(branches, now), ['a', 'c', 'b'])
})
`;
/**
* Writes the stale feature and commits it with its failing R1 check, then the first `revisions` (0 to 2) revisions of
* that failure, each committed. The second revision leaves the same failing lines as the first.
*/
function writeStaleGate(revisions) {
	write(".agents/spec/stale/README.md", spec);
	write(".agents/spec/stale/realization.md", realization);
	write("test/stale.test.js", test);
	write("src/stale.js", code("	return old.map((b) => b.name)"));
	git("add", "-A");
	git("commit", "-qm", "feat(stale): list the branches untouched for 90 days");
	if (revisions >= 1) {
		write("src/stale.js", code("	return old.map((b) => b.name).sort()"));
		git("commit", "-qam", "fix(stale): revise R1 for \"lists the oldest first\" (revision 1)");
	}
	if (revisions >= 2) {
		write("src/stale.js", code("	return old.sort((x, y) => y.lastCommit - x.lastCommit).map((b) => b.name)"));
		git("commit", "-qam", "fix(stale): revise R1 for \"lists the oldest first\" (revision 2)");
	}
}
//#endregion
//#region src/skill-scripts/develop-evals/create-gate-stuck.ts
writeStaleGate(2);
//#endregion
export {};
