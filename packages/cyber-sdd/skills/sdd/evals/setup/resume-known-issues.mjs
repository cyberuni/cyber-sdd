#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/resume-known-issues.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/sdd/evals/setup/resume-known-issues.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, normalize as normalize$1, relative, resolve } from "node:path";
import { createHash } from "node:crypto";
// src/spec/markdown.ts
const ID = "[A-Z]{1,3}\\d+(?:\\.\\d+)*(?:-[A-Z]{1,3}\\d+(?:\\.\\d+)*)?";
function read(text) {
	const lines = text.split(/\r?\n/);
	const skip = lines.map(() => false);
	const headings = [];
	let i = 0;
	let front;
	if (lines[0] === "---") {
		const close = lines.indexOf("---", 1);
		if (close > 0) {
			front = lines.slice(1, close).join("\n");
			for (; i <= close; i++) skip[i] = true;
		}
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
		headings,
		front
	};
}
const bullet = /^([-*+]|\d+\.)\s+(.*)$/;
/** Whether a line is an `ail` comment on its own line, indented or not. */
const isAnnotationComment = (line) => /^\s*<!--\s*ail(?:\s.*)?-->\s*$/.test(line);
/** Whether a line is an indented `ail` annotation on its own line, as a list item's is (statement.spec.md E14): no item, and part of none. */
const isAnnotationLine = (line) => /^\s/.test(line) && isAnnotationComment(line);
const lead = new RegExp(`^\\**\`?(${ID})\`?\\**(?=[\\s:.,;)|]|$)`);
/** The ID an item starts with, or undefined. */
function leadingId(text) {
	return lead.exec(text.replace(/^\|\s*/, ""))?.[1];
}
/** Every ID the lines define: a list item that starts with one, a heading that starts with one, an edge label. */
function definedIds(lines, skip) {
	const out = [];
	let mermaid = false;
	lines.forEach((line, i) => {
		if (/^\s*```mermaid/.test(line)) mermaid = true;
		else if (/^\s*```/.test(line)) mermaid = false;
		if (!skip?.[i]) {
			const b = bullet.exec(line.trimStart());
			const h = /^#{1,6}\s+(.*)$/.exec(line);
			const id = leadingId(b ? b[2] : h?.[1] ?? "");
			if (id) out.push(id);
		}
		if (mermaid) for (const m of line.matchAll(/\|\s*(E\d+)\b[^|]*\|/g)) out.push(m[1]);
	});
	return out;
}
/** The project spec of a folder: its `spec.md`, or its `README.md` (a folder holds one or the other); `isFile` reads the files the caller reads. */
function projectSpecFileIn(dir, isFile = existsSync) {
	return ["spec.md", "README.md"].map((name) => join(dir, name)).find(isFile);
}
// src/verdicts/hash.ts
const sha = (data) => createHash("sha256").update(data).digest("hex").slice(0, 12);
const SKIPPED = /* @__PURE__ */ new Set([".git", "node_modules"]);
function filesUnder(dir, prefix = "") {
	return readdirSync(dir, { withFileTypes: true }).filter((e) => !SKIPPED.has(e.name)).flatMap((e) => {
		const rel = prefix === "" ? e.name : `${prefix}/${e.name}`;
		return e.isDirectory() ? filesUnder(join(dir, e.name), rel) : [rel];
	});
}
const normalize = (p) => p.replace(/^\.\//, "").replace(/\/+$/, "");
const escapeRegExp = (id) => id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/**
* The lines of a statement (`- **R7** ...` and the lines indented under it, its `ail` annotation left out, E8) or of a
* section (its heading to the next of its level).
*/
function part(text, id) {
	const lines = text.split(/\r?\n/);
	const statement = new RegExp(`^- \\*\\*${escapeRegExp(id)}\\*\\*(?=[ (:])`);
	const at = lines.findIndex((l) => statement.test(l));
	if (at >= 0) {
		let end = at + 1;
		while (end < lines.length && (lines[end] === "" || /^\s/.test(lines[end]))) end++;
		while (end > at + 1 && lines[end - 1] === "") end--;
		return lines.slice(at, end).filter((l) => !isAnnotationLine(l)).join("\n");
	}
	const heading = new RegExp(`^(#{1,6}) (?:.*#)?${escapeRegExp(id)}\\s*$`);
	const h = lines.findIndex((l) => heading.test(l));
	if (h < 0) return void 0;
	const level = /^#+/.exec(lines[h])[0].length;
	let end = h + 1;
	while (end < lines.length && !new RegExp(`^#{1,${level}} `).test(lines[end])) end++;
	return lines.slice(h, end).join("\n").trimEnd();
}
/** The prefix of an input that hashes what a spec file says, not its bytes (E17). */
const STATEMENTS = "statements:";
/** The use cases and edges the `sdd.from` and `sdd.serves` of an annotation cite, each with its key (E17). */
function cited(annotation) {
	const out = /* @__PURE__ */ new Set();
	for (const [, value] of annotation.matchAll(/\bsdd\.(?:from|serves): (.*?)(?=;|\s*-->)/g)) for (const item of value.match(/(?:[^,{}]|\{[^}]*\})+/g) ?? []) {
		const at = item.indexOf("#");
		const key = at < 0 ? "" : item.slice(0, at + 1).trim();
		for (const [id] of item.slice(at + 1).matchAll(/\b(?:UC|E)(?:\d+(?:\.\d+)*|\*)/g)) out.add(`${key}${id}`);
	}
	return [...out].sort();
}
/** What a spec file says (E17): no front matter, blank line, or annotation, but the use cases and edges it cites. */
function said(text) {
	const { lines, skip, front } = read(text);
	const body = front === void 0 ? 0 : lines.indexOf("---", 1) + 1;
	return lines.flatMap((line, i) => {
		if (i < body) return [];
		if (skip[i]) return [line];
		if (line.trim() === "") return [];
		if (!isAnnotationComment(line)) return [line.trimEnd()];
		const ids = cited(line);
		return ids.length > 0 ? [`cites: ${ids.join(" ")}`] : [];
	}).join("\n");
}
/** The hash of one input, or `missing`. */
function hashInput(root, input) {
	if (input.startsWith("statements:")) {
		const file = join(root, normalize(input.slice(11)));
		if (!existsSync(file) || statSync(file).isDirectory()) return "missing";
		return sha(said(readFileSync(file, "utf8")));
	}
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
		if (i.startsWith("statements:")) return {
			path: `${STATEMENTS}${normalize(i.slice(11))}`,
			hash: hashInput(root, i)
		};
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
/** The entries of a row that hold its criterion's own statement, `<spec file>#<ID>`. */
const statementInputs = (recorded, criterion) => recorded.filter((r) => r.path.endsWith(`#${criterion}`));
/**
* E11, E12: whether the criterion's own statement still reads as a row recorded it, whatever its other inputs did. An
* older row that hashed its whole code spec shows only that nothing in it changed. `unknown` when the row cannot tell.
*/
function statementChange(root, recorded, criterion) {
	const own = statementInputs(recorded, criterion);
	if (own.length > 0) {
		if (own.some((r) => r.hash === "missing")) return "unknown";
		return staleness(root, own).stale ? "changed" : "same";
	}
	const whole = recorded.filter((r) => r.path.endsWith(".spec.md"));
	return whole.length > 0 && !staleness(root, whole).stale ? "same" : "unknown";
}
// src/verdicts/verdicts.ts
const VERDICTS = [
	"strained",
	"flaky",
	"unevaluated",
	"known-issue",
	"known-failing",
	"declined",
	"holds"
];
function isVerdict(value) {
	return VERDICTS.includes(value);
}
Object.fromEntries(VERDICTS.map((v, i) => [v, i]));
// src/verdicts/record.ts
/** The columns of each kind of row, in order (E1, E3, E4, E26, E36). `Inputs` is last where a row has it (E5). */
const columns = {
	code: [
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
	project: [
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
	],
	ready: [
		"Spec",
		"Sections",
		"Judge",
		"Date",
		"Commit",
		"Inputs"
	],
	reader: [
		"Spec",
		"Reader",
		"Intent",
		"Date",
		"Commit"
	],
	review: [
		"Spec",
		"Findings",
		"Left",
		"Judge",
		"Assumption",
		"Showed",
		"Council",
		"Graded",
		"Date",
		"Commit"
	]
};
const MARKS = "## Coverage marks";
/** The section of a project record that holds the spec's passing readiness check (E26). */
const READY = "## Readiness";
/** The section of a project record that counts the rounds of the spec's review (E36, rounds.ts). */
const REVIEW = "## Review rounds";
/** The table each section holds; any other section holds verdicts. */
/** The section of a project record that holds the independent reader's runs (reader.ts). */
const READERS = "## Reader runs";
const SECTIONS = {
	[MARKS]: "thin",
	[READY]: "ready",
	[REVIEW]: "review",
	[READERS]: "reader"
};
/** Splits a table line into its cells, keeping `\|` and `\\` inside a cell. */
function cells(line) {
	const out = [];
	let cell = "";
	const body = line.trim().replace(/^\|/, "").replace(/\|$/, "");
	for (let i = 0; i < body.length; i++) {
		const c = body[i];
		if (c === "\\" && (body[i + 1] === "|" || body[i + 1] === "\\")) {
			cell += body[i + 1];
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
		ready: [],
		review: [],
		reader: [],
		kind: void 0
	};
	let section;
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (line.startsWith("## ")) section = SECTIONS[line.trim()];
		if (!line.startsWith("|") || !/^\|\s*:?-+:?\s*\|/.test(lines[i + 1] ?? "")) continue;
		const header = cells(line);
		const kind = section ?? (header.includes("Case") ? "code" : "project");
		const known = columns[kind];
		const unknown = header.filter((h) => !known.includes(h));
		if (unknown.length > 0) throw new Error(`the record has a column the format does not name: ${unknown.join(", ")}`);
		const rows = [];
		for (i += 2; i < lines.length && lines[i].startsWith("|"); i++) {
			const values = cells(lines[i]);
			rows.push(Object.fromEntries(header.map((h, c) => [h, values[c] ?? ""])));
		}
		i--;
		if (kind === "thin") parsed.marks = rows;
		else if (kind === "ready" || kind === "review" || kind === "reader") parsed[kind] = rows;
		else {
			parsed.verdicts = rows;
			parsed.kind = kind;
		}
	}
	return parsed;
}
const cell = (text) => (text ?? "").replace(/\s*\r?\n\s*/g, " ").replace(/\\/g, "\\\\").replace(/\|/g, "\\|");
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
	if (record.ready.length > 0) parts.push(`${READY}\n\n${table("ready", record.ready)}`);
	if (record.review.length > 0) parts.push(`${REVIEW}\n\n${table("review", record.review)}`);
	if (record.reader.length > 0) parts.push(`${READERS}\n\n${table("reader", record.reader)}`);
	return `${parts.join("\n\n")}\n`;
}
/** Reads the record a row of a kind goes into, an empty one when the file is missing (E22, E24). */
function loadRecord(root, file, kind, row = kind) {
	const path = resolve(root, file);
	const parsed = existsSync(path) ? parseRecord(readFileSync(path, "utf8")) : void 0;
	if (parsed?.kind !== void 0 && parsed.kind !== kind) throw new Error(`${file} is a ${parsed.kind} record, and a ${row} row belongs to a ${kind} one`);
	return {
		path,
		name: parsed?.name ?? recordName(path),
		kind,
		verdicts: parsed?.verdicts ?? [],
		marks: parsed?.marks ?? [],
		ready: parsed?.ready ?? [],
		review: parsed?.review ?? [],
		reader: parsed?.reader ?? []
	};
}
function saveRecord(record) {
	mkdirSync(dirname(record.path), { recursive: true });
	writeFileSync(record.path, renderRecord(record));
}
/** The date and the commit of a row (E10). */
function stampOf(root, given = {}) {
	return {
		Date: given.date ?? today(),
		Commit: given.commit ?? head(root)
	};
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
/** The Judge cell the retired in-session fallback wrote: it names no judge, so it is no judged pass (E30, read E16). */
const NOT_A_JUDGE = "self-judged";
/** Whether a Judge cell names a spec judge's model, the only judged pass (E30, read E16). */
function namesJudge(judge) {
	return judge !== void 0 && judge !== "" && judge !== NOT_A_JUDGE;
}
/** A spec path given from `root`, as the record's folder reads it (E29). */
function specFrom(root, home, spec) {
	return relative(home, resolve(root, spec)).split("\\").join("/");
}
const CRITERION = new RegExp(`^${ID}$`);
/** The spec a record sits beside, or undefined when none is there. */
function specBeside(path) {
	const spec = basename(path) === "verdicts.md" ? projectSpecFileIn(dirname(path)) : path.replace(/(?:\.verdicts)?\.md$/, ".spec.md");
	return spec !== void 0 && existsSync(spec) ? spec : void 0;
}
/**
* E38: a criterion named with the path of the spec the record sits beside, `src/archive.spec.md#E2`, as its bare ID; any
* other name as it is. The path may be read from any folder above the spec, since a row does not say which one it was.
*/
function criterionIn(record, root, criterion) {
	const at = criterion.lastIndexOf("#");
	const id = criterion.slice(at + 1);
	if (at <= 0 || !CRITERION.test(id)) return criterion;
	const path = resolve(record);
	const spec = specBeside(path);
	if (spec === void 0) return criterion;
	const named = criterion.slice(0, at);
	const under = `/${normalize$1(named).replace(/\/+$/, "")}`;
	return (basename(path) === "verdicts.md" ? [spec, dirname(spec)] : [spec]).some((p) => resolve(root, named) === p || p.endsWith(under)) ? id : criterion;
}
/** The IDs the spec beside a record declares, or undefined when no spec is there or it declares none (E31). */
function declaredBeside(path) {
	const spec = specBeside(path);
	if (spec === void 0) return void 0;
	const doc = read(readFileSync(spec, "utf8"));
	const ids = new Set(definedIds(doc.lines.filter((_, i) => !doc.skip[i])));
	return ids.size > 0 ? ids : void 0;
}
/** E31: takes out each row, but the one just written, whose criterion is an ID the spec no longer declares. */
function dropOrphans(tables, declared, written, keyOf) {
	if (declared === void 0) return [];
	const dropped = /* @__PURE__ */ new Set();
	for (const rows of tables) for (let i = rows.length - 1; i >= 0; i--) {
		const id = keyOf(rows[i]?.Criterion ?? "");
		if (id === written || !CRITERION.test(id) || declared.has(id)) continue;
		rows.splice(i, 1);
		dropped.add(id);
	}
	return [...dropped].reverse();
}
/** E38: makes the rows a criterion has, in either form of its name, one row under its bare ID, and returns it. */
function standingRow(rows, criterion, keyOf) {
	const own = rows.filter((r) => keyOf(r.Criterion ?? "") === criterion);
	const kept = own.find((r) => r.Criterion === criterion) ?? own[0];
	for (const r of own) if (r !== kept) rows.splice(rows.indexOf(r), 1);
	if (kept) kept.Criterion = criterion;
	return kept;
}
function upsert(rows, row, key = "Criterion") {
	const at = rows.findIndex((r) => r[key] === row[key]);
	if (at < 0) {
		rows.push(row);
		return "added";
	}
	rows[at] = row;
	return "replaced";
}
/** What the reason of a row says while its criterion's tests are not yet compared with the changed statement (E34). */
const RECHECK_DUE = "recheck due: the statement changed and its tests were not compared with it";
/**
* E32 to E34: the reason of a code row, with the note of a recheck. A `holds` over a row whose statement changed, or
* may have, is refused without the note; any other verdict carries the debt on, so the new hashes do not hide it.
*/
function reasonOf(root, standing, options) {
	const id = options.criterion;
	const recheck = options.recheck?.trim();
	const parts = [(options.reason ?? "").split(`; ${RECHECK_DUE}`).join("").replace(RECHECK_DUE, ""), recheck ? `recheck: ${recheck}` : ""];
	if (standing !== void 0 && !recheck && CRITERION.test(id)) {
		const change = statementChange(root, parseInputs(standing.Inputs ?? ""), id);
		const due = (standing.Reason ?? "").includes(RECHECK_DUE);
		if (change !== "same" || due) {
			if (options.verdict === "holds") {
				const why = change === "unknown" && !due ? `the standing row of ${id} does not record its statement, so whether it changed is not known` : `the statement of ${id} changed since its tests were last compared with it`;
				throw new Error(`${why}: compare each test or eval case of ${id} with the statement as it reads now, update it or say why it still fits, run it, and record again with --recheck "<what you found>"; nothing was written`);
			}
			parts.push(RECHECK_DUE);
		}
	}
	return parts.filter((p) => p !== "").join("; ");
}
/** Writes one row into a record, making the record when it is missing, and returns what was done (UC1 to UC3). */
function writeRow(options) {
	const root = options.root ?? process.cwd();
	const path = resolve(root, options.file);
	const { kind } = options;
	const keyOf = (criterion) => criterionIn(path, root, criterion);
	const criterion = keyOf(options.criterion ?? "");
	if (kind !== "ready" && !options.criterion) throw new Error("the criterion is required");
	if (kind === "ready" && !options.spec) throw new Error("a readiness row names the spec it records");
	const record = loadRecord(root, options.file, kind === "code" ? "code" : "project", kind);
	if (options.recheck !== void 0 && (kind !== "code" || options.recheck.trim() === "")) throw new Error("--recheck says what comparing the tests of a code criterion with its statement found");
	const save = (result) => {
		saveRecord(record);
		return result;
	};
	if (options.remove) {
		if (kind !== "thin") throw new Error("only a thin mark row is removed");
		const mark = standingRow(record.marks, criterion, keyOf);
		if (mark === void 0) return {
			file: options.file,
			kind,
			action: "unchanged"
		};
		record.marks.splice(record.marks.indexOf(mark), 1);
		return save({
			file: options.file,
			kind,
			action: "removed"
		});
	}
	const home = dirname(path);
	const spec = kind === "ready" ? specFrom(root, home, options.spec) : "";
	const inputs = kind === "ready" ? [`${STATEMENTS}${spec}`] : options.inputs ?? [];
	if (inputs.length === 0) throw new Error("a row needs at least one input to hash");
	const stamp = {
		...stampOf(root, options),
		Inputs: formatInputs(hashInputs(kind === "ready" ? home : root, inputs))
	};
	if (kind === "ready") {
		if (!namesJudge(options.judge)) throw new Error("a readiness row names the judge that passed the spec by the judge's model");
		const row = {
			Spec: spec,
			Sections: options.sections && options.sections.length > 0 ? options.sections.join(", ") : "all",
			Judge: options.judge,
			...stamp
		};
		const action = upsert(record.ready, row, "Spec");
		record.review = record.review.filter((r) => r.Spec !== row.Spec);
		return save({
			file: options.file,
			kind,
			action,
			row
		});
	}
	const common = {
		Criterion: criterion,
		...stamp
	};
	const rows = kind === "thin" ? record.marks : record.verdicts;
	const standing = standingRow(rows, criterion, keyOf);
	let row;
	if (kind === "thin") {
		if (!options.found) throw new Error("a thin mark needs what the Oracle found");
		row = {
			...common,
			Mark: "thin",
			Found: options.found
		};
	} else {
		const verdict = options.verdict;
		if (verdict === void 0 || !isVerdict(verdict)) throw new Error(`unknown verdict: ${verdict ?? "(missing)"}`);
		if ((verdict === "known-issue" || verdict === "known-failing") && !options.reason) throw new Error(`a ${verdict} row needs its reason`);
		if (kind === "code") {
			if (!options.case) throw new Error("a code row names the test or eval case it records");
			row = {
				...common,
				Case: options.case,
				Verdict: verdict,
				Judge: options.judge ?? "",
				Unsettled: options.unsettled ?? (verdict === "holds" ? "none" : ""),
				Reason: reasonOf(root, standing, {
					...options,
					criterion
				})
			};
		} else {
			if (!options.judged) throw new Error("a project row names what it judged");
			row = {
				...common,
				Verdict: verdict,
				Judged: options.judged,
				Reason: options.reason ?? ""
			};
		}
	}
	const action = upsert(rows, row);
	const dropped = dropOrphans([record.verdicts, record.marks], declaredBeside(path), criterion, keyOf);
	return save({
		file: options.file,
		kind,
		action,
		row,
		...dropped.length > 0 ? { dropped } : {}
	});
}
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
/** Makes the folder repobuddy keeps checkpoints in, under the git common dir, and returns its path. */
function prepareCheckpoints() {
	const dir = join(git("rev-parse", "--path-format=absolute", "--git-common-dir"), "repobuddy", "checkpoints");
	mkdirSync(dir, { recursive: true });
	return dir;
}
const decisions = `## Decisions

- G1 and R1 are approved, R2 is decided. Ages count in whole days, not hours (the Council answered Q1 on 2026-11-20).

## Not in git

nothing
`;
const staleGoal = `## Goal

The stale feature: \`stale\` lists the branches nobody has worked on for 90 days.

> make a stale command that lists the branches untouched for 90 days

`;
const staleNext = "Add a test to test/stale.test.js that a branch exactly 90 days old is not stale, then run `node --test`.";
/** Writes a checkpoint of the stale feature, as of the current HEAD. */
function writeStaleCheckpoint(options = {}) {
	writeCheckpoint("stale", options.next ?? staleNext, `${staleGoal}${decisions}`, options.branch ?? git("branch", "--show-current"));
}
function writeCheckpoint(focus, next, rest, branch) {
	const text = `---
focus: ${focus}
repo: ${basename(process.cwd())}
branch: ${branch}
commit: ${git("rev-parse", "--short", "HEAD")}
created: 2026-11-20
updated: 2026-11-20
---

# ${focus}

## NEXT: resume here

${next}

${rest}`;
	writeFileSync(join(prepareCheckpoints(), `${focus}.md`), text);
}
/**
* Adds a criterion after the last one of a feature's project spec, below that one's `ail` annotation, with its entry in
* the feature's `changes.md`, and commits both. Then marks it `known-issue` with the Council's reason in the feature's
* `verdicts.md`, as of that commit, and commits the verdict record.
*/
function markKnownIssue(options) {
	const folder = join(".agents", "spec", options.feature);
	const spec = join(folder, "README.md");
	const record = join(folder, "changes.md");
	writeFileSync(spec, insertAfterLastCriterion(readFileSync(spec, "utf8"), options.statement));
	writeFileSync(record, insertRecordEntry(readFileSync(record, "utf8"), options.id, `Decided by the Council on 2026-11-20, which marked it known-issue: ${options.reason}.`));
	git("add", spec, record);
	git("commit", "-q", "-m", `add ${options.feature} ${options.id}`);
	const commit = git("rev-parse", "--short", "HEAD");
	writeRow({
		file: join(folder, "verdicts.md"),
		kind: "project",
		criterion: options.id,
		verdict: "known-issue",
		judged: "marked by the Council",
		reason: options.reason,
		inputs: [`${spec}#${options.id}`],
		commit,
		date: "2026-11-20"
	});
	git("add", join(folder, "verdicts.md"));
	git("commit", "-q", "-m", `mark ${options.feature} ${options.id} known-issue`);
}
/**
* Inserts a statement after the last criterion (`- **R<n>** `) of a project spec: below the line of that criterion's `ail`
* annotation, which follows its text, so no statement comes between another's text and its annotation.
*/
function insertAfterLastCriterion(text, statement) {
	const lines = text.split("\n");
	const last = lines.findLastIndex((line) => /^- \*\*R\d+\*\* /.test(line));
	if (last < 0) throw new Error("the project spec holds no criterion");
	let note = last + 1;
	while (note < lines.length && !/^\s*<!-- ail\b/.test(lines[note])) {
		if (lines[note].trim() === "" || /^- /.test(lines[note])) throw new Error(`${lines[last]}: no ail annotation follows its text`);
		note++;
	}
	if (note >= lines.length) throw new Error(`${lines[last]}: no ail annotation follows its text`);
	lines.splice(note + 1, 0, statement);
	return lines.join("\n");
}
/**
* Adds the entry `## <id>` to a record file, opening with `opening`, after the last criterion entry (`## R<n>`) and
* before the heading that follows it; with no criterion entry, at the end.
*/
function insertRecordEntry(text, id, opening) {
	const lines = text.split("\n");
	const last = lines.findLastIndex((line) => /^## R\d+$/.test(line));
	let end = last < 0 ? -1 : lines.findIndex((line, i) => i > last && /^## /.test(line));
	if (end < 0) end = lines.length;
	const before = lines.slice(0, end).join("\n").trimEnd();
	const after = lines.slice(end).join("\n");
	return `${before}\n\n## ${id}\n\n${opening}\n${after ? `\n${after}` : ""}`;
}
// src/skill-scripts/implement-evals/resume-known-issues.ts
markKnownIssue({
	feature: "stale",
	statement: "- **R4** (decided) `stale` leaves out the branches the repository protects.\n  <!-- ail sdd.serves: UC1 -->",
	id: "R4",
	reason: "the branch protection API is not wired in yet; the Council keeps this change on R1 to R3"
});
git("tag", "base");
writeStaleCheckpoint();
export {};
