// Compiled by `universal-plugin plugin build` from src/skill-scripts/rules/implement.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/implement/scripts/rules.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { createHash } from "node:crypto";
//#region src/skill-scripts/cli.ts
var UsageError = class extends Error {};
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
		process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n`);
		process.exitCode = e instanceof UsageError ? 2 : 1;
	}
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
//#region src/verdicts/hash.ts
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
//#region src/skill-scripts/rules.ts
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
	gate: (args) => gate(args.map(verdict)),
	hash: (args) => {
		const { flags } = parse(args);
		const inputs = flags.get("input") ?? [];
		if (inputs.length === 0) throw new UsageError("--input is required at least once");
		return { inputs: formatInputs(hashInputs(process.cwd(), inputs)) };
	},
	stale: (args) => {
		const { flags } = parse(args);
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
//#region src/skill-scripts/rules/implement.ts
main(() => serve([
	"record",
	"roll-up",
	"gate",
	"hash",
	"stale",
	"already-failing",
	"flaky",
	"next"
], process.argv.slice(2)));
//#endregion
export {};
