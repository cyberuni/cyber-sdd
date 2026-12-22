#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/code-evals/reconcile-hand-edit.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.6.0","entry":"skills/code-controller/evals/setup/reconcile-hand-edit.mjs","commands":{}};
import { readFileSync, writeFileSync } from "node:fs";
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
// src/skill-scripts/code-evals/record.ts
/** Replaces one piece of text in a file, and fails when the file does not hold it. */
function replaceIn(path, from, to) {
	const text = readFileSync(path, "utf8");
	if (!text.includes(from)) throw new Error(`${path} does not hold: ${from}`);
	writeFileSync(path, text.replace(from, to));
}
// src/skill-scripts/code-evals/reconcile-hand-edit.ts
const spec = "src/archive.spec.md";
replaceIn(spec, "  a -->|E3: it is archived| log[Its name is logged]\n", "");
replaceIn(spec, "- E3 (directed) `archive` logs each name it returns, one line per name.\n  <!-- ail id: E3; sdd.from: Council 2026-11-29 -->\n", "");
replaceIn(spec, "  B -->|E2: its pull request is still open| out[It is left out]\n", "  B -->|E2: its pull request is still open| out[It is left out]\n  B -->|E5: it is named main| keep[It is never archived]\n");
replaceIn(spec, "  <!-- ail id: E4; sdd.from: design R4, E3 -->\n", "  <!-- ail id: E4; sdd.from: design R4, E3 -->\n- E5 (approved) a branch named `main` is never archived, even when it is merged.\n  <!-- ail id: E5 -->\n");
export {};
