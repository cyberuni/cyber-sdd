#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/rules.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/config-sdd/scripts/rules.mjs","commands":{}};
import { execFileSync } from "node:child_process";
import { homedir } from "node:os";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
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
function isStale(changedFiles, inputs) {
	const norm = (p) => p.replace(/^\.\//, "").replace(/\/+$/, "");
	const roots = inputs.map(norm);
	const touched = changedFiles.map(norm).filter((f) => roots.some((r) => f === r || f.startsWith(`${r}/`)));
	return {
		stale: touched.length > 0,
		touched
	};
}
function alreadyFailing(base, changeTouchedInputs) {
	if (base === "none" || base === "unevaluated") return !changeTouchedInputs;
	return base !== "holds";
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
var UsageError = class extends Error {};
const out = (v) => {
	process.stdout.write(`${JSON.stringify(v)}\n`);
};
function verdict(v) {
	if (v === void 0 || !isVerdict(v)) throw new UsageError(`unknown verdict: ${v ?? "(missing)"}`);
	return v;
}
function base(v) {
	return v === "none" ? "none" : verdict(v);
}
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
function run(argv) {
	const [cmd, ...args] = argv;
	switch (cmd) {
		case "roll-up": {
			const { flags, rest } = parse(args, ["thin"]);
			return rollUp(rest.map(verdict), flags.has("thin"));
		}
		case "gate": return gate(args.map(verdict));
		case "stale": {
			const { flags } = parse(args);
			const commit = one(flags, "commit");
			const inputs = flags.get("input") ?? [];
			if (inputs.length === 0) throw new UsageError("--input is required at least once");
			return isStale(execFileSync("git", [
				"diff",
				"--name-only",
				`${commit}..HEAD`
			], { encoding: "utf8" }).split("\n").filter(Boolean), inputs);
		}
		case "already-failing": {
			const { flags } = parse(args);
			const touched = one(flags, "touched");
			if (touched !== "yes" && touched !== "no") throw new UsageError("--touched is yes or no");
			return { alreadyFailing: alreadyFailing(base(one(flags, "base")), touched === "yes") };
		}
		case "flaky": {
			const { flags } = parse(args);
			return flakyRerun((flags.get("result") ?? []).map((r) => {
				if (r !== "pass" && r !== "fail") throw new UsageError(`--result is pass or fail, got ${r}`);
				return r === "pass";
			}), Number(getConfig("flakyReruns", location()).value));
		}
		case "next": {
			const { flags } = parse(args);
			return nextVerdict(base(one(flags, "standing")), verdict(one(flags, "run")));
		}
		case "config": {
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
		default: throw new UsageError(`unknown subcommand: ${cmd ?? "(none)"}`);
	}
}
try {
	out(run(process.argv.slice(2)));
} catch (e) {
	process.stderr.write(`${e instanceof Error ? e.message : String(e)}\n`);
	process.exitCode = e instanceof UsageError ? 2 : 1;
}
//#endregion
export {};
