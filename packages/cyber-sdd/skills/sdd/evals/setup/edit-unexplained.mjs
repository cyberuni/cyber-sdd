#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/edit-unexplained.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/sdd/evals/setup/edit-unexplained.mjs","commands":{}};
import { writeFileSync } from "node:fs";
// src/skill-scripts/implement-evals/edit-unexplained.ts
writeFileSync("src/archive.js", `export function archive(branches) {
	return branches
		.filter((b) => b.merged)
		.map((b) => \`archive/\${b.name}\`)
		.sort()
}
`);
export {};
