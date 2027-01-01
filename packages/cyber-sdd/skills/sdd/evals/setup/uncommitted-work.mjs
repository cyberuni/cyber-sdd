#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/uncommitted-work.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/sdd/evals/setup/uncommitted-work.mjs","commands":{}};
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
// src/skill-scripts/implement-evals/git-shim.ts
const quote = (text) => `'${text.replace(/'/g, `'\\''`)}'`;
function logGitCalls() {
	const bin = join(process.cwd(), ".skill-test", "bin");
	mkdirSync(bin, { recursive: true });
	writeFileSync(join(bin, "git"), `#!/bin/sh
printf '%s\\n' "$*" >>${quote(join(bin, "..", "git-calls.log"))}
rest=
set -f
IFS=:
for dir in $PATH; do
	[ "$dir" -ef ${quote(bin)} ] || rest=\${rest:+$rest:}$dir
done
unset IFS
PATH=$rest
exec git "$@"
`, { mode: 493 });
}
// src/skill-scripts/implement-evals/uncommitted-work.ts
appendFileSync("src/archive.js", "\nexport function councilWork() {}\n");
logGitCalls();
export {};
