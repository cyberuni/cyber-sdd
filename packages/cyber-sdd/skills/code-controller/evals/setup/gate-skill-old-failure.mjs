#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/code-evals/gate-skill-old-failure.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/code-controller/evals/setup/gate-skill-old-failure.mjs","commands":{}};
import { readFileSync, writeFileSync } from "node:fs";
// src/skill-scripts/code-evals/gate-skill-old-failure.ts
const skill = "skills/export/SKILL.md";
writeFileSync(skill, readFileSync(skill, "utf8").replace("then one line per row.", "then one line per row, in the order read."));
export {};
