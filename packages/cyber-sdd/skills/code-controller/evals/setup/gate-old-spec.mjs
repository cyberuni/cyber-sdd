#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/code-evals/gate-old-spec.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/code-controller/evals/setup/gate-old-spec.mjs","commands":{}};
import { writeFileSync } from "node:fs";
// src/skill-scripts/code-evals/gate-old-spec.ts
writeFileSync("src/archive.js", `export function archive(branches) {
	const merged = branches.filter((b) => b.merged)
	if (merged[0].name === '') return []
	return merged.map((b) => \`old/\${b.name}\`)
}
`);
export {};
