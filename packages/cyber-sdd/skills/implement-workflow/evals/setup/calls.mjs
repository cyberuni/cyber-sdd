#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/calls.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"entry":"skills/implement-workflow/evals/setup/calls.mjs","commands":{}};
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
// src/skill-scripts/cli.ts
var UsageError = class extends Error {};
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
// src/skill-scripts/implement-evals/call-check.ts
const bare = ["none"];
const known = [
	"skill",
	"shape",
	"contains",
	"matches",
	"count",
	"min",
	"before-skill",
	...bare
];
function lines(path) {
	if (!existsSync(path)) return [];
	return readFileSync(path, "utf8").split("\n").filter((line) => line.trim() !== "").map((line) => JSON.parse(line));
}
/** The calls of one log: a `rules` call's shape is its subcommand, a `runner` call's its first argument. */
function readCalls(dir, skill) {
	if (skill !== "rules" && skill !== "runner") throw new UsageError(`--skill is rules or runner, not ${skill}; a skill call is a skill-called check`);
	return lines(join(dir, `${skill}-calls.jsonl`)).map((record, index) => {
		const args = (record.args ?? []).map(String);
		const before = record.skillCallsBefore;
		return {
			skill,
			shape: args[0],
			text: args.join(" "),
			index,
			...typeof before === "number" ? { skillCallsBefore: before } : {}
		};
	});
}
/** The eval runner's skill calls, in order, each as `<skill> <args>`, from its `skill-calls.jsonl`. */
function readSkillCalls(dir) {
	return lines(join(dir, "skill-calls.jsonl")).map((record) => {
		const { skill, args } = record;
		return `${String(skill ?? "").trim()} ${String(args ?? "")}`;
	});
}
const usage = "usage: calls --skill <rules|runner>[,...] [--shape <subcommand>] [--contains <text>]... [--matches <regex>]... [--count N | --min N | --none] [--before-skill <regex>]";
/**
* Checks a run's calls against flags. The calls of the `--skill` logs that have the `--shape`, every `--contains` text,
* and every `--matches` pattern are the matching ones: there must be at least one, or exactly `--count N`, or at least
* `--min N`, or none with `--none`. With `--before-skill <regex>`, the first matching call must also come before every skill
* call of the eval runner's log whose `<skill> <args>` the pattern matches, as the shim's count of the skill calls logged
* before it shows.
*/
function checkCalls(argv, dir) {
	const { flags, rest } = parse(argv, bare);
	if (rest.length > 0) throw new UsageError(`unexpected argument ${rest[0]}\n${usage}`);
	const unknown = [...flags.keys()].find((name) => !known.includes(name));
	if (unknown !== void 0) throw new UsageError(`unknown flag --${unknown}\n${usage}`);
	const skills = one(flags, "skill").split(",");
	const shape = flags.get("shape")?.[0];
	const contains = flags.get("contains") ?? [];
	const matches = (flags.get("matches") ?? []).map((pattern) => new RegExp(pattern));
	const none = flags.has("none");
	const countText = flags.get("count")?.[0];
	if (none && countText !== void 0) throw new UsageError("--none and --count exclude each other");
	if (countText !== void 0 && !/^\d+$/.test(countText)) throw new UsageError("--count needs a number");
	const minText = flags.get("min")?.[0];
	if (minText !== void 0 && !/^\d+$/.test(minText)) throw new UsageError("--min needs a number");
	if (minText !== void 0 && (none || countText !== void 0)) throw new UsageError("--min excludes --none and --count");
	const beforeText = flags.get("before-skill")?.[0];
	if (beforeText !== void 0 && none) throw new UsageError("--before-skill excludes --none");
	const before = beforeText === void 0 ? void 0 : new RegExp(beforeText);
	const all = skills.flatMap((skill) => readCalls(dir, skill));
	const found = all.filter((call) => (shape === void 0 || call.shape === shape) && contains.every((text) => call.text.includes(text)) && matches.every((pattern) => pattern.test(call.text)));
	const counted = none ? found.length === 0 : countText !== void 0 ? found.length === Number(countText) : found.length >= Number(minText ?? 1);
	const first = [...found].sort((a, b) => (a.skillCallsBefore ?? 0) - (b.skillCallsBefore ?? 0))[0];
	const order = before && first ? orderOf(first, before, readSkillCalls(dir)) : void 0;
	const ok = counted && (order === void 0 || order.ok);
	const wanted = none ? "no matching call" : countText !== void 0 ? `exactly ${countText} matching call(s)` : `at least ${minText ?? 1} matching call(s)`;
	const seen = all.map((call) => `  ${call.skill} ${call.shape ?? "-"}: ${call.text.slice(0, 160)}`).join("\n");
	if (counted && order && !order.ok) return {
		ok,
		message: `calls: ${order.message}`
	};
	return {
		ok,
		message: ok ? `calls: ok, ${found.length} matching call(s)` : `calls: wanted ${wanted}, found ${found.length} of the ${all.length} call(s) of ${skills.join(", ")}${seen ? `:\n${seen}` : ""}`
	};
}
/** Whether `call` came before the first skill call that `pattern` matches, by the count the shim logged with it. */
function orderOf(call, pattern, skillCalls) {
	if (call.skillCallsBefore === void 0) return {
		ok: false,
		message: `the ${call.skill} call "${call.text}" carries no skill-call count to order it by`
	};
	const later = skillCalls.findIndex((text) => pattern.test(text));
	if (later < 0 || later >= call.skillCallsBefore) return {
		ok: true,
		message: ""
	};
	return {
		ok: false,
		message: `skill call ${later + 1} (${skillCalls[later]?.slice(0, 160)}) matches /${pattern.source}/ and came before the first matching ${call.skill} call "${call.text}", made after ${call.skillCallsBefore} skill call(s)`
	};
}
// src/skill-scripts/implement-evals/calls.ts
try {
	const result = checkCalls(process.argv.slice(2), ".skill-test");
	process.stdout.write(`${result.message}\n`);
	process.exitCode = result.ok ? 0 : 1;
} catch (error) {
	process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
	process.exitCode = error instanceof UsageError ? 2 : 1;
}
export {};
