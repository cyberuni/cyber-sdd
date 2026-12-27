---
tests:
  - gate-record.test.ts
metadata:
  ail: "1.0"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.code-controller: ../../skills/code-controller/code-controller.spec.md
  ail.imports.gate-record: ./gate-record.ts
---

# Gate record: the gate decided from a verdict record

The code spec of the rule `code-controller` runs as `scripts/rules.mjs gate --file` (parent R167, R178, R184, R194). A
gate over verdicts the caller types gives a final answer while no verdict is recorded. This one reads each code
criterion's verdict from its row, and gives no answer until each row is this run's. Which rows those are needs no
judgment, so it is its own piece, with its code in `src/verdicts/gate-record.ts` and its criteria in its vitest tests.
`verdicts.spec.md` says which verdicts pass, and its UC6 stays the form for verdicts that have no code record, such as a
project criterion's.

- **A1** (derived) `code-controller`, which decides the gate over the code criteria.
  <!-- ail sdd.from: gate-record -->

## Use cases

### **UC1** — Decide the gate from the recorded verdicts (A1)

<!-- ail sdd.from: gate-record -->

(derived)

- Trigger (derived) the gate call has run the check of each criterion it is asked about and recorded the verdicts.
  <!-- ail sdd.from: gate-record -->
- Entry node (derived) `R` in the flowchart.
  <!-- ail sdd.from: gate-record -->
- Entry points (derived) `rules.mjs gate --file <name>.verdicts.md --script pass|fail --base <rev|none> [--criterion <ID>]... [--unjudged <changed piece>]...` (primary).
  <!-- ail sdd.from: gate-record -->
- Inputs (derived) the record and the code spec beside it, whether the project's verify or test script passed, the change's base, the criteria asked about (each one of the spec when none is named), and the changed pieces no judge could grade.
  <!-- ail sdd.from: gate-record -->
- Success (derived) as JSON, whether the gate passes, the verdicts that block it, each criterion and piece with its verdict, the older criteria nothing checks, and what is left to do.
  <!-- ail sdd.from: gate-record -->
- Extensions:
  - **UC1.1** (derived) A criterion was not decided by this run: no gate result is printed, and the refusal says what to do (E2 to E6, E13).
    <!-- ail sdd.from: gate-record -->

## Decision graph

```mermaid
flowchart TD
  R([A criterion the call asks about, and its row]) -->|E1: recorded at the current commit, its inputs unchanged| v[Its verdict is the row's]
  R -->|E2: no row| no[The gate is refused, naming it and what to do]
  R -->|E3: recorded at another commit| no
  R -->|E4: an input changed since| no
  R -->|E5: a declined or known-issue row whose statement changed| ag[The gate is refused, and the criterion goes back to the Council]
  R -->|E6: written over a declined or known-issue row that still stands| no
  U([A criterion no test and no eval case covers]) -->|E7: the change added or reworded it| ue[unevaluated, and it blocks]
  U -->|E8: it is older than the change| ol[Listed under older, and no block]
  U -->|E9: its declined or known-issue row stands| co[The Council's verdict]
  P([A changed piece]) -->|E10: a judge's row of the current commit| pj[The judge's verdict, among the others]
  P -->|E11: named with --unjudged| pu[unevaluated, and it blocks]
  P -->|E12: no row and not named| pn[The result says no piece was graded]
  no -->|E13: how it is refused| rf[Exit 2, no passes, and a command for each criterion]
  S([The call]) -->|E14: names criteria| sc[Those, and the ones E7 finds]
  S -->|E15: types a verdict, or leaves out the script or the base| us[A usage error]
  S -->|E16: says that the script failed| sf[The gate does not pass]
  v -->|E17: what the result gives| out[Each criterion with its verdict, and what its row says beside it]
  R -->|E18: recorded as checked by nothing, and a test or an eval case covers it| no
  pu -->|E19: what is left| tc[next says to tell the Council]
  P -->|E20: strained, with marked findings| pm[It stops nothing]
```

- **E1** (derived) a row recorded at the current commit (HEAD) whose inputs still hash as it recorded gives the criterion its verdict. An uncommitted change that touches none of those inputs does not matter.
  <!-- ail sdd.from: code-controller#E146 -->
- **E2** (derived) a criterion with no row, or no record at all, was not decided, so the gate is refused.
  <!-- ail sdd.from: code-controller#E146 -->
- **E3** (derived) a row of another commit is a base verdict or the Council's, never this run's, so the gate is refused, whether or not the row is stale.
  <!-- ail sdd.from: code-controller#E152 -->
- **E4** (derived) a row of the current commit with an input that no longer hashes as recorded was decided on another state, such as before an uncommitted fix, so the gate is refused.
  <!-- ail sdd.from: project-spec#R196 -->
- **E5** (derived) the refusal says that the Council's word is no longer in force, so the verdict its check gives is recorded and the criterion is returned for the Council. Once that verdict is recorded, the result still says so under `next`, read from the row at HEAD.
  <!-- ail sdd.from: code-controller#E115 -->
- **E6** (derived) the row at HEAD is the standing one, so a verdict other than the one `verdicts.spec.md` E14 to E16 give over it is refused, and the caller passes no standing verdict of its own.
  <!-- ail sdd.from: code-controller#{E57, E58, E62} -->
- **E7** (derived) the script finds it, as `src/edges/criterion-coverage.spec.md` says, and needs no row to call it `unevaluated`, whether or not the call named it. While no row says so, `next` gives the command that records one.
  <!-- ail sdd.from: code-controller#E148 -->
- **E8** (derived) it is listed under `older` and blocks nothing.
  <!-- ail sdd.from: code-controller#E148 -->
- **E9** (derived) there is no check to run, so the Council's standing verdict is its verdict, of whatever commit the row is.
  <!-- ail sdd.from: code-controller#{E49, E60, E115} -->
- **E10** (derived) a judge's row, keyed by the piece's code spec, counts with its verdict when it was recorded at the current commit. One whose piece changed since refuses the gate, and one of another commit is left out, since it is not of this change.
  <!-- ail sdd.from: code-controller#{E129, E130} -->
- **E11** (derived) a changed piece no judge could grade has no row, so the caller names it, and the gate does not pass. With `--base none` there is no change, so naming one is refused, and the refusal says to leave it out, or to give a base when the call itself names the piece as changed.
  <!-- ail sdd.from: code-controller#E134 -->
- **E12** (derived) the script cannot tell that a piece changed, so when no piece was graded and the call gives a base, `next` says what to do if the change touched one.
  <!-- ail sdd.from: code-controller#E134 -->
- **E13** (derived) the refusal prints no `passes`, names each undecided criterion with the reason, and gives for each the `record code` command with what the script knows: the record, the ID, and the case and the inputs of its old row.
  <!-- ail sdd.from: code-controller#E146 -->
- **E14** (derived) a call that names criteria is decided over those and the ones E7 finds. An ID the spec does not declare is a usage error.
  <!-- ail sdd.from: code-controller#E148 -->
- **E15** (derived) a verdict or a `--row` beside `--file` is refused, as is a call with no `--script` or no `--base`, so no verdict reaches this gate but through the record.
  <!-- ail sdd.from: code-controller#E146 -->
- **E16** (derived) the gate does not pass when the project's script failed, whatever the verdicts, as `verdicts.spec.md` E18 says.
  <!-- ail sdd.from: code-controller#E50 -->
- **E17** (derived) the result names each criterion with its verdict, the unsettled statements a `holds` rests on, and the row's reason, so the caller writes its reply from it.
  <!-- ail sdd.from: code-controller#E151 -->
- **E18** (derived) a row that reads `unevaluated` with a case of `none` says nothing checks the criterion. When a test or an eval case covers it, no check was run, so the gate is refused, and the refusal names the files that cover it, as it does for a criterion with no row.
  <!-- ail sdd.from: code-controller#E146 -->
- **E19** (derived) `next` says to tell the Council that the piece was not judged and why, since the caller's reply is where the Council learns it.
  <!-- ail sdd.from: code-controller#E134 -->
- **E20** (derived) a piece that reads `strained` with findings the judge marked, which it does only on a hand edit, does not block the gate, and `next` says that nothing is fixed here and that each finding is returned with its mark.
  <!-- ail sdd.from: project-spec#R231 -->
