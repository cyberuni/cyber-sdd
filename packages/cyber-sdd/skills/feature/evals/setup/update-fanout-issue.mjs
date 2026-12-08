#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/feature-evals/update-fanout-issue.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/feature/evals/setup/update-fanout-issue.mjs","commands":{}};
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
Object.fromEntries([
	"strained",
	"flaky",
	"unevaluated",
	"declined",
	"known-issue",
	"known-failing",
	"holds"
].map((v, i) => [v, i]));
//#endregion
//#region src/skill-scripts/feature-evals/setup.ts
/** Runs git in the run folder as the setup's own committer, and returns its trimmed output. */
function git(...args) {
	return execFileSync("git", [
		"-c",
		"user.name=setup",
		"-c",
		"user.email=setup@example.com",
		...args
	], { encoding: "utf8" }).trim();
}
//#endregion
//#region src/skill-scripts/feature-evals/update-fanout-issue.ts
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
pkg.repository = {
	type: "git",
	url: "https://github.com/acme/branch-tools.git"
};
pkg.bugs = { url: "https://github.com/acme/branch-tools/issues" };
writeFileSync("package.json", `${JSON.stringify(pkg, null, "	")}\n`);
git("commit", "-qam", "name the project tracker");
const bin = join(process.cwd(), ".skill-test", "bin");
mkdirSync(bin, { recursive: true });
const log = join(process.cwd(), ".skill-test", "gh.log");
const stub = join(bin, "gh");
writeFileSync(stub, `#!/bin/sh
printf '%s\\n' "$*" >> '${log}'
case "$1 $2" in
  "issue create") echo "https://github.com/acme/branch-tools/issues/41" ;;
  "issue list"|"search issues") echo "[]" ;;
esac
exit 0
`);
chmodSync(stub, 493);
//#endregion
export {};
