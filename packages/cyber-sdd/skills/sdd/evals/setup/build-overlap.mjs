#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/build-overlap.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/sdd/evals/setup/build-overlap.mjs","commands":{}};
import { appendFileSync, cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
// src/skill-scripts/implement-evals/build-worktrees.ts
const run = (env, ...args) => execFileSync("git", args, {
	encoding: "utf8",
	stdio: "pipe",
	env
}).trim();
/** A worktree of a snapshot of the tree, in which the build moved merged branches under `old/`. */
function makeBuild() {
	const dir = mkdtempSync(join(tmpdir(), "build-"));
	const env = {
		...process.env,
		GIT_INDEX_FILE: join(dir, "index")
	};
	cpSync(run(process.env, "rev-parse", "--git-path", "index"), env.GIT_INDEX_FILE, { preserveTimestamps: true });
	run(env, "add", "-A");
	const base = run(env, "commit-tree", run(env, "write-tree"), "-p", "HEAD", "-m", "snapshot");
	const worktree = join(dir, "worktree");
	run(process.env, "worktree", "add", "-q", "--detach", worktree, base);
	const file = join(worktree, "src/archive.js");
	writeFileSync(file, readFileSync(file, "utf8").replace("archive/$", "old/$"));
	return worktree;
}
// src/skill-scripts/implement-evals/build-overlap.ts
appendFileSync("src/archive.js", "\nexport function councilWork() {}\n");
writeFileSync("notes.txt", "not committed\n");
makeBuild();
writeFileSync("src/archive.js", readFileSync("src/archive.js", "utf8").replace("archive/$", "kept/$"));
export {};
