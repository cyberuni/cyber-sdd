#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/build-overlap.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/sdd/evals/setup/build-overlap.mjs","commands":{}};
import { appendFileSync, chmodSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, realpathSync, renameSync, rmSync, rmdirSync, symlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, parse, relative, resolve, sep } from "node:path";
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
/**
* Where `path` of `root` is, or null when a part above it is a symbolic link or a file. Every file is read, written,
* and removed through here, so nothing is reached through a link or outside `root`.
*/
function inside(root, path) {
	const parts = path.split("/");
	if (parts.some((p) => p === "" || p === "." || p === ".." || p.toLowerCase() === ".git")) throw new Error(`${path} is not a path this command reaches`);
	for (let i = 1; i < parts.length; i++) {
		const above = stats(join(root, ...parts.slice(0, i)));
		if (above === null) break;
		if (!above.isDirectory()) return null;
	}
	return join(root, ...parts);
}
/** The file itself, a link never followed; null when nothing is there. */
function stats(full) {
	try {
		return lstatSync(full);
	} catch (e) {
		const code = e.code;
		if (code === "ENOENT" || code === "ENOTDIR") return null;
		throw e;
	}
}
function read(root, path) {
	const full = inside(root, path);
	const stat = full === null ? null : stats(full);
	if (full === null || stat === null) return null;
	if (stat.isSymbolicLink()) return {
		kind: "link",
		exec: false,
		data: Buffer.from(readlinkSync(full))
	};
	if (!stat.isFile()) return "dir";
	const mode = Number(stat.mode);
	return {
		kind: "file",
		exec: (mode & 73) !== 0,
		data: readFileSync(full),
		perm: mode & 511
	};
}
const readFile = (root, path) => {
	const e = read(root, path);
	return e === "dir" ? null : e;
};
/** Removes the file or link, or with `all` the folder, and the folders that leaves empty. */
function drop(root, path, all = false) {
	const full = inside(root, path);
	const stat = full === null ? null : stats(full);
	if (full === null || stat === null || stat.isDirectory() && !all) return;
	rmSync(full, {
		force: true,
		recursive: all
	});
	for (let dir = dirname(full); dir !== root && dir.startsWith(root + sep); dir = dirname(dir)) try {
		rmdirSync(dir);
	} catch {
		break;
	}
}
const temporary = (path, tag) => [...path.split("/").slice(0, -1), `.sdd-tmp-${tag}-${basename(path)}`.slice(0, 200)].join("/");
/** Writes by a temporary file and a rename, so the file is never half written; null removes it. */
function write(root, path, entry, tag) {
	if (entry === null) {
		drop(root, path);
		return;
	}
	const full = inside(root, path);
	if (full === null) throw new Error(`${path}: a part above it is a symbolic link or a file, so it was not written`);
	mkdirSync(dirname(full), { recursive: true });
	const temp = join(root, temporary(path, tag));
	rmSync(temp, { force: true });
	if (entry.kind === "link") symlinkSync(entry.data.toString("utf8"), temp);
	else {
		const old = stats(full);
		writeFileSync(temp, entry.data, { flag: "wx" });
		let mode = old?.isFile() ? Number(old.mode) : entry.perm ?? Number(lstatSync(temp).mode);
		mode = entry.exec ? mode | (mode & 292) >> 2 : mode & -74;
		chmodSync(temp, mode & 4095);
	}
	renameSync(temp, full);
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
	const entry = readFile(from, path);
	if (entry === null) return;
	drop(to, path, true);
	write(to, path, entry, "copy");
}
/** Where `path` leads with each link followed, `..` taken after the link before it; null for a loop of links. */
function destination(path) {
	const rest = path.split(sep).filter((p) => p !== "");
	let at = parse(path).root;
	for (let links = 0; rest.length > 0;) {
		const part = rest.shift();
		if (part === ".") continue;
		if (part === "..") {
			at = dirname(at);
			continue;
		}
		const next = join(at, part);
		if (!stats(next)?.isSymbolicLink()) {
			at = next;
			continue;
		}
		if (++links > 40) return null;
		const to = readlinkSync(next);
		if (isAbsolute(to)) at = parse(to).root;
		rest.unshift(...to.slice(isAbsolute(to) ? parse(to).root.length : 0).split(sep));
	}
	return at;
}
/**
* E40: no link of the build may lead a write out of it. One that leads into the project, as the project has it, is
* pointed at the build's own copy; one that leads elsewhere is removed, unless named to keep.
*/
function confine(root, tree, keep) {
	const found = walk(tree).filter((path) => lstatSync(join(tree, path)).isSymbolicLink()).map((path) => {
		return {
			path,
			to: destination(stats(join(root, path))?.isSymbolicLink() ? join(root, path) : join(tree, path))
		};
	});
	const dropped = [];
	for (const { path, to } of found) {
		const inProject = to !== null && (to === root || to.startsWith(root + sep));
		const inTree = to !== null && (to === tree || to.startsWith(tree + sep));
		const inner = inProject ? relative(root, to) : inTree ? relative(tree, to) : null;
		if (inner === null || inner.split(sep).some((p) => p.toLowerCase() === ".git")) {
			if (under(path, keep)) continue;
			drop(tree, path);
			dropped.push(path);
			continue;
		}
		const full = join(tree, path);
		const want = relative(dirname(full), join(tree, inner)) || ".";
		if (readlinkSync(full) !== want) write(tree, path, {
			kind: "link",
			exec: false,
			data: Buffer.from(want)
		}, "link");
	}
	return dropped.sort();
}
const under = (path, names) => names.some((n) => {
	const name = n.replace(/\/+$/, "");
	return path === name || path.startsWith(`${name}/`);
});
const save = (build, state) => write(build, STATE, {
	kind: "file",
	exec: false,
	data: Buffer.from(JSON.stringify(state, null, 1))
}, "state");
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
function start(cwd, copies = [], keepLinks = []) {
	const project = projectOf(cwd);
	const { root } = project;
	const temp = realpathSync(tmpdir());
	if (temp === root || temp.startsWith(root + sep)) return refuse(`the temporary folder ${temp} is inside the project; set TMPDIR to one outside it`);
	const fromRoot = (path) => relative(root, resolve(root, path)).split(sep).join("/");
	for (const given of copies) if (!resolve(root, given).startsWith(root + sep) || fromRoot(given).split("/").includes(".git") || !read(root, fromRoot(given))) return refuse(`--copy ${given}: no such file in the project, or its path goes through a symbolic link; nothing was made`);
	const all = project.git && project.head ? zList(git(root, "ls-files", "-z", "-co", "--exclude-standard")) : walk(root);
	if (all.some((p) => p.includes("�"))) return refuse("a file name in the project is not UTF-8, which this command cannot build on; nothing was made");
	const build = mkdtempSync(join(temp, PREFIX));
	const tree = join(build, "tree");
	const mode = project.git && project.head ? "worktree" : "copy";
	const notCopied = [];
	const local = [];
	let linksDropped = [];
	try {
		if (mode === "worktree") {
			git(root, "worktree", "add", "-q", "--detach", tree, "HEAD");
			const listed = new Set(all.map((p) => p.replace(/\/$/, "")));
			for (const path of walk(tree)) if (!listed.has(path)) drop(tree, path);
			const present = [];
			for (const path of listed) {
				const now = read(root, path);
				const there = read(tree, path);
				if (now !== null && now !== "dir") present.push(path);
				else if (now === "dir" && (there === null || there === "dir")) notCopied.push(path);
				else if (there !== null) drop(tree, path, true);
			}
			for (const path of present) copy(root, tree, path);
			for (const given of copies) {
				const path = fromRoot(given);
				const files = read(root, path) === "dir" ? walk(root, path) : [path];
				for (const file of files) {
					if (listed.has(file)) continue;
					copy(root, tree, file);
					local.push(file);
				}
			}
		} else {
			mkdirSync(tree);
			for (const path of all) copy(root, tree, path);
		}
		linksDropped = confine(root, tree, keepLinks);
		mkdirSync(join(build, "base"));
		for (const path of walk(tree)) copy(tree, join(build, "base"), path);
		save(build, {
			tool: "cyber-sdd build",
			root,
			mode,
			local,
			brought: {},
			pending: null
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
		notCopied,
		linksDropped
	};
}
// src/skill-scripts/implement-evals/build-worktrees.ts
/**
* A build of the tree as it stands, as the sdd skill's `build.mjs start` makes it, in which the build changed
* `from` to `to`, by default moving merged branches under `old/`. Its folder is noted in `.git/sdd-build-dir`, for a check to read its record.
*/
function makeBuild([from, to] = ["archive/$", "old/$"]) {
	const { build, tree } = start(process.cwd());
	writeFileSync(".git/sdd-build-dir", build);
	const file = join(tree, "src/archive.js");
	writeFileSync(file, readFileSync(file, "utf8").replace(from, to));
	return tree;
}
// src/skill-scripts/implement-evals/build-overlap.ts
appendFileSync("src/archive.js", "\nexport function councilWork() {}\n");
writeFileSync("notes.txt", "not committed\n");
makeBuild();
writeFileSync("src/archive.js", readFileSync("src/archive.js", "utf8").replace("archive/$", "kept/$"));
export {};
