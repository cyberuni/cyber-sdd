#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/uncommitted-work.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/sdd/evals/setup/uncommitted-work.mjs","commands":{}};
import { appendFileSync, writeFileSync } from "node:fs";
// src/skill-scripts/implement-evals/build-worktrees.ts
/** Logs each worktree made from here on, so a check can tell that one was, even after its removal. */
function logWorktrees() {
	writeFileSync(".git/hooks/post-checkout", "#!/bin/sh\npwd >>\"$(git rev-parse --git-common-dir)/worktrees-made\"\n", { mode: 493 });
}
// src/skill-scripts/implement-evals/uncommitted-work.ts
appendFileSync("src/archive.js", "\nexport function councilWork() {}\n");
logWorktrees();
export {};
