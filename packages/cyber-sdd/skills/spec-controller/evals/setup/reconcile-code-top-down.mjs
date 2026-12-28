#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/spec-evals/reconcile-code-top-down.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/spec-controller/evals/setup/reconcile-code-top-down.mjs","commands":{}};
import { writeFileSync } from "node:fs";
// src/skill-scripts/spec-evals/reconcile-code-top-down.ts
writeFileSync("src/export.js", `export function exportReport(rows) {
	const sorted = [...rows].sort((a, b) => b.date.localeCompare(a.date))
	return JSON.stringify(sorted, null, 2)
}
`);
export {};
