// Compiled by `universal-plugin plugin build` from src/skill-scripts/rules/implement.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/implement/scripts/rules.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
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
