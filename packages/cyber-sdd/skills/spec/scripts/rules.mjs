// Compiled by `universal-plugin plugin build` from src/skill-scripts/rules/spec.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/spec/scripts/rules.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, posix, resolve } from "node:path";
import { createHash } from "node:crypto";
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
function one(flags, name) {
	const v = flags.get(name);
	if (v?.length !== 1) throw new UsageError(`--${name} is required once`);
	return v[0];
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
//#region src/delete/leftovers.ts
const KINDS = [
	"spec",
	"code",
	"test",
	"document",
	"realization",
	"verdict"
];
const MAX_BYTES = 1e6;
/** E2: the kind of a file, by its name and place. */
function kindOf(file) {
	const base = posix.basename(file);
	if (base === "realization.md") return "realization";
	if (base === "verdicts.md" || base.endsWith(".verdicts.md")) return "verdict";
	if (/(^|\/)(evals|tests?|__tests__)\//.test(file) || /\.(test|spec)\.[cm]?[jt]sx?$/.test(base) || base.endsWith(".feature")) return "test";
	if (base.endsWith(".spec.md") || /^\.agents\/specs?\//.test(file)) return base.endsWith(".md") ? "spec" : "code";
	return base.endsWith(".md") || base.endsWith(".mdx") ? "document" : "code";
}
const escapeRe$1 = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function projectFiles(root) {
	const out = execFileSync("git", [
		"-C",
		root,
		"ls-files",
		"-z",
		"--cached",
		"--others",
		"--exclude-standard"
	], {
		encoding: "utf8",
		maxBuffer: 67108864
	});
	return [...new Set(out.split("\0").filter(Boolean))];
}
const skipped = (file) => file.startsWith(".changeset/") || /(^|\/)CHANGELOG\.md$/.test(file) || /(^|\/)node_modules\//.test(file);
const stem = (p) => p.replace(/\.(?:[cm]?[jt]sx?|md|json|ya?ml)$/, "");
/** E4: whether a line holds the path of a removed file, written whole or as a relative link or import from `file`. */
function namesRemoved(line, file, gone) {
	if (gone.some((p) => line.includes(p))) return true;
	const wanted = new Set(gone.map(stem));
	for (const m of line.matchAll(/\.{1,2}\/[\w./@-]+/g)) {
		const target = posix.join(posix.dirname(file), m[0].replace(/[.,;:]+$/, ""));
		if (wanted.has(stem(target))) return true;
	}
	return false;
}
/**
* E1 to E8: the references left to the feature after its removal. A reference is a citation of the feature
* (`name#R1`), the feature's spec folder, a removed file's path, or the bare name, the most specific one named for a
* line. `removed` are the repository-relative paths the deletion removed.
*/
function findLeftovers(root, feature, removed = [], kinds = KINDS) {
	const folder = `.agents/spec/${feature}/`;
	const gone = removed.map((p) => posix.normalize(p.replace(/\\/g, "/")).replace(/^\.\//, ""));
	const citation = new RegExp(`(?<![\\w-])${escapeRe$1(feature)}#R\\d+`);
	const name = new RegExp(`(?<![\\w-])${escapeRe$1(feature)}(?![\\w-])`);
	const stillExists = [];
	const leftovers = [];
	for (const file of projectFiles(root)) {
		const kind = kindOf(file);
		if (!kinds.includes(kind)) continue;
		if (!existsSync(`${root}/${file}`)) continue;
		if (file.startsWith(folder) || gone.includes(file)) {
			stillExists.push({
				kind,
				file
			});
			continue;
		}
		if (skipped(file)) continue;
		let text;
		try {
			if (statSync(`${root}/${file}`).size > MAX_BYTES) continue;
			text = readFileSync(`${root}/${file}`, "utf8");
		} catch {
			continue;
		}
		if (text.includes("\0")) continue;
		for (const [i, line] of text.split(/\r?\n/).entries()) {
			const match = citation.test(line) ? "citation" : line.includes(folder) ? "folder" : namesRemoved(line, file, gone) ? "file" : name.test(line) ? "name" : void 0;
			if (match) leftovers.push({
				kind,
				match,
				file,
				line: i + 1,
				text: line.trim().slice(0, 160)
			});
		}
	}
	return {
		feature,
		stillExists,
		leftovers,
		count: leftovers.length + stillExists.length,
		clean: leftovers.length + stillExists.length === 0
	};
}
//#endregion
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
		const dir = posix.dirname(posix.join(".agents/spec", feature, file));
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
//#endregion
//#region src/spec/markdown.ts
const ID = "[A-Z]{1,3}\\d+(?:\\.\\d+)*(?:-[A-Z]{1,3}\\d+(?:\\.\\d+)*)?";
function read(text) {
	const lines = text.split(/\r?\n/);
	const skip = lines.map(() => false);
	const headings = [];
	let i = 0;
	if (lines[0] === "---") {
		const close = lines.indexOf("---", 1);
		if (close > 0) for (; i <= close; i++) skip[i] = true;
	}
	let fence;
	for (; i < lines.length; i++) {
		const line = lines[i];
		const f = /^\s*(```|~~~)/.exec(line);
		if (f) {
			skip[i] = true;
			if (fence === void 0) fence = f[1];
			else if (fence === f[1]) fence = void 0;
			continue;
		}
		if (fence !== void 0) {
			skip[i] = true;
			continue;
		}
		const h = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
		if (h) headings.push({
			level: h[1].length,
			text: h[2],
			line: i + 1
		});
	}
	return {
		lines,
		skip,
		headings
	};
}
/** The section under the first heading of the level whose text is the title, up to the next heading of its level or above. */
function section(doc, title, level = 2) {
	const at = doc.headings.findIndex((h) => h.level === level && h.text.toLowerCase() === title.toLowerCase());
	if (at < 0) return void 0;
	const heading = doc.headings[at];
	const next = doc.headings.slice(at + 1).find((h) => h.level <= level);
	return {
		from: heading.line,
		to: next ? next.line - 1 : doc.lines.length,
		heading
	};
}
const bullet = /^([-*+]|\d+\.)\s+(.*)$/;
/** The list items that start at column 0 in a range, and the body rows of its tables. */
function items(doc, range) {
	const out = [];
	let last;
	let inTable = false;
	for (let i = range.from; i < range.to; i++) {
		const line = doc.lines[i];
		if (doc.skip[i]) {
			last = void 0;
			inTable = false;
			continue;
		}
		if (line.startsWith("|")) {
			last = void 0;
			if (/^\|\s*:?-{3,}/.test(line)) inTable = true;
			else if (inTable) out.push({
				line: i + 1,
				text: line.replace(/^\|\s*/, "").replace(/\s*\|\s*$/, "")
			});
			continue;
		}
		inTable = false;
		const b = bullet.exec(line);
		if (b) {
			last = {
				line: i + 1,
				text: b[2]
			};
			out.push(last);
		} else if (line.trim() === "") last = void 0;
		else if (/^\s+\S/.test(line)) {
			if (last && !/^\s+([-*+]|\d+\.)\s/.test(line)) last.text += ` ${line.trim()}`;
		} else last = void 0;
	}
	return out;
}
const lead = new RegExp(`^\\**\`?(${ID})\`?\\**(?=[\\s:.,;)|]|$)`);
/** The ID an item starts with, or undefined. */
function leadingId(text) {
	return lead.exec(text.replace(/^\|\s*/, ""))?.[1];
}
function links(doc) {
	const out = [];
	doc.lines.forEach((line, i) => {
		if (doc.skip[i]) return;
		for (const m of line.matchAll(/\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) out.push({
			line: i + 1,
			text: m[1],
			target: m[2]
		});
	});
	return out;
}
function graph(doc, range) {
	const g = {
		edges: [],
		nodes: /* @__PURE__ */ new Map()
	};
	let inBlock = false;
	const node = (s) => {
		const m = /^\s*([A-Za-z_][\w-]*)\s*([\s\S]*)$/.exec(s);
		if (!m) return s.trim();
		const label = m[2].replace(/^[[({>]+|[\])}]+$/g, "").replace(/^"|"$/g, "");
		if (label !== "" || !g.nodes.has(m[1])) g.nodes.set(m[1], label || (g.nodes.get(m[1]) ?? ""));
		return m[1];
	};
	for (let i = range.from; i < range.to; i++) {
		const line = doc.lines[i];
		if (/^\s*```mermaid/.test(line)) {
			inBlock = true;
			continue;
		}
		if (/^\s*```/.test(line)) {
			inBlock = false;
			continue;
		}
		if (!inBlock || /^\s*(flowchart|graph|subgraph|end|%%|classDef|class |style )/.test(line)) continue;
		const e = /^\s*(.+?)\s*(?:-->|---|-\.->|==>)\s*(?:\|([^|]*)\|\s*)?(.+?)\s*$/.exec(line);
		if (e) {
			const label = e[2] ?? "";
			g.edges.push({
				line: i + 1,
				id: /^\s*(E\d+)\b/.exec(label)?.[1],
				from: node(e[1]),
				to: node(e[3]),
				label
			});
		} else if (line.trim() !== "") node(line);
	}
	return g;
}
/** Every ID the lines define: a list item or table row that starts with one, a heading that starts with one, an edge label. */
function definedIds(lines, skip) {
	const out = [];
	let mermaid = false;
	lines.forEach((line, i) => {
		if (/^\s*```mermaid/.test(line)) mermaid = true;
		else if (/^\s*```/.test(line)) mermaid = false;
		if (!skip?.[i]) {
			const b = bullet.exec(line.trimStart());
			const h = /^#{1,6}\s+(.*)$/.exec(line);
			const t = line.startsWith("|") ? line.replace(/^\|\s*/, "") : void 0;
			const id = leadingId(b ? b[2] : h?.[1] ?? t ?? "");
			if (id) out.push(id);
		}
		if (!skip?.[i] || mermaid) for (const m of line.matchAll(/\|\s*(E\d+)\b[^|]*\|/g)) out.push(m[1]);
	});
	return out;
}
/** The spec file a path names: a folder means its README.md. */
function specFile(path) {
	if (!existsSync(path)) return void 0;
	return statSync(path).isDirectory() ? existsSync(join(path, "README.md")) ? join(path, "README.md") : void 0 : path;
}
function git(cwd, ...args) {
	try {
		return execFileSync("git", args, {
			cwd,
			encoding: "utf8",
			stdio: [
				"ignore",
				"pipe",
				"ignore"
			],
			maxBuffer: 1 << 26
		});
	} catch {
		return;
	}
}
//#endregion
//#region src/spec/statement.ts
const STATES = [
	"approved",
	"directed",
	"tentative",
	"induced",
	"assumed"
];
const LIFECYCLE = [...STATES, "retired"];
function isState(s) {
	return STATES.includes(s);
}
/** Settled statements are approved and directed (parent K7); the others are unsettled. */
const isSettled = (s) => s === "approved" || s === "directed";
const start = new RegExp(`^(\\s*)[-*+]\\s+(${ID})(?=\\s|$)(.*)$`);
/** Whether a line opens a statement: a list item that starts with an ID. */
const isStatementLine = (line) => start.test(line);
/** Splits at commas outside quotes and brackets. */
function topLevel(s) {
	const parts = [];
	let depth = 0;
	let quoted = false;
	let cur = "";
	for (const c of s) {
		if (c === "\"") quoted = !quoted;
		if (!quoted && (c === "(" || c === "[")) depth++;
		if (!quoted && (c === ")" || c === "]")) depth--;
		if (c === "," && depth === 0 && !quoted) {
			parts.push(cur.trim());
			cur = "";
		} else cur += c;
	}
	parts.push(cur.trim());
	return parts;
}
/** Parses one statement line. A line that is not a statement line throws; ask `isStatementLine` first. */
function parseStatement(line) {
	const m = start.exec(line);
	if (!m) throw new Error(`not a statement line: ${line}`);
	const id = m[2];
	const rest = m[3];
	const bad = (reason, message) => ({
		ok: false,
		id,
		reason,
		message
	});
	if (!rest.startsWith(" (")) return bad("no-state", `${id} has no (<state>) after its ID`);
	let depth = 0;
	let quoted = false;
	let close = -1;
	for (let i = 1; i < rest.length && close < 0; i++) {
		const c = rest[i];
		if (c === "\"") quoted = !quoted;
		if (quoted) continue;
		if (c === "(") depth++;
		if (c === ")" && --depth === 0) close = i;
	}
	if (close < 0) return bad("unclosed", `${id} opens a parenthesis it never closes`);
	const parts = topLevel(rest.slice(2, close));
	const state = parts[0];
	if (!LIFECYCLE.includes(state)) {
		const word = /^[a-z]+/.exec(state)?.[0] ?? "";
		if (LIFECYCLE.includes(word)) return bad("bad-separator", `${id}: the state ${word} must be followed by a comma or the closing parenthesis`);
		return bad("unknown-state", `${id}: ${state === "" ? "no state" : `"${state}"`} is not a state`);
	}
	const sources = parts.slice(1);
	if (sources.some((s) => s === "")) return bad("empty-source", `${id} has an empty source`);
	if (sources.some((s) => LIFECYCLE.includes(s))) return bad("two-states", `${id} names a second state; a statement has exactly one`);
	const text = rest.slice(close + 1).trim();
	if (text === "") return bad("no-text", `${id} has no text after its parenthesis`);
	if (state === "induced" && sources.length === 0) return bad("induced-no-source", `${id} is induced and names no source`);
	return {
		ok: true,
		id,
		state,
		sources,
		text
	};
}
/** Checks every statement line of a file outside front matter and code fences. */
function lint(text) {
	const doc = read(text);
	const result = {
		statements: 0,
		malformed: []
	};
	doc.lines.forEach((line, i) => {
		if (doc.skip[i] || !isStatementLine(line)) return;
		result.statements++;
		const p = parseStatement(line);
		if (!p.ok) result.malformed.push({
			line: i + 1,
			id: p.id,
			reason: p.reason,
			message: p.message,
			text: line.trim()
		});
	});
	return result;
}
//#endregion
//#region src/spec/conservative.ts
const squash = (s) => s.replace(/\s+/g, " ").trim();
/** The statements of a spec text by ID, and the IDs it labels more than once. */
function entries(text) {
	const doc = read(text);
	const byId = /* @__PURE__ */ new Map();
	const twice = [];
	doc.lines.forEach((line, i) => {
		if (doc.skip[i] || !isStatementLine(line)) return;
		const indent = /^\s*/.exec(line)[0].length;
		const parsed = parseStatement(line);
		let body = parsed.ok ? parsed.text : line.replace(/^\s*[-*+]\s+\S+\s*/, "");
		for (let j = i + 1; j < doc.lines.length; j++) {
			const next = doc.lines[j];
			if (doc.skip[j] || next.trim() === "" || isStatementLine(next)) break;
			if (/^\s*/.exec(next)[0].length <= indent) break;
			body += ` ${next}`;
		}
		const id = parsed.id;
		const state = parsed.ok ? parsed.state : /^\s*[-*+]\s+\S+\s+\(([a-z]+)/.exec(line)?.[1];
		if (byId.has(id)) twice.push(id);
		byId.set(id, {
			id,
			state,
			text: squash(body),
			line: i + 1
		});
	});
	return {
		byId,
		twice: [...new Set(twice)]
	};
}
/** Reads K11 for a spec change: every settled statement before keeps its ID, stays settled, and keeps its text. */
function conservative(before, after) {
	const b = entries(before);
	const a = entries(after);
	const notC = [];
	const asked = [];
	for (const id of [...b.twice, ...a.twice]) asked.push({
		edge: "E8",
		id,
		reason: `${id} labels more than one statement, so which one is meant is not known`
	});
	let settled = 0;
	for (const old of b.byId.values()) {
		if (old.state === void 0 || !isSettled(old.state)) continue;
		settled++;
		const now = a.byId.get(old.id);
		if (!now || now.state === "retired") notC.push({
			edge: "E2",
			id: old.id,
			reason: `${old.state} ${old.id} is ${now ? "retired" : "gone"}`
		});
		else if (now.state === void 0 || !isSettled(now.state)) notC.push({
			edge: "E3",
			id: old.id,
			reason: `${old.state} ${old.id} is ${now.state ?? "no state"} now`
		});
		else if (now.text !== old.text) asked.push({
			edge: "E5",
			id: old.id,
			reason: `${old.id} keeps its ID with other words; is it the same statement?`
		});
	}
	if (notC.length > 0) return {
		decision: "not-conservative",
		settled,
		reasons: notC
	};
	if (asked.length > 0) return {
		decision: "undecided",
		settled,
		reasons: asked,
		question: "Is each statement named here still the same statement (parent R61)?"
	};
	return {
		decision: "conservative",
		settled,
		reasons: []
	};
}
/** The text of a spec file at a revision, read where the file lives. */
function atRevision$2(file, rev) {
	try {
		return execFileSync("git", ["show", `${rev}:./${basename(file)}`], {
			cwd: dirname(file),
			encoding: "utf8",
			stdio: [
				"ignore",
				"pipe",
				"pipe"
			],
			maxBuffer: 1 << 26
		});
	} catch {
		throw new Error(`${basename(file)} has no version at ${rev}`);
	}
}
const spec = (path) => {
	const file = specFile(path);
	if (!file || !existsSync(file)) throw new Error(`no spec at ${path}`);
	return file;
};
/** Two spec files, or one spec file against its version at a revision (before is the revision). */
function conservativeOf(input) {
	const after = spec(input.after);
	if (input.rev !== void 0) return conservative(atRevision$2(after, input.rev), readFileSync(after, "utf8"));
	if (input.before === void 0) throw new Error("give the spec before the change, or --before <rev>");
	return conservative(readFileSync(spec(input.before), "utf8"), readFileSync(after, "utf8"));
}
//#endregion
//#region src/develop/changes.ts
const STATUS = {
	A: "added",
	D: "deleted"
};
/** E1: the files that differ between a revision and the working tree, tracked or untracked and not ignored. */
function changedSince(root, rev) {
	const diff = git(root, "diff", "--name-status", "--no-renames", "--relative", "-z", rev, "--");
	if (diff === void 0) throw new Error(`unknown revision: ${rev}`);
	const parts = diff.split("\0").filter(Boolean);
	const out = [];
	for (let i = 0; i + 1 < parts.length; i += 2) out.push({
		path: parts[i + 1],
		status: STATUS[parts[i][0]] ?? "modified"
	});
	const others = git(root, "ls-files", "-z", "--others", "--exclude-standard") ?? "";
	for (const path of others.split("\0").filter(Boolean)) out.push({
		path,
		status: "added",
		untracked: true
	});
	return out;
}
function atRevision$1(root, rev, path) {
	return git(root, "show", `${rev}:./${path}`) ?? "";
}
const sayState = (s) => s ?? "none";
/** E3: the statements of a spec file that differ between its text then and now, by ID. */
function statementChanges(file, before, after) {
	const b = entries(before).byId;
	const a = entries(after).byId;
	const out = [];
	for (const [id, now] of a) {
		const old = b.get(id);
		if (!old) out.push({
			file,
			id,
			change: "added",
			to: sayState(now.state)
		});
		else if (old.state !== now.state || old.text !== now.text) out.push({
			file,
			id,
			change: "changed",
			from: sayState(old.state),
			to: sayState(now.state),
			reworded: old.text !== now.text
		});
	}
	for (const [id, old] of b) if (!a.has(id)) out.push({
		file,
		id,
		change: "removed",
		from: sayState(old.state)
	});
	return out;
}
/** The commit that last changed the design spec's statements: its folder, apart from the realization and the verdict records. */
function lastSpecCommit(root, folder) {
	return git(root, "log", "-1", "--format=%H", "--", folder, `:(exclude)${folder}realization.md`, `:(exclude)${folder}verdicts.md`, `:(exclude)${folder}*.verdicts.md`)?.trim() || void 0;
}
function classify(feature, file) {
	const folder = `.agents/spec/${feature}/`;
	const base = posix.basename(file.path);
	if (file.path.startsWith(folder)) {
		if (base === "realization.md") return {
			kind: "realization",
			end: "code"
		};
		if (base === "verdicts.md" || base.endsWith(".verdicts.md")) return {
			kind: "verdict",
			end: "record"
		};
		return base.endsWith(".md") ? {
			kind: "design-spec",
			end: "spec"
		} : void 0;
	}
	const kind = kindOf(file.path);
	if (kind === "spec") return {
		kind: "functional-spec",
		end: "code"
	};
	if (kind === "test") return {
		kind: "test",
		end: "code"
	};
	if (kind === "code") return {
		kind: "code",
		end: "code"
	};
}
/**
* E1 to E7: what changed in the feature. Without `since`, the code is compared with the commit that last changed the
* design spec (or HEAD when none did) and the design spec's statements with HEAD; with `since`, both are compared
* with that revision.
*/
function changes(root, feature, since) {
	const folder = `.agents/spec/${feature}/`;
	const specBase = since ?? "HEAD";
	const codeBase = since ?? lastSpecCommit(root, folder) ?? "HEAD";
	const isDesignSpec = (p) => p.startsWith(folder) && classify(feature, {
		path: p,
		status: "modified"
	})?.end === "spec";
	const codeSide = changedSince(root, codeBase).filter((f) => !isDesignSpec(f.path));
	const specSide = changedSince(root, specBase).filter((f) => isDesignSpec(f.path));
	const outside = reverseIndex(readRealizations(root, [feature]), codeSide.filter((f) => classify(feature, f) && !f.path.startsWith(folder)).map((f) => f.path), []);
	const unmatched = new Set(outside.unmatched);
	const files = [];
	for (const f of [...specSide, ...codeSide]) {
		const c = classify(feature, f);
		if (!c || unmatched.has(f.path)) continue;
		files.push({
			path: f.path,
			status: f.status,
			...c,
			...f.untracked ? { untracked: true } : {}
		});
	}
	files.sort((x, y) => x.path.localeCompare(y.path));
	const statements = [];
	for (const f of files) {
		if (f.kind !== "design-spec" && f.kind !== "functional-spec") continue;
		const now = f.status === "deleted" || !existsSync(`${root}/${f.path}`) ? "" : readFileSync(`${root}/${f.path}`, "utf8");
		const base = f.kind === "design-spec" ? specBase : codeBase;
		statements.push(...statementChanges(f.path, f.status === "added" ? "" : atRevision$1(root, base, f.path), now));
	}
	const spec = statements.some((s) => s.file.startsWith(folder));
	const code = files.some((f) => f.end === "code");
	return {
		feature,
		codeSince: codeBase,
		specSince: specBase,
		files,
		statements,
		unmatched: [...unmatched].sort(),
		touches: outside.touches.map((t) => t.ref),
		ends: {
			spec,
			code
		},
		both: spec && code
	};
}
//#endregion
//#region src/develop/revisions.ts
/** E3: the limit (develop.spec.md E29, E30). */
const REVISION_LIMIT = 2;
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/**
* E1, E2: a revision's commit message holds `revise <criterion>`, the failing check in double quotes, and
* `(revision <n>)`, as `fix(stale): revise R1 for "lists the oldest first" (revision 1)`.
*/
function revisionOf(subject, criterion, check, feature) {
	if (feature !== void 0) {
		if (/^[a-z]+(?:\(([^)]*)\))?!?:/.exec(subject)?.[1] !== feature) return void 0;
	}
	if (!new RegExp(`\\brevise ${escapeRe(criterion)}(?![\\w.-])`).test(subject)) return void 0;
	if (!subject.includes(`"${check}"`)) return void 0;
	const n = /\(revision (\d+)\)/.exec(subject)?.[1];
	return { revision: n === void 0 ? null : Number(n) };
}
function revisions(root, input) {
	const log = git(root, "log", "--format=%H%x1f%s");
	if (log === void 0) throw new Error("no git history here");
	const commits = [];
	for (const line of log.split("\n")) {
		const [hash, subject] = line.split("\u001F");
		if (!hash || subject === void 0) continue;
		const r = revisionOf(subject, input.criterion, input.check, input.feature);
		if (r) commits.push({
			hash,
			subject,
			revision: r.revision
		});
	}
	return {
		criterion: input.criterion,
		check: input.check,
		...input.feature === void 0 ? {} : { feature: input.feature },
		count: commits.length,
		commits,
		stop: commits.length >= REVISION_LIMIT
	};
}
//#endregion
//#region src/spec/facts.ts
const prefixOf = (id) => /^[A-Z]+/.exec(id)?.[0] ?? id;
function facts(path) {
	const file = specFile(path);
	if (!file) throw new Error(`no spec at ${path}`);
	const doc = read(readFileSync(file, "utf8"));
	const out = {
		file,
		title: doc.headings.find((h) => h.level === 1)?.text,
		sections: doc.headings.map((h) => ({
			level: h.level,
			title: h.text,
			line: h.line
		})),
		ids: {},
		statements: [],
		states: {},
		unsettled: [],
		retired: [],
		malformed: 0,
		links: []
	};
	for (const id of [...new Set(definedIds(doc.lines, doc.skip))]) (out.ids[prefixOf(id)] ??= []).push(id);
	for (const list of Object.values(out.ids)) list.sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
	doc.lines.forEach((line, i) => {
		if (doc.skip[i] || !isStatementLine(line)) return;
		const p = parseStatement(line);
		if (!p.ok) {
			out.malformed++;
			return;
		}
		out.statements.push({
			id: p.id,
			state: p.state,
			line: i + 1
		});
		out.states[p.state] = (out.states[p.state] ?? 0) + 1;
		if (p.state === "retired") out.retired.push(p.id);
		else if (!isSettled(p.state)) out.unsettled.push({
			id: p.id,
			state: p.state,
			line: i + 1
		});
	});
	for (const l of links(doc)) {
		const kind = /^[a-z][a-z0-9+.-]*:/i.test(l.target) ? "external" : l.target.startsWith("#") ? "anchor" : "relative";
		const target = l.target.split("#")[0];
		out.links.push({
			...l,
			kind,
			resolves: kind === "relative" ? existsSync(resolve(dirname(file), decodeURIComponent(target))) : null
		});
	}
	return out;
}
//#endregion
//#region src/verdicts/hash.ts
const sha = (data) => createHash("sha256").update(data).digest("hex").slice(0, 12);
const SKIPPED$1 = /* @__PURE__ */ new Set([".git", "node_modules"]);
function filesUnder(dir, prefix = "") {
	return readdirSync(dir, { withFileTypes: true }).filter((e) => !SKIPPED$1.has(e.name)).flatMap((e) => {
		const rel = prefix === "" ? e.name : `${prefix}/${e.name}`;
		return e.isDirectory() ? filesUnder(join(dir, e.name), rel) : [rel];
	});
}
const normalize = (p) => p.replace(/^\.\//, "").replace(/\/+$/, "");
const escapeRegExp = (id) => id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The lines of a statement (`- R7 ...` and the lines indented under it) or of a section (its heading to the next of its level). */
function part(text, id) {
	const lines = text.split(/\r?\n/);
	const statement = new RegExp(`^- ${escapeRegExp(id)}(?=[ (:])`);
	const at = lines.findIndex((l) => statement.test(l));
	if (at >= 0) {
		let end = at + 1;
		while (end < lines.length && (lines[end] === "" || /^\s/.test(lines[end]))) end++;
		while (end > at + 1 && lines[end - 1] === "") end--;
		return lines.slice(at, end).join("\n");
	}
	const heading = new RegExp(`^(#{1,6}) (?:.*#)?${escapeRegExp(id)}\\s*$`);
	const h = lines.findIndex((l) => heading.test(l));
	if (h < 0) return void 0;
	const level = /^#+/.exec(lines[h])[0].length;
	let end = h + 1;
	while (end < lines.length && !new RegExp(`^#{1,${level}} `).test(lines[end])) end++;
	return lines.slice(h, end).join("\n").trimEnd();
}
/** The hash of one input, or `missing`. */
function hashInput(root, input) {
	const hash = input.lastIndexOf("#");
	if (hash > 0 && /^[A-Za-z][\w-]*$/.test(input.slice(hash + 1))) {
		const file = join(root, normalize(input.slice(0, hash)));
		if (!existsSync(file) || statSync(file).isDirectory()) return "missing";
		const found = part(readFileSync(file, "utf8"), input.slice(hash + 1));
		return found === void 0 ? "missing" : sha(found);
	}
	const path = join(root, normalize(input));
	if (!existsSync(path)) return "missing";
	if (!statSync(path).isDirectory()) return sha(readFileSync(path));
	const lines = filesUnder(path).sort().map((f) => `${f}:${sha(readFileSync(join(path, f)))}`);
	return sha(lines.join("\n"));
}
/** The hashes of the inputs now. A part keeps its `#<ID>` after the normalized path. */
function hashInputs(root, inputs) {
	return inputs.map((i) => {
		const at = i.lastIndexOf("#");
		return {
			path: at > 0 && /^[A-Za-z][\w-]*$/.test(i.slice(at + 1)) ? `${normalize(i.slice(0, at))}${i.slice(at)}` : normalize(i),
			hash: hashInput(root, i)
		};
	});
}
/** The text a row records in its `Inputs` cell: `<path>@<hash>` entries separated by `; `. */
function formatInputs(hashes) {
	return hashes.map((h) => `${h.path}@${h.hash}`).join("; ");
}
/** Reads an `Inputs` cell back. An empty cell, `none`, or `-` reads as no hashes. Throws on a malformed entry. */
function parseInputs(cell) {
	const text = cell.trim();
	if (text === "" || text === "none" || text === "-") return [];
	return text.split(";").map((entry) => {
		const e = entry.trim();
		const at = e.lastIndexOf("@");
		const hash = e.slice(at + 1);
		if (at <= 0 || !/^([0-9a-f]{12}|missing)$/.test(hash)) throw new Error(`malformed input hash: ${e}`);
		return {
			path: e.slice(0, at),
			hash
		};
	});
}
function staleness(root, recorded) {
	if (recorded.length === 0) return {
		stale: true,
		unknown: true,
		changed: []
	};
	const changed = recorded.filter((r) => hashInput(root, r.path) !== r.hash).map((r) => r.path);
	return {
		stale: changed.length > 0,
		unknown: false,
		changed
	};
}
//#endregion
//#region src/verdicts/verdicts.ts
const VERDICTS = [
	"strained",
	"flaky",
	"unevaluated",
	"declined",
	"known-issue",
	"known-failing",
	"holds"
];
function isVerdict(value) {
	return VERDICTS.includes(value);
}
const RANK = Object.fromEntries(VERDICTS.map((v, i) => [v, i]));
function rollUp(mapped, thin = false) {
	if (thin) return {
		verdict: "unevaluated",
		untraced: false,
		thin: true
	};
	if (mapped.length === 0) return {
		verdict: "unevaluated",
		untraced: true,
		thin: false
	};
	return {
		verdict: mapped.reduce((worst, v) => RANK[v] < RANK[worst] ? v : worst),
		untraced: false,
		thin: false
	};
}
const PASSING = /* @__PURE__ */ new Set([
	"holds",
	"known-failing",
	"known-issue"
]);
function passesGate(verdict) {
	return PASSING.has(verdict);
}
function gate(verdicts) {
	const blocking = verdicts.filter((v) => !passesGate(v));
	return {
		passes: blocking.length === 0,
		blocking
	};
}
function alreadyFailing(base, changeTouchedInputs) {
	if (base === "none" || base === "unevaluated") return !changeTouchedInputs;
	return base !== "holds" && base !== "flaky";
}
function flakyRerun(results, needed) {
	const passing = results.length >= needed && results.slice(0, needed).every(Boolean);
	const failed = results.some((r) => !r);
	return {
		verdict: passing && !failed ? "passing" : "flaky",
		needed,
		ran: results.length
	};
}
function nextVerdict(standing, run) {
	if (standing === "declined") return {
		verdict: "declined",
		run
	};
	if (standing === "known-issue") return run === "holds" ? {
		verdict: "holds",
		run,
		cleared: "known-issue"
	} : {
		verdict: "known-issue",
		run
	};
	return {
		verdict: run,
		run
	};
}
function decideGate(input) {
	const rows = (input.rows ?? []).map((r) => nextVerdict(r.standing, r.run));
	const decision = { ...gate([...input.verdicts ?? [], ...rows.map((r) => r.verdict)]) };
	if (input.rows !== void 0) decision.rows = rows;
	if (input.scriptPassed === false) {
		decision.passes = false;
		decision.scriptFailed = true;
	}
	return decision;
}
//#endregion
//#region src/verdicts/record.ts
/** The columns of each kind of row, in order (E1, E3, E4). `Inputs` is always last (E5). */
const columns = {
	functional: [
		"Criterion",
		"Case",
		"Verdict",
		"Commit",
		"Date",
		"Judge",
		"Unsettled",
		"Reason",
		"Inputs"
	],
	design: [
		"Criterion",
		"Verdict",
		"Judged",
		"Date",
		"Commit",
		"Reason",
		"Inputs"
	],
	thin: [
		"Criterion",
		"Mark",
		"Found",
		"Date",
		"Commit",
		"Inputs"
	]
};
const MARKS = "## Coverage marks";
/** Splits a table line into its cells, keeping `\|` inside a cell. */
function cells(line) {
	const out = [];
	let cell = "";
	const body = line.trim().replace(/^\|/, "").replace(/\|$/, "");
	for (let i = 0; i < body.length; i++) {
		const c = body[i];
		if (c === "\\" && body[i + 1] === "|") {
			cell += "|";
			i++;
		} else if (c === "|") {
			out.push(cell.trim());
			cell = "";
		} else cell += c;
	}
	out.push(cell.trim());
	return out;
}
/** Reads each table of a record, by its column names (E21). A column the format does not name is an error. */
function parseRecord(text) {
	const lines = text.split(/\r?\n/);
	const parsed = {
		name: /^# Verdicts: (.+?)\s*$/m.exec(text)?.[1],
		verdicts: [],
		marks: [],
		kind: void 0
	};
	let inMarks = false;
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (line.startsWith("## ")) inMarks = line.trim() === MARKS;
		if (!line.startsWith("|") || !(lines[i + 1] ?? "").startsWith("| ---")) continue;
		const header = cells(line);
		const kind = inMarks ? "thin" : header.includes("Case") ? "functional" : "design";
		const known = columns[kind];
		const unknown = header.filter((h) => !known.includes(h));
		if (unknown.length > 0) throw new Error(`the record has a column the format does not name: ${unknown.join(", ")}`);
		const rows = [];
		for (i += 2; i < lines.length && lines[i].startsWith("|"); i++) {
			const values = cells(lines[i]);
			rows.push(Object.fromEntries(header.map((h, at) => [h, values[at] ?? ""])));
		}
		i--;
		if (kind === "thin") parsed.marks = rows;
		else {
			parsed.verdicts = rows;
			parsed.kind = kind;
		}
	}
	return parsed;
}
const cell = (text) => (text ?? "").replace(/\s*\r?\n\s*/g, " ").replace(/\|/g, "\\|");
function table(kind, rows) {
	const cols = columns[kind];
	return [
		`| ${cols.join(" | ")} |`,
		`| ${cols.map(() => "---").join(" | ")} |`,
		...rows.map((row) => `| ${cols.map((c) => cell(row[c])).join(" | ")} |`)
	].join("\n");
}
/** The text of a record (E6, E20). */
function renderRecord(record) {
	const parts = [`# Verdicts: ${record.name}`, table(record.kind, record.verdicts)];
	if (record.marks.length > 0) parts.push(`${MARKS}\n\n${table("thin", record.marks)}`);
	return `${parts.join("\n\n")}\n`;
}
function head(root) {
	return execFileSync("git", [
		"rev-parse",
		"--short",
		"HEAD"
	], {
		cwd: root,
		encoding: "utf8"
	}).trim();
}
function today() {
	const d = /* @__PURE__ */ new Date();
	const two = (n) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}
/** The name in the title of a new record (E24). */
function recordName(file) {
	const base = basename(file);
	return base === "verdicts.md" ? basename(dirname(resolve(file))) : base.replace(/\.verdicts\.md$/, "");
}
function upsert(rows, row) {
	const at = rows.findIndex((r) => r.Criterion === row.Criterion);
	if (at < 0) {
		rows.push(row);
		return "added";
	}
	rows[at] = row;
	return "replaced";
}
/** Writes one row into a record, making the record when it is missing, and returns what was done (UC1 to UC3). */
function writeRow(options) {
	const root = options.root ?? process.cwd();
	const path = join(root, options.file);
	const { kind } = options;
	if (options.criterion === "") throw new Error("the criterion is required");
	const parsed = existsSync(path) ? parseRecord(readFileSync(path, "utf8")) : void 0;
	const recordKind = kind === "functional" ? "functional" : "design";
	if (parsed?.kind !== void 0 && parsed.kind !== recordKind) throw new Error(`${options.file} is a ${parsed.kind} record, and a ${kind} row belongs to a ${recordKind} one`);
	const record = {
		name: parsed?.name ?? recordName(path),
		kind: recordKind,
		verdicts: parsed?.verdicts ?? [],
		marks: parsed?.marks ?? []
	};
	const save = (result) => {
		mkdirSync(dirname(path), { recursive: true });
		writeFileSync(path, renderRecord(record));
		return result;
	};
	if (options.remove) {
		if (kind !== "thin") throw new Error("only a thin mark row is removed");
		const at = record.marks.findIndex((r) => r.Criterion === options.criterion);
		if (at < 0) return {
			file: options.file,
			kind,
			action: "unchanged"
		};
		record.marks.splice(at, 1);
		return save({
			file: options.file,
			kind,
			action: "removed"
		});
	}
	const inputs = options.inputs ?? [];
	if (inputs.length === 0) throw new Error("a row needs at least one input to hash");
	const common = {
		Criterion: options.criterion,
		Date: options.date ?? today(),
		Commit: options.commit ?? head(root),
		Inputs: formatInputs(hashInputs(root, inputs))
	};
	let row;
	let rows;
	if (kind === "thin") {
		if (!options.found) throw new Error("a thin mark needs what the Oracle found");
		row = {
			...common,
			Mark: "thin",
			Found: options.found
		};
		rows = record.marks;
	} else {
		const verdict = options.verdict;
		if (verdict === void 0 || !isVerdict(verdict)) throw new Error(`unknown verdict: ${verdict ?? "(missing)"}`);
		if ((verdict === "known-issue" || verdict === "known-failing") && !options.reason) throw new Error(`a ${verdict} row needs its reason`);
		if (kind === "functional") {
			if (!options.case) throw new Error("a functional row names the test or eval case it records");
			row = {
				...common,
				Case: options.case,
				Verdict: verdict,
				Judge: options.judge ?? "",
				Unsettled: options.unsettled ?? (verdict === "holds" ? "none" : ""),
				Reason: options.reason ?? ""
			};
		} else {
			if (!options.judged) throw new Error("a design row names what it judged");
			row = {
				...common,
				Verdict: verdict,
				Judged: options.judged,
				Reason: options.reason ?? ""
			};
		}
		rows = record.verdicts;
	}
	const action = upsert(rows, row);
	return save({
		file: options.file,
		kind,
		action,
		row
	});
}
//#endregion
//#region src/verdicts/read.ts
function recordAt(root, file) {
	const path = join(root, file);
	if (!existsSync(path)) throw new Error(`no record at ${file}`);
	return parseRecord(readFileSync(path, "utf8"));
}
const rowStaleness = (root, row) => ({
	criterion: row.Criterion ?? "",
	...staleness(root, parseInputs(row.Inputs ?? ""))
});
const COUNCIL_VERDICTS = /* @__PURE__ */ new Set(["declined", "known-issue"]);
/** The part input of the criterion's own statement, `<spec file>#<ID>`, or a whole Markdown file with no part, as an older row hashed. */
const isPart = (path, criterion) => path.endsWith(`#${criterion}`);
const isWholeMarkdown = (path) => path.endsWith(".md") && !path.includes("#");
/** E9 to E12: a Council row stands until its criterion's own statement changes, and no other input is read. */
function councilRowStaleness(root, row, verdict) {
	const criterion = row.Criterion ?? "";
	const recorded = parseInputs(row.Inputs ?? "");
	const parts = recorded.filter((r) => isPart(r.path, criterion));
	const statement = parts.length > 0 ? parts : recorded.filter((r) => isWholeMarkdown(r.path));
	const unknown = statement.length === 0;
	const changed = unknown ? [] : staleness(root, statement).changed;
	const stands = !unknown && changed.length === 0;
	return {
		criterion,
		verdict,
		stale: !stands,
		unknown,
		changed,
		stands,
		next: stands ? "the row stands" : "the row no longer stands: its criterion statement changed, or the row records no statement to compare, so ask the Council again"
	};
}
/** UC1, E1, E9 to E12: whether the verdict row of a criterion still stands, by the hashes it records. */
function verdictRowStaleness(root, file, criterion) {
	const row = recordAt(root, file).verdicts.find((r) => r.Criterion === criterion);
	if (row === void 0) throw new Error(`${file} has no row for ${criterion}`);
	return COUNCIL_VERDICTS.has(row.Verdict ?? "") ? councilRowStaleness(root, row, row.Verdict) : rowStaleness(root, row);
}
/** UC1, E2 to E4: each coverage mark row, whether it stands, and the criteria whose mark still stands, as the Ask names them. */
function markStaleness(root, file) {
	const marks = recordAt(root, file).marks.map((row) => rowStaleness(root, row));
	const thin = marks.filter((m) => !m.stale).map((m) => m.criterion);
	return {
		marks,
		thin,
		ask: thin.length === 0 ? "" : `thin: ${thin.join(", ")}`
	};
}
const SKIPPED = /* @__PURE__ */ new Set([".git", "node_modules"]);
const isRecord = (name) => name === "verdicts.md" || name.endsWith(".verdicts.md");
function recordsUnder(root, path) {
	const full = join(root, path);
	if (!existsSync(full)) throw new Error(`no such path: ${path}`);
	if (!statSync(full).isDirectory()) return [path];
	return readdirSync(full, { withFileTypes: true }).filter((e) => !SKIPPED.has(e.name)).sort((a, b) => a.name.localeCompare(b.name)).flatMap((e) => {
		const rel = join(path, e.name);
		return e.isDirectory() ? recordsUnder(root, rel) : isRecord(e.name) ? [rel] : [];
	});
}
/** UC2, E5 to E8: the rows that read `known-issue`, with the Council's reason, in the records a path names. */
function knownIssues(root, paths) {
	return [...new Set(paths.flatMap((p) => recordsUnder(root, p.replace(/^\.\//, ""))))].flatMap((file) => recordAt(root, file).verdicts.filter((r) => r.Verdict === "known-issue").map((r) => ({
		file,
		criterion: r.Criterion ?? "",
		reason: r.Reason ?? "",
		...r.Case ? { case: r.Case } : {},
		commit: r.Commit ?? "",
		date: r.Date ?? ""
	})));
}
//#endregion
//#region src/develop/save-facts.ts
function mustGit(root, ...args) {
	const out = git(root, ...args);
	if (out === void 0) throw new Error(`git ${args[0]} failed here: not a repository, or no commit yet`);
	return out;
}
/** E2: each changed or untracked path of `git status --porcelain=v1 -z`, with whether it is staged, unstaged, or untracked. */
function uncommittedOf(porcelain) {
	const parts = porcelain.split("\0");
	const out = [];
	for (let i = 0; i < parts.length; i++) {
		const entry = parts[i];
		if (entry.length < 4) continue;
		const [x, y, path] = [
			entry[0],
			entry[1],
			entry.slice(3)
		];
		if (x === "R" || x === "C") i++;
		if (x === "?") out.push({
			path,
			status: "untracked"
		});
		else if (x !== " " && y !== " ") out.push({
			path,
			status: "staged and unstaged"
		});
		else out.push({
			path,
			status: x === " " ? "unstaged" : "staged"
		});
	}
	return out;
}
/** E4: the paths of the checkouts that have `branch` checked out, from `git worktree list --porcelain`, but not `here`. */
function checkedOutElsewhere(porcelain, branch, here) {
	const paths = [];
	for (const block of porcelain.split(/\n\n+/)) {
		const path = /^worktree (.+)$/m.exec(block)?.[1];
		const ref = /^branch (.+)$/m.exec(block)?.[1];
		if (path === void 0 || ref !== `refs/heads/${branch}`) continue;
		if (!samePath(path, here)) paths.push(path);
	}
	return paths;
}
function samePath(a, b) {
	try {
		return realpathSync(a) === realpathSync(b);
	} catch {
		return a === b;
	}
}
const commitOf = (line) => {
	const [hash, ...subject] = line.split("\u001F");
	return {
		hash,
		subject: subject.join("\u001F")
	};
};
/** E6: the folders whose verdict records `known-issues` reads: the design spec's, and each functional spec's the realization cites. */
function recordFolders(root, feature) {
	const folder = `.agents/spec/${feature}`;
	const folders = [folder];
	for (const section of readRealizations(root, [feature]).get(feature) ?? []) for (const edge of section.edges) {
		const target = edge.cite?.target.split("#")[0];
		if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target) || !target.endsWith(".spec.md")) continue;
		const dir = posix.dirname(posix.join(folder, target));
		if (!dir.startsWith("..") && dir !== ".") folders.push(dir);
	}
	return [...new Set(folders)].filter((p) => existsSync(`${root}/${p}`));
}
/** E1 to E8: the facts a save or a resume reads, for `feature` and, for the checkout check, `branch` (default: the checked-out one). */
function saveFacts(root, feature, branch) {
	const current = git(root, "symbolic-ref", "--quiet", "--short", "HEAD")?.trim() || null;
	const head = commitOf(mustGit(root, "log", "-1", "--format=%H%x1f%s").trim());
	const status = uncommittedOf(mustGit(root, "status", "--porcelain=v1", "-z", "--untracked-files=all"));
	const upstream = current === null ? null : git(root, "rev-parse", "--abbrev-ref", `${current}@{upstream}`)?.trim() ?? null;
	const ahead = upstream === null ? [] : mustGit(root, "log", "--format=%H%x1f%s", `${upstream}..HEAD`).split("\n").filter(Boolean).map(commitOf);
	const named = branch ?? current;
	const here = mustGit(root, "rev-parse", "--show-toplevel").trim();
	const elsewhere = named === null ? [] : checkedOutElsewhere(git(root, "worktree", "list", "--porcelain") ?? "", named, here);
	const designSpec = `.agents/spec/${feature}`;
	const hasSpec = existsSync(`${root}/${designSpec}/README.md`);
	const states = ((hasSpec ? facts(`${root}/${designSpec}`) : void 0)?.statements ?? []).filter((s) => s.state !== "retired");
	const paths = hasSpec ? recordFolders(root, feature) : [];
	const issues = paths.length > 0 ? knownIssues(root, paths) : [];
	return {
		feature,
		branch: current,
		head,
		uncommitted: {
			count: status.length,
			files: status
		},
		unpushed: {
			upstream,
			count: ahead.length,
			commits: ahead
		},
		checkedOutElsewhere: {
			branch: named,
			paths: elsewhere
		},
		spec: hasSpec ? `${designSpec}/README.md` : null,
		settled: states.filter((s) => isSettled(s.state)).map(({ id, state }) => ({
			id,
			state
		})),
		unsettled: states.filter((s) => !isSettled(s.state)).map(({ id, state }) => ({
			id,
			state
		})),
		knownIssues: {
			paths,
			count: issues.length,
			knownIssues: issues
		}
	};
}
//#endregion
//#region src/spec/deprecate.ts
const value = (line) => {
	if (line === void 0) return null;
	const v = line.replace(/^[^:]+:\s*/, "").replace(/\s+#.*$/, "").replace(/^["']|["']$/g, "").trim();
	return v === "" ? null : v;
};
function deprecate(file, replacement) {
	if (!existsSync(file)) throw new Error(`no such file: ${file}`);
	if (replacement !== void 0 && !/^[^\s:#]+$/.test(replacement)) throw new Error(`not a feature name: ${replacement}`);
	const text = readFileSync(file, "utf8");
	const eol = text.includes("\r\n") ? "\r\n" : "\n";
	const lines = text.split(/\r?\n/);
	const close = lines[0] === "---" ? lines.indexOf("---", 1) : -1;
	const front = close > 0 ? lines.slice(1, close) : [];
	const find = (key) => front.findIndex((l) => new RegExp(`^${key}:`).test(l));
	const d = find("deprecated");
	const r = find("replaced-by");
	const marked = value(front[d]) === "true";
	const current = value(front[r]);
	const done = (action, replacedBy) => ({
		action,
		file,
		replacedBy,
		previous: action === "replacement-changed" ? current : null
	});
	if (marked && (replacement === void 0 || replacement === current)) return done("unchanged", current);
	const set = (key, v) => {
		const i = find(key);
		if (i >= 0) front[i] = `${key}: ${v}`;
		else front.push(`${key}: ${v}`);
	};
	set("deprecated", "true");
	if (replacement !== void 0) set("replaced-by", replacement);
	const body = close > 0 ? lines.slice(close + 1) : lines;
	writeFileSync(file, [
		"---",
		...front,
		"---",
		...body
	].join(eol));
	return done(marked ? "replacement-changed" : "marked", replacement ?? current);
}
//#endregion
//#region src/spec/ids.ts
/** Every ID a file defines now, retired ones included. */
function idsOf(text) {
	const doc = read(text);
	return definedIds(doc.lines, doc.skip);
}
/** Every ID the file's git history ever defined, in a line added or removed; none when the file has no history. */
function historyIds(file) {
	const abs = resolve(file);
	const log = git(dirname(abs), "log", "-p", "--follow", "--format=", "--", basename(abs));
	if (!log) return [];
	return definedIds(log.split("\n").filter((l) => /^[-+]/.test(l) && !/^(\+\+\+|---) (a\/|b\/|\/dev\/null)/.test(l)).map((l) => l.slice(1)));
}
const top = /^([A-Z]{1,3})(\d+)$/;
const sub = /^([A-Z]{1,3}\d+)\.(\d+)$/;
/** The next free ID for a prefix such as `R`, or `UC1` for the next extension of use case 1. `also` are the family's other files. */
function nextId(file, prefix, also = []) {
	if (!/^[A-Z]{1,3}(\d+)?$/.test(prefix)) throw new Error(`a prefix is capital letters, as R, or an ID, as UC1: ${prefix}`);
	const parent = /^[A-Z]{1,3}\d+$/.test(prefix);
	const best = {
		n: 0,
		from: "file"
	};
	const take = (ids, from) => {
		for (const id of ids) {
			const m = parent ? sub.exec(id) : top.exec(id);
			if (m && m[1] === prefix && Number(m[2]) > best.n) {
				best.n = Number(m[2]);
				best.from = from;
			}
		}
	};
	take(idsOf(readFileSync(file, "utf8")), "file");
	take(historyIds(file), "history");
	for (const other of also) {
		if (!existsSync(other)) throw new Error(`no such file: ${other}`);
		take(idsOf(readFileSync(other, "utf8")), "other");
		take(historyIds(other), "other");
	}
	return {
		id: parent ? `${prefix}.${best.n + 1}` : `${prefix}${best.n + 1}`,
		prefix,
		highest: best.n,
		from: best.from
	};
}
//#endregion
//#region src/spec/repair.ts
const rank = {
	assumed: 0,
	induced: 1,
	tentative: 2
};
const parseSide = (state, date) => {
	if (!isState(state)) throw new Error(`not a state: ${state}`);
	if (date !== void 0 && Number.isNaN(Date.parse(date))) throw new Error(`not a date: ${date}`);
	return date === void 0 ? { state } : {
		state,
		date
	};
};
function repair(a, b, evidence = "none") {
	if (isSettled(a.state) || isSettled(b.state)) return {
		change: "none",
		edge: "E48",
		reason: "a settled statement is in the conflict",
		to: "council"
	};
	if (a.state !== b.state) {
		const low = rank[a.state] < rank[b.state] ? "a" : "b";
		const state = low === "a" ? a.state : b.state;
		return {
			change: low,
			edge: state === "assumed" ? "E49" : "E50",
			reason: `the lowest-ranked is ${state}`,
			recordEvidence: false
		};
	}
	if (a.state === "tentative") {
		if (evidence === "none") return openQuestion();
		if (evidence === "a" || evidence === "b") return {
			change: evidence,
			edge: "E51",
			reason: "the evidence shows it wrong",
			recordEvidence: true
		};
	}
	const edge = a.state === "induced" ? "E74" : "E53";
	if (a.date === void 0 || b.date === void 0) return {
		change: "undecided",
		edge,
		reason: "two statements of one state need both dates to tell which is older"
	};
	const da = Date.parse(a.date);
	const db = Date.parse(b.date);
	if (da === db) return {
		change: "undecided",
		edge,
		reason: "the two statements have the same date, so neither is older"
	};
	return {
		change: da < db ? "a" : "b",
		edge,
		reason: "the older one changes and the newer wins",
		recordEvidence: a.state === "tentative"
	};
}
function openQuestion() {
	return {
		change: "none",
		edge: "E52",
		reason: "tentative statements in conflict with no evidence that either is wrong",
		to: "open-questions"
	};
}
//#endregion
//#region src/spec/validate.ts
const STANDALONE = [
	"What",
	"Non-goals",
	"Key terms",
	"Actors and goals",
	"Use cases",
	"Decision graph",
	"Criteria",
	"Open questions",
	"References"
];
const CHILD = [
	"Use cases",
	"Decision graph",
	"Criteria",
	"Open questions"
];
const PREFIX = [
	["Non-goals", /^N\d+$/],
	["Key terms", /^K\d+$/],
	["Actors and goals", /^A\d+(\.\d+)?$/],
	["Criteria", /^R\d+$/],
	["Open questions", /^Q\d+$/]
];
const DELIVERY = [
	"cli",
	"lib",
	"library",
	"skill",
	"mcp"
];
const check = (id, findings, note) => ({
	id,
	status: findings.length > 0 ? "fail" : "pass",
	findings,
	...note ? { note } : {}
});
const other = (id, status, note, findings = []) => ({
	id,
	status,
	findings,
	note
});
function load(file, kind) {
	const doc = read(readFileSync(file, "utf8"));
	const toParent = links(doc).some((l) => /^\.\.\/(README\.md)?(#.*)?$/.test(l.target) && existsSync(resolve(dirname(file), l.target.split("#")[0])));
	return {
		file,
		dir: dirname(file),
		doc,
		kind: kind ?? (toParent ? "child" : "standalone"),
		sec: (t, l) => section(doc, t, l)
	};
}
/** The README.md of the parent and of each child folder, for the family of a spec (V2). */
function family(s) {
	const root = s.kind === "child" ? dirname(s.dir) : s.dir;
	const files = [join(root, "README.md")];
	for (const e of readdirSync(root, { withFileTypes: true })) if (e.isDirectory() && existsSync(join(root, e.name, "README.md"))) files.push(join(root, e.name, "README.md"));
	return files.filter((f) => existsSync(f)).map((f) => resolve(f) === resolve(s.file) ? s : load(f, f === join(root, "README.md") ? "standalone" : "child"));
}
function useCases(s) {
	const range = s.sec("Use cases");
	if (!range) return [];
	return s.doc.headings.filter((h) => h.level === 3 && h.line > range.from && h.line <= range.to).map((h) => {
		const next = s.doc.headings.find((x) => x.line > h.line && x.level <= 3);
		return {
			heading: h.line,
			id: /^(UC\d+)\b/.exec(h.text)?.[1] ?? "",
			title: h.text,
			end: next ? next.line - 1 : s.doc.lines.length
		};
	});
}
function v1(s) {
	const f = [];
	const h1 = s.doc.headings.filter((h) => h.level === 1);
	if (h1.length !== 1) f.push({ message: `expected one H1 title, found ${h1.length}` });
	const first = h1[0];
	if (first && s.kind === "standalone") {
		const body = s.doc.lines.slice(first.line).find((l) => l.trim() !== "");
		if (body === void 0 || /^(#|[-*|>]|```)/.test(body.trim())) f.push({
			line: first.line,
			message: "no one-sentence outcome follows the title"
		});
	}
	if (first && s.kind === "child" && !links(s.doc).some((l) => /^\.\./.test(l.target))) f.push({
		line: first.line,
		message: "a child's README.md links the parent's terms"
	});
	const want = s.kind === "child" ? CHILD : STANDALONE;
	const got = s.doc.headings.filter((h) => h.level === 2);
	let at = -1;
	for (const h of got) {
		const i = want.findIndex((w) => w.toLowerCase() === h.text.toLowerCase());
		if (i < 0) f.push({
			line: h.line,
			message: `unexpected section: ${h.text}`
		});
		else if (i <= at) f.push({
			line: h.line,
			message: `section out of order: ${h.text}`
		});
		else at = i;
	}
	const optional = ["Decision graph"];
	for (const w of want) if (!optional.includes(w) && !got.some((h) => h.text.toLowerCase() === w.toLowerCase())) f.push({ message: `missing section: ${w}` });
	return check("V1", f, "that the outcome is one sentence is not judged");
}
function v2(s, fam) {
	const f = [];
	for (const [title, pattern] of PREFIX) {
		const range = s.sec(title);
		if (!range) continue;
		for (const it of items(s.doc, range)) {
			const id = leadingId(it.text);
			if (!id || !pattern.test(id)) f.push({
				line: it.line,
				message: `${title}: item does not start with its ID (${pattern.source}): ${it.text.slice(0, 50)}`
			});
		}
	}
	const uc = s.sec("Use cases");
	if (uc) {
		for (const h of s.doc.headings.filter((x) => x.level === 3 && x.line > uc.from && x.line <= uc.to)) if (!/^UC\d+\b/.test(h.text)) f.push({
			line: h.line,
			message: `Use cases: heading does not start with its ID: ${h.text.slice(0, 50)}`
		});
	}
	const dg = s.sec("Decision graph");
	if (dg) {
		for (const e of graph(s.doc, dg).edges) if (!e.id) f.push({
			line: e.line,
			message: `Decision graph: edge has no ID: ${e.label || e.from}`
		});
	}
	const seen = /* @__PURE__ */ new Map();
	for (const m of fam) for (const id of ownIds(m)) {
		const prev = seen.get(id.id);
		if (prev) f.push({
			line: id.line,
			message: `${id.id} labels two items: ${basename(dirname(prev.file))}/${basename(prev.file)}:${prev.line} and ${basename(dirname(id.file))}/${basename(id.file)}:${id.line}`
		});
		else seen.set(id.id, id);
	}
	return check("V2", f.filter((x, i) => f.findIndex((y) => y.message === x.message) === i));
}
/** The IDs a spec labels its items with, once each per item: the items of the sections, the use case headings and their extensions, the edges. */
function ownIds(s) {
	const out = [];
	const add = (id, line) => id && out.push({
		id,
		file: s.file,
		line
	});
	for (const [title] of PREFIX) {
		const r = s.sec(title);
		if (r) for (const it of items(s.doc, r)) add(leadingId(it.text), it.line);
	}
	for (const u of useCases(s)) {
		add(u.id, u.heading);
		for (let i = u.heading; i < u.end; i++) {
			const m = /^\s+[-*+]\s+(UC\d+\.\d+)\b/.exec(s.doc.lines[i]);
			if (m && !s.doc.skip[i]) add(m[1], i + 1);
		}
	}
	const dg = s.sec("Decision graph");
	if (dg) for (const e of graph(s.doc, dg).edges) add(e.id, e.line);
	return out;
}
function v3(s) {
	const log = git(s.dir, "log", "-p", "--follow", "--format=%H", "--", basename(s.file));
	if (log === void 0) return other("V3", "manual", "the spec has no git history to read");
	const now = new Set(definedIds(s.doc.lines, s.doc.skip));
	const f = [];
	for (const commit of log.split(/\n(?=[0-9a-f]{40}\n)/)) {
		const lines = commit.split("\n").slice(1);
		const sign = (c) => definedIds(lines.filter((l) => l.startsWith(c) && !/^(\+\+\+|---) (a\/|b\/|\/dev\/null)/.test(l)).map((l) => l.slice(1)));
		const removed = new Set(sign("-"));
		const added = new Set(sign("+"));
		for (const id of removed) if (!added.has(id) && now.has(id)) f.push({ message: `${id} was removed in ${commit.slice(0, 7)} and labels an item again` });
	}
	return check("V3", [...new Map(f.map((x) => [x.message, x])).values()], "an ID kept through an edit of the same item is not a removal");
}
const LABELS = [
	"Trigger",
	"Entry node",
	"Entry points",
	"Inputs",
	"Success",
	"Extensions"
];
function v4(s) {
	const f = [];
	const dg = s.sec("Decision graph");
	const g = dg ? graph(s.doc, dg) : void 0;
	for (const u of useCases(s)) {
		const m = /^(UC\d+) — (.+) \(([^)]*)\)$/.exec(u.title);
		if (!m) f.push({
			line: u.heading,
			message: `heading is not "### UCn — <title> (<actor IDs>)": ${u.title}`
		});
		else if (!m[3].split(",").every((a) => /^A\d+(\.\d+)?$/.test(a.trim()))) f.push({
			line: u.heading,
			message: `${m[1]}: actor IDs are not A<n> or A<n>.<m>: ${m[3]}`
		});
		const body = s.doc.lines.slice(u.heading, u.end);
		const at = /* @__PURE__ */ new Map();
		body.forEach((l, i) => {
			const b = /^- \*\*([^*:]+):?\*\*:?\s*(.*)$/.exec(l);
			if (b && !s.doc.skip[u.heading + i] && LABELS.includes(b[1])) at.set(b[1], {
				i,
				text: b[2]
			});
		});
		const need = g ? LABELS : LABELS.filter((l) => l !== "Entry node");
		let last = -1;
		for (const l of need) {
			const x = at.get(l);
			if (!x) f.push({
				line: u.heading,
				message: `${u.id}: missing ${l}`
			});
			else if (x.i < last) f.push({
				line: u.heading + x.i + 1,
				message: `${u.id}: ${l} is out of order`
			});
			else last = x.i;
		}
		const entry = at.get("Entry node");
		if (g && entry) {
			if (!([...entry.text.matchAll(/`([^`]+)`/g)].map((t) => t[1]).some((n) => g.nodes.has(n)) || [...g.nodes.values()].some((label) => label !== "" && entry.text.toLowerCase().includes(label.toLowerCase())))) f.push({
				line: u.heading + entry.i + 1,
				message: `${u.id}: Entry node names no node of the Decision graph`
			});
		}
		const ext = at.get("Extensions");
		if (ext) {
			const subs = body.slice(ext.i + 1).filter((l) => /^\s+[-*+]\s/.test(l));
			if (subs.length === 0) {
				if (!/^(extensions:\s*)?none,\s*\S/i.test(ext.text)) f.push({
					line: u.heading + ext.i + 1,
					message: `${u.id}: Extensions is neither UCn.m items nor "none, <why>"`
				});
			} else for (const l of subs) if (!new RegExp(`^\\s+[-*+]\\s+${u.id}\\.\\d+\\b`).test(l) && /^ {1,3}[-*+]\s/.test(l)) f.push({
				line: u.heading + body.indexOf(l) + 1,
				message: `${u.id}: extension does not start with ${u.id}.m`
			});
		}
	}
	return check("V4", f);
}
function citesOf(text) {
	return {
		uc: [...text.matchAll(/\bUC(\d+(?:\.\d+)?|\*)/g)].map((m) => `UC${m[1]}`),
		edges: [...text.matchAll(/\bE\d+\b/g)].map((m) => m[0])
	};
}
function v5(s, fam) {
	const f = [];
	const crit = s.sec("Criteria");
	if (!crit) return check("V5", [{ message: "no Criteria section" }]);
	const known = new Set((s.kind === "child" ? [s] : fam).flatMap((m) => ownIds(m).map((d) => d.id)));
	const dg = s.sec("Decision graph");
	const g = dg ? graph(s.doc, dg) : void 0;
	const edgeIds = new Set(g?.edges.flatMap((e) => e.id ? [e.id] : []));
	for (const it of items(s.doc, crit)) {
		if (!leadingId(it.text)) continue;
		const c = citesOf(it.text);
		if (c.uc.length === 0) f.push({
			line: it.line,
			message: `${leadingId(it.text)} cites no use case`
		});
		for (const u of c.uc) if (u === "UC*") {
			if (s.kind === "child") f.push({
				line: it.line,
				message: `${leadingId(it.text)}: UC* is valid only in a parent`
			});
			else if (![...known].some((k) => k.startsWith("UC"))) f.push({
				line: it.line,
				message: `${leadingId(it.text)}: UC* expands to no use case`
			});
		} else if (!known.has(u)) f.push({
			line: it.line,
			message: `${leadingId(it.text)} cites ${u}, which does not exist`
		});
		if (g) {
			for (const e of c.edges) if (!edgeIds.has(e)) f.push({
				line: it.line,
				message: `${leadingId(it.text)} cites ${e}, which is not in the Decision graph`
			});
		}
	}
	if (g) {
		const cited = new Set((s.kind === "child" ? [s] : fam).flatMap((m) => {
			const r = m.sec("Criteria");
			return r ? items(m.doc, r).flatMap((it) => citesOf(it.text).edges) : [];
		}));
		const outgoing = new Set(g.edges.map((e) => e.from));
		for (const n of new Set(g.edges.map((e) => e.to))) {
			if (outgoing.has(n)) continue;
			if (!g.edges.some((e) => e.to === n && e.id && cited.has(e.id))) f.push({ message: `outcome node ${n} is reached by no edge a criterion cites` });
		}
	}
	return check("V5", f);
}
function v6(s) {
	const f = [];
	s.doc.lines.forEach((l, i) => {
		if (/\b(TBD|TODO)\b|not (yet )?built/i.test(l)) f.push({
			line: i + 1,
			message: l.trim().slice(0, 80)
		});
	});
	return check("V6", f);
}
function v9(s, ready) {
	if (!ready) return other("V9", "na", "applies to a spec presented as ready; pass --ready");
	const f = [];
	const oq = s.sec("Open questions");
	for (const it of oq ? items(s.doc, oq) : []) f.push({
		line: it.line,
		message: `open question: ${it.text.slice(0, 60)}`
	});
	const dg = s.sec("Decision graph");
	if (dg) {
		for (const [id, label] of graph(s.doc, dg).nodes) if (/\bopen\b/i.test(label)) f.push({ message: `node ${id} is marked open` });
	}
	return check("V9", f);
}
function v10(s, since) {
	if (!since) return other("V10", "na", "applies to a review run without the user; pass --review-since <rev>");
	const diff = git(s.dir, "diff", "-U0", since, "--", s.file);
	if (diff === void 0) return other("V10", "manual", `git could not diff the spec against ${since}`);
	const f = diff.split("\n").filter((l) => /^[-+]/.test(l) && !/^(\+\+\+|---) /.test(l)).filter((l) => /^(N|A|UC)\d/.test(l.slice(1).replace(/^[\s|#*`>-]+/, ""))).map((message) => ({ message }));
	return check("V10", f);
}
function v11(s, commit) {
	if (!commit) return other("V11", "na", "applies to a split commit; pass --split <commit>");
	const show = git(s.dir, "show", "-U0", "--format=", commit);
	if (show === void 0) return other("V11", "manual", `git could not show ${commit}`);
	const counts = /* @__PURE__ */ new Map();
	for (const l of show.split("\n")) if (/^[-+][^-+]/.test(l)) counts.set(l.slice(1), (counts.get(l.slice(1)) ?? 0) + 1);
	const f = [...counts].filter(([line, n]) => n === 1 && !/^# /.test(line) && !/\]\(\.\.\/[^)]*\)/.test(line) && !line.startsWith("|")).map(([message]) => ({ message }));
	return check("V11", f, "as the skill's command reads: a line whose text starts with - or + is not listed");
}
function walk(path) {
	if (!existsSync(path)) return [];
	if (!statSync(path).isDirectory()) return [path];
	return readdirSync(path).flatMap((n) => walk(join(path, n)));
}
function v12(s, tests) {
	if (!tests?.length) return other("V12", "na", "applies after Derive tests; pass --tests <file or folder>...");
	const text = tests.flatMap(walk).map((p) => readFileSync(p, "utf8")).join("\n");
	const features = walk(s.dir).filter((p) => p.endsWith(".feature")).map((p) => ({ message: `a .feature file was added: ${p}` }));
	const crit = s.sec("Criteria");
	const missing = (crit ? items(s.doc, crit) : []).flatMap((it) => {
		const id = leadingId(it.text);
		return id && !new RegExp(`\\b${id}\\b`).test(text) ? [{
			line: it.line,
			message: `${id} is named by no test`
		}] : [];
	});
	if (features.length > 0) return check("V12", [...features, ...missing]);
	if (missing.length > 0) return other("V12", "manual", "a criterion of a skill-instruction use case needs no test; judge each", missing);
	return check("V12", []);
}
function v13(s) {
	const names = readdirSync(s.dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
	if (s.kind === "child") names.push(basename(s.dir));
	return check("V13", names.filter((n) => DELIVERY.includes(n.toLowerCase())).map((n) => ({ message: `child folder ${n} is named for a delivery or layer` })), "only the names the skill lists are checked");
}
function v14(s, ready) {
	if (!ready || s.kind === "child") return other("V14", "na", "applies to a standalone or parent spec presented as ready; pass --ready");
	const refs = s.sec("References");
	const body = refs ? s.doc.lines.slice(refs.from, refs.to).filter((_, i) => !s.doc.skip[refs.from + i]) : [];
	const ok = body.some((l) => /^\s*(?:[-*]\s*)?Research: skipped,\s*\S/.test(l)) || body.some((l) => [...l.matchAll(/\[([^\]]*)\]\(([^)\s]+)/g)].some((m) => /research/i.test(`${m[1]} ${m[2]}`)));
	return check("V14", ok ? [] : [{ message: "References has neither a research link nor \"Research: skipped, <reason>\"" }]);
}
function validate$1(path, opts = {}) {
	const file = specFile(path);
	if (!file) throw new Error(`no spec at ${path}`);
	const s = load(file, opts.kind);
	const fam = family(s);
	const checks = [
		v1(s),
		v2(s, fam),
		v3(s),
		v4(s),
		v5(s, fam),
		v6(s),
		other("V7", "manual", "whether a criterion names an implementation or pins an encoding takes judgment"),
		other("V8", "manual", "whether the spec holds design, tasks, a stack choice, or alternatives takes judgment"),
		v9(s, opts.ready),
		v10(s, opts.reviewSince),
		v11(s, opts.split),
		v12(s, opts.tests),
		v13(s),
		v14(s, opts.ready)
	];
	const summary = {
		pass: 0,
		fail: 0,
		manual: 0,
		na: 0
	};
	for (const c of checks) summary[c.status]++;
	return {
		file,
		kind: s.kind,
		checks,
		summary,
		ok: summary.fail === 0
	};
}
//#endregion
//#region src/verdicts/check.ts
function isCheckBase(value) {
	return value === "none" || value === "pass" || value === "fail" || isVerdict(value);
}
function baseVerdict(kind, base) {
	if (base !== "pass" && base !== "fail") return base;
	if (kind === "eval") throw new Error("an eval is not run at the base: give its standing row verdict, or none");
	return base === "pass" ? "holds" : "known-failing";
}
/** E28 to E43: what a check's results make of its criterion. Throws when a failure needs what was not given. */
function checkVerdict(input) {
	const { kind, run } = input;
	if (run === "none" || run === "error") return { verdict: "unevaluated" };
	const reruns = input.reruns ?? [];
	const results = [run === "pass", ...reruns];
	if (results.some(Boolean) && results.some((r) => !r)) return { verdict: "flaky" };
	if (run === "pass") return { verdict: "holds" };
	if (kind === "eval" && reruns.length === 0) throw new Error("a failing eval counts only with a reproducing run: give the rerun results with --rerun");
	if (input.base === void 0) throw new Error("a failing check needs --base: its verdict at the change base");
	const base = baseVerdict(kind, input.base);
	if ((base === "none" || base === "unevaluated") && input.touched === void 0) throw new Error("--touched is needed when the base has no verdict");
	const failing = alreadyFailing(base, input.touched ?? false);
	return {
		verdict: failing ? "known-failing" : "strained",
		alreadyFailing: failing
	};
}
//#endregion
//#region src/verdicts/compare.ts
function verdictsOf(text) {
	const out = /* @__PURE__ */ new Map();
	for (const row of parseRecord(text).verdicts) {
		const criterion = row.Criterion ?? "";
		const verdict = row.Verdict ?? "";
		if (!isVerdict(verdict)) throw new Error(`${criterion} has an unknown verdict: ${verdict === "" ? "(none)" : verdict}`);
		out.set(criterion, verdict);
	}
	return out;
}
function direction(before, after) {
	if (passesGate(before) && !passesGate(after)) return "newly-failing";
	if (after === "holds") return "newly-holding";
	return "other";
}
/** E1 to E4: compares the verdict of each criterion in the record before with the record after. */
function compareRecords(before, after) {
	const b = verdictsOf(before);
	const a = verdictsOf(after);
	const result = {
		same: true,
		unchanged: [],
		changed: [],
		added: [],
		removed: []
	};
	for (const [criterion, was] of b) {
		const now = a.get(criterion);
		if (now === void 0) result.removed.push({
			criterion,
			before: was
		});
		else if (now === was) result.unchanged.push({
			criterion,
			verdict: was
		});
		else result.changed.push({
			criterion,
			before: was,
			after: now,
			direction: direction(was, now)
		});
	}
	for (const [criterion, now] of a) if (!b.has(criterion)) result.added.push({
		criterion,
		after: now
	});
	result.same = result.changed.length + result.added.length + result.removed.length === 0;
	return result;
}
function atRevision(file, rev) {
	try {
		return execFileSync("git", ["show", `${rev}:./${basename(file)}`], {
			cwd: dirname(file),
			encoding: "utf8",
			stdio: [
				"ignore",
				"pipe",
				"pipe"
			],
			maxBuffer: 1 << 26
		});
	} catch {
		throw new Error(`${basename(file)} has no version at ${rev}`);
	}
}
const text = (file) => {
	if (!existsSync(file)) throw new Error(`no record at ${file}`);
	return readFileSync(file, "utf8");
};
/** Two record files, or one record file against its version at a revision (E5). */
function compareFiles(input) {
	if (input.rev !== void 0) {
		text(input.after);
		return compareRecords(atRevision(input.after, input.rev), text(input.after));
	}
	if (input.before === void 0) throw new Error("give the record before, or --before <rev>");
	return compareRecords(text(input.before), text(input.after));
}
//#endregion
//#region src/verdicts/config.ts
const DEFAULTS = { flakyReruns: 5 };
function isKey(key) {
	return Object.hasOwn(DEFAULTS, key);
}
function configPath(where, loc) {
	return join(where === "repo" ? loc.repoRoot : loc.home, ".agents", "cyber-sdd", "config.json");
}
function readFile(path) {
	if (!existsSync(path)) return {};
	try {
		const parsed = JSON.parse(readFileSync(path, "utf8"));
		return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
	} catch {
		return {};
	}
}
function validate(key, raw) {
	if (key === "flakyReruns") {
		const n = typeof raw === "string" && raw.trim() !== "" ? Number(raw) : raw;
		if (typeof n === "number" && Number.isInteger(n) && n >= 1) return {
			ok: true,
			value: n
		};
		return {
			ok: false,
			reason: "flakyReruns must be a whole number of at least 1"
		};
	}
	return {
		ok: false,
		reason: `unknown setting: ${key}`
	};
}
function getConfig(key, loc) {
	for (const where of ["repo", "user"]) {
		const file = readFile(configPath(where, loc));
		if (Object.hasOwn(file, key) && validate(key, file[key]).ok) return {
			value: file[key],
			source: where
		};
	}
	return {
		value: DEFAULTS[key],
		source: "default"
	};
}
function setConfig(key, raw, where, loc) {
	const v = validate(key, raw);
	if (!v.ok) return v;
	const path = configPath(where, loc);
	const next = {
		...readFile(path),
		[key]: v.value
	};
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, `${JSON.stringify(next, null, "	")}\n`);
	return {
		ok: true,
		value: v.value,
		path
	};
}
//#endregion
//#region src/skill-scripts/rules.ts
/** A failure of a rule's own code (a missing file, a bad name) is the caller's usage error. */
function guard(run) {
	try {
		return run();
	} catch (e) {
		throw new UsageError(e instanceof Error ? e.message : String(e));
	}
}
function verdict(v) {
	if (v === void 0 || !isVerdict(v)) throw new UsageError(`unknown verdict: ${v ?? "(missing)"}`);
	return v;
}
function base(v) {
	return v === "none" ? "none" : verdict(v);
}
function location() {
	let repoRoot = process.cwd();
	try {
		repoRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], {
			encoding: "utf8",
			stdio: [
				"ignore",
				"pipe",
				"ignore"
			]
		}).trim();
	} catch {}
	return {
		repoRoot,
		home: homedir()
	};
}
const commands = {
	"roll-up": (args) => {
		const { flags, rest } = parse(args, ["thin"]);
		return rollUp(rest.map(verdict), flags.has("thin"));
	},
	gate: (args) => {
		const { flags, rest } = parse(args);
		const script = flags.has("script") ? one(flags, "script") : void 0;
		if (script !== void 0 && script !== "pass" && script !== "fail") throw new UsageError("--script is pass or fail");
		const rows = (flags.get("row") ?? []).map((r) => {
			const [standing, run, ...more] = r.split(":");
			if (more.length > 0 || run === void 0) throw new UsageError(`--row is <standing>:<run>, got ${r}`);
			return {
				standing: base(standing),
				run: verdict(run)
			};
		});
		return decideGate({
			verdicts: rest.map(verdict),
			rows: flags.has("row") ? rows : void 0,
			scriptPassed: script === void 0 ? void 0 : script === "pass"
		});
	},
	hash: (args) => {
		const { flags } = parse(args);
		const inputs = flags.get("input") ?? [];
		if (inputs.length === 0) throw new UsageError("--input is required at least once");
		return { inputs: formatInputs(hashInputs(process.cwd(), inputs)) };
	},
	stale: (args) => {
		const { flags } = parse(args, ["marks"]);
		if (flags.has("file")) {
			const file = one(flags, "file");
			if (flags.has("marks") === flags.has("criterion")) throw new UsageError("stale --file takes --marks, or --criterion <id>");
			return guard(() => flags.has("marks") ? {
				file,
				...markStaleness(process.cwd(), file)
			} : {
				file,
				...verdictRowStaleness(process.cwd(), file, one(flags, "criterion"))
			});
		}
		const recorded = flags.has("recorded") ? one(flags, "recorded") : "";
		if (recorded === "" && !flags.has("commit") && !flags.has("recorded")) throw new UsageError("--recorded is required: the row's Inputs cell");
		return staleness(process.cwd(), parseInputs(recorded));
	},
	"already-failing": (args) => {
		const { flags } = parse(args);
		const touched = one(flags, "touched");
		if (touched !== "yes" && touched !== "no") throw new UsageError("--touched is yes or no");
		return { alreadyFailing: alreadyFailing(base(one(flags, "base")), touched === "yes") };
	},
	flaky: (args) => {
		const { flags } = parse(args);
		return flakyRerun((flags.get("result") ?? []).map((r) => {
			if (r !== "pass" && r !== "fail") throw new UsageError(`--result is pass or fail, got ${r}`);
			return r === "pass";
		}), Number(getConfig("flakyReruns", location()).value));
	},
	check: (args) => {
		const { flags } = parse(args);
		const kind = one(flags, "kind");
		if (kind !== "test" && kind !== "eval") throw new UsageError("--kind is test or eval");
		const run = one(flags, "run");
		if (![
			"pass",
			"fail",
			"error",
			"none"
		].includes(run)) throw new UsageError("--run is pass, fail, error, or none");
		const reruns = (flags.get("rerun") ?? []).map((r) => {
			if (r !== "pass" && r !== "fail") throw new UsageError(`--rerun is pass or fail, got ${r}`);
			return r === "pass";
		});
		const baseFlag = flags.has("base") ? one(flags, "base") : void 0;
		if (baseFlag !== void 0 && !isCheckBase(baseFlag)) throw new UsageError(`unknown base: ${baseFlag}`);
		const touched = flags.has("touched") ? one(flags, "touched") : void 0;
		if (touched !== void 0 && touched !== "yes" && touched !== "no") throw new UsageError("--touched is yes or no");
		return guard(() => checkVerdict({
			kind,
			run,
			reruns,
			base: baseFlag,
			touched: touched === void 0 ? void 0 : touched === "yes"
		}));
	},
	"known-issues": (args) => {
		if (args.length === 0) throw new UsageError("known-issues takes a record file or a folder, once or more");
		const found = guard(() => knownIssues(process.cwd(), args));
		return {
			count: found.length,
			knownIssues: found
		};
	},
	compare: (args) => {
		const { flags, rest } = parse(args);
		const rev = flags.has("before") ? one(flags, "before") : void 0;
		if (rev !== void 0 && rest.length !== 1) throw new UsageError("compare --before <rev> takes the one record");
		if (rev === void 0 && rest.length !== 2) throw new UsageError("compare takes the record before and after, or a record and --before <rev>");
		const after = rest[rev === void 0 ? 1 : 0];
		return guard(() => compareFiles({
			before: rest[0],
			after,
			rev
		}));
	},
	leftovers: (args) => {
		const { flags, rest } = parse(args);
		const [feature] = rest;
		if (feature === void 0 || rest.length !== 1) throw new UsageError("leftovers takes the deleted feature");
		const kinds = flags.has("in") ? one(flags, "in").split(",") : [...KINDS];
		const unknown = kinds.filter((k) => !KINDS.includes(k));
		if (unknown.length > 0) throw new UsageError(`--in names kinds from ${KINDS.join(", ")}, not ${unknown.join(", ")}`);
		const result = guard(() => findLeftovers(process.cwd(), feature, flags.get("file") ?? [], kinds));
		if (!result.clean) throw new Failed(result);
		return result;
	},
	revisions: (args) => {
		const { flags } = parse(args);
		const feature = flags.has("feature") ? one(flags, "feature") : void 0;
		return guard(() => revisions(process.cwd(), {
			criterion: one(flags, "criterion"),
			check: one(flags, "check"),
			feature
		}));
	},
	changes: (args) => {
		const { flags, rest } = parse(args);
		const [feature] = rest;
		if (feature === void 0 || rest.length !== 1) throw new UsageError("changes takes the feature");
		return guard(() => changes(process.cwd(), feature, flags.has("since") ? one(flags, "since") : void 0));
	},
	"save-facts": (args) => {
		const { flags, rest } = parse(args);
		const [feature] = rest;
		if (feature === void 0 || rest.length !== 1) throw new UsageError("save-facts takes the feature");
		return guard(() => saveFacts(process.cwd(), feature, flags.has("branch") ? one(flags, "branch") : void 0));
	},
	record: (args) => {
		const { flags, rest } = parse(args, ["remove"]);
		const kind = rest[0];
		if (kind !== "functional" && kind !== "design" && kind !== "thin") throw new UsageError("record takes functional, design, or thin");
		const optional = (name) => flags.has(name) ? one(flags, name) : void 0;
		try {
			return writeRow({
				file: one(flags, "file"),
				kind,
				criterion: one(flags, "criterion"),
				verdict: optional("verdict"),
				case: optional("case"),
				judged: optional("judged"),
				judge: optional("judge"),
				unsettled: optional("unsettled"),
				reason: optional("reason"),
				found: optional("found"),
				inputs: flags.get("input"),
				remove: flags.has("remove")
			});
		} catch (e) {
			throw new UsageError(e instanceof Error ? e.message : String(e));
		}
	},
	validate: (args) => {
		const { flags, rest } = parse(args, ["ready"]);
		const path = rest[0];
		if (path === void 0) throw new UsageError("validate takes a spec path");
		const kind = flags.has("kind") ? one(flags, "kind") : void 0;
		if (kind !== void 0 && kind !== "child" && kind !== "standalone") throw new UsageError("--kind is child or standalone");
		const result = guard(() => validate$1(path, {
			kind,
			ready: flags.has("ready"),
			reviewSince: flags.has("review-since") ? one(flags, "review-since") : void 0,
			split: flags.has("split") ? one(flags, "split") : void 0,
			tests: flags.get("tests")
		}));
		if (!result.ok) throw new Failed(result);
		return result;
	},
	lint: (args) => {
		const file = args[0];
		if (file === void 0) throw new UsageError("lint takes a file");
		const result = guard(() => ({
			file,
			...lint(readFileSync(file, "utf8"))
		}));
		if (result.malformed.length > 0) throw new Failed(result);
		return result;
	},
	statement: (args) => {
		const line = args[0];
		if (line === void 0 || !isStatementLine(line)) throw new UsageError("statement takes one statement line, \"- <ID> (<state>) <text>\"");
		const result = parseStatement(line);
		if (!result.ok) throw new Failed(result);
		return result;
	},
	"next-id": (args) => {
		const { flags, rest } = parse(args);
		const [file, prefix] = rest;
		if (file === void 0 || prefix === void 0) throw new UsageError("next-id takes a file and a prefix");
		return guard(() => nextId(file, prefix, flags.get("also")));
	},
	repair: (args) => {
		const { flags } = parse(args);
		const evidence = flags.has("evidence") ? one(flags, "evidence") : "none";
		if (![
			"a",
			"b",
			"both",
			"none"
		].includes(evidence)) throw new UsageError("--evidence is a, b, both, or none");
		const side = (n) => guard(() => parseSide(one(flags, n), flags.has(`${n}-date`) ? one(flags, `${n}-date`) : void 0));
		return repair(side("a"), side("b"), evidence);
	},
	conservative: (args) => {
		const { flags, rest } = parse(args);
		const rev = flags.has("before") ? one(flags, "before") : void 0;
		if (rev !== void 0 && rest.length !== 1) throw new UsageError("conservative --before <rev> takes the one spec path");
		if (rev === void 0 && rest.length !== 2) throw new UsageError("conservative takes the spec before and after, or a spec and --before <rev>");
		const after = rest[rev === void 0 ? 1 : 0];
		return guard(() => conservativeOf({
			before: rest[0],
			after,
			rev
		}));
	},
	deprecate: (args) => {
		const { flags, rest } = parse(args);
		const path = rest[0];
		if (path === void 0) throw new UsageError("deprecate takes the design spec path");
		const file = specFile(path);
		if (!file) throw new UsageError(`no spec at ${path}`);
		return guard(() => deprecate(file, flags.has("replaced-by") ? one(flags, "replaced-by") : void 0));
	},
	facts: (args) => {
		const path = args[0];
		if (path === void 0) throw new UsageError("facts takes a spec path");
		return guard(() => facts(path));
	},
	next: (args) => {
		const { flags } = parse(args);
		return nextVerdict(base(one(flags, "standing")), verdict(one(flags, "run")));
	},
	config: (args) => {
		const { flags, rest } = parse(args, ["user"]);
		const [action, key, value] = rest;
		if (!key || !isKey(key)) throw new UsageError(`unknown setting: ${key ?? "(missing)"}`);
		if (action === "get") return {
			key,
			...getConfig(key, location())
		};
		if (action === "set") {
			if (value === void 0) throw new UsageError("config set needs a value");
			const r = setConfig(key, value, flags.has("user") ? "user" : "repo", location());
			if (!r.ok) throw new UsageError(r.reason);
			return {
				key,
				value: r.value,
				file: r.path
			};
		}
		throw new UsageError("config takes get or set");
	}
};
/** Runs argv against the named subcommands only; any other, excluded or unknown, is a usage error. */
function serve(names, argv) {
	const [cmd, ...args] = argv;
	if (cmd === void 0 || !names.includes(cmd)) throw new UsageError(`unknown subcommand: ${cmd ?? "(none)"}`);
	return commands[cmd](args);
}
//#endregion
//#region src/skill-scripts/rules/spec.ts
main(() => serve([
	"record",
	"hash",
	"stale",
	"validate",
	"lint",
	"statement",
	"next-id",
	"repair",
	"conservative",
	"deprecate",
	"facts"
], process.argv.slice(2)));
//#endregion
export {};
