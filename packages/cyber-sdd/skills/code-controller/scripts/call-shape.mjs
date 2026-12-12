#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/code/call-shape.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.4.0","entry":"skills/code-controller/scripts/call-shape.mjs","commands":{}};
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
// src/call-shape/call-shape.ts
const name = String.raw`\`?(?:sdd:)?implement(?:-workflow)?\`?`;
const shape = "(?:Write|Ask|Reconcile)";
/** The forms of a call shape addressed to `implement`. The shapes are capitalized, so "a write of" is prose. */
const forms = [
	new RegExp(String.raw`(?<![\w-])${name}['’]s\s+\`?${shape}\b`),
	new RegExp(String.raw`\`${shape}:[^\`]*\`\s+(?:to|on)\s+${name}(?![\w-])`),
	new RegExp(String.raw`\b(?:[Ss]end|[Ss]ends|[Ss]ent|[Cc]all|[Cc]alls|[Cc]alled|[Aa]sk|[Aa]sks|[Aa]sked)\s+${name}\s+(?:a |an |its |with an? )?\`?${shape}\b`),
	new RegExp(String.raw`\b${shape}:?\`?(?: call)?\s+(?:to|on)\s+${name}(?![\w-])`)
];
/** Statements exempt by ID, in a file path ending: the rule that settles this check names the shape it flags. */
const exempt = [{
	file: ".agents/spec/README.md",
	id: "R223"
}];
const statementStart = /^\s*-\s+(?:\*\*)?([A-Z]+\d+(?:\.\d+)?)(?:\.\*\*)?\s/;
const history = /\bwas:|\(retired\b|\bretired\b.*\bwas\b/;
/** The findings in one file's text: each line that uses `implement` with a call shape, outside history and exemptions. */
function findCallShapes(text, file) {
	const found = [];
	let statement;
	const exemptIds = new Set(exempt.filter((e) => file.replaceAll("\\", "/").endsWith(e.file)).map((e) => e.id));
	const lines = text.split("\n");
	for (const [i, line] of lines.entries()) {
		const start = statementStart.exec(line);
		if (start) statement = {
			id: start[1],
			history: /\(retired\b/.test(line)
		};
		else if (/^\S/.test(line) || line.trim() === "") statement = void 0;
		if (statement?.history || statement && exemptIds.has(statement.id)) continue;
		if (history.test(line)) continue;
		if (forms.some((f) => f.test(line))) found.push({
			file,
			line: i + 1,
			text: line.trim()
		});
	}
	return found;
}
// src/skill-scripts/code/call-shape.ts
const skipped = /* @__PURE__ */ new Set([
	"node_modules",
	"dist",
	"files",
	"accepted"
]);
function markdown(dir) {
	if (!existsSync(dir)) return [];
	return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
		const p = join(dir, e.name);
		if (e.isDirectory()) return skipped.has(e.name) ? [] : markdown(p);
		return e.name.endsWith(".md") && e.name !== "CHANGELOG.md" ? [p] : [];
	});
}
const args = process.argv.slice(2);
const json = args.includes("--json");
const given = args.filter((a) => a !== "--json");
const findings = (given.length > 0 ? given : [
	"skills",
	".agents/spec",
	"src"
]).map((d) => resolve(d)).flatMap(markdown).flatMap((f) => findCallShapes(readFileSync(f, "utf8"), relative(process.cwd(), f)));
if (json) process.stdout.write(`${JSON.stringify(findings, null, 2)}\n`);
else if (findings.length === 0) process.stdout.write("call-shape: no workflow `implement` called with a controller call shape\n");
else for (const f of findings) process.stdout.write(`${f.file}:${f.line}: ${f.text}\n`);
process.exitCode = findings.length === 0 ? 0 : 1;
export {};
