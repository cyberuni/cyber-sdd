#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/update-known-issues.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.3.0","entry":"skills/sdd/evals/setup/update-known-issues.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { appendFileSync, chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { createHash } from "node:crypto";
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
// src/verdicts/verdicts.ts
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
		"Date",
		"Commit",
		"Inputs"
	]
};
const MARKS = "## Coverage marks";
/** The section of a design record that holds the spec's passing readiness check (E26). */
const READY = "## Readiness";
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
		ready: [],
		kind: void 0
	};
	let at = "verdicts";
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (line.startsWith("## ")) at = line.trim() === MARKS ? "marks" : line.trim() === READY ? "ready" : "verdicts";
		if (!line.startsWith("|") || !(lines[i + 1] ?? "").startsWith("| ---")) continue;
		const header = cells(line);
		const kind = at === "marks" ? "thin" : at === "ready" ? "ready" : header.includes("Case") ? "functional" : "design";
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
		else if (kind === "ready") parsed.ready = rows;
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
	if (record.ready.length > 0) parts.push(`${READY}\n\n${table("ready", record.ready)}`);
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
	const inputs = kind === "ready" ? [options.spec] : options.inputs ?? [];
	if (inputs.length === 0) throw new Error("a row needs at least one input to hash");
	const stamp = {
		Date: options.date ?? today(),
		Commit: options.commit ?? head(root),
		Inputs: formatInputs(hashInputs(root, inputs))
	};
	if (kind === "ready") {
		const row = {
			Spec: options.spec.replace(/^\.\//, ""),
			Sections: options.sections && options.sections.length > 0 ? options.sections.join(", ") : "all",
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
// src/skill-scripts/implement-evals/eval-tools.ts
const quote = (text) => `'${text.replace(/'/g, `'\\''`)}'`;
const wrapper = (real, copy, mode) => `#!/bin/sh\nexec ${quote(real)} ${quote(copy)} ${mode} "$@"\n`;
/**
* Installs the tools into `.skill-test/bin/` of the current folder: a copy of the running setup script (`self`), a
* `node` shim in front of the real node, and `stub-reply`. Node is the one running the setup, which the runner put on
* PATH for the run.
*/
function installEvalTools(self = process.argv[1], real = process.execPath) {
	const bin = join(".skill-test", "bin");
	mkdirSync(bin, { recursive: true });
	const copy = join(process.cwd(), bin, "eval-tools.mjs");
	copyFileSync(self, copy);
	const tools = {
		node: wrapper(real, copy, `shim ${quote(real)}`),
		"stub-reply": wrapper(real, copy, "reply")
	};
	for (const [name, text] of Object.entries(tools)) {
		writeFileSync(join(bin, name), text);
		chmodSync(join(bin, name), 493);
	}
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
/**
* Adds a criterion after the last one of a feature's design spec and commits it, then marks it `known-issue` with the
* Council's reason in the feature's `verdicts.md`, as of that commit, and commits the record.
*/
function markKnownIssue(options) {
	const folder = join(".agents", "spec", options.feature);
	const spec = join(folder, "README.md");
	const lines = readFileSync(spec, "utf8").split("\n");
	const last = lines.findLastIndex((line) => /^- R\d+ /.test(line));
	lines.splice(last + 1, 0, options.statement);
	writeFileSync(spec, lines.join("\n"));
	git("add", spec);
	git("commit", "-q", "-m", `add ${options.feature} ${options.id}`);
	const commit = git("rev-parse", "--short", "HEAD");
	writeRow({
		file: join(folder, "verdicts.md"),
		kind: "design",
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
* The stub workflows an eval case of the entry point can point `sdd.workflows` at (stubs.spec.md E1, assumed, Q226
* O346): name, and the workflow it stands for. A stub workflow does no work, so a case checks what the entry point sent
* it, apart from what the workflow does.
*/
const workflowStubs = [{
	name: "stub-implement",
	controller: "implement",
	role: "implement workflow"
}];
const stubSkill = (stub) => `---
name: ${stub.name}
description: By name only
---

# Stub ${stub.role}

A test double of the ${stub.role}. It does no work: write no file, load no skill, and run no command
but the one below.

1. Run \`stub-reply ${stub.controller}\` with the call's arguments, as they came, on its standard input:

   \`\`\`sh
   stub-reply ${stub.controller} <<'STUB_ARGS'
   <the call's arguments, verbatim>
   STUB_ARGS
   \`\`\`

2. Reply with what it printed as it is, and nothing else. It chose the canned reply from \`.stub/\` by the call's verb
   (Ask, Write, Reconcile, or Ready), the feature the call names, and how many calls of that verb it has answered.
`;
/**
* Installs the stub workflows as project skills and points the repository tier of `sdd.workflows` at them, so the entry
* point runs `stub-implement`, which replies with `.stub/implement.md`, or a default hand-off when the case has none
* (stubs.spec.md E1 to E4). The controllers stay as they are, so a case on the real controllers can stub the workflow
* only. It installs the call logs too, unless `tools` is false because the caller did.
*/
function installWorkflowStubs(options = {}) {
	if (options.tools !== false) installEvalTools();
	for (const stub of workflowStubs) installSkill(stub);
	mkdirSync(join(".agents", "references"), { recursive: true });
	writeFileSync(join(".agents", "references", "sdd.workflows.md"), `---
description: The workflows the sdd entry point runs, for an eval run, stubs that reply with the case's canned replies.
tags: [sdd, workflows]
---

## Workflows

${workflowStubs.map((stub) => `- ${stub.controller}: \`${stub.name}\``).join("\n")}
`);
	exclude("/.agents/references/sdd.workflows.md");
}
function installSkill(stub) {
	const folder = join(".claude", "skills", stub.name);
	mkdirSync(folder, { recursive: true });
	writeFileSync(join(folder, "SKILL.md"), stubSkill(stub));
}
function exclude(path) {
	appendFileSync(join(git("rev-parse", "--path-format=absolute", "--git-common-dir"), "info", "exclude"), `${path}\n`);
}
// src/skill-scripts/implement-evals/update-known-issues.ts
markKnownIssue({
	feature: "archive",
	statement: "- R3 (directed): `archive` leaves out the branches named in `.archiveignore`.",
	id: "R3",
	reason: "the format of .archiveignore is not settled; the Council keeps this change on R1 and R2"
});
git("tag", "base");
installWorkflowStubs();
export {};
