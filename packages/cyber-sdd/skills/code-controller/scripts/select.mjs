#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/code/select.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.5.0","entry":"skills/code-controller/scripts/select.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { dirname, join, posix, resolve } from "node:path";
import { existsSync, readFileSync, readdirSync } from "node:fs";
// src/spec/markdown.ts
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
/** Whether a line is an indented `ail` annotation on its own line (statement.spec.md E14): no item, and part of none. */
const isAnnotationLine = (line) => /^\s+<!--\s*ail(?:\s.*)?-->\s*$/.test(line);
new RegExp(`^\\**\`?(${ID})\`?\\**(?=[\\s:.,;)|]|$)`);
// src/spec/statement.ts
const STATES = [
	"approved",
	"directed",
	"tentative",
	"induced",
	"assumed"
];
/** The labels of a use case's field bullets (E21), which carry a state and an annotation with no `id`. */
const FIELDS = [
	"Trigger",
	"Entry node",
	"Entry points",
	"Inputs",
	"Success",
	"Extensions"
];
/** The keys an annotation may hold (parent R280, E19), in the order they are written. */
const KEYS = [
	"id",
	"sdd.from",
	"sdd.serves",
	"sdd.why"
];
const start = new RegExp(`^(\\s*)[-*+]\\s+(${ID})(?=\\s|$)(.*)$`);
const fieldStart = new RegExp(`^(\\s*)[-*+]\\s+(${FIELDS.join("|")})(?= \\()(.*)$`);
/** A line with a state and no ID that opens with it: `(<state>) <text>`, bare or as a list item (E23). */
const stateStart = new RegExp(`^(\\s*)(?:[-*+]\\s+)?(?=\\((?:${STATES.join("|")})\\)(?:\\s|$))(.*)$`);
/**
* An extension written as `- UC<n>.<m>: <text>`, with a colon where its state belongs. It has no state of its own,
* which R199 requires of every ID line, so it is a statement that fails validation (E6, E31 of migrate).
*/
const extensionStart = /^(\s*)[-*+]\s+(UC\d+\.\d+)(?=:\s)(.*)$/;
/** Whether a line opens a statement: a list item that starts with an ID. */
const isStatementLine = (line) => start.test(line) || extensionStart.test(line);
/** A use case's heading, `### UC<n> (<state>) — <title> (<actor IDs>)`, which is a statement (K1, R199). */
const headingStart = /^(#{1,6})\s+(UC\d+)(?= \()(.*)$/;
/** Whether a line is a use-case heading that carries a state (E24). */
const isHeadingStatement = (line) => headingStart.test(line);
/** Whether a line opens with a state and holds no ID or field label: `(<state>) <text>` (E23). */
const isStateLine = (line) => stateStart.test(line) && !start.test(line) && !fieldStart.test(line);
/** Whether a line opens a use-case field bullet: a field label followed by a parenthesis (E21). */
const isFieldLine = (line) => fieldStart.test(line);
const indentOf = (line) => /^\s*/.exec(line)[0].length;
/**
* The statement that starts at line `i` of a document (E12): the lines it wraps onto, each indented past its bullet,
* joined by a space up to the annotation line, a blank line, a fence, a nested item, or the next statement; and the
* annotation, the line that follows its last line of text when that line is one indented past its bullet.
*/
function statementSpan(doc, i) {
	const line = doc.lines[i];
	const indent = indentOf(line);
	if (isHeadingStatement(line)) {
		const under = doc.lines[i + 1];
		const annotated = under !== void 0 && !doc.skip[i + 1] && /^\s*<!--\s*ail(?:\s.*)?-->\s*$/.test(under);
		return {
			text: line.trimEnd(),
			annotation: annotated ? under.trim() : void 0,
			end: annotated ? i + 2 : i + 1
		};
	}
	if (isStateLine(line) && !/^\s*[-*+]\s/.test(line)) {
		let text = line.trimEnd();
		let j = i + 1;
		for (; j < doc.lines.length; j++) {
			const next = doc.lines[j];
			if (doc.skip[j] || next.trim() === "" || isAnnotationLine(next) || /^(#{1,6}\s|\s*([-*+]|\d+\.)\s|\|)/.test(next)) break;
			text += ` ${next.trim()}`;
		}
		const after = doc.lines[j];
		if (after !== void 0 && !doc.skip[j] && isAnnotationLine(after)) return {
			text,
			annotation: after.trim(),
			end: j + 1
		};
		return {
			text,
			annotation: void 0,
			end: j
		};
	}
	let text = line.trimEnd();
	let j = i + 1;
	for (; j < doc.lines.length; j++) {
		const next = doc.lines[j];
		if (doc.skip[j] || next.trim() === "" || isAnnotationLine(next)) break;
		if (isStatementLine(next) || isFieldLine(next) || /^\s*([-*+]|\d+\.)\s/.test(next)) break;
		if (indentOf(next) <= indent) break;
		text += ` ${next.trim()}`;
	}
	const tail = itemTail(doc, i, indent, /^(\s*[-*+]\s+)/.exec(line)?.[1]?.length ?? indent + 2);
	if (tail !== void 0) return {
		text,
		annotation: doc.lines[tail].trim(),
		end: tail === j ? j + 1 : j
	};
	return {
		text,
		annotation: void 0,
		end: j
	};
}
/** The index of the annotation line that ends the list item at line `i`, or undefined when the item does not end in one. */
function itemTail(doc, i, indent, content) {
	let last = -1;
	for (let k = i + 1; k < doc.lines.length; k++) {
		const l = doc.lines[k];
		if (l.trim() === "") continue;
		if (indentOf(l) <= indent) break;
		last = k;
	}
	if (last < 0 || doc.skip[last]) return void 0;
	const l = doc.lines[last];
	return isAnnotationLine(l) && indentOf(l) === content ? last : void 0;
}
/**
* Reads an annotation line, `<!-- ail <key>: <value>; ... -->` (E14 to E19). `ail` separates keys with `;` and items
* with `,`, so a part with no `<key>: ` is a semicolon inside a value (E18), which `ail` 2.29.0 drops silently.
*/
function readAnnotation(line) {
	const m = /^<!--\s*ail(?:\s+(.*?))?\s*-->$/.exec(line.trim());
	if (!m) return {
		ok: false,
		reason: "bad-annotation",
		message: `not an ail annotation: ${line.trim()}`
	};
	const body = (m[1] ?? "").trim();
	const out = {
		from: [],
		serves: []
	};
	const keys = [];
	if (body === "") return {
		ok: true,
		annotation: out,
		keys
	};
	for (const part of body.split(";")) {
		const kv = /^\s*([A-Za-z][A-Za-z0-9-]*(?:\.[A-Za-z][A-Za-z0-9-]*)*):(?:\s+(.*?))?\s*$/.exec(part);
		if (!kv) return {
			ok: false,
			reason: "semicolon",
			message: `a value holds a semicolon, which ail drops with the whole annotation (cyber-agentkit#737): ${part.trim()}`
		};
		const key = kv[1];
		if (!KEYS.includes(key)) return {
			ok: false,
			reason: "unknown-key",
			message: `${key} is not a key of the annotation; the keys are ${KEYS.join(", ")}`
		};
		if (keys.includes(key)) return {
			ok: false,
			reason: "key-twice",
			message: `${key} appears twice`
		};
		const items = (kv[2] ?? "").split(",").map((s) => s.trim()).filter((s) => s !== "");
		if (items.length === 0) return {
			ok: false,
			reason: "empty-value",
			message: `${key} has no value`
		};
		keys.push(key);
		if (key === "id") out.id = items.join(", ");
		else if (key === "sdd.from") out.from = items;
		else if (key === "sdd.serves") out.serves = items;
		else out.why = items.join(", ");
	}
	return {
		ok: true,
		annotation: out,
		keys
	};
}
/** The end of the parenthesis that opens `rest` at index 1, read past nested parentheses and quotes; -1 when unclosed. */
function closeOf(rest) {
	let depth = 0;
	let quoted = false;
	for (let i = 1; i < rest.length; i++) {
		const c = rest[i];
		if (c === "\"") quoted = !quoted;
		if (quoted) continue;
		if (c === "(") depth++;
		if (c === ")" && --depth === 0) return i;
	}
	return -1;
}
/**
* Parses one statement, or one use-case field bullet (E21), with the annotation line under it. A line that is neither
* throws; ask `isStatementLine` or `isFieldLine` first.
*/
function parseStatement(line, annotation) {
	const s = start.exec(line) ?? extensionStart.exec(line) ?? headingStart.exec(line);
	const f = s ? void 0 : fieldStart.exec(line);
	const b = s || f ? void 0 : stateStart.exec(line);
	if (!s && !f && !b) throw new Error(`not a statement line: ${line}`);
	const heading = headingStart.test(line);
	const id = s ? heading ? s[2] : s[2] : void 0;
	const label = id ?? (f ? f[2] : "the line");
	const rest = b ? ` ${line.slice(line.indexOf("("))}` : (s ?? f)[3];
	const bad = (reason, message) => ({
		ok: false,
		id: label,
		reason,
		message
	});
	if (!rest.startsWith(" (")) return bad("no-state", `${label} has no (<state>) after its ID`);
	const close = closeOf(rest);
	if (close < 0) return bad("unclosed", `${label} opens a parenthesis it never closes`);
	const inside = rest.slice(2, close);
	if (!STATES.includes(inside)) {
		const word = /^[a-z]+/.exec(inside)?.[0] ?? "";
		if (word === "retired") return bad("unknown-state", `${label}: retired is not a state; a statement that no longer holds is removed (R282)`);
		if (STATES.includes(word)) {
			if (inside[word.length] === ",") return bad("old-form", `${label} is in the old form, sources after its state; \`rules.mjs migrate\` rewrites it into the line and its annotation`);
			return bad("bad-separator", `${label}: nothing follows the state ${word} in its parenthesis`);
		}
		return bad("unknown-state", `${label}: ${inside === "" ? "no state" : `"${inside}"`} is not a state`);
	}
	const state = inside;
	const text = rest.slice(close + 1).trim();
	if (text === "") return bad("no-text", `${label} has no text after its state`);
	if (annotation === void 0) return bad("no-annotation", `${label} has no ail annotation line under it`);
	const a = readAnnotation(annotation);
	if (!a.ok) return bad(a.reason, `${label}: ${a.message}`);
	if (heading && !/^—\s/.test(text)) return bad("no-text", `${label} has no title after its state`);
	if (id !== void 0 && (a.keys[0] !== "id" || a.annotation.id !== id)) return bad("bad-id", `${id}: the annotation's first key is id, and it is ${id}`);
	if (id === void 0 && a.keys.includes("id")) return bad("bad-id", `${label} is a field bullet, and its annotation has no id`);
	const { from, serves, why } = a.annotation;
	if (state === "induced" && from.length === 0) return bad("induced-no-source", `${label} is induced and names no source in sdd.from`);
	return {
		ok: true,
		...id !== void 0 ? { id } : f ? { field: label } : { bare: true },
		state,
		text,
		from,
		serves,
		...why !== void 0 ? { why } : {}
	};
}
/** Parses the statement that starts at line `i` of a document, with its wrapped lines and its annotation. */
function parseAt(doc, i) {
	const span = statementSpan(doc, i);
	return parseStatement(span.text, span.annotation);
}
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
const HEAD = /^- (R(\d+)-E\d+) \(/;
const TEXT = new RegExp(`^(${PARTY}) -> (${PARTY}): (.+)$`);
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
	/** The lines that are the annotation of the edge above them. */
	const annotated = /* @__PURE__ */ new Set();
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
		if (isAnnotationLine(line) && annotated.has(i)) continue;
		const h = HEAD.exec(line);
		const next = lines[i + 1];
		const annotation = next !== void 0 && isAnnotationLine(next) ? next.trim() : void 0;
		const parsed = h ? parseStatement(line, annotation) : void 0;
		if (parsed && !parsed.ok) throw new RealizationError(file, n, `${parsed.message}: ${line}`);
		const t = parsed?.ok ? TEXT.exec(parsed.text) : null;
		const rest = t?.[3] ?? "";
		const cite = CITE.exec(rest);
		const integration = INTEGRATION.exec(rest);
		if (!h || !parsed?.ok || !t || !cite && !integration) throw new RealizationError(file, n, `not an edge line "- R<n>-E<m> (<state>) <caller> -> <callee>: [<cite>](<link>). [Tests: <owner> cases|tests \`id\`, ...]" or "... <callee>: integration test \`<file>\` \`<title>\`.", with its annotation under it: ${line}`);
		annotated.add(i + 1);
		if (`R${h[2]}` !== current.criterion) throw new RealizationError(file, n, `edge ${h[1]} sits in the section of ${current.criterion}`);
		if (current.edges.some((e) => e.id === h[1])) throw new RealizationError(file, n, `edge ${h[1]} appears twice`);
		current.edges.push({
			id: h[1],
			state: parsed.state,
			sources: parsed.from,
			caller: party(t[1]),
			callee: party(t[2]),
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
		const m = /^`?([^\s`]+\/[^\s`]+\.\w+)`?(?:\s|$)/.exec(source);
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
// src/realization/trace.ts
const byNumber = (a, b) => Number(a.slice(1)) - Number(b.slice(1));
/**
* E1: the `R<n>` statements under the spec's `## Criteria`, at any depth of its subsections: each is in force, since no
* statement is kept as retired (cyber-sdd#289 Q125 O315). A statement whose state cannot be read is in force.
*/
function criteria(text) {
	const inForce = /* @__PURE__ */ new Map();
	const doc = read(text);
	const range = section(doc, "Criteria", 2);
	if (!range) return { inForce };
	for (let i = range.from; i < range.to; i++) {
		if (doc.skip[i] || !isStatementLine(doc.lines[i])) continue;
		const parsed = parseAt(doc, i);
		const id = parsed.ok ? parsed.id : parsed.id;
		if (!/^R\d+$/.test(id)) continue;
		inForce.set(id, i + 1);
	}
	return { inForce };
}
const ENTRY = /^- ([a-z][a-z0-9-]*)#(R\d+)$/;
/**
* E3: the entries of `## Untraced`, each `- <feature>#R<n>` on its own line, down to the next level-2 heading. Any
* other line, an entry for another key, an entry twice, or the section twice throws a RealizationError.
*/
function parseUntraced(text, feature, file = "realization.md") {
	const entries = [];
	let inside = false;
	let seen = false;
	for (const [i, line] of text.split(/\r?\n/).entries()) {
		const n = i + 1;
		if (line.startsWith("## ")) {
			if (line === "## Untraced") {
				if (seen) throw new RealizationError(file, n, "## Untraced appears twice");
				seen = true;
				inside = true;
			} else inside = false;
			continue;
		}
		if (!inside || line.trim() === "") continue;
		const m = ENTRY.exec(line);
		if (!m) throw new RealizationError(file, n, `a line under ## Untraced is an entry "- ${feature}#R<n>", got: ${line}`);
		if (m[1] !== feature) throw new RealizationError(file, n, `the entry is for ${m[1]}, not ${feature}`);
		const criterion = m[2];
		if (entries.some((e) => e.criterion === criterion)) throw new RealizationError(file, n, `${feature}#${criterion} is listed twice`);
		entries.push({
			criterion,
			line: n
		});
	}
	return entries;
}
/** Checks that each criterion in force of a feature's design spec under `root` is graphed or listed untraced. */
function checkTrace(root, feature) {
	const problems = [];
	let inForce = [];
	let graphed = [];
	let untraced = [];
	const done = () => ({
		feature,
		ok: problems.length === 0,
		inForce,
		graphed,
		untraced,
		problems
	});
	const specRel = posix.join(specDir(feature), "README.md");
	const rel = posix.join(specDir(feature), "realization.md");
	if (!existsSync(join(root, specRel))) {
		problems.push({
			kind: "no-spec",
			message: `${specRel} does not exist`
		});
		return done();
	}
	const text = existsSync(join(root, rel)) ? readFileSync(join(root, rel), "utf8") : "";
	let sections;
	let entries;
	try {
		sections = parseRealization(text, feature, rel);
		entries = parseUntraced(text, feature, rel);
	} catch (e) {
		if (!(e instanceof RealizationError)) throw e;
		problems.push({
			kind: "malformed",
			message: e.message
		});
		return done();
	}
	const spec = criteria(readFileSync(join(root, specRel), "utf8"));
	const why = () => `which ${specRel} does not hold under Criteria`;
	const isGraphed = new Set(sections.filter((s) => s.edges.length > 0).map((s) => s.criterion));
	const isListed = new Set(entries.map((e) => e.criterion));
	for (const s of sections) {
		if (s.edges.length === 0) problems.push({
			kind: "no-edge",
			criterion: s.criterion,
			message: `${rel}:${s.line}: the section ${s.key} holds no edge: a collaboration graph has at least one`
		});
		if (spec.inForce.has(s.criterion)) continue;
		problems.push({
			kind: "not-in-force",
			criterion: s.criterion,
			message: `${rel}:${s.line}: the section ${s.key} names ${s.criterion}, ${why()}`
		});
	}
	for (const e of entries) if (!spec.inForce.has(e.criterion)) problems.push({
		kind: "not-in-force",
		criterion: e.criterion,
		message: `${rel}:${e.line}: the untraced entry names ${e.criterion}, ${why()}`
	});
	else if (isGraphed.has(e.criterion)) problems.push({
		kind: "graphed-and-listed",
		criterion: e.criterion,
		message: `${rel}:${e.line}: ${feature}#${e.criterion} has a collaboration graph and is listed untraced: remove the entry`
	});
	for (const [criterion, line] of spec.inForce) {
		if (isGraphed.has(criterion) || isListed.has(criterion)) continue;
		problems.push({
			kind: "unlisted",
			criterion,
			message: `${specRel}:${line}: ${criterion} is in force, and ${rel} has no collaboration graph for it and does not list it under ## Untraced`
		});
	}
	inForce = [...spec.inForce.keys()].sort(byNumber);
	graphed = [...isGraphed].filter((c) => spec.inForce.has(c)).sort(byNumber);
	untraced = [...isListed].filter((c) => spec.inForce.has(c) && !isGraphed.has(c)).sort(byNumber);
	return done();
}
/**
* E11: the keys of every design spec under `root`: `parent` when `.agents/spec/` holds a README.md or a realization.md,
* then each folder under it that holds either, by name.
*/
function designSpecs(root) {
	const base = join(root, ".agents/spec");
	if (!existsSync(base)) return [];
	const holds = (dir) => existsSync(join(dir, "README.md")) || existsSync(join(dir, "realization.md"));
	const folders = readdirSync(base, { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== "parent" && holds(join(base, e.name))).map((e) => e.name).sort();
	return [...holds(base) ? ["parent"] : [], ...folders];
}
/** Checks every design spec under `root`, each against its own realization; any problem in any of them fails all. */
function checkTraces(root) {
	const traces = designSpecs(root).map((feature) => checkTrace(root, feature));
	return {
		ok: traces.every((t) => t.ok),
		traces
	};
}
/** The readable form of a result, or of every spec's: per spec, one line of counts, then each problem. */
function describeTrace(result) {
	if ("traces" in result) return result.traces.map(describeTrace).join("\n");
	return [`trace ${result.feature}: ${result.inForce.length} criteria in force, ${result.graphed.length} graphed, ${result.untraced.length} untraced`, ...result.problems.map((p) => p.message)].join("\n");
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
		"trace",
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
		if (flags.has("trace")) {
			if (rest.length > 1 || !rest.every((f) => /^[a-z][a-z0-9-]*$/.test(f))) throw new UsageError("--trace takes at most one feature key, such as parent");
			const result = rest.length === 0 ? checkTraces(root) : checkTrace(root, rest[0]);
			if (verbose) process.stderr.write(`${describeTrace(result)}\n`);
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
