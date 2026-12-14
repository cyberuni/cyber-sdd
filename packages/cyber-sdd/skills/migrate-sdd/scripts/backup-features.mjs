#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/migrate-sdd/backup-features.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.4.0","entry":"skills/migrate-sdd/scripts/backup-features.mjs","commands":{}};
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
// src/skill-scripts/migrate-sdd/backup-features.ts
function backupFeatures(args) {
	const cwd = args.cwd ?? process.cwd();
	const source = resolve(cwd, args.source);
	const project = resolve(cwd, args.project);
	if (!existsSync(source) || !statSync(source).isDirectory()) return {
		code: 1,
		stdout: "",
		stderr: `source is not a directory: ${args.source}\n`,
		files: []
	};
	const copied = [];
	for (const file of featureFiles(source).sort()) {
		const from = relative(source, file).split("\\").join("/");
		const dest = join(project, ".agents", "v1-features", from);
		const bytes = readFileSync(file);
		mkdirSync(dirname(dest), { recursive: true });
		writeFileSync(dest, bytes);
		if (!readFileSync(dest).equals(bytes)) return {
			code: 1,
			stdout: "",
			stderr: `copy differs: ${from}\n`,
			files: copied
		};
		copied.push({
			from,
			to: relative(cwd, dest).split("\\").join("/"),
			bytes: bytes.length,
			then: thenLines(bytes.toString("utf8"))
		});
	}
	const stderr = args.verbose ? `backed up ${copied.length} feature file${copied.length === 1 ? "" : "s"}\n` : "";
	return {
		code: 0,
		stdout: `${JSON.stringify({ files: copied })}\n`,
		stderr,
		files: copied
	};
}
function featureFiles(dir) {
	const found = [];
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const path = join(dir, entry.name);
		if (entry.isDirectory()) found.push(...featureFiles(path));
		else if (entry.isFile() && entry.name.endsWith(".feature")) found.push(path);
	}
	return found;
}
function thenLines(text) {
	const lines = [];
	for (const line of text.split(/\r?\n/)) {
		const match = /^\s*Then\s+(.+?)\s*$/.exec(line);
		if (match?.[1]) lines.push(match[1]);
	}
	return lines;
}
function flag(name) {
	const index = process.argv.indexOf(name);
	const value = index >= 0 ? process.argv[index + 1] : void 0;
	if (!value || value.startsWith("--")) return void 0;
	return value;
}
if (process.argv[1] !== void 0 && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const source = flag("--source");
	const project = flag("--project");
	if (!source || !project) {
		process.stderr.write("usage: backup-features.mjs --source <v1-source> --project <project>\n");
		process.exitCode = 1;
	} else {
		const result = backupFeatures({
			source,
			project,
			verbose: process.argv.includes("--verbose")
		});
		process.stdout.write(result.stdout);
		process.stderr.write(result.stderr);
		process.exitCode = result.code;
	}
}
export { backupFeatures };
