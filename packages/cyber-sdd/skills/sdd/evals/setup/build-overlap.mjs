#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/build-overlap.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/sdd/evals/setup/build-overlap.mjs","commands":{}};
import { appendFileSync, copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
// src/sdd/build.ts
/** A result that changed nothing: the caller prints it and fails. */
var Refused = class extends Error {
	result;
	constructor(result) {
		super(String(result["refused"]));
		this.result = result;
	}
};
const refuse = (why, more = {}) => {
	throw new Refused({
		refused: why,
		...more
	});
};
const PREFIX = "sdd-build-";
const STATE = "build.json";
const cleanEnv = () => {
	const env = { ...process.env };
	for (const name of [
		"GIT_DIR",
		"GIT_WORK_TREE",
		"GIT_INDEX_FILE",
		"GIT_COMMON_DIR",
		"GIT_EXTERNAL_DIFF"
	]) delete env[name];
	return env;
};
const gitRaw = (cwd, args, input) => execFileSync("git", args, {
	cwd,
	env: cleanEnv(),
	input,
	maxBuffer: 1 << 30,
	stdio: [
		"pipe",
		"pipe",
		"pipe"
	]
});
const git = (cwd, ...args) => gitRaw(cwd, args).toString("utf8");
const gitTry = (cwd, ...args) => {
	try {
		return git(cwd, ...args);
	} catch {
		return;
	}
};
const zList = (text) => text.split("\0").filter((s) => s !== "");
function read(path) {
	let stat;
	try {
		stat = lstatSync(path);
	} catch (e) {
		const code = e.code;
		if (code === "ENOENT" || code === "ENOTDIR") return null;
		throw e;
	}
	if (stat.isSymbolicLink()) return {
		kind: "link",
		exec: false,
		data: Buffer.from(readlinkSync(path))
	};
	if (stat.isDirectory()) return "dir";
	if (!stat.isFile()) return null;
	return {
		kind: "file",
		exec: (stat.mode & 73) !== 0,
		data: readFileSync(path)
	};
}
/** Every file and link under `root`, as paths from it, leaving out each `.git`. */
function walk(root, under = "") {
	const out = [];
	for (const item of readdirSync(join(root, under), { withFileTypes: true })) {
		if (item.name === ".git") continue;
		const path = under === "" ? item.name : `${under}/${item.name}`;
		if (item.isDirectory()) out.push(...walk(root, path));
		else out.push(path);
	}
	return out;
}
function copy(from, to, path) {
	const source = join(from, path);
	const target = join(to, path);
	mkdirSync(dirname(target), { recursive: true });
	rmSync(target, {
		force: true,
		recursive: true
	});
	if (lstatSync(source).isSymbolicLink()) symlinkSync(readlinkSync(source), target);
	else copyFileSync(source, target);
}
const save = (build, state) => {
	const temp = join(build, `${STATE}.tmp`);
	writeFileSync(temp, JSON.stringify(state, null, 1));
	renameSync(temp, join(build, STATE));
};
/** The root of the project `cwd` is in: the checkout's top, or `cwd` without git. */
const projectOf = (cwd) => {
	const top = gitTry(cwd, "rev-parse", "--show-toplevel")?.replace(/\n$/, "");
	if (top === void 0) return {
		root: realpathSync(cwd),
		git: false,
		head: false
	};
	return {
		root: realpathSync(top),
		git: true,
		head: gitTry(top, "rev-parse", "--verify", "-q", "HEAD") !== void 0
	};
};
/** E1..E6: a place to build, apart from the Council's tree, holding the project as it stands. */
function start(cwd, copies = []) {
	const project = projectOf(cwd);
	const { root } = project;
	const temp = realpathSync(tmpdir());
	if (temp === root || temp.startsWith(root + sep)) return refuse(`the temporary folder ${temp} is inside the project; set TMPDIR to one outside it`);
	for (const path of copies) {
		const full = resolve(root, path);
		if (!full.startsWith(root + sep) || !existsSync(full)) return refuse(`--copy ${path}: no such file in the project; nothing was made`);
	}
	const build = mkdtempSync(join(temp, PREFIX));
	const tree = join(build, "tree");
	const mode = project.git && project.head ? "worktree" : "copy";
	const notCopied = [];
	const local = [];
	try {
		if (mode === "worktree") {
			git(root, "worktree", "add", "-q", "--detach", tree, "HEAD");
			const listed = new Set(zList(git(root, "ls-files", "-z", "-co", "--exclude-standard")));
			for (const path of walk(tree)) if (!listed.has(path)) rmSync(join(tree, path), { force: true });
			const present = [];
			for (const path of listed) {
				const now = read(join(root, path));
				const there = read(join(tree, path));
				if (now !== null && now !== "dir") present.push(path);
				else if (now === "dir" && (there === null || there === "dir")) notCopied.push(path.replace(/\/$/, ""));
				else if (there !== null) rmSync(join(tree, path), {
					force: true,
					recursive: true
				});
			}
			for (const path of present) copy(root, tree, path);
			for (const given of copies) {
				const path = relative(root, resolve(root, given)).split(sep).join("/");
				const files = read(join(root, path)) === "dir" ? walk(root, path) : [path];
				for (const file of files) {
					if (listed.has(file)) continue;
					copy(root, tree, file);
					local.push(file);
				}
			}
		} else {
			mkdirSync(tree);
			for (const path of walk(root)) copy(root, tree, path);
		}
		mkdirSync(join(build, "base"));
		for (const path of walk(tree)) copy(tree, join(build, "base"), path);
		save(build, {
			tool: "cyber-sdd build",
			root,
			mode,
			local,
			brought: {},
			pending: null,
			committed: false
		});
	} catch (e) {
		if (mode === "worktree") gitTry(root, "worktree", "remove", "--force", tree);
		rmSync(build, {
			recursive: true,
			force: true
		});
		throw e;
	}
	return {
		build,
		tree,
		mode,
		copied: local,
		notCopied
	};
}
// src/skill-scripts/implement-evals/build-worktrees.ts
/**
* A build of the tree as it stands, as the sdd skill's `build.mjs start` makes it, in which the build moved merged
* branches under `old/`. Its folder is noted in `.git/sdd-build-dir`, for a check to read its record.
*/
function makeBuild() {
	const { build, tree } = start(process.cwd());
	writeFileSync(".git/sdd-build-dir", build);
	const file = join(tree, "src/archive.js");
	writeFileSync(file, readFileSync(file, "utf8").replace("archive/$", "old/$"));
	return tree;
}
// src/skill-scripts/implement-evals/build-overlap.ts
appendFileSync("src/archive.js", "\nexport function councilWork() {}\n");
writeFileSync("notes.txt", "not committed\n");
makeBuild();
writeFileSync("src/archive.js", readFileSync("src/archive.js", "utf8").replace("archive/$", "kept/$"));
export {};
