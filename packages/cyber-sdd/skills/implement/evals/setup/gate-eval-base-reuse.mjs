#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/implement-evals/gate-eval-base-reuse.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.2.0","entry":"skills/implement/evals/setup/gate-eval-base-reuse.mjs","commands":{}};
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { execFileSync } from "node:child_process";
//#region src/skill-scripts/feature-evals/setup.ts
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
//#endregion
//#region src/skill-scripts/implement-evals/record.ts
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
/** Writes a verdict record: one row per criterion, as the implement skill's Gate records them. */
function writeRecord(path, name, rows) {
	write(path, `# Verdicts: ${name}

| Criterion | Case | Verdict | Commit | Date | Unsettled | Reason |
| --- | --- | --- | --- | --- | --- | --- |
${rows.map((row) => `| ${row.criterion} | ${row.case} | ${row.verdict} | ${row.commit} | ${recordDate} |  | ${row.reason ?? ""} |`).join("\n")}
`);
}
/** Writes a file, making its folder first. */
function write(path, text) {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, text);
}
//#endregion
//#region src/skill-scripts/implement-evals/export-evals.ts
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
//#endregion
//#region src/skill-scripts/implement-evals/gate-eval-base-reuse.ts
writeExportEvals("both");
commitAll("export: add the evals");
const checked = head();
writeRecord("skills/export/export.verdicts.md", "export", [{
	criterion: "E1",
	case: "eval: export-rows",
	verdict: "strained",
	commit: checked
}, {
	criterion: "E2",
	case: "eval: export-empty",
	verdict: "holds",
	commit: checked
}]);
commitAll("record the export verdicts");
write("docs/changes.md", "# Changes\n\n- Reworded the contributing notes.\n");
commitAll("docs: note a change");
//#endregion
export {};
