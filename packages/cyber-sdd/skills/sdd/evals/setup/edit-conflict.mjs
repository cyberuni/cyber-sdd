#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/edit-conflict.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/sdd/evals/setup/edit-conflict.mjs","commands":{}};
import { writeFileSync } from "node:fs";
// src/skill-scripts/implement-evals/edit-conflict.ts
writeFileSync("src/archive.js", `import { appendFileSync } from 'node:fs'

export function archive(branches) {
	const names = branches.filter((b) => b.merged).map((b) => \`archive/\${b.name}\`)
	appendFileSync('archived.log', names.map((n) => \`\${n}\\n\`).join(''))
	return names
}
`);
export {};
