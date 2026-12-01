// The export skill's evals for the gate cases on files/gate-evals: one case for E1 and one for E2. Both fail in the run
// as the fixture stands, since the skill never names a header or says that a report was empty.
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

/** Writes the export skill's evals: the E2 case alone, or the E1 case and the E2 case with a judge check. */
export function writeExportEvals(which: 'e2' | 'both'): void {
	write(evalsPath, `outcome:\n${which === 'e2' ? e2 : `${e1}${e2Judge}`}`)
}
