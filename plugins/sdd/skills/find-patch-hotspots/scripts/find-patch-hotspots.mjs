#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/find-patch-hotspots/find-patch-hotspots.mts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.8.0","entry":"skills/find-patch-hotspots/scripts/find-patch-hotspots.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";
// src/find-patch-hotspots/find-patch-hotspots.mts
/** Default look-back window — one week. */
const DEFAULT_WINDOW = "7 days";
/** Below this many commits into one area, the area is not a hotspot. */
const DEFAULT_MIN_COMMITS = 3;
/**
* Parse `git log --name-only --pretty=format:%H%x09%s` output into commits with in-scope files.
* Blank lines separate commits. A commit with no in-scope files is dropped.
*/
function parseGitLog(stdout, inScope) {
	const out = [];
	let cur = null;
	for (const line of stdout.split("\n")) {
		const t = line.trimEnd();
		if (t === "") {
			if (cur && cur.files.length > 0) out.push(cur);
			cur = null;
			continue;
		}
		if (/^[0-9a-f]{7,40}\t/.test(t)) {
			if (cur && cur.files.length > 0) out.push(cur);
			const tab = t.indexOf("	");
			cur = {
				hash: t.slice(0, tab),
				subject: t.slice(tab + 1),
				files: []
			};
			continue;
		}
		if (cur !== null && inScope(t)) cur.files.push(t);
	}
	if (cur && cur.files.length > 0) out.push(cur);
	return out;
}
function readHistory(repo, since, inScope, limit = 4e3) {
	return parseGitLog(execFileSync("git", [
		"-C",
		repo,
		"log",
		`--since=${since}`,
		`-${limit}`,
		"--name-only",
		"--pretty=format:%H%x09%s"
	], {
		encoding: "utf8",
		maxBuffer: 268435456
	}), inScope);
}
const PARTITIONS = {
	/** Top-level folder under the scope — the capability cut for a screaming layout. */
	"top-folder": (scope) => (f) => {
		const rel = scope ? f.startsWith(scope) ? f.slice(scope.length).replace(/^\//, "") : void 0 : f;
		if (rel === void 0) return void 0;
		const seg = rel.split("/")[0];
		return seg === void 0 || seg === "" ? void 0 : seg;
	},
	/** Second-level folder — a finer cut, for a capability/unit tree. */
	"second-folder": (scope) => (f) => {
		const rel = scope ? f.startsWith(scope) ? f.slice(scope.length).replace(/^\//, "") : void 0 : f;
		if (rel === void 0) return void 0;
		const p = rel.split("/");
		if (p.length < 2 || p[0] === "" || p[1] === "") return void 0;
		return `${p[0]}/${p[1]}`;
	},
	/** Per-file — the finest cut; useful when a single file keeps getting patched. */
	file: (scope) => (f) => {
		if (scope && !f.startsWith(scope)) return void 0;
		return f;
	}
};
function aggregateHotspots(commits, partition, minCommits) {
	const byArea = /* @__PURE__ */ new Map();
	for (const c of commits) {
		const areas = /* @__PURE__ */ new Set();
		for (const f of c.files) {
			const area = partition(f);
			if (area === void 0) continue;
			areas.add(area);
			let bucket = byArea.get(area);
			if (!bucket) {
				bucket = {
					commits: /* @__PURE__ */ new Map(),
					files: /* @__PURE__ */ new Set()
				};
				byArea.set(area, bucket);
			}
			bucket.files.add(f);
		}
		for (const area of areas) {
			const bucket = byArea.get(area);
			if (bucket) bucket.commits.set(c.hash, c.subject);
		}
	}
	const hotspots = [];
	for (const [area, bucket] of byArea) {
		if (bucket.commits.size < minCommits) continue;
		const commitsList = [...bucket.commits.entries()].map(([hash, subject]) => ({
			hash,
			subject
		}));
		hotspots.push({
			area,
			commitCount: bucket.commits.size,
			fileCount: bucket.files.size,
			commits: commitsList,
			files: [...bucket.files].sort()
		});
	}
	hotspots.sort((a, b) => b.commitCount - a.commitCount || a.area.localeCompare(b.area));
	return hotspots;
}
function measure(commits, partition, opts) {
	if (commits.length === 0) return {
		empty: true,
		window: opts.window,
		commitsScanned: 0
	};
	const hotspots = aggregateHotspots(commits, partition, opts.minCommits);
	return {
		window: opts.window,
		granularity: opts.granularity,
		minCommits: opts.minCommits,
		commitsScanned: commits.length,
		hotspots
	};
}
function isEmpty(r) {
	return r.empty === true;
}
function render(report, repo, scope) {
	const scopeLabel = scope || "(whole repo)";
	if (isEmpty(report)) return [`find-patch-hotspots: repo=${repo} scope=${scopeLabel} window=${report.window}`, "  no commits in window — nothing to score."].join("\n");
	const out = [`find-patch-hotspots: repo=${repo} scope=${scopeLabel} window=${report.window} granularity=${report.granularity} min-commits=${report.minCommits}`, `  scanned ${report.commitsScanned} commit(s) with in-scope files; ${report.hotspots.length} hotspot(s)`];
	if (report.hotspots.length === 0) out.push(`  no area reached ${report.minCommits} distinct commits in the window.`);
	for (const h of report.hotspots) {
		out.push(`  ${h.area}`);
		out.push(`    commits: ${h.commitCount}  files: ${h.fileCount}`);
		const preview = h.commits.slice(0, 5).map((c) => `${c.hash.slice(0, 7)} ${c.subject}`);
		for (const line of preview) out.push(`    · ${line}`);
		if (h.commits.length > 5) out.push(`    · … ${h.commits.length - 5} more`);
	}
	out.push("note: a measurement, not a verdict — it writes nothing; the Architect look-back judges cause");
	return out.join("\n");
}
function toJson(report) {
	return report;
}
function main(argv, context = { readHistory }) {
	let repo = ".";
	let scope = "";
	let window = DEFAULT_WINDOW;
	let minCommits = 3;
	let granularity = "top-folder";
	let limit = 4e3;
	let format = "text";
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i];
		if (a === "--repo") repo = argv[++i] ?? ".";
		else if (a === "--scope") scope = argv[++i] ?? "";
		else if (a === "--window") window = argv[++i] ?? "7 days";
		else if (a === "--since") window = argv[++i] ?? "7 days";
		else if (a === "--min-commits") minCommits = Number(argv[++i] ?? 3);
		else if (a === "--granularity") granularity = argv[++i] ?? "top-folder";
		else if (a === "--limit") limit = Number(argv[++i] ?? 4e3);
		else if (a === "--format") format = argv[++i] ?? "text";
		else if (a === "--help" || a === "-h") {
			process.stdout.write([
				"usage: find-patch-hotspots [--repo <path>] [--scope <dir>] [--window <git-since>]",
				"                          [--min-commits N] [--granularity top-folder|second-folder|file]",
				"                          [--limit N] [--format text|json]",
				"",
				`defaults: window="${DEFAULT_WINDOW}" min-commits=3 granularity=top-folder`
			].join("\n") + "\n");
			return 0;
		}
	}
	if (!(granularity in PARTITIONS)) {
		process.stderr.write(`unknown --granularity "${granularity}" — known: ${Object.keys(PARTITIONS).join(", ")}\n`);
		return 1;
	}
	if (!Number.isFinite(minCommits) || minCommits < 1) {
		process.stderr.write("--min-commits must be a positive number\n");
		return 1;
	}
	const report = measure(context.readHistory(repo, window, (f) => scope ? f.startsWith(scope) : true, limit), PARTITIONS[granularity](scope), {
		window,
		granularity,
		minCommits
	});
	if (format === "json") process.stdout.write(`${JSON.stringify(toJson(report), null, 2)}\n`);
	else process.stdout.write(`${render(report, repo, scope)}\n`);
	return 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) process.exit(main(process.argv.slice(2)));
export { DEFAULT_MIN_COMMITS, DEFAULT_WINDOW, PARTITIONS, aggregateHotspots, isEmpty, main, measure, parseGitLog, readHistory, render, toJson };
