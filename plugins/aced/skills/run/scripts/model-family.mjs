#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/model-family/model-family.mts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.6.0","entry":"skills/run/scripts/model-family.mjs","commands":{}};
import { pathToFileURL } from "node:url";
// src/model-family/model-family.mts
/** Vendor namespaces (`<vendor>/<model>`) and the family each names. */
const NAMESPACES = {
	anthropic: "anthropic",
	claude: "anthropic",
	openai: "openai",
	google: "google",
	gemini: "google",
	"meta-llama": "meta",
	meta: "meta",
	mistralai: "mistral",
	mistral: "mistral",
	"x-ai": "xai",
	xai: "xai",
	deepseek: "deepseek",
	qwen: "alibaba"
};
/** Product-name patterns for a bare identifier, tested in order. */
const PRODUCTS = [
	[/^(claude|opus|sonnet|haiku|fable)(\b|[-_.\d]|$)/, "anthropic"],
	[/^(gpt|chatgpt|codex)(\b|[-_.\d]|$)/, "openai"],
	[/^o\d+(\b|[-_.]|$)/, "openai"],
	[/^(gemini|gemma)(\b|[-_.\d]|$)/, "google"],
	[/^(llama|meta-llama)(\b|[-_.\d]|$)/, "meta"],
	[/^(mistral|mixtral|codestral|ministral)(\b|[-_.\d]|$)/, "mistral"],
	[/^grok(\b|[-_.\d]|$)/, "xai"],
	[/^deepseek(\b|[-_.\d]|$)/, "deepseek"],
	[/^(qwen|qwq)(\b|[-_.\d]|$)/, "alibaba"]
];
/** The family a model identifier names, or `unknown`. */
function familyOf(model) {
	const id = model.trim().toLowerCase();
	if (id === "" || id === "unknown") return "unknown";
	const tokens = id.split(/[/:]/).flatMap((segment) => [segment, ...segment.split(".")]);
	for (const token of tokens) {
		const vendor = NAMESPACES[token];
		if (vendor) return vendor;
	}
	for (const token of tokens) for (const [pattern, family] of PRODUCTS) if (pattern.test(token)) return family;
	return "unknown";
}
/** One pair's check: identical ids are `same`; otherwise compare families, `unknown` if either is. */
function checkPair(simulating, scoring) {
	const a = simulating.trim().toLowerCase();
	const b = scoring.trim().toLowerCase();
	if (a !== "" && a !== "unknown" && a === b) return "same";
	const fa = familyOf(a);
	const fb = familyOf(b);
	if (fa === "unknown" || fb === "unknown") return "unknown";
	return fa === fb ? "same" : "different";
}
/** The run's check and the warnings to print and record: `same` warns, `unknown` says it cannot tell. */
function checkRun(simulating, scoring) {
	const family_check = checkPair(simulating, scoring);
	const warnings = [];
	if (family_check === "same") {
		const family = familyOf(scoring);
		const named = family === "unknown" ? "the same model" : `family ${family}`;
		warnings.push(`same-family: ${simulating} (simulating) and ${scoring} (scoring) are ${named}; the judge shares the worker's blind spots, so a pass is weaker evidence`);
	} else if (family_check === "unknown") warnings.push(`family-unknown: cannot tell whether one family graded its own work (simulating ${simulating}, scoring ${scoring})`);
	return {
		simulating_model: simulating,
		scoring_model: scoring,
		family_check,
		warnings
	};
}
const USAGE = `usage: model-family.mjs --simulating <model> --scoring <model>

Prints JSON: { simulating_model, scoring_model, family_check: same|different|unknown, warnings }.
Pass "unknown" for a model the run cannot name.`;
function main(argv) {
	if (argv.includes("--help") || argv.length === 0) return {
		code: 0,
		out: USAGE
	};
	const values = {};
	for (let i = 0; i < argv.length; i += 2) {
		const flag = argv[i] ?? "";
		const value = argv[i + 1];
		if (flag !== "--scoring" && flag !== "--simulating" || value === void 0 || flag in values) return {
			code: 2,
			out: `unexpected argument: ${flag}\n${USAGE}`
		};
		values[flag] = value;
	}
	const simulating = values["--simulating"];
	const scoring = values["--scoring"];
	if (simulating === void 0 || scoring === void 0) return {
		code: 2,
		out: `--simulating and --scoring are both required\n${USAGE}`
	};
	return {
		code: 0,
		out: JSON.stringify(checkRun(simulating, scoring), null, 2)
	};
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
	const { code, out } = main(process.argv.slice(2));
	(code === 0 ? process.stdout : process.stderr).write(`${out}\n`);
	process.exit(code);
}
export { checkPair, checkRun, familyOf, main };
