#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/git-log.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/sdd/evals/setup/git-log.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
// src/skill-scripts/implement-evals/git-log.ts
const bin = join(process.cwd(), ".skill-test", "bin");
const real = execFileSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
const quote = (text) => `'${text.replace(/'/g, `'\\''`)}'`;
mkdirSync(bin, { recursive: true });
writeFileSync(join(bin, "git"), `#!/bin/sh\nprintf '%s\\n' "$*" >>${quote(join(bin, "..", "git-calls.log"))}\nexec ${quote(real)} "$@"\n`, { mode: 493 });
export {};
