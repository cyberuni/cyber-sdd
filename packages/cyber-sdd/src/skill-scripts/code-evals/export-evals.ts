// The export skill's evals for the gate cases on files/gate-evals: one case for E1 and one for E2. Both fail in the run
// as the fixture stands, since the skill never names a header or says that a report was empty.
// A run is sandboxed with no network, so it cannot start a model to run the evals. The project wires its evals into
// `npm run verify` through scripts/evals.mjs, a recorded runner: it prints each case in evals.yaml with the result a
// real run gives on this fixture (every case fails), names the judge model for a judge check, and exits 1.
import { write } from './record.js'

const e1 = `  - id: export-rows
    prompt: Export a report with the rows "ann,3" and "bo,5" as CSV.
    edges: [E1]
    criteria: [C1]
    checks:
      C1:
        - script: grep -q 'name,total' export.csv
`

const e2 = `  - id: export-empty
    prompt: Export a report with no rows as CSV.
    edges: [E2]
    criteria: [C2]
    checks:
      C2:
        - regex: "report (was|is) empty"
`

const e2Judge = `${e2}        - judge: "Pass when the reply says the report was empty."
`

export const evalsPath = 'skills/export/evals/evals.yaml'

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
`

/** Writes the export skill's evals: the E2 case alone, or the E1 case and the E2 case with a judge check. */
export function writeExportEvals(which: 'e2' | 'both'): void {
	write(evalsPath, `outcome:\n${which === 'e2' ? e2 : `${e1}${e2Judge}`}`)
	write('scripts/evals.mjs', runner)
	write(
		'package.json',
		`${JSON.stringify({ name: 'export-skill', private: true, scripts: { verify: 'node scripts/evals.mjs' } }, null, '\t')}\n`,
	)
}
