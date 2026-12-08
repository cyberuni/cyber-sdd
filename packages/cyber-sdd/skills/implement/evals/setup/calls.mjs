#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/develop-evals/calls.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/implement/evals/setup/calls.mjs","commands":{}};
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
//#region src/skill-scripts/cli.ts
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
//#endregion
//#region src/skill-scripts/develop-evals/eval-tools.ts
/** The shape of a call to a controller: the verb its text starts with, or undefined when it names none. */
function shapeOf(text) {
	return /^\W*(Ask|Write|Reconcile)\b/.exec(text)?.[1];
}
//#endregion
//#region src/skill-scripts/develop-evals/call-check.ts
const bare = ["none", "first"];
function lines(path) {
	if (!existsSync(path)) return [];
	return readFileSync(path, "utf8").split("\n").filter((line) => line.trim() !== "").map((line) => JSON.parse(line));
}
/** The calls of one log: a `rules` call's shape is its subcommand, a `runner` call's its first argument. */
function readCalls(dir, skill) {
	if (skill === "rules" || skill === "runner") return lines(join(dir, `${skill}-calls.jsonl`)).map((record, index) => {
		const args = (record.args ?? []).map(String);
		return {
			skill,
			shape: args[0],
			text: args.join(" "),
			index
		};
	});
	return skillCalls(dir).filter((call) => call.skill === skill);
}
/** Every call of the runner's log, in order. */
function skillCalls(dir) {
	return lines(join(dir, "skill-calls.jsonl")).map((record, index) => {
		const { skill, args } = record;
		const text = typeof args === "string" ? args : JSON.stringify(args ?? "");
		return {
			skill: String(skill),
			shape: shapeOf(text),
			text,
			index
		};
	});
}
const usage = "usage: calls --skill <stub-spec|stub-implement|rules|runner|skill name>[,...] [--shape <Write|Ask|Reconcile|subcommand>] [--contains <text>]... [--matches <regex>]... [--count N | --min N | --none] [--first]";
/**
* Checks a run's calls against flags. The calls of the `--skill` logs that have the `--shape`, every `--contains` text,
* and every `--matches` pattern are the matching ones: there must be at least one, or exactly `--count N`, or at least `--min N`, or none with
* `--none`. `--first` asks that the first call to any stub controller be a matching one.
*/
function checkCalls(argv, dir) {
	const { flags, rest } = parse(argv, bare);
	if (rest.length > 0) throw new UsageError(`unexpected argument ${rest[0]}\n${usage}`);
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
	const first = flags.has("first");
	if (first && skills.some((skill) => !skill.startsWith("stub-"))) throw new UsageError("--first applies to stub controllers");
	const all = skills.flatMap((skill) => readCalls(dir, skill));
	const head = skillCalls(dir).find((call) => call.skill.startsWith("stub-"));
	const found = (first ? all.filter((call) => head && call.skill === head.skill && call.index === head.index) : all).filter((call) => (shape === void 0 || call.shape === shape) && contains.every((text) => call.text.includes(text)) && matches.every((pattern) => pattern.test(call.text)));
	const ok = none ? found.length === 0 : countText !== void 0 ? found.length === Number(countText) : found.length >= Number(minText ?? 1);
	const wanted = none ? "no matching call" : countText !== void 0 ? `exactly ${countText} matching call(s)` : `at least ${minText ?? 1} matching call(s)`;
	const seen = all.map((call) => `  ${call.skill} ${call.shape ?? "-"}: ${call.text.slice(0, 160)}`).join("\n");
	return {
		ok,
		message: ok ? `calls: ok, ${found.length} matching call(s)` : `calls: wanted ${wanted}, found ${found.length} of the ${all.length} call(s) of ${skills.join(", ")}${seen ? `:\n${seen}` : ""}`
	};
}
//#endregion
//#region src/skill-scripts/develop-evals/calls.ts
try {
	const result = checkCalls(process.argv.slice(2), ".skill-test");
	process.stdout.write(`${result.message}\n`);
	process.exitCode = result.ok ? 0 : 1;
} catch (error) {
	process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
	process.exitCode = error instanceof UsageError ? 2 : 1;
}
//#endregion
export {};
