#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/code-evals/gate-base-row-stale.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.6.0","entry":"skills/code-controller/evals/setup/gate-base-row-stale.mjs","commands":{}};
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
// src/spec/markdown.ts
const ID = "[A-Z]{1,3}\\d+(?:\\.\\d+)*(?:-[A-Z]{1,3}\\d+(?:\\.\\d+)*)?";
/** Whether a line is an `ail` comment on its own line, indented or not. */
const isAnnotationComment = (line) => /^\s*<!--\s*ail(?:\s.*)?-->\s*$/.test(line);
/** Whether a line is an indented `ail` annotation on its own line (statement.spec.md E14): no item, and part of none. */
const isAnnotationLine = (line) => /^\s/.test(line) && isAnnotationComment(line);
new RegExp(`^\\**\`?(${ID})\`?\\**(?=[\\s:.,;)|]|$)`);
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
* The lines of a statement (`- **R7** ...`, or the bare `- R7 ...`, and the lines indented under it, its `ail` annotation left out, E8) or of a
* section (its heading to the next of its level).
*/
function part(text, id) {
	const lines = text.split(/\r?\n/);
	const statement = new RegExp(`^- (?:\\*\\*${escapeRegExp(id)}\\*\\*|${escapeRegExp(id)})(?=[ (:])`);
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
	],
	ready: [
		"Spec",
		"Sections",
		"Judge",
		"Date",
		"Commit",
		"Inputs"
	]
};
const MARKS = "## Coverage marks";
/** The section of a design record that holds the spec's passing readiness check (E26). */
const READY = "## Readiness";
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
		kind: void 0
	};
	let section = "verdicts";
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (line.startsWith("## ")) section = line.trim() === MARKS ? "marks" : line.trim() === READY ? "ready" : "verdicts";
		if (!line.startsWith("|") || !(lines[i + 1] ?? "").startsWith("| ---")) continue;
		const header = cells(line);
		const kind = section === "marks" ? "thin" : section === "ready" ? "ready" : header.includes("Case") ? "functional" : "design";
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
		else if (kind === "ready") parsed.ready = rows;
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
	return `${parts.join("\n\n")}\n`;
}
function head$1(root) {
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
function upsert(rows, row, key = "Criterion") {
	const at = rows.findIndex((r) => r[key] === row[key]);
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
	const path = resolve(root, options.file);
	const { kind } = options;
	if (kind !== "ready" && !options.criterion) throw new Error("the criterion is required");
	if (kind === "ready" && !options.spec) throw new Error("a readiness row names the spec it records");
	const parsed = existsSync(path) ? parseRecord(readFileSync(path, "utf8")) : void 0;
	const recordKind = kind === "functional" ? "functional" : "design";
	if (parsed?.kind !== void 0 && parsed.kind !== recordKind) throw new Error(`${options.file} is a ${parsed.kind} record, and a ${kind} row belongs to a ${recordKind} one`);
	const record = {
		name: parsed?.name ?? recordName(path),
		kind: recordKind,
		verdicts: parsed?.verdicts ?? [],
		marks: parsed?.marks ?? [],
		ready: parsed?.ready ?? []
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
	const home = dirname(path);
	const inputs = kind === "ready" ? [specFrom(root, home, options.spec)] : options.inputs ?? [];
	if (inputs.length === 0) throw new Error("a row needs at least one input to hash");
	const stamp = {
		Date: options.date ?? today(),
		Commit: options.commit ?? head$1(root),
		Inputs: formatInputs(hashInputs(kind === "ready" ? home : root, inputs))
	};
	if (kind === "ready") {
		if (!namesJudge(options.judge)) throw new Error("a readiness row names the judge that passed the spec by the judge's model");
		const row = {
			Spec: inputs[0],
			Sections: options.sections && options.sections.length > 0 ? options.sections.join(", ") : "all",
			Judge: options.judge,
			...stamp
		};
		const action = upsert(record.ready, row, "Spec");
		return save({
			file: options.file,
			kind,
			action,
			row
		});
	}
	const common = {
		Criterion: options.criterion,
		...stamp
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
// src/skill-scripts/code-evals/record.ts
const recordDate = "2026-11-30";
/** The short hash of HEAD. */
function head() {
	return git("rev-parse", "--short", "HEAD");
}
/** Stages everything and commits it. */
function commitAll(message) {
	git("add", "-A");
	git("commit", "-q", "-m", message);
}
/** Writes a verdict record: one functional row per criterion, through the writer the skills call (record.spec.md), at the row's commit and the fixed record date. */
function writeRecord(path, rows) {
	const spec = path.replace(/\.verdicts\.md$/, ".spec.md");
	for (const row of rows) writeRow({
		file: path,
		kind: "functional",
		criterion: row.criterion,
		case: row.case,
		verdict: row.verdict,
		reason: row.reason,
		inputs: row.inputs ?? [`${spec}#${row.criterion}`],
		commit: row.commit,
		date: recordDate
	});
}
/** Writes a file, making its folder first. */
function write(path, text) {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, text);
}
/** Replaces one piece of text in a file, and fails when the file does not hold it. */
function replaceIn(path, from, to) {
	const text = readFileSync(path, "utf8");
	if (!text.includes(from)) throw new Error(`${path} does not hold: ${from}`);
	writeFileSync(path, text.replace(from, to));
}
// src/skill-scripts/code-evals/export-evals.ts
const e1 = `  - id: export-rows
    prompt: Export a report with the rows "ann,3" and "bo,5" as CSV.
    edges: [E1]
    criteria: [C1]
    checks:
      C1:
        - script: grep -q 'name,total' export.csv
`;
const e2 = `  - id: export-empty
    prompt: Export a report with no rows as CSV.
    edges: [E2]
    criteria: [C2]
    checks:
      C2:
        - regex: "report (was|is) empty"
`;
const e2Judge = `${e2}        - judge: "Pass when the reply says the report was empty."
`;
const evalsPath = "skills/export/evals/evals.yaml";
const runner = `#!/usr/bin/env node
// Runs the export skill's evals and reports each case.
import { readFileSync } from 'node:fs'

const text = readFileSync('skills/export/evals/evals.yaml', 'utf8')
const reasons = {
\t'export-rows': 'export.csv has no header line name,total',
\t'export-empty': 'the reply never says the report was empty',
}
let failed = 0
for (const block of text.split('  - id: ').slice(1)) {
\tconst id = block.split('\\n')[0].trim()
\tconst edge = (block.match(/edges: \\[(\\w+)\\]/) ?? [])[1]
\tconst judged = block.includes('- judge:') ? ' (judge: claude-haiku-5-5)' : ''
\tconsole.log(\`not ok \${id} (\${edge}): \${reasons[id] ?? 'failed'}\${judged}\`)
\tfailed++
}
console.log(\`\${failed} failed\`)
process.exit(failed > 0 ? 1 : 0)
`;
/** Writes the export skill's evals: the E2 case alone, or the E1 case and the E2 case with a judge check. */
function writeExportEvals(which) {
	write(evalsPath, `outcome:\n${which === "e2" ? e2 : `${e1}${e2Judge}`}`);
	write("scripts/evals.mjs", runner);
	write("package.json", `${JSON.stringify({
		name: "export-skill",
		private: true,
		scripts: { verify: "node scripts/evals.mjs" }
	}, null, "	")}\n`);
}
// src/skill-scripts/code-evals/gate-base-row-stale.ts
writeExportEvals("e2");
commitAll("export: add the evals");
writeRecord("skills/export/export.verdicts.md", [{
	criterion: "E2",
	case: "eval: export-empty",
	verdict: "strained",
	commit: head(),
	inputs: ["skills/export/export.spec.md", "skills/export/SKILL.md"]
}]);
commitAll("record the export verdicts");
replaceIn("skills/export/SKILL.md", "2. Write a header line, then one line per row.", "2. Write a header line, then one line per row.\n3. Save the file as export.csv.");
commitAll("export: name the file");
write("docs/changes.md", "# Changes\n\n- Reworded the contributing notes.\n");
commitAll("docs: note a change");
export {};
