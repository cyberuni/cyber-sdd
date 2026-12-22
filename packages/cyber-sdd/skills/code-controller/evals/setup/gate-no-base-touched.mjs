#!/usr/bin/env node
// Compiled by `universal-plugin plugin build` from src/skill-scripts/code-evals/gate-no-base-touched.ts. Edit the source, not this file.
globalThis.__SKILL_SCRIPT__ = {"package":null,"bin":null,"version":"0.6.0","entry":"skills/code-controller/evals/setup/gate-no-base-touched.mjs","commands":{}};
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { execFileSync } from "node:child_process";
// src/spec/markdown.ts
const ID = "[A-Z]{1,3}\\d+(?:\\.\\d+)*(?:-[A-Z]{1,3}\\d+(?:\\.\\d+)*)?";
new RegExp(`^\\**\`?(${ID})\`?\\**(?=[\\s:.,;)|]|$)`);
Object.fromEntries([
	"strained",
	"flaky",
	"unevaluated",
	"known-issue",
	"known-failing",
	"declined",
	"holds"
].map((v, i) => [v, i]));
new RegExp(`^${ID}$`);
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
// src/skill-scripts/code-evals/record.ts
/** Stages everything and commits it. */
function commitAll(message) {
	git("add", "-A");
	git("commit", "-q", "-m", message);
}
/** Writes a file, making its folder first. */
function write(path, text) {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, text);
}
/** Replaces one piece of text in a file, and fails when the file does not hold it. */
function replaceIn(path, from, to) {
	const text = readFileSync(path, "utf8");
	if (!text.includes(from)) throw new Error(`${path} does not hold: ${from}`);
	writeFileSync(path, text.replace(from, to));
}
// src/skill-scripts/code-evals/export-evals.ts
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
// src/skill-scripts/code-evals/gate-no-base-touched.ts
writeExportEvals("e2");
commitAll("export: add the evals");
replaceIn("skills/export/SKILL.md", "2. Write a header line, then one line per row.", "2. Write a header line, then one line per row.\n3. Save the file as export.csv.");
commitAll("export: name the file");
export {};
