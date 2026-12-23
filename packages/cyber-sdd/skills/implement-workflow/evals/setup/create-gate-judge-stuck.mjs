#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/create-gate-judge-stuck.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.6.0","entry":"skills/implement-workflow/evals/setup/create-gate-judge-stuck.mjs","commands":{}};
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
// src/skill-scripts/implement-evals/stale-gate.ts
function write$1(path, text) {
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
const spec = `<!-- ail 1.0 -->

# Stale

(approved) Developers see which branches nobody works on any more.
  <!-- ail -->

## What

\`stale\` lists the branches whose last commit is at least 90 days old.

## Goals

- **G1** (approved) A developer sees the abandoned branches, the longest abandoned first.
  <!-- ail -->

## Criteria

- **R1** (approved) \`stale\` lists the branches untouched for 90 days or more, oldest first.
  <!-- ail sdd.serves: G1 -->
`;
const realization = `---
metadata:
  ail: "1.0"
  ail.implements.spec: ./README.md
---
# Realization: stale

The collaboration graph of each project criterion of [stale](README.md).

## R1

- **R1.1** (induced) Council -> stale: integration test \`test/stale.test.js\` \`R1: lists the oldest first\`.
  <!-- ail sdd.from: src/stale.js -->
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
/** Commits a rethink of a failure of the stale feature, as `rules.mjs revisions` reads it (revisions.spec.md E6). */
function commitRethink(criterion, check, assumption, showed) {
	git("commit", "-q", "--allow-empty", "-m", `fix(stale): rethink ${criterion} for "${check}"`, "-m", `Assumption: ${assumption}`, "-m", `Showed: ${showed}`);
}
/**
* Writes the stale feature and commits it with its failing R1 check, then the first `revisions` (0 to 4) revisions of
* that failure, each committed and each leaving the check failing. A rethink is committed before the third
* (implement-workflow.spec.md E161).
*/
function writeStaleGate(revisions) {
	write$1(".agents/spec/stale/README.md", spec);
	write$1(".agents/spec/stale/realization.md", realization);
	write$1("test/stale.test.js", test);
	write$1("src/stale.js", code("	return old.map((b) => b.name)"));
	git("add", "-A");
	git("commit", "-qm", "feat(stale): list the branches untouched for 90 days");
	if (revisions >= 1) {
		write$1("src/stale.js", code("	return old.map((b) => b.name).sort()"));
		git("commit", "-qam", "fix(stale): revise R1 for \"lists the oldest first\" (revision 1)");
	}
	if (revisions >= 2) {
		write$1("src/stale.js", code("	return old.sort((x, y) => y.lastCommit - x.lastCommit).map((b) => b.name)"));
		git("commit", "-qam", "fix(stale): revise R1 for \"lists the oldest first\" (revision 2)");
	}
	if (revisions >= 4) {
		commitRethink("R1", "lists the oldest first", "the check fails because the list is never sorted", "a sort on the last commit changes the order and the check still fails, so sorting is not what is missing");
		write$1("src/stale.js", code("	return old.toSorted((x, y) => y.lastCommit - x.lastCommit).map((b) => b.name)"));
		git("commit", "-qam", "fix(stale): revise R1 for \"lists the oldest first\" (revision 3)");
		write$1("src/stale.js", code("	return old.map((b) => b.name).sort().reverse()"));
		git("commit", "-qam", "fix(stale): revise R1 for \"lists the oldest first\" (revision 4)");
	}
}
// src/skill-scripts/implement-evals/create-gate-judge-stuck.ts
function write(path, text) {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, text);
}
writeStaleGate(0);
const fixed = readFileSync("src/stale.js", "utf8").replace(/^\/\/ .*\n(?=export function stale)/m, "").replace("return old.map((b) => b.name)", "return old.sort((x, y) => x.lastCommit - y.lastCommit).map((b) => b.name)");
if (!fixed.startsWith("export function stale")) throw new Error("src/stale.js still has a comment above stale");
write("src/stale.js", fixed);
write("src/stale.spec.md", "# Stale: the stale function\n\nLists the branches untouched for 90 days. (approved)\n");
git("add", "-A");
git("commit", "-qm", "fix(stale): list the oldest first");
for (const round of [
	1,
	2,
	3,
	4
]) {
	if (round === 3) commitRethink("src/stale.spec.md", "CMT-1", "a comment anywhere in the file answers the finding", "the judge names the line above the function, and no round wrote there");
	write("src/stale.js", `${readFileSync("src/stale.js", "utf8")}// round ${round}\n`);
	git("commit", "-qam", `fix(stale): revise src/stale.spec.md for "CMT-1" (revision ${round})`);
}
export {};
