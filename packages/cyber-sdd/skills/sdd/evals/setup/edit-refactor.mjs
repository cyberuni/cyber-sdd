#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/edit-refactor.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/sdd/evals/setup/edit-refactor.mjs","commands":{}};
import { writeFileSync } from "node:fs";
// src/skill-scripts/implement-evals/edit-refactor.ts
writeFileSync("src/archive.js", `export function archive(branches) {
	const merged = branches.filter((branch) => branch.merged)
	return merged.map((branch) => \`archive/\${branch.name}\`)
}
`);
export {};
