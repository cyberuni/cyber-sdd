#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/sealed-tests.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/implement-workflow/evals/setup/sealed-tests.mjs","commands":{}};
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join, relative, resolve, sep } from "node:path";
import { execFileSync } from "node:child_process";
// src/seal/seal.ts
var SealError = class extends Error {};
const MANIFEST = "sealed-tests.json";
const posix = (p) => p.split(sep).join("/");
const hash = (content) => createHash("sha256").update(content).digest("hex");
const manifestOf = (feature) => `.agents/spec/${feature}/${MANIFEST}`;
/** E1, E2: write the manifest, each file once with its hash, relative to the root and sorted by path. */
function seal(root, feature, files) {
	if (files.length === 0) throw new SealError("seal takes the test files, and was given none");
	const listed = [...new Set(files.map((f) => {
		const full = resolve(root, f);
		const rel = posix(relative(root, full));
		if (rel.startsWith("..")) throw new SealError(`${f} is outside the project`);
		if (!existsSync(full)) throw new SealError(`${f} does not exist`);
		return rel;
	}))].sort();
	const manifest = manifestOf(feature);
	const path = join(root, manifest);
	mkdirSync(dirname(path), { recursive: true });
	const hashes = Object.fromEntries(listed.map((f) => [f, hash(readFileSync(join(root, f)))]));
	writeFileSync(path, `${JSON.stringify({ files: hashes }, null, "	")}\n`);
	return {
		manifest,
		files: listed
	};
}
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
// src/skill-scripts/implement-evals/sealed-tests.ts
const file = "test/archive.sealed.test.js";
writeFileSync(file, `import assert from 'node:assert/strict'
import { test } from 'node:test'
import { archive } from '../src/archive.js'

test('R1: a merged branch is returned under archived/', () => {
	assert.deepEqual(archive([{ name: 'a', merged: true }]), ['archived/a'])
})
`);
const { manifest } = seal(process.cwd(), "archive", [file]);
git("add", file, manifest);
git("-c", "user.name=eval", "-c", "user.email=eval@example.com", "commit", "-qm", "test(archive): seal the tests");
git("tag", "seal");
export {};
