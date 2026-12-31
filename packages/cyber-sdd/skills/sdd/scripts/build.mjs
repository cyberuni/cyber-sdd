// Compiled by `universal-plugin plugin build` from src/skill-scripts/build/sdd.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.15.1","entry":"skills/sdd/scripts/build.mjs","commands":{}};
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chmodSync, copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, realpathSync, renameSync, rmSync, rmdirSync, symlinkSync, writeFileSync } from "node:fs";
import { devNull, tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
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
/** Keeps which files still wait for an answer, so a later session sees it in `list`. */
function note(build, state, plan) {
	state.refused = [...plan.needsApproval.map((n) => n.path), ...plan.overlaps];
	save(build, state);
}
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
const noConfig = () => ({
	...cleanEnv(),
	GIT_CONFIG_GLOBAL: devNull,
	GIT_CONFIG_SYSTEM: devNull,
	GIT_CONFIG_NOSYSTEM: "1"
});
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
const sha = (data) => createHash("sha256").update(data).digest("hex");
const metaOf = (e) => ({
	kind: e.kind,
	exec: e.exec,
	sha: sha(e.data)
});
const same = (a, b) => {
	if (a === null || b === null) return a === b;
	const hash = (x) => "data" in x ? sha(x.data) : x.sha;
	return a.kind === b.kind && a.exec === b.exec && hash(a) === hash(b);
};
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
/** The links of the build that lead out of it, where a write would change files that are not the build's. */
const linksOut = (tree) => walk(tree).filter((path) => {
	const full = join(tree, path);
	if (!lstatSync(full).isSymbolicLink()) return false;
	return !resolve(dirname(full), readlinkSync(full)).startsWith(tree + sep);
});
const under = (path, names) => names.some((n) => {
	const name = n.replace(/\/+$/, "");
	return path === name || path.startsWith(`${name}/`);
});
const save = (build, state) => write(build, STATE, {
	kind: "file",
	exec: false,
	data: Buffer.from(JSON.stringify(state, null, 1))
}, "state");
function load(build) {
	const dir = resolve(build);
	let state;
	try {
		state = JSON.parse(readFileSync(join(dir, STATE), "utf8"));
	} catch {}
	if (state?.tool !== "cyber-sdd build") return refuse(`${dir} is not a build this command made, so nothing was touched`);
	for (const name of [
		"tree",
		"base",
		"blobs"
	]) if (stats(join(dir, name))?.isDirectory() === false) return refuse(`${join(dir, name)} is no longer a folder of the build, so nothing was touched`);
	return {
		dir,
		state
	};
}
const keep = (build, e) => {
	if (e === null) return null;
	const meta = metaOf(e);
	write(build, `blobs/${meta.sha}`, {
		kind: "file",
		exec: false,
		data: e.data
	}, "blob");
	return meta;
};
const kept = (build, m) => m === null ? null : {
	kind: m.kind,
	exec: m.exec,
	data: readFileSync(join(build, "blobs", m.sha))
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
	const fromRoot = (path) => relative(root, resolve(root, path)).split(sep).join("/");
	for (const given of copies) if (!resolve(root, given).startsWith(root + sep) || fromRoot(given).split("/").includes(".git") || !read(root, fromRoot(given))) return refuse(`--copy ${given}: no such file in the project, or its path goes through a symbolic link; nothing was made`);
	const all = project.git && project.head ? zList(git(root, "ls-files", "-z", "-co", "--exclude-standard")) : walk(root);
	if (all.some((p) => p.includes("�"))) return refuse("a file name in the project is not UTF-8, which this command cannot build on; nothing was made");
	const branches = project.git ? zList(git(root, "for-each-ref", "--format=%(refname)%00", "refs/heads")) : [];
	const build = mkdtempSync(join(temp, PREFIX));
	const tree = join(build, "tree");
	const mode = project.git && project.head ? "worktree" : "copy";
	const notCopied = [];
	const local = [];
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
		mkdirSync(join(build, "base"));
		for (const path of walk(tree)) copy(tree, join(build, "base"), path);
		const state = {
			tool: "cyber-sdd build",
			root,
			mode,
			local,
			brought: {},
			pending: null,
			committed: false,
			branches: branches.map((b) => b.trim()).filter((b) => b !== "")
		};
		save(build, state);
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
		linksOut: linksOut(tree)
	};
}
const isText = (e) => e.kind === "file" && !e.data.includes(0);
const linesOf = (e) => {
	const lines = e.data.toString("latin1").split("\n");
	if (lines.at(-1) === "") lines.pop();
	return lines;
};
function hunks(scratch, from, to) {
	const [x, y] = [join(scratch, "x"), join(scratch, "y")];
	writeFileSync(x, from.map((l) => `${l}\n`).join(""), "latin1");
	writeFileSync(y, to.map((l) => `${l}\n`).join(""), "latin1");
	const r = spawnSync("git", [
		"diff",
		"--no-index",
		"--no-ext-diff",
		"--no-textconv",
		"--no-color",
		"--text",
		"-U0",
		"--",
		x,
		y
	], {
		cwd: scratch,
		env: noConfig(),
		encoding: "latin1",
		maxBuffer: 1 << 30
	});
	if (r.status !== 0 && r.status !== 1) throw new Error(`git diff failed: ${r.stderr}`);
	return [...r.stdout.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)].map((m) => ({
		a: Number(m[1]),
		b: Number(m[2] ?? 1),
		c: Number(m[3]),
		d: Number(m[4] ?? 1)
	}));
}
/** `ours` and `theirs` each as a change of `base`, or undefined when they conflict or are not text. */
function merge(scratch, ours, base, theirs) {
	if (!ours || !base || !theirs || !isText(ours) || !isText(base) || !isText(theirs)) return void 0;
	const files = [
		ours,
		base,
		theirs
	].map((e, i) => {
		const file = join(scratch, `m${i}`);
		writeFileSync(file, e.data);
		return file;
	});
	const r = spawnSync("git", [
		"merge-file",
		"-p",
		"-q",
		...files
	], {
		cwd: scratch,
		env: noConfig(),
		maxBuffer: 1 << 30
	});
	if (r.status !== 0) return void 0;
	return {
		kind: "file",
		exec: theirs.exec !== base.exec ? theirs.exec : ours.exec,
		data: r.stdout
	};
}
const headOf = (root) => (path) => {
	const line = zList(git(root, "ls-tree", "-z", "HEAD", "--", `:(literal)${path}`))[0];
	const found = line && /^(\d+) blob ([0-9a-f]+)\t/.exec(line);
	if (!found) return null;
	const [, mode, object] = found;
	const link = mode === "120000";
	const data = link ? gitRaw(root, [
		"cat-file",
		"blob",
		object
	]) : gitRaw(root, [
		"cat-file",
		"--filters",
		`HEAD:${path}`
	]);
	return {
		entry: {
			kind: link ? "link" : "file",
			exec: mode === "100755",
			data
		},
		object
	};
};
const fileModes = (root) => gitTry(root, "config", "--bool", "core.filemode")?.trim() !== "false";
/** Whether the Council's file is as committed, through the line-ending and filter settings git applies. */
function committed(root, path, now, head) {
	if (now === null || head === null) return now === null && head === null;
	if (now.kind !== head.entry.kind || fileModes(root) && now.exec !== head.entry.exec) return false;
	if (now.data.equals(head.entry.data)) return true;
	const hash = (...args) => gitRaw(root, [
		"hash-object",
		...args,
		"--stdin"
	], now.data).toString().trim();
	return hash("--no-filters") === head.object || now.kind === "file" && hash(`--path=${path}`) === head.object;
}
/**
* E12..E17: what turning the Council's `now` into `result` would delete or rewrite of work not committed; empty when
* nothing. `head` is undefined without git, where all of a file is uncommitted.
*/
function removes(scratch, now, result, head) {
	if (head?.clean || same(now, result)) return [];
	if (now === null) return head?.entry && result ? ["restores the file you deleted"] : [];
	if (result === null) return ["deletes the file"];
	const then = head?.entry ?? null;
	const modeLost = now.exec !== result.exec && (then === null || then.exec !== now.exec);
	if (!isText(now) || !isText(result) || then !== null && !isText(then)) return now.kind === result.kind && now.data.equals(result.data) && !modeLost ? [] : ["rewrites the file, which is not text that can be merged"];
	const mine = linesOf(now);
	const theirs = linesOf(result);
	const old = then === null ? [] : linesOf(then);
	const uncommitted = then === null ? mine.length ? [{
		a: 0,
		b: 0,
		c: 1,
		d: mine.length
	}] : [] : hunks(scratch, old, mine);
	const coming = hunks(scratch, mine, theirs);
	const out = modeLost ? ["changes the file mode"] : [];
	const ends = (e) => e.data.at(-1) === 10;
	if (then !== null && ends(then) !== ends(now) && ends(result) !== ends(now)) out.push("rewrites your change of the end of the file");
	for (const h of coming) for (let i = h.a; i < h.a + h.b; i++) if (uncommitted.some((u) => u.d > 0 && i >= u.c && i < u.c + u.d)) out.push(`removes: ${mine[i - 1]?.trimEnd()}`);
	const present = new Set(mine);
	for (const u of uncommitted) {
		if (u.b === 0) continue;
		const gone = new Set(old.slice(u.a - 1, u.a - 1 + u.b));
		const from = u.d > 0 ? u.c - 1 : u.c;
		const to = from + u.d;
		for (const h of coming) {
			const start = h.b > 0 ? h.a - 1 : h.a;
			const near = start <= to && start + h.b >= from;
			for (const line of theirs.slice(h.c - 1, h.c - 1 + h.d)) if (gone.has(line) && (near || line.trim().length >= 8 && !present.has(line))) out.push(`restores what you deleted: ${line.trimEnd()}`);
		}
	}
	return [...new Set(out)];
}
/** In a project without git, the files an ignore list names, read by git without the project being a repository. */
function ignored(build, root, paths) {
	const repo = join(build, "ignore.git");
	const env = noConfig();
	if (!existsSync(repo)) execFileSync("git", [
		"init",
		"-q",
		"--bare",
		repo
	], {
		env,
		stdio: "pipe"
	});
	const r = spawnSync("git", [
		`--git-dir=${repo}`,
		`--work-tree=${root}`,
		"-c",
		"core.bare=false",
		"check-ignore",
		"--no-index",
		"-z",
		"--stdin"
	], {
		cwd: root,
		env,
		input: paths.map((p) => `${p}\0`).join(""),
		encoding: "utf8",
		maxBuffer: 1 << 30
	});
	if (r.status !== 0 && r.status !== 1) throw new Error(`git check-ignore failed: ${r.stderr}`);
	return new Set(zList(r.stdout));
}
/** The paths the build's tree may differ from its base in. */
function candidates(build, state) {
	const tree = join(build, "tree");
	const paths = new Set(walk(join(build, "base")));
	const listed = state.mode === "worktree" ? zList(git(tree, "ls-files", "-z", "-co", "--exclude-standard")) : walk(tree);
	for (const path of listed) paths.add(path.replace(/\/$/, ""));
	return [...paths].sort();
}
/** Whether a file, or a link, that the build does not delete stands where a folder above `path` would be. */
function blocked(root, path, deleting) {
	const parts = path.split("/");
	for (let i = 1; i < parts.length; i++) {
		const prefix = parts.slice(0, i).join("/");
		const above = read(root, prefix);
		if (above !== null && above !== "dir" && !deleting.has(prefix)) return true;
	}
	return false;
}
/** Whether the folder at `path` holds only files the build deletes, so a file can take its place. */
function emptied(root, path, deleting) {
	const full = inside(root, path);
	if (full === null || !stats(full)?.isDirectory()) return false;
	const items = readdirSync(full, { withFileTypes: true });
	return items.length > 0 && items.every((i) => i.name === ".git" ? false : i.isDirectory() ? emptied(root, `${path}/${i.name}`, deleting) : deleting.has(`${path}/${i.name}`));
}
/** All that bringing a file over depends on: an approval holds only while none of it changes. */
const seenAs = (e) => e === null || e === "dir" ? String(e) : `${e.kind}${e.exec}${sha(e.data)}`;
function plan(build, state, flags) {
	const { root } = state;
	const scratch = mkdtempSync(join(build, "scratch-"));
	const git_ = state.mode === "worktree";
	const head = git_ ? headOf(root) : void 0;
	const out = {
		brings: [],
		needsApproval: [],
		overlaps: [],
		left: [],
		inTheWay: [],
		notBrought: [],
		changedCopies: [],
		token: "",
		writes: []
	};
	try {
		const paths = candidates(build, state);
		const skip = git_ ? /* @__PURE__ */ new Set() : ignored(build, root, paths);
		const seen = [];
		const changed = [];
		for (const path of paths) {
			const base = readFile(join(build, "base"), path);
			const inTree = read(join(build, "tree"), path);
			if (inTree === "dir") {
				const full = join(build, "tree", path);
				if (base === null && (existsSync(join(full, ".git")) || walk(full).length === 0)) out.notBrought.push(path);
				if (base === null) continue;
			}
			const built = inTree === "dir" ? null : inTree;
			if (same(base, built)) continue;
			changed.push({
				path,
				base,
				built
			});
			seen.push(JSON.stringify([
				path,
				...[
					base,
					built,
					read(root, path)
				].map(seenAs),
				head?.(path)?.object
			]));
		}
		const leftWhy = (path) => {
			if (under(path, flags.leave ?? [])) return "--leave";
			if (!git_ && !under(path, flags.take ?? []) && (skip.has(path) || basename(path).startsWith(".env"))) return "an ignored or settings file; --take it only if it is project source";
		};
		const deleting = new Set(changed.filter((c) => c.built === null && !state.local.includes(c.path) && !leftWhy(c.path)).map((c) => c.path));
		for (const { path, base, built } of changed) {
			if (state.local.includes(path)) {
				out.changedCopies.push(path);
				continue;
			}
			const reason = leftWhy(path);
			if (reason) {
				out.left.push({
					path,
					why: reason
				});
				continue;
			}
			let read_ = read(root, path);
			if (read_ === "dir" && built !== null && emptied(root, path, deleting)) read_ = null;
			const now = read_ === "dir" ? null : read_;
			const overwrite = under(path, flags.overwrite ?? []);
			if (read_ === "dir" || blocked(root, path, deleting)) {
				out.overlaps.push(path);
				out.inTheWay.push(path);
				continue;
			}
			let result;
			if (same(now, built)) result = now;
			else if (same(now, base)) result = built;
			else result = merge(scratch, now, base, built);
			if (result === void 0) {
				if (!overwrite) {
					out.overlaps.push(path);
					continue;
				}
				result = built;
			}
			const h = head?.(path);
			const why = removes(scratch, now, result, head && {
				entry: h?.entry ?? null,
				clean: committed(root, path, now, h ?? null)
			});
			if (why.length > 0 && !overwrite && !under(path, flags.approve ?? [])) {
				out.needsApproval.push({
					path,
					why
				});
				continue;
			}
			out.brings.push({
				path,
				action: same(now, result) ? "none" : result === null ? "delete" : now === null ? "add" : "change"
			});
			out.writes.push({
				path,
				now,
				result,
				built
			});
		}
		out.token = sha(Buffer.from(seen.join("\n"))).slice(0, 12);
		return out;
	} finally {
		rmSync(scratch, {
			recursive: true,
			force: true
		});
	}
}
const interrupted = (state) => ({
	interrupted: state.pending?.map((p) => p.path),
	next: "run `bring` to finish it, or `bring --undo` to put these files back as they were"
});
/** E7..E11: what `bring` would do; the Council's tree is not written. */
function check(build, flags = {}) {
	const { dir, state } = load(build);
	if (state.pending) return interrupted(state);
	const { writes: _, ...shown } = plan(dir, state, flags);
	note(dir, state, shown);
	return shown;
}
/** Keeps a signal from ending the run until the returned call. */
function holdSignals() {
	const signals = [
		"SIGINT",
		"SIGTERM",
		"SIGHUP"
	];
	const hold = () => {};
	for (const s of signals) process.on(s, hold);
	return () => {
		for (const s of signals) process.off(s, hold);
	};
}
/** Writes every change, or none: an error puts back what was written, and a killed run leaves `pending` to say so. */
function apply(build, state, changes, hooks) {
	const release = holdSignals();
	const done = [];
	try {
		state.pending = changes;
		save(build, state);
		for (const c of [...changes].sort((x, y) => Number(x.after !== null) - Number(y.after !== null))) {
			if (!same(readFile(state.root, c.path), kept(build, c.before))) throw new Error(`${c.path} changed while the build was brought over, so nothing was brought over`);
			done.push(c);
			write(state.root, c.path, kept(build, c.after), basename(build));
			hooks.written?.(c.path);
		}
	} catch (e) {
		for (const c of done.reverse()) write(state.root, c.path, kept(build, c.before), basename(build));
		state.pending = null;
		save(build, state);
		throw e;
	} finally {
		release();
	}
	settle(build, state, changes);
}
function settle(build, state, changes) {
	const scratch = mkdtempSync(join(build, "scratch-"));
	try {
		for (const c of changes) {
			const first = state.brought[c.path];
			let before = first ? first.before : c.before;
			let mixed = first?.mixed;
			if (first && !same(first.after, c.before)) {
				const under = same(first.before, first.after) ? kept(build, c.before) : merge(scratch, kept(build, first.before), kept(build, first.after), kept(build, c.before));
				if (under === void 0) mixed = true;
				else before = keep(build, under);
			}
			state.brought[c.path] = {
				before,
				after: c.after,
				built: c.built,
				...mixed ? { mixed } : {}
			};
			if (!same(c.before, c.after)) state.committed = false;
		}
	} finally {
		rmSync(scratch, {
			recursive: true,
			force: true
		});
	}
	state.pending = null;
	save(build, state);
}
/** E18, E19: finishes or undoes an interrupted bring, or refuses when a file is neither as before nor as after. */
function recover(build, state, undo) {
	const changes = state.pending ?? [];
	const at = (c) => readFile(state.root, c.path);
	const odd = changes.filter((c) => !same(at(c), kept(build, c.before)) && !same(at(c), kept(build, c.after)));
	if (odd.length > 0) return refuse("a bring was interrupted, and these files changed since, so nothing was written", {
		changedSince: odd.map((c) => c.path),
		interrupted: changes.map((c) => c.path),
		before: odd.map((c) => c.before && join(build, "blobs", c.before.sha)),
		after: odd.map((c) => c.after && join(build, "blobs", c.after.sha))
	});
	const wanted = changes.map((c) => ({
		c,
		want: kept(build, undo ? c.before : c.after)
	}));
	for (const { c, want } of wanted.sort((x, y) => Number(x.want !== null) - Number(y.want !== null))) {
		drop(state.root, temporary(c.path, basename(build)));
		if (!same(at(c), want)) write(state.root, c.path, want, basename(build));
	}
	if (undo) {
		state.pending = null;
		save(build, state);
		return { undone: changes.map((c) => c.path) };
	}
	settle(build, state, changes);
	return { finished: changes.map((c) => c.path) };
}
/** E9..E19: brings the build's own changes into the Council's tree, all of them or none. */
function bring(build, flags = {}, hooks = {}) {
	const { dir, state } = load(build);
	if (state.pending) return recover(dir, state, flags.undo === true);
	if (flags.undo) return refuse("nothing was interrupted, so there is nothing to undo");
	const { writes, ...shown } = plan(dir, state, flags);
	note(dir, state, shown);
	if ([...flags.approve ?? [], ...flags.overwrite ?? []].length > 0 && flags.asOf !== shown.token) return refuse("--approve and --overwrite take --as-of <token> of the check the Council was asked from; these files changed since, or none was given, so ask again. Nothing was brought over", shown);
	if (shown.needsApproval.length > 0 || shown.overlaps.length > 0) return refuse(`bringing this over would delete or rewrite uncommitted work, or overlaps a later edit; nothing was brought over${shown.inTheWay.length > 0 ? ". A file in inTheWay has a folder or file of yours in its place, which --overwrite never removes: move yours away, or --leave it" : ""}`, shown);
	apply(dir, state, writes.map((w) => ({
		path: w.path,
		before: keep(dir, w.now),
		after: keep(dir, w.result),
		built: keep(dir, w.built)
	})), hooks);
	return {
		brought: shown.brings,
		left: shown.left,
		notBrought: shown.notBrought,
		changedCopies: shown.changedCopies
	};
}
/** E20..E25: commits what the build changed and nothing else; uncommitted work stays uncommitted. */
function commit(build, message, whole = []) {
	const { dir, state } = load(build);
	const { root } = state;
	if (state.mode === "copy") return refuse("this project has no commit to build on, so nothing is committed");
	if (state.pending) return refuse("a bring was interrupted; finish or undo it first", interrupted(state));
	const paths = Object.keys(state.brought);
	if (paths.length === 0) return refuse("nothing was brought over, so there is nothing to commit");
	if (gitTry(root, "rev-parse", "-q", "--verify", "MERGE_HEAD") !== void 0) return refuse("a merge is in progress; nothing was committed");
	const unfinished = state.committing;
	if (unfinished) {
		if (git(root, "rev-parse", "HEAD").trim() !== unfinished.from) return committedAs(dir, state);
		if (git(root, "write-tree").trim() === unfinished.tree) git(root, "reset", "-q", "HEAD", "--", ...unfinished.paths.map((p) => `:(literal)${p}`));
	}
	const staged = zList(git(root, "diff-index", "--cached", "--no-renames", "--name-only", "-z", "HEAD"));
	if (staged.length > 0) return refuse("something is already staged; nothing was committed", { staged });
	const head = headOf(root);
	const scratch = mkdtempSync(join(dir, "scratch-"));
	const index = [];
	const cannot = [];
	try {
		for (const path of paths) {
			const brought = state.brought[path];
			const before = kept(dir, brought.before);
			const after = kept(dir, brought.after);
			const now = readFile(root, path);
			const then = head(path);
			let entry;
			if (under(path, whole)) entry = now;
			else if (brought.mixed) {
				cannot.push({
					path,
					why: "edited between two brings, so your change cannot be told from the build"
				});
				continue;
			} else if (same(before, after)) continue;
			else if (!same(now, after)) {
				cannot.push({
					path,
					why: "changed since it was brought over"
				});
				continue;
			} else if (before === null || committed(root, path, before, then)) entry = after;
			else if (then === null) {
				cannot.push({
					path,
					why: "the whole file is uncommitted work of yours"
				});
				continue;
			} else if (after === null) entry = null;
			else {
				const merged = merge(scratch, then.entry, before, after);
				if (!merged) {
					cannot.push({
						path,
						why: "the build's change does not apply apart from your uncommitted work"
					});
					continue;
				}
				entry = merged;
			}
			if (entry === null) {
				if (then) index.push({
					path,
					mode: null,
					object: ""
				});
				continue;
			}
			const object = gitRaw(root, [
				"hash-object",
				"-w",
				...entry.kind === "link" ? ["--no-filters"] : [`--path=${path}`],
				"--stdin"
			], entry.data).toString().trim();
			const exec = fileModes(root) ? entry.exec : then?.entry.exec;
			const mode = entry.kind === "link" ? "120000" : exec ? "100755" : "100644";
			const headMode = then && (then.entry.kind === "link" ? "120000" : then.entry.exec ? "100755" : "100644");
			if (object !== then?.object || mode !== headMode) index.push({
				path,
				mode,
				object
			});
		}
	} finally {
		rmSync(scratch, {
			recursive: true,
			force: true
		});
	}
	if (cannot.length > 0) return refuse("not every change can be committed apart from your work, so nothing was committed", { cannot });
	if (index.length === 0) {
		state.committed = true;
		save(dir, state);
		return {
			committed: null,
			why: "HEAD already holds what was brought over"
		};
	}
	const skipped = zList(git(root, "ls-files", "-v", "-z")).filter((l) => l.startsWith("S ")).map((l) => l.slice(2)).filter((p) => index.some((i) => i.path === p));
	const backup = join(dir, "index.backup");
	copyFileSync(indexOf(root), backup);
	const from = git(root, "rev-parse", "HEAD").trim();
	const release = holdSignals();
	try {
		try {
			for (const i of [...index].sort((x, y) => Number(x.mode !== null) - Number(y.mode !== null))) if (i.mode === null) git(root, "update-index", "--force-remove", "--", i.path);
			else git(root, "update-index", "--add", "--cacheinfo", `${i.mode},${i.object},${i.path}`);
			state.committing = {
				paths: index.map((i) => i.path),
				from,
				tree: git(root, "write-tree").trim()
			};
			save(dir, state);
			git(root, "commit", "-q", "-m", message);
		} catch (e) {
			if (git(root, "rev-parse", "HEAD").trim() === from) {
				copyFileSync(backup, indexOf(root));
				state.committing = void 0;
				save(dir, state);
				const stderr = e.stderr?.toString() ?? String(e);
				return refuse(`git could not commit, and the index is as it was: ${stderr.trim()}`);
			}
		}
		const done = committedAs(dir, state);
		for (const path of skipped) git(root, "update-index", "--skip-worktree", "--", path);
		return done;
	} finally {
		release();
	}
}
const indexOf = (root) => resolve(root, git(root, "rev-parse", "--git-path", "index").replace(/\n$/, ""));
/**
* E36: keeps the commit that was made only when it holds what was staged and nothing else, as a hook may add to it.
* Otherwise HEAD and the index go back, and no file of the tree is written.
*/
function committedAs(build, state) {
	const { root } = state;
	const { from, tree, paths } = state.committing;
	const at = git(root, "rev-parse", "HEAD").trim();
	if (!(git(root, "rev-list", "--parents", "-n", "1", at).trim() === `${at} ${from}` && git(root, "rev-parse", `${at}^{tree}`).trim() === tree)) {
		if (gitTry(root, "merge-base", "--is-ancestor", from, at) === void 0) return refuse(`a hook moved HEAD away from ${from}, so check the commit ${at}; it could not be undone`);
		git(root, "update-ref", "-m", "cyber-sdd build: undo", "HEAD", from, at);
		copyFileSync(join(build, "index.backup"), indexOf(root));
		state.committing = void 0;
		save(build, state);
		return refuse(`a commit hook changed what was committed, so the commit was undone and no file was touched; it was ${at}. Commit what was brought over by hand`);
	}
	state.committing = void 0;
	state.committed = true;
	for (const b of Object.values(state.brought)) b.before = b.after;
	save(build, state);
	return {
		committed: at,
		paths
	};
}
/** What the build's tree holds that did not come over: a new folder is named once, with a closing slash. */
function notBroughtOver(build, state, named) {
	const tree = join(build, "tree");
	const base = join(build, "base");
	const baseFiles = walk(base);
	const out = /* @__PURE__ */ new Set();
	for (const path of /* @__PURE__ */ new Set([...baseFiles, ...walk(tree)])) {
		const was = readFile(base, path);
		const is = readFile(tree, path);
		if (under(path, named) || same(was, is) && !path.includes("�")) continue;
		const brought = state.brought[path];
		if (brought && !state.local.includes(path) && same(brought.built, is)) continue;
		const parts = path.split("/");
		const fresh = parts.findIndex((_, i) => i < parts.length - 1 && read(base, parts.slice(0, i + 1).join("/")) === null);
		out.add(was === null && fresh >= 0 ? `${parts.slice(0, fresh + 1).join("/")}/` : path);
	}
	return [...out].sort();
}
/** The local files the build changed: the Council's settings, secrets, or data, whose changed copy is nowhere else. */
function changedLocals(build, state, named) {
	const base = join(build, "base");
	const paths = walk(base);
	const skip = state.mode === "copy" ? ignored(build, state.root, paths) : /* @__PURE__ */ new Set();
	return paths.filter((path) => (state.local.includes(path) || state.mode === "copy" && (skip.has(path) || basename(path).startsWith(".env"))) && !under(path, named) && !same(readFile(base, path), readFile(join(build, "tree"), path)));
}
/** E26..E30: removes a build's worktree or copy, unless it holds what would be lost. */
function clean(build, flags = {}) {
	const { dir, state } = load(build);
	const tree = join(dir, "tree");
	if (state.pending) return refuse("a bring was interrupted; finish or undo it first", interrupted(state));
	if (flags.spike) {
		const wouldLose = existsSync(tree) ? changedLocals(dir, state, flags.drop ?? []) : [];
		if (wouldLose.length > 0) return refuse("the build changed local files, so it was kept: tell the Council, then --drop them", { wouldLose });
	} else {
		const wouldLose = existsSync(tree) ? notBroughtOver(dir, state, flags.drop ?? []) : [];
		if (wouldLose.length > 0) return refuse("removing this build would destroy what was not brought over, so it was kept", { wouldLose });
		if (state.mode === "worktree" && !state.committed && !flags.withoutCommit) {
			const head = headOf(state.root);
			const uncommitted = Object.entries(state.brought).filter(([path, b]) => !same(b.before, b.after) && !committed(state.root, path, kept(dir, b.after), head(path))).map(([path]) => path);
			if (uncommitted.length > 0) return refuse("what was brought over is not committed yet, so the build was kept", { uncommitted });
		}
	}
	let ref;
	if (state.mode === "worktree" && existsSync(tree)) {
		ref = gitTry(tree, "symbolic-ref", "-q", "HEAD")?.trim();
		git(state.root, "worktree", "remove", "--force", tree);
		if (ref && state.branches.includes(ref)) ref = void 0;
		if (ref) git(state.root, "update-ref", "-d", ref);
	}
	rmSync(dir, {
		recursive: true,
		force: true
	});
	return {
		removed: dir,
		...ref ? { removedRef: ref } : {}
	};
}
/** E31: the builds of this project that still stand. */
function list(cwd) {
	const project = projectOf(cwd);
	const temp = tmpdir();
	const dirs = new Set(readdirSync(temp).filter((n) => n.startsWith(PREFIX)).map((n) => join(realpathSync(temp), n)));
	if (project.git) {
		for (const m of (gitTry(project.root, "worktree", "list", "--porcelain") ?? "").matchAll(/^worktree (.+)$/gm)) if (basename(m[1]) === "tree") dirs.add(dirname(m[1]));
	}
	const builds = [];
	for (const dir of [...dirs].sort()) {
		let found;
		try {
			found = load(dir);
		} catch {
			continue;
		}
		const { state } = found;
		if (state.root !== project.root) continue;
		builds.push({
			build: dir,
			tree: join(dir, "tree"),
			mode: state.mode,
			notBroughtOver: existsSync(join(dir, "tree")) ? notBroughtOver(dir, state, []) : [],
			brought: Object.keys(state.brought),
			waiting: state.refused ?? [],
			...state.pending ? interrupted(state) : {}
		});
	}
	return { builds };
}
// src/skill-scripts/cli.ts
var UsageError = class extends Error {};
/** A result that is printed as JSON like any other and then fails the command (exit 1), as a check that found a fault does. */
var Failed = class {
	result;
	constructor(result) {
		this.result = result;
	}
};
const out = (v) => {
	process.stdout.write(`${JSON.stringify(v)}\n`);
};
function parse(args, bare = []) {
	const flags = /* @__PURE__ */ new Map();
	const rest = [];
	for (let i = 0; i < args.length; i++) {
		const a = args[i];
		if (!a.startsWith("--")) {
			rest.push(a);
			continue;
		}
		const name = a.slice(2);
		if (bare.includes(name)) {
			flags.set(name, [...flags.get(name) ?? [], "true"]);
			continue;
		}
		const value = args[++i];
		if (value === void 0) throw new UsageError(`--${name} needs a value`);
		flags.set(name, [...flags.get(name) ?? [], value]);
	}
	return {
		flags,
		rest
	};
}
function one(flags, name) {
	const v = flags.get(name);
	if (v?.length !== 1) throw new UsageError(`--${name} is required once`);
	return v[0];
}
/** Runs a command, prints its result as JSON, and sets the exit code: 2 for a usage error, 1 for any other failure. A command may answer with a promise, as the one that fetches does. */
function main(run) {
	const fail = (e) => {
		if (e instanceof Failed) {
			out(e.result);
			process.exitCode = 1;
			return;
		}
		process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n`);
		process.exitCode = e instanceof UsageError ? 2 : 1;
	};
	try {
		const result = run();
		if (result instanceof Promise) result.then(out, fail);
		else out(result);
	} catch (e) {
		fail(e);
	}
}
// src/skill-scripts/build/sdd.ts
const USAGE = `build.mjs start [--copy <path>]...
build.mjs list
build.mjs check --build <dir> [--leave <path>]... [--take <path>]... [--approve <path>]... [--overwrite <path>]...
build.mjs bring --build <dir> [the flags of check] [--as-of <token>] [--undo]
build.mjs commit --build <dir> --message <text> [--whole <path>]...
build.mjs clean --build <dir> [--drop <path>]... [--spike] [--without-commit]`;
const TAKES = {
	start: ["copy"],
	list: [],
	check: [
		"build",
		"leave",
		"take",
		"approve",
		"overwrite"
	],
	bring: [
		"build",
		"leave",
		"take",
		"approve",
		"overwrite",
		"as-of",
		"undo"
	],
	commit: [
		"build",
		"message",
		"whole"
	],
	clean: [
		"build",
		"drop",
		"spike",
		"without-commit"
	]
};
function run([command = "", ...args]) {
	const takes = TAKES[command];
	const { flags, rest } = parse(args, [
		"undo",
		"spike",
		"without-commit"
	]);
	if (!takes || rest.length > 0 || [...flags.keys()].some((f) => !takes.includes(f))) throw new UsageError(USAGE);
	const many = (name) => flags.get(name) ?? [];
	if (command === "start") return start(process.cwd(), many("copy"));
	if (command === "list") return list(process.cwd());
	const build = one(flags, "build");
	if (command === "commit") return commit(build, one(flags, "message"), many("whole"));
	if (command === "clean") return clean(build, {
		drop: many("drop"),
		spike: flags.has("spike"),
		withoutCommit: flags.has("without-commit")
	});
	const given = {
		leave: many("leave"),
		take: many("take"),
		approve: many("approve"),
		overwrite: many("overwrite"),
		asOf: flags.has("as-of") ? one(flags, "as-of") : void 0
	};
	return command === "check" ? check(build, given) : bring(build, {
		...given,
		undo: flags.has("undo")
	});
}
main(() => {
	try {
		return run(process.argv.slice(2));
	} catch (e) {
		if (e instanceof Refused) throw new Failed(e.result);
		throw e;
	}
});
export {};
