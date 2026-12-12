#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/code/select.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.3.0","entry":"skills/code-controller/scripts/select.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { dirname, join, posix, resolve } from "node:path";
import { existsSync, readFileSync, readdirSync } from "node:fs";
// src/realization/parse.ts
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
// src/realization/read.ts
const REALIZATION = "realization.md";
/**
* The key of the spec root's own criteria (parent R195): `parent#R6` is R6 of `.agents/spec/README.md`, realized in
* `.agents/spec/realization.md`. Every other key is a feature folder under `.agents/spec/`. (assumed, Q226 O346)
*/
const PARENT = "parent";
/** The folder, relative to the project root, that holds a key's design spec and realization. */
function specDir(feature) {
	return feature === PARENT ? ".agents/spec" : posix.join(".agents/spec", feature);
}
/** The parsed realization of one feature, or undefined when it has none. Throws a RealizationError on a malformed line. */
function readRealization(root, feature) {
	const rel = posix.join(specDir(feature), REALIZATION);
	const path = join(root, rel);
	if (!existsSync(path)) return void 0;
	return parseRealization(readFileSync(path, "utf8"), feature, rel);
}
/** The realizations of the named features, or of every feature that has one, as the reverse index needs. */
function readRealizations(root, features) {
	const names = features ?? (existsSync(join(root, ".agents/spec")) ? [...existsSync(join(root, ".agents/spec", REALIZATION)) ? [PARENT] : [], ...readdirSync(join(root, ".agents/spec"), { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== PARENT).map((e) => e.name).sort()] : []);
	const map = /* @__PURE__ */ new Map();
	for (const feature of names) {
		const parsed = readRealization(root, feature);
		if (parsed) map.set(feature, parsed);
	}
	return map;
}
// src/realization/check.ts
const slug = (heading) => heading.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "").replace(/\s/g, "-");
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function evalFiles(dir) {
	if (!existsSync(dir)) return [];
	return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const p = join(dir, e.name);
		if (e.isDirectory()) return evalFiles(p);
		return e.name === "evals.yaml" ? [p] : [];
	});
}
/** E5: a test title is in the file as the first words of an `it(` or `test(` title, ended by `:` or the closing quote. */
function hasTitle(text, title) {
	return new RegExp(`\\b(?:it|test)\\(\\s*['"\`]${escapeRe(title)}(?:[:'"\`])`).test(text);
}
/** Checks the named criteria of a feature's realization under `root`. */
function checkRealization(root, feature, criteria) {
	const problems = [];
	const done = () => ({
		feature,
		criteria: [...criteria],
		ok: problems.length === 0,
		problems
	});
	const rel = posix.join(specDir(feature), "realization.md");
	const file = join(root, rel);
	if (!existsSync(file)) {
		problems.push({
			kind: "no-file",
			message: `${rel} does not exist`
		});
		return done();
	}
	let sections;
	try {
		sections = parseRealization(readFileSync(file, "utf8"), feature, rel);
	} catch (e) {
		if (!(e instanceof RealizationError)) throw e;
		problems.push({
			kind: "malformed",
			message: e.message
		});
		return done();
	}
	for (const criterion of criteria) {
		const section = sections.find((s) => s.criterion === criterion);
		if (!section) {
			problems.push({
				kind: "no-section",
				criterion,
				message: `${rel} has no section for ${feature}#${criterion}: the criterion is left unrealized`
			});
			continue;
		}
		if (section.edges.length === 0) {
			problems.push({
				kind: "no-edges",
				criterion,
				message: `${rel}:${section.line}: ${feature}#${criterion} has no edge: the criterion is left unrealized`
			});
			continue;
		}
		for (const edge of section.edges) {
			const at = `${rel}:${edge.line}: ${edge.id}`;
			if (edge.cite && !/^[a-z][a-z0-9+.-]*:/i.test(edge.cite.target)) {
				const [path, anchor] = edge.cite.target.split("#");
				const target = resolve(dirname(file), path);
				if (!existsSync(target)) problems.push({
					kind: "no-piece-spec",
					criterion,
					edge: edge.id,
					message: `${at} cites ${edge.cite.target}, which does not exist`
				});
				else if (anchor !== void 0 && target.endsWith(".md")) {
					if (![...readFileSync(target, "utf8").matchAll(/^#{1,6} (.+)$/gm)].map((m) => slug(m[1])).includes(anchor)) problems.push({
						kind: "no-heading",
						criterion,
						edge: edge.id,
						message: `${at} cites ${edge.cite.target}, which has no such heading`
					});
				}
			}
			if (!edge.tests) continue;
			const { owner, kind, ids } = edge.tests;
			if (kind === "tests") {
				if (owner !== "vitest" && owner !== "integration") continue;
				for (const id of ids) {
					const [path, title] = id.split("#");
					const test = join(root, path);
					if (!existsSync(test)) problems.push({
						kind: "no-test-file",
						criterion,
						edge: edge.id,
						message: `${at} names ${id}, and ${path} does not exist`
					});
					else if (!hasTitle(readFileSync(test, "utf8"), title)) problems.push({
						kind: "no-test",
						criterion,
						edge: edge.id,
						message: `${at} names ${id}, and ${path} has no test titled ${title}`
					});
				}
			} else {
				const files = evalFiles(join(root, "skills", owner, "evals"));
				if (files.length === 0) continue;
				const text = files.map((f) => readFileSync(f, "utf8")).join("\n");
				for (const id of ids) if (!new RegExp(`^\\s*-\\s*id:\\s*['"]?${escapeRe(id)}['"]?\\s*$`, "m").test(text)) problems.push({
					kind: "no-case",
					criterion,
					edge: edge.id,
					message: `${at} names ${owner} case ${id}, and skills/${owner}/evals has no case with that id`
				});
			}
		}
	}
	return done();
}
// src/realization/select.ts
var SelectError = class extends Error {};
const FULL = /^([a-z][a-z0-9-]*)#(R\d+(?:,R\d+)*)$/;
const BARE = /^R\d+(?:,R\d+)*$/;
/**
* Reads design-criterion references: `implement#R1,R2` (R195). A token written as the Ask is, `implement#R1, R2?`, reaches
* the CLI as `implement#R1,` and `R2?`: a trailing `,` or `?` is dropped, and a bare `R2` belongs to the feature before it.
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
		else throw new SelectError(`not a design-criterion reference (implement#R1,R2): ${raw}`);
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
const normalize$1 = (p) => posix.normalize(p.replace(/\\/g, "/")).replace(/^\.\//, "").replace(/\/+$/, "");
/**
* The paths an edge stands on, relative to the root (E77): for a called script, the script's path; for a called
* piece, the folder of the file its cite links to. The file of an integration test and each file a source names
* (`from <path> <symbol>`) are added.
*/
function footprint(feature, edge) {
	const paths = [];
	if (edge.callee.kind === "script") paths.push(normalize$1(edge.callee.name));
	else if (edge.cite && !/^[a-z]+:/.test(edge.cite.target)) {
		const file = edge.cite.target.split("#")[0];
		const dir = posix.dirname(posix.join(specDir(feature), file));
		if (!dir.startsWith("..") && dir !== ".") paths.push(dir);
	}
	if (edge.tests?.owner === "integration") paths.push(normalize$1(edge.tests.ids[0].split("#")[0]));
	for (const source of edge.sources) {
		const m = /^from (\S+\/\S+\.\w+)(?:\s|$)/.exec(source);
		if (m) paths.push(normalize$1(m[1]));
	}
	return paths;
}
/**
* E77: the design criteria the changed files, or the named pieces, touch. A file touches an edge when it is, or sits
* under, one of the edge's footprint paths; a piece touches the edges that call it. `unmatched` lists the changed
* files no edge stands on.
*/
function reverseIndex(realizations, changed, pieces) {
	const files = changed.map(normalize$1);
	const wanted = pieces.map(normalize$1);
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
			if (wanted.includes(normalize$1(edge.callee.name))) via.push(`piece ${edge.callee.name}`);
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
// src/realization/serves.ts
const normalize = (p) => posix.normalize(p.replace(/\\/g, "/")).replace(/^\.\//, "").replace(/\/+$/, "");
/** The repository-relative file an edge's cite links to, or undefined for an integration edge or an outside link. */
function citedFile(feature, edge) {
	if (!edge.cite || /^[a-z][a-z0-9+.-]*:/i.test(edge.cite.target)) return void 0;
	const file = posix.join(specDir(feature), edge.cite.target.split("#")[0]);
	return file.startsWith("..") ? void 0 : file;
}
function viaOf(feature, edge, query) {
	if (normalize(edge.callee.name) === query) return "callee";
	if (citedFile(feature, edge) === query) return "cite";
	for (const id of edge.tests?.ids ?? []) {
		if (edge.tests?.kind === "tests" && id === query) return "test";
		if (edge.tests?.kind === "tests" && id.includes("#") && id.split("#")[0] === query) return "test file";
		if (edge.tests?.kind === "cases" && `${edge.tests.owner}:${id}` === query) return "test";
	}
}
/**
* E1 to E4: for each piece or test named, the design criteria it serves. A piece is named as an edge's callee, or by the
* spec file the edge cites; a test by its ID as the realization writes it, by its file for a vitest or integration
* test, or as `<skill>:<case>` for an eval case.
*/
function serves(realizations, queries) {
	return queries.map((raw) => {
		const query = normalize(raw);
		const found = [];
		for (const [feature, sections] of realizations) for (const section of sections) {
			const edges = [];
			for (const edge of section.edges) {
				const via = viaOf(feature, edge, query);
				if (via) edges.push({
					id: edge.id,
					via
				});
			}
			if (edges.length > 0) found.push({
				ref: section.key,
				edges
			});
		}
		return {
			query: raw,
			serves: found
		};
	});
}
/** The readable form, for `--verbose`. */
function describeServes(result) {
	return result.map((r) => `${r.query}: ${r.serves.length === 0 ? "serves no design criterion" : r.serves.map((s) => `${s.ref} (${s.edges.map((e) => `${e.id} by ${e.via}`).join(", ")})`).join("; ")}`).join("\n");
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
// src/skill-scripts/code/select.ts
function run(argv) {
	const { flags, rest } = parse(argv, [
		"touches",
		"serves",
		"verbose",
		"edges"
	]);
	const root = resolve(flags.get("root")?.[0] ?? process.cwd());
	const verbose = flags.has("verbose");
	try {
		if (flags.has("check")) {
			const feature = flags.get("check")?.[0];
			const criteria = (flags.get("design") ?? []).flatMap((d) => d.split(",").map((c) => c.replace(/\?$/, "")));
			if (criteria.length === 0 || !criteria.every((c) => /^R\d+$/.test(c))) throw new UsageError("--check <feature> takes --design R1,R2");
			const result = checkRealization(root, feature, criteria);
			if (verbose) for (const p of result.problems) process.stderr.write(`${p.message}\n`);
			if (!result.ok) throw new Failed(result);
			return result;
		}
		if (flags.has("serves")) {
			if (rest.length === 0) throw new UsageError("--serves needs a piece or a test");
			const result = serves(readRealizations(root), rest);
			if (verbose) process.stderr.write(`${describeServes(result)}\n`);
			return { served: result };
		}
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
			if (flags.has("edges")) return result;
			return {
				touches: result.touches.map((t) => t.ref),
				unmatched: result.unmatched
			};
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
export {};
