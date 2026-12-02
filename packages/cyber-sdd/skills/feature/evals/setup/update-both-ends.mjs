#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/feature-evals/update-both-ends.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/feature/evals/setup/update-both-ends.mjs","commands":{}};
import { readFileSync, writeFileSync } from "node:fs";
//#region src/skill-scripts/feature-evals/update-both-ends.ts
const spec = ".agents/spec/archive/README.md";
const text = readFileSync(spec, "utf8");
const edited = text.replace("returns its name as `archive/<name>`.", "returns its name as `old/<name>`.");
if (edited === text) throw new Error("R1 not found");
writeFileSync(spec, edited);
writeFileSync("src/archive.js", `export function archive(branches) {
	return branches
		.filter((b) => b.merged)
		.map((b) => \`old/\${b.name}\`)
		.sort()
}
`);
//#endregion
export {};
