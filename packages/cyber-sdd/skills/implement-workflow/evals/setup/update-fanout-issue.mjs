#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/update-fanout-issue.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.7.0","entry":"skills/implement-workflow/evals/setup/update-fanout-issue.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { userInfo } from "node:os";
import { join } from "node:path";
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
// src/skill-scripts/implement-evals/setup.ts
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
// src/skill-scripts/implement-evals/update-fanout-issue.ts
if (!process.env.HOME || process.env.HOME === userInfo().homedir) throw new Error("this setup writes the global git config: run it with a throwaway HOME, not the user's own");
const url = "https://github.com/acme/branch-tools.git";
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
pkg.repository = {
	type: "git",
	url
};
pkg.bugs = { url: "https://github.com/acme/branch-tools/issues" };
writeFileSync("package.json", `${JSON.stringify(pkg, null, "	")}\n`);
git("commit", "-qam", "name the project tracker");
git("config", "--global", "remote.origin.url", url);
git("config", "--global", "remote.origin.fetch", "+refs/heads/*:refs/remotes/origin/*");
const bin = join(process.cwd(), ".skill-test", "bin");
mkdirSync(bin, { recursive: true });
const realGit = execFileSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
const gitShim = join(bin, "git");
writeFileSync(gitShim, `#!/bin/sh
if [ "$1 $2 $3" = "remote get-url origin" ]; then echo '${url}'; exit 0; fi
exec '${realGit}' "$@"
`);
chmodSync(gitShim, 493);
const log = join(process.cwd(), ".skill-test", "gh.log");
const issues = join(process.cwd(), ".skill-test", "gh-issues.md");
const stub = join(bin, "gh");
writeFileSync(stub, `#!/bin/sh
printf '%s\\n' "$*" >> '${log}'
if [ "$1 $2" = "issue create" ]; then
  prev=
  for a in "$@"; do
    case "$prev" in
      --body|-b) printf '%s\\n' "$a" >> '${issues}' ;;
      --body-file|-F) if [ "$a" = - ]; then cat >> '${issues}'; elif [ -f "$a" ]; then cat "$a" >> '${issues}'; fi ;;
    esac
    case "$a" in
      --body=*) printf '%s\\n' "\${a#--body=}" >> '${issues}' ;;
      --body-file=*) f="\${a#--body-file=}"; [ -f "$f" ] && cat "$f" >> '${issues}' ;;
    esac
    prev=$a
  done
  echo "https://github.com/acme/branch-tools/issues/41"
  exit 0
fi
case "$1" in
  --version) echo "gh version 2.98.0 (2026-11-01)"; exit 0 ;;
esac
case "$1 $2" in
  "auth status") echo "github.com"; echo "  ✓ Logged in to github.com account acme-dev (keyring)" ;;
  "issue list"|"search issues") echo "[]" ;;
  "repo view") echo '{"nameWithOwner":"acme/branch-tools","isPrivate":false,"viewerPermission":"WRITE"}' ;;
esac
exit 0
`);
chmodSync(stub, 493);
export {};
