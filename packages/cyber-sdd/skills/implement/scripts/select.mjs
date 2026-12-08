#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement/select.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/implement/scripts/select.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { join, posix, resolve } from "node:path";
import { existsSync, readFileSync, readdirSync } from "node:fs";
//#region src/realization/parse.ts
var RealizationError = class extends Error {
	file;
	line;
	constructor(file, line, message) {
		super(`${file}:${line}: ${message}`);
		this.file = file;
		this.line = line;
	}
};
const PARTY = String.raw`(?:[A-Za-z][A-Za-z0-9-]*|script \x60[^\x60]+\x60|\x60[^\x60]+\x60)`;
const HEAD = new RegExp(String.raw`^- (R(\d+)-E\d+) \(([a-z-]+)((?:, [^()]+)*)\) (${PARTY}) -> (${PARTY}): (.+)$`);
const CITE = /^\[([^\]]+)\]\(([^)\s]+)\)(?:: (.+)|\.(?: (Tests: ([a-z][a-z0-9-]*) (cases|tests) (\x60[^\x60]+\x60(?:, \x60[^\x60]+\x60)*)\.|The script has no piece spec yet\.))?)$/;
const INTEGRATION = /^integration test `([^`]+)` `([^`]+)`\.$/;
const HEADING = /^## ([a-z][a-z0-9-]*)#(R\d+)$/;
function party(text) {
	const script = /^script `([^`]+)`$/.exec(text);
	if (script) return {
		kind: "script",
		name: script[1]
	};
	const external = /^`([^`]+)`$/.exec(text);
	return external ? {
		kind: "external",
		name: external[1]
	} : {
		kind: "piece",
		name: text
	};
}
/**
* Parses a realization. `feature` is the folder the file sits in; a section for any other feature is an error.
* Throws a RealizationError naming the file and line of the first malformed one.
*/
function parseRealization(text, feature, file = "realization.md") {
	const sections = [];
	let current;
	let free = true;
	const lines = text.split(/\r?\n/);
	for (const [i, line] of lines.entries()) {
		const n = i + 1;
		if (line.startsWith("## ")) {
			if (line === "## Untraced") {
				current = void 0;
				free = true;
				continue;
			}
			const h = HEADING.exec(line);
			if (!h) throw new RealizationError(file, n, `a section heading is "## <feature>#R<n>" or "## Untraced", got: ${line}`);
			if (h[1] !== feature) throw new RealizationError(file, n, `the section is for ${h[1]}, not ${feature}`);
			if (sections.some((s) => s.key === `${h[1]}#${h[2]}`)) throw new RealizationError(file, n, `${h[1]}#${h[2]} appears twice`);
			current = {
				key: `${h[1]}#${h[2]}`,
				feature,
				criterion: h[2],
				edges: [],
				line: n
			};
			sections.push(current);
			free = false;
			continue;
		}
		if (free || line.trim() === "") continue;
		if (!current) throw new RealizationError(file, n, "a line outside any section");
		const h = HEAD.exec(line);
		const rest = h?.[7] ?? "";
		const cite = CITE.exec(rest);
		const integration = INTEGRATION.exec(rest);
		if (!h || !cite && !integration) throw new RealizationError(file, n, `not an edge line "- R<n>-E<m> (<state>[, <source>]...) <caller> -> <callee>: [<cite>](<link>). [Tests: <owner> cases|tests \`id\`, ...]" or "... <callee>: integration test \`<file>\` \`<title>\`.": ${line}`);
		if (`R${h[2]}` !== current.criterion) throw new RealizationError(file, n, `edge ${h[1]} sits in the section of ${current.criterion}`);
		if (current.edges.some((e) => e.id === h[1])) throw new RealizationError(file, n, `edge ${h[1]} appears twice`);
		current.edges.push({
			id: h[1],
			state: h[3],
			sources: (h[4] ?? "").split(", ").filter(Boolean),
			caller: party(h[5]),
			callee: party(h[6]),
			cite: cite ? {
				label: cite[1],
				target: cite[2]
			} : null,
			tests: cite?.[5] ? {
				owner: cite[5],
				kind: cite[6],
				ids: [...cite[7].matchAll(/`([^`]+)`/g)].map((x) => x[1])
			} : integration ? {
				owner: "integration",
				kind: "tests",
				ids: [`${integration[1]}#${integration[2]}`]
			} : null,
			noPieceSpec: cite?.[4] === "The script has no piece spec yet.",
			note: cite?.[3] ?? null,
			line: n
		});
	}
	return sections;
}
//#endregion
//#region src/realization/read.ts
const REALIZATION = "realization.md";
/** The parsed realization of one feature, or undefined when it has none. Throws a RealizationError on a malformed line. */
function readRealization(root, feature) {
	const path = join(root, ".agents/spec", feature, REALIZATION);
	if (!existsSync(path)) return void 0;
	return parseRealization(readFileSync(path, "utf8"), feature, `.agents/spec/${feature}/${REALIZATION}`);
}
/** The realizations of the named features, or of every feature that has one, as the reverse index needs. */
function readRealizations(root, features) {
	const names = features ?? (existsSync(join(root, ".agents/spec")) ? readdirSync(join(root, ".agents/spec"), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort() : []);
	const map = /* @__PURE__ */ new Map();
	for (const feature of names) {
		const parsed = readRealization(root, feature);
		if (parsed) map.set(feature, parsed);
	}
	return map;
}
//#endregion
//#region src/realization/select.ts
var SelectError = class extends Error {};
const FULL = /^([a-z][a-z0-9-]*)#(R\d+(?:,R\d+)*)$/;
const BARE = /^R\d+(?:,R\d+)*$/;
/**
* Reads design-criterion references: `feature#R1,R2` (R195). A token written as the Ask is, `feature#R1, R2?`, reaches
* the CLI as `feature#R1,` and `R2?`: a trailing `,` or `?` is dropped, and a bare `R2` belongs to the feature before it.
*/
function parseRefs(tokens) {
	const refs = [];
	let feature;
	for (const raw of tokens) {
		const token = raw.replace(/[,?]+$/, "");
		const full = FULL.exec(token);
		let ids;
		if (full) {
			feature = full[1];
			ids = full[2].split(",");
		} else if (BARE.test(token) && feature !== void 0) ids = token.split(",");
		else throw new SelectError(`not a design-criterion reference (feature#R1,R2): ${raw}`);
		for (const criterion of ids) {
			const key = `${feature}#${criterion}`;
			if (!refs.some((r) => r.key === key)) refs.push({
				feature,
				criterion,
				key
			});
		}
	}
	if (refs.length === 0) throw new SelectError("no design-criterion reference given");
	return refs;
}
function collectTests(edges) {
	const tests = [];
	for (const edge of edges) {
		if (!edge.tests) continue;
		for (const id of edge.tests.ids) {
			const found = tests.find((t) => t.owner === edge.tests?.owner && t.kind === edge.tests.kind && t.id === id);
			if (found) found.edges.push(edge.id);
			else tests.push({
				owner: edge.tests.owner,
				kind: edge.tests.kind,
				id,
				edges: [edge.id]
			});
		}
	}
	return tests;
}
/** E66: for each reference, its edges and the tests those edges carry, in the order the realization lists them. */
function selectDesign(realizations, refs) {
	return refs.map((ref) => {
		const section = realizations.get(ref.feature)?.find((c) => c.key === ref.key);
		const edges = section ? [...section.edges] : [];
		return {
			ref: ref.key,
			traced: section !== void 0,
			edges,
			tests: collectTests(edges)
		};
	});
}
/** The tests of all selections without repeats, for the run that decides them. */
function involvedTests(selections) {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const t of selections.flatMap((s) => s.tests)) {
		const k = `${t.owner}/${t.kind}/${t.id}`;
		if (seen.has(k)) continue;
		seen.add(k);
		out.push({
			owner: t.owner,
			kind: t.kind,
			id: t.id
		});
	}
	return out;
}
const inside = (file, root) => file === root || file.startsWith(`${root}/`);
const normalize = (p) => posix.normalize(p.replace(/\\/g, "/")).replace(/^\.\//, "").replace(/\/+$/, "");
/**
* The paths an edge stands on, relative to the root (E77): for a called script, the script's path; for a called
* piece, the folder of the file its cite links to. The file of an integration test and each file a source names
* (`from <path> <symbol>`) are added.
*/
function footprint(feature, edge) {
	const paths = [];
	if (edge.callee.kind === "script") paths.push(normalize(edge.callee.name));
	else if (edge.cite && !/^[a-z]+:/.test(edge.cite.target)) {
		const file = edge.cite.target.split("#")[0];
		const dir = posix.dirname(posix.join(".agents/spec", feature, file));
		if (!dir.startsWith("..") && dir !== ".") paths.push(dir);
	}
	if (edge.tests?.owner === "integration") paths.push(normalize(edge.tests.ids[0].split("#")[0]));
	for (const source of edge.sources) {
		const m = /^from (\S+\/\S+\.\w+)(?:\s|$)/.exec(source);
		if (m) paths.push(normalize(m[1]));
	}
	return paths;
}
/**
* E77: the design criteria the changed files, or the named pieces, touch. A file touches an edge when it is, or sits
* under, one of the edge's footprint paths; a piece touches the edges that call it. `unmatched` lists the changed
* files no edge stands on.
*/
function reverseIndex(realizations, changed, pieces) {
	const files = changed.map(normalize);
	const wanted = pieces.map(normalize);
	const matchedFiles = /* @__PURE__ */ new Set();
	const touches = [];
	for (const [feature, sections] of realizations) for (const section of sections) {
		const edges = [];
		for (const edge of section.edges) {
			const via = [];
			for (const root of footprint(feature, edge)) for (const f of files) if (inside(f, root)) {
				matchedFiles.add(f);
				via.push(f);
			}
			if (wanted.includes(normalize(edge.callee.name))) via.push(`piece ${edge.callee.name}`);
			if (via.length > 0) edges.push({
				id: edge.id,
				via: [...new Set(via)]
			});
		}
		if (edges.length > 0) touches.push({
			ref: section.key,
			edges
		});
	}
	return {
		touches,
		unmatched: files.filter((f) => !matchedFiles.has(f))
	};
}
/** The readable form of a selection, for `--verbose`. */
function describeSelection(selections) {
	const lines = [];
	for (const s of selections) {
		lines.push(`${s.ref}: ${s.traced ? `${s.edges.length} edge(s), ${s.tests.length} test(s)` : "untraced (no collaboration graph)"}`);
		for (const e of s.edges) {
			const t = e.tests ? `${e.tests.owner} ${e.tests.kind}: ${e.tests.ids.join(", ")}` : e.noPieceSpec ? "no piece spec yet" : "no tests";
			lines.push(`  ${e.id} ${e.caller.name} -> ${e.callee.name} (${e.cite?.label ?? "integration test"}): ${t}`);
		}
	}
	return lines.join("\n");
}
/** The readable form of a reverse index, for `--verbose`. */
function describeReverse(r) {
	const lines = r.touches.map((t) => `${t.ref}: ${t.edges.map((e) => `${e.id} via ${e.via.join(", ")}`).join("; ")}`);
	if (r.touches.length === 0) lines.push("no design criterion is touched");
	for (const f of r.unmatched) lines.push(`unmatched: ${f}`);
	return lines.join("\n");
}
//#endregion
//#region src/skill-scripts/cli.ts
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
/** Runs a command, prints its result as JSON, and sets the exit code: 2 for a usage error, 1 for any other failure. */
function main(run) {
	try {
		out(run());
	} catch (e) {
		if (e instanceof Failed) {
			out(e.result);
			process.exitCode = 1;
			return;
		}
		process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n`);
		process.exitCode = e instanceof UsageError ? 2 : 1;
	}
}
//#endregion
//#region src/skill-scripts/implement/select.ts
function run(argv) {
	const { flags, rest } = parse(argv, ["touches", "verbose"]);
	const root = resolve(flags.get("root")?.[0] ?? process.cwd());
	const verbose = flags.has("verbose");
	try {
		if (flags.has("touches")) {
			const changed = [...rest];
			const since = flags.get("since")?.[0];
			if (since !== void 0) {
				const diff = execFileSync("git", [
					"-C",
					root,
					"diff",
					"--name-only",
					"--relative",
					`${since}..HEAD`
				], { encoding: "utf8" });
				changed.push(...diff.split("\n").filter(Boolean));
			}
			const pieces = flags.get("piece") ?? [];
			if (changed.length === 0 && pieces.length === 0) throw new UsageError("--touches needs changed files, --since, or --piece");
			const result = reverseIndex(readRealizations(root), changed, pieces);
			if (verbose) process.stderr.write(`${describeReverse(result)}\n`);
			return result;
		}
		const refs = parseRefs([...flags.get("design") ?? [], ...rest]);
		const criteria = selectDesign(readRealizations(root, [...new Set(refs.map((r) => r.feature))]), refs);
		if (verbose) process.stderr.write(`${describeSelection(criteria)}\n`);
		return {
			criteria,
			involved: involvedTests(criteria)
		};
	} catch (e) {
		if (e instanceof SelectError) throw new UsageError(e.message);
		throw e;
	}
}
main(() => run(process.argv.slice(2)));
//#endregion
export {};
